#!/usr/bin/env python3
"""
DocAnalyzer AI - Python Worker
Main entry point for document processing and AI operations
"""

import sys
import json
import logging
from docling_parser import parse_document
from granite_client import process_query_with_ai, get_model_manager
from ocr_processor import process_image_ocr

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Get model manager instance
try:
    model_manager = get_model_manager()
except Exception as e:
    logger.warning(f"Model manager not available: {e}")
    model_manager = None


def send_response(request_id, success, data=None, error=None):
    """Send JSON response to Node.js"""
    response = {
        'requestId': request_id,
        'success': success
    }
    
    if success:
        response['data'] = data
    else:
        response['error'] = error
    
    print(json.dumps(response), flush=True)


def handle_parse_document(request_id, file_path, options):
    """Handle document parsing request"""
    try:
        logger.info(f"Parsing document: {file_path}")
        result = parse_document(file_path, options)
        send_response(request_id, True, result)
    except Exception as e:
        logger.error(f"Failed to parse document: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_process_query(request_id, document_content, query, output_format, model_config, document_filepath=None):
    """Handle AI query processing request"""
    try:
        logger.info(f"Processing query: {query}")
        result = process_query_with_ai(document_content, query, output_format, model_config, document_filepath)
        send_response(request_id, True, result)
    except Exception as e:
        logger.error(f"Failed to process query: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_list_models(request_id):
    """Handle list available models request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        models = model_manager.list_available_models()
        send_response(request_id, True, {'models': models})
    except Exception as e:
        logger.error(f"Failed to list models: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_download_model(request_id, model_key):
    """Handle model download request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        logger.info(f"Downloading model: {model_key}")
        
        def progress_callback(progress):
            # Send progress updates
            send_response(request_id, True, {
                'type': 'progress',
                'progress': progress
            })
        
        result = model_manager.download_model(model_key, progress_callback)
        send_response(request_id, result['success'], result if result['success'] else None, result.get('error'))
        
    except Exception as e:
        logger.error(f"Failed to download model: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_delete_model(request_id, model_key):
    """Handle model deletion request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        result = model_manager.delete_model(model_key)
        send_response(request_id, result['success'], result if result['success'] else None, result.get('error'))
    except Exception as e:
        logger.error(f"Failed to delete model: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_load_model(request_id, model_key):
    """Handle model loading request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        logger.info(f"Loading model: {model_key}")
        result = model_manager.load_model(model_key)
        send_response(request_id, result['success'], result if result['success'] else None, result.get('error'))
    except Exception as e:
        logger.error(f"Failed to load model: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_unload_model(request_id):
    """Handle model unloading request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        model_manager.unload_model()
        send_response(request_id, True, {'message': 'Model unloaded successfully'})
    except Exception as e:
        logger.error(f"Failed to unload model: {str(e)}")
        send_response(request_id, False, error=str(e))


def handle_get_model_info(request_id, model_key):
    """Handle get model info request"""
    try:
        if not model_manager:
            send_response(request_id, False, error="Model manager not available")
            return
        
        info = model_manager.get_model_info(model_key)
        if info:
            send_response(request_id, True, info)
        else:
            send_response(request_id, False, error="Model not found")
    except Exception as e:
        logger.error(f"Failed to get model info: {str(e)}")
        send_response(request_id, False, error=str(e))


def main():
    """Main worker loop - read requests from stdin"""
    logger.info("Python worker started")
    
    try:
        for line in sys.stdin:
            try:
                request = json.loads(line.strip())
                request_id = request.get('requestId')
                action = request.get('action')
                
                if not request_id or not action:
                    logger.error("Invalid request: missing requestId or action")
                    continue
                
                if action == 'parse_document':
                    file_path = request.get('file_path')
                    options = request.get('options', {})
                    handle_parse_document(request_id, file_path, options)
                    
                elif action == 'process_query':
                    document_content = request.get('document_content')
                    document_filepath = request.get('document_filepath')  # Get file path for vision models
                    query = request.get('query')
                    output_format = request.get('output_format', 'text')
                    model_config = request.get('model_config', {})
                    handle_process_query(request_id, document_content, query, output_format, model_config, document_filepath)
                    
                elif action == 'list_models':
                    handle_list_models(request_id)
                    
                elif action == 'download_model':
                    model_key = request.get('model_key')
                    handle_download_model(request_id, model_key)
                    
                elif action == 'delete_model':
                    model_key = request.get('model_key')
                    handle_delete_model(request_id, model_key)
                    
                elif action == 'load_model':
                    model_key = request.get('model_key')
                    handle_load_model(request_id, model_key)
                    
                elif action == 'unload_model':
                    handle_unload_model(request_id)
                    
                elif action == 'get_model_info':
                    model_key = request.get('model_key')
                    handle_get_model_info(request_id, model_key)
                    
                else:
                    logger.error(f"Unknown action: {action}")
                    send_response(request_id, False, error=f"Unknown action: {action}")
                    
            except json.JSONDecodeError as e:
                logger.error(f"Invalid JSON: {str(e)}")
            except Exception as e:
                logger.error(f"Error processing request: {str(e)}")
                
    except KeyboardInterrupt:
        logger.info("Worker interrupted")
    except Exception as e:
        logger.error(f"Worker error: {str(e)}")
    finally:
        logger.info("Python worker stopped")


if __name__ == '__main__':
    main()
