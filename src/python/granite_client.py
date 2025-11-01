"""
IBM Granite AI Client
Handles AI query processing using IBM Granite models (API or Local)
"""

import logging
import os
from typing import Dict, Any, Optional
import time

logger = logging.getLogger(__name__)

try:
    from langchain_ibm import WatsonxLLM
    from langchain.prompts import PromptTemplate
    from langchain.chains import LLMChain
    LANGCHAIN_AVAILABLE = True
except ImportError:
    logger.warning("LangChain IBM not installed - using mock responses")
    LANGCHAIN_AVAILABLE = False

# Import local model manager
try:
    from local_model_manager import LocalModelManager
    LOCAL_MODELS_AVAILABLE = True
except ImportError:
    logger.warning("Local model manager not available")
    LOCAL_MODELS_AVAILABLE = False

# Global model manager instance
_model_manager = None


def get_model_manager():
    """Get or create the global model manager instance"""
    global _model_manager
    if _model_manager is None and LOCAL_MODELS_AVAILABLE:
        try:
            _model_manager = LocalModelManager()
        except Exception as e:
            logger.error(f"Failed to initialize model manager: {e}")
    return _model_manager


def process_query_with_ai(
    document_content: Dict[str, Any],
    query: str,
    output_format: str = 'text',
    model_config: Optional[Dict[str, Any]] = None,
    document_filepath: Optional[str] = None
) -> Dict[str, Any]:
    """
    Process query using IBM Granite AI (Local or API)
    
    Args:
        document_content: Parsed document content
        query: User's natural language question
        output_format: Desired output format (text, table, chart, json)
        model_config: AI model configuration
        document_filepath: Path to original document file (for vision-language models)
    
    Returns:
        Dictionary containing answer, confidence, and any extracted data
    """
    start_time = time.time()
    
    try:
        if model_config is None:
            model_config = {}
        
        # Extract text content
        text_content = document_content.get('text', '')
        
        if not text_content:
            raise ValueError("No text content found in document")
        
        # Determine processing mode: local model, API, or mock
        use_local = model_config.get('use_local_model', False)
        local_model_key = model_config.get('local_model_key')
        
        if use_local and LOCAL_MODELS_AVAILABLE and local_model_key:
            result = _process_with_local_model(text_content, query, output_format, model_config, document_filepath)
        elif LANGCHAIN_AVAILABLE and os.getenv('IBM_GRANITE_API_KEY'):
            result = _process_with_granite_api(text_content, query, output_format, model_config)
        else:
            result = _process_mock(text_content, query, output_format)
        
        processing_time = time.time() - start_time
        result['processing_time'] = processing_time
        
        logger.info(f"Query processed successfully in {processing_time:.2f}s")
        return result
        
    except Exception as e:
        logger.error(f"Failed to process query: {str(e)}")
        raise


def _process_with_local_model(
    text_content: str,
    query: str,
    output_format: str,
    model_config: Dict[str, Any],
    document_filepath: Optional[str] = None
) -> Dict[str, Any]:
    """Process query using locally downloaded Granite model"""
    try:
        logger.info(f"_process_with_local_model called with document_filepath: {document_filepath}")
        model_manager = get_model_manager()
        if not model_manager:
            raise RuntimeError("Local model manager not available")
        
        local_model_key = model_config.get('local_model_key')
        logger.info(f"Using local model: {local_model_key}")
        
        # Check if model is loaded
        if model_manager.get_loaded_model() != local_model_key:
            logger.info(f"Loading model: {local_model_key}")
            load_result = model_manager.load_model(local_model_key)
            if not load_result.get('success'):
                raise RuntimeError(f"Failed to load model: {load_result.get('error')}")
        
        # Create prompt
        prompt = f"""You are an AI assistant helping to analyze documents.

Document Content:
{text_content[:5000]}

User Question: {query}

Output Format: {output_format}

Please provide a clear, accurate answer based on the document content.

Answer:"""
        
        # Generate response - pass file path for vision-language models
        response = model_manager.generate_response(
            prompt=prompt,
            max_length=model_config.get('max_tokens', 512),
            temperature=model_config.get('temperature', 0.7),
            image_path=document_filepath  # Pass image path for vision-language models
        )
        
        if not response.get('success'):
            raise RuntimeError(f"Generation failed: {response.get('error')}")
        
        # Parse response
        result = _parse_ai_response(response['text'], output_format)
        result['confidence'] = 0.8  # Default confidence for local models
        result['sources'] = [f'Local Model: {local_model_key}']
        
        return result
        
    except Exception as e:
        logger.error(f"Local model processing failed: {str(e)}")
        raise


def _process_with_granite_api(
    text_content: str,
    query: str,
    output_format: str,
    model_config: Dict[str, Any]
) -> Dict[str, Any]:
    """Process query using IBM Granite AI API"""
    try:
        # Initialize Watsonx LLM
        llm = WatsonxLLM(
            model_id=model_config.get('model', 'ibm/granite-13b-chat-v2'),
            url=os.getenv('IBM_WATSONX_URL', 'https://us-south.ml.cloud.ibm.com'),
            apikey=os.getenv('IBM_GRANITE_API_KEY'),
            project_id=os.getenv('IBM_WATSONX_PROJECT_ID'),
            params={
                'decoding_method': 'greedy',
                'max_new_tokens': model_config.get('max_tokens', 500),
                'temperature': model_config.get('temperature', 0.3),
                'stop_sequences': ['\n\n']
            }
        )
        
        # Create prompt template
        template = """You are an AI assistant helping to analyze documents. 
        
Document Content:
{document_content}

User Question: {query}

Output Format: {output_format}

Please provide a clear, accurate answer based on the document content. If the answer requires structured data and the output format is 'table' or 'json', format your response accordingly.

Answer:"""
        
        prompt = PromptTemplate(
            template=template,
            input_variables=['document_content', 'query', 'output_format']
        )
        
        # Create chain
        chain = LLMChain(llm=llm, prompt=prompt)
        
        # Truncate content if too long (keep first 10000 chars)
        truncated_content = text_content[:10000]
        
        # Run query
        response = chain.run(
            document_content=truncated_content,
            query=query,
            output_format=output_format
        )
        
        # Parse response based on output format
        result = _parse_ai_response(response, output_format)
        result['confidence'] = 0.85  # Default confidence
        result['sources'] = ['AI Analysis']
        
        return result
        
    except Exception as e:
        logger.error(f"Granite AI processing failed: {str(e)}")
        raise


def _process_mock(text_content: str, query: str, output_format: str) -> Dict[str, Any]:
    """Mock AI processing for development/testing"""
    logger.info("Using mock AI response")
    
    # Simple keyword search for demonstration
    query_lower = query.lower()
    lines = text_content.split('\n')
    
    relevant_lines = [
        line for line in lines 
        if any(word in line.lower() for word in query_lower.split())
    ][:3]
    
    answer = "Based on the document content, " + ' '.join(relevant_lines) if relevant_lines else \
             f"This is a mock response to: {query}. Please configure IBM_GRANITE_API_KEY for actual AI processing."
    
    return {
        'success': True,
        'answer': answer,
        'confidence': 0.5,
        'sources': ['Mock Analysis'],
        'data': None
    }


def _parse_ai_response(response: str, output_format: str) -> Dict[str, Any]:
    """Parse AI response based on output format"""
    result = {
        'success': True,
        'answer': response.strip()
    }
    
    if output_format == 'json':
        try:
            import json
            # Try to extract JSON from response
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                json_str = response[json_start:json_end]
                result['data'] = json.loads(json_str)
        except Exception as e:
            logger.warning(f"Failed to parse JSON from response: {str(e)}")
            result['data'] = None
    
    elif output_format == 'table':
        # Extract table-like data from response
        result['data'] = _extract_table_data(response)
    
    return result


def _extract_table_data(response: str) -> Optional[list]:
    """Extract table data from text response"""
    # Simple table extraction - look for pipe-separated values
    lines = response.split('\n')
    table_data = []
    
    for line in lines:
        if '|' in line:
            cells = [cell.strip() for cell in line.split('|') if cell.strip()]
            if cells:
                table_data.append(cells)
    
    if len(table_data) > 1:
        # Convert to list of dicts
        headers = table_data[0]
        return [dict(zip(headers, row)) for row in table_data[1:]]
    
    return None
