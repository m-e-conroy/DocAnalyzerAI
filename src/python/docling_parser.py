"""
Document Parser using Docling
Handles parsing of various document formats
"""

import logging
import sys
import os
from pathlib import Path
from typing import Dict, Any, Optional
import time
from contextlib import contextmanager

logger = logging.getLogger(__name__)

@contextmanager
def suppress_stdout():
    """Context manager to suppress stdout (for noisy libraries)"""
    with open(os.devnull, 'w') as devnull:
        old_stdout = sys.stdout
        sys.stdout = devnull
        try:
            yield
        finally:
            sys.stdout = old_stdout

try:
    from docling.document_converter import DocumentConverter
    DOCLING_AVAILABLE = True
except ImportError:
    logger.warning("Docling not installed - using fallback parser")
    DOCLING_AVAILABLE = False


def parse_document(file_path: str, options: Dict[str, Any]) -> Dict[str, Any]:
    """
    Parse document using Docling
    
    Args:
        file_path: Path to document file
        options: Parsing options (enable_ocr, extract_tables, extract_images)
    
    Returns:
        Dictionary containing parsed content and metadata
    """
    start_time = time.time()
    
    try:
        file_path_obj = Path(file_path)
        
        if not file_path_obj.exists():
            raise FileNotFoundError(f"File not found: {file_path}")
        
        # Get file extension
        file_ext = file_path_obj.suffix.lower()
        
        # Use fallback for .txt files (not supported by Docling)
        if file_ext == '.txt' or not DOCLING_AVAILABLE:
            result = _parse_fallback(file_path_obj, options)
        elif DOCLING_AVAILABLE:
            result = _parse_with_docling(file_path_obj, options)
        else:
            result = _parse_fallback(file_path_obj, options)
        
        processing_time = time.time() - start_time
        result['processing_time'] = processing_time
        
        logger.info(f"Document parsed successfully in {processing_time:.2f}s")
        return result
        
    except Exception as e:
        logger.error(f"Failed to parse document: {str(e)}")
        raise


def _parse_with_docling(file_path: Path, options: Dict[str, Any]) -> Dict[str, Any]:
    """Parse document using Docling library"""
    try:
        # Suppress Docling's stdout pollution
        with suppress_stdout():
            converter = DocumentConverter()
            doc = converter.convert(str(file_path))
        
        # Extract content
        content = {
            'text': doc.export_to_text() if hasattr(doc, 'export_to_text') else str(doc),
            'tables': [],
            'images': [],
            'metadata': {}
        }
        
        # Extract tables if requested
        if options.get('extract_tables', True):
            if hasattr(doc, 'tables'):
                content['tables'] = [table.export_to_dict() for table in doc.tables]
        
        # Extract images if requested
        if options.get('extract_images', False):
            if hasattr(doc, 'images'):
                content['images'] = [{'index': i, 'data': img} for i, img in enumerate(doc.images)]
        
        # Extract metadata
        if hasattr(doc, 'metadata'):
            content['metadata'] = doc.metadata
        
        # Count pages
        page_count = getattr(doc, 'page_count', 0)
        if page_count == 0 and content['text']:
            # Estimate page count from text length
            page_count = max(1, len(content['text']) // 3000)
        
        return {
            'success': True,
            'content': content,
            'page_count': page_count
        }
        
    except Exception as e:
        logger.error(f"Docling parsing failed: {str(e)}")
        raise


def _parse_fallback(file_path: Path, options: Dict[str, Any]) -> Dict[str, Any]:
    """Fallback parser for basic text extraction"""
    try:
        file_ext = file_path.suffix.lower()
        
        if file_ext == '.txt':
            with open(file_path, 'r', encoding='utf-8') as f:
                text = f.read()
        elif file_ext == '.pdf':
            # Basic PDF extraction (requires PyPDF2 or similar)
            try:
                import PyPDF2
                with open(file_path, 'rb') as f:
                    reader = PyPDF2.PdfReader(f)
                    text = '\n\n'.join([page.extract_text() for page in reader.pages])
            except ImportError:
                text = f"[PDF content - install PyPDF2 for extraction]"
        else:
            text = f"[Unsupported format: {file_ext}]"
        
        content = {
            'text': text,
            'tables': [],
            'images': [],
            'metadata': {
                'filename': file_path.name,
                'extension': file_ext
            }
        }
        
        # Estimate page count
        page_count = max(1, len(text) // 3000)
        
        return {
            'success': True,
            'content': content,
            'page_count': page_count
        }
        
    except Exception as e:
        logger.error(f"Fallback parsing failed: {str(e)}")
        raise
