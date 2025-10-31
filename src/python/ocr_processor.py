"""
OCR Processor using Tesseract
Handles optical character recognition for image files
"""

import logging
from pathlib import Path
from typing import Dict, Any, Optional
import time

logger = logging.getLogger(__name__)

try:
    import pytesseract
    from PIL import Image
    OCR_AVAILABLE = True
except ImportError:
    logger.warning("Tesseract OCR not installed")
    OCR_AVAILABLE = False


def process_image_ocr(
    image_path: str,
    language: str = 'eng',
    options: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Perform OCR on image file
    
    Args:
        image_path: Path to image file
        language: OCR language code (default: 'eng')
        options: Additional OCR options
    
    Returns:
        Dictionary containing extracted text and confidence
    """
    start_time = time.time()
    
    try:
        if not OCR_AVAILABLE:
            raise RuntimeError("Tesseract OCR is not installed")
        
        image_path_obj = Path(image_path)
        
        if not image_path_obj.exists():
            raise FileNotFoundError(f"Image not found: {image_path}")
        
        # Open and process image
        image = Image.open(image_path)
        
        # Perform OCR
        text = pytesseract.image_to_string(image, lang=language)
        
        # Get confidence data
        data = pytesseract.image_to_data(image, lang=language, output_type=pytesseract.Output.DICT)
        
        # Calculate average confidence
        confidences = [conf for conf in data['conf'] if conf > 0]
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0
        
        processing_time = time.time() - start_time
        
        logger.info(f"OCR completed in {processing_time:.2f}s with confidence {avg_confidence:.2f}%")
        
        return {
            'success': True,
            'text': text.strip(),
            'confidence': avg_confidence / 100.0,  # Normalize to 0-1
            'processing_time': processing_time,
            'language': language
        }
        
    except Exception as e:
        logger.error(f"OCR processing failed: {str(e)}")
        raise


def preprocess_image_for_ocr(image_path: str, output_path: str = None) -> str:
    """
    Preprocess image to improve OCR accuracy
    
    Args:
        image_path: Path to input image
        output_path: Path for preprocessed image (optional)
    
    Returns:
        Path to preprocessed image
    """
    try:
        if not OCR_AVAILABLE:
            return image_path
        
        image = Image.open(image_path)
        
        # Convert to grayscale
        image = image.convert('L')
        
        # Increase contrast (simple method)
        from PIL import ImageEnhance
        enhancer = ImageEnhance.Contrast(image)
        image = enhancer.enhance(2.0)
        
        # Save preprocessed image
        if output_path is None:
            output_path = image_path.replace('.', '_processed.')
        
        image.save(output_path)
        
        logger.info(f"Image preprocessed: {output_path}")
        return output_path
        
    except Exception as e:
        logger.error(f"Image preprocessing failed: {str(e)}")
        return image_path  # Return original on error
