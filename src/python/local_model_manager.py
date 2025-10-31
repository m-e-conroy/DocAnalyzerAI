"""
Local Model Manager for IBM Granite Models
Handles downloading, caching, and loading models from Hugging Face
"""

import os
import json
from pathlib import Path
from typing import Dict, List, Optional

try:
    from huggingface_hub import snapshot_download, hf_hub_download, list_repo_files
    from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
    import torch
    HF_AVAILABLE = True
except ImportError:
    HF_AVAILABLE = False


# Available Granite models for document analysis
AVAILABLE_MODELS = {
    "granite-docling-258m": {
        "id": "ibm-granite/granite-docling-258M",
        "name": "Granite Docling 258M",
        "description": "Optimized for document understanding (258M parameters)",
        "size": "~1GB",
        "recommended": True,
        "category": "docling"
    },
    "granite-4.0-micro": {
        "id": "ibm-granite/granite-4.0-micro",
        "name": "Granite 4.0 Micro",
        "description": "Balanced model for general tasks (3B parameters)",
        "size": "~6GB",
        "recommended": False,
        "category": "general"
    },
    "granite-4.0-h-micro": {
        "id": "ibm-granite/granite-4.0-h-micro",
        "name": "Granite 4.0 H-Micro",
        "description": "High-performance micro model (3B parameters)",
        "size": "~6GB",
        "recommended": False,
        "category": "general"
    },
    "granite-4.0-350m": {
        "id": "ibm-granite/granite-4.0-350m-base",
        "name": "Granite 4.0 350M",
        "description": "Smallest Granite 4.0 model (350M parameters)",
        "size": "~1.4GB",
        "recommended": False,
        "category": "general"
    },
    "granite-4.0-h-350m": {
        "id": "ibm-granite/granite-4.0-h-350m-base",
        "name": "Granite 4.0 H-350M",
        "description": "High-performance 350M model",
        "size": "~1.4GB",
        "recommended": False,
        "category": "general"
    },
    "granite-4.0-h-1b": {
        "id": "ibm-granite/granite-4.0-h-1b",
        "name": "Granite 4.0 H-1B",
        "description": "1B parameter model with good balance",
        "size": "~4GB",
        "recommended": False,
        "category": "general"
    }
}


class LocalModelManager:
    """Manages local Granite models from Hugging Face"""
    
    def __init__(self, cache_dir: Optional[str] = None):
        """
        Initialize the model manager
        
        Args:
            cache_dir: Directory to cache models (default: user cache directory)
        """
        if not HF_AVAILABLE:
            raise RuntimeError("Hugging Face libraries not available. Please install: transformers, torch, huggingface-hub")
        
        if cache_dir is None:
            # Use default cache directory
            home = Path.home()
            self.cache_dir = home / ".cache" / "docanalyzer" / "models"
        else:
            self.cache_dir = Path(cache_dir)
        
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        # Metadata file to track downloaded models
        self.metadata_file = self.cache_dir / "models_metadata.json"
        self.metadata = self._load_metadata()
        
        # Currently loaded model
        self.current_model = None
        self.current_tokenizer = None
        self.current_pipeline = None
        self.current_model_id = None
    
    def _load_metadata(self) -> Dict:
        """Load metadata about downloaded models"""
        if self.metadata_file.exists():
            try:
                with open(self.metadata_file, 'r') as f:
                    return json.load(f)
            except Exception as e:
                print(f"Error loading metadata: {e}")
                return {}
        return {}
    
    def _save_metadata(self):
        """Save metadata about downloaded models"""
        try:
            with open(self.metadata_file, 'w') as f:
                json.dump(self.metadata, f, indent=2)
        except Exception as e:
            print(f"Error saving metadata: {e}")
    
    def list_available_models(self) -> List[Dict]:
        """List all available models for download"""
        models = []
        for model_key, model_info in AVAILABLE_MODELS.items():
            model_data = {
                **model_info,
                "key": model_key,
                "downloaded": self.is_model_downloaded(model_key),
                "download_path": str(self.cache_dir / model_key) if self.is_model_downloaded(model_key) else None
            }
            models.append(model_data)
        return models
    
    def is_model_downloaded(self, model_key: str) -> bool:
        """Check if a model is already downloaded"""
        if model_key not in AVAILABLE_MODELS:
            return False
        
        model_path = self.cache_dir / model_key
        return model_path.exists() and (model_path / "config.json").exists()
    
    def get_model_info(self, model_key: str) -> Optional[Dict]:
        """Get information about a specific model"""
        if model_key not in AVAILABLE_MODELS:
            return None
        
        model_info = AVAILABLE_MODELS[model_key].copy()
        model_info["key"] = model_key
        model_info["downloaded"] = self.is_model_downloaded(model_key)
        
        if model_key in self.metadata:
            model_info["download_date"] = self.metadata[model_key].get("download_date")
            model_info["actual_size"] = self.metadata[model_key].get("actual_size")
        
        return model_info
    
    def download_model(self, model_key: str, progress_callback=None) -> Dict:
        """
        Download a model from Hugging Face
        
        Args:
            model_key: Key of the model to download
            progress_callback: Optional callback function for progress updates
        
        Returns:
            Dict with success status and message
        """
        if model_key not in AVAILABLE_MODELS:
            return {"success": False, "error": f"Unknown model: {model_key}"}
        
        if self.is_model_downloaded(model_key):
            return {"success": True, "message": "Model already downloaded", "cached": True}
        
        model_info = AVAILABLE_MODELS[model_key]
        model_id = model_info["id"]
        local_dir = self.cache_dir / model_key
        
        try:
            if progress_callback:
                progress_callback({"status": "starting", "message": f"Starting download of {model_info['name']}"})
            
            # Download model files
            if progress_callback:
                progress_callback({"status": "downloading", "message": "Downloading model files..."})
            
            snapshot_download(
                repo_id=model_id,
                local_dir=str(local_dir),
                local_dir_use_symlinks=False,
                resume_download=True
            )
            
            # Calculate actual size
            total_size = sum(
                f.stat().st_size
                for f in local_dir.rglob('*')
                if f.is_file()
            )
            actual_size_gb = total_size / (1024**3)
            
            # Update metadata
            import datetime
            self.metadata[model_key] = {
                "model_id": model_id,
                "download_date": datetime.datetime.now().isoformat(),
                "actual_size": f"{actual_size_gb:.2f}GB",
                "path": str(local_dir)
            }
            self._save_metadata()
            
            if progress_callback:
                progress_callback({"status": "complete", "message": f"Download complete: {model_info['name']}"})
            
            return {
                "success": True,
                "message": f"Successfully downloaded {model_info['name']}",
                "model_key": model_key,
                "path": str(local_dir),
                "size": f"{actual_size_gb:.2f}GB"
            }
            
        except Exception as e:
            if progress_callback:
                progress_callback({"status": "error", "message": f"Download failed: {str(e)}"})
            
            return {
                "success": False,
                "error": f"Failed to download model: {str(e)}"
            }
    
    def delete_model(self, model_key: str) -> Dict:
        """Delete a downloaded model"""
        if not self.is_model_downloaded(model_key):
            return {"success": False, "error": "Model not downloaded"}
        
        try:
            import shutil
            model_path = self.cache_dir / model_key
            shutil.rmtree(model_path)
            
            # Remove from metadata
            if model_key in self.metadata:
                del self.metadata[model_key]
                self._save_metadata()
            
            # Unload if currently loaded
            if self.current_model_id == model_key:
                self.unload_model()
            
            return {"success": True, "message": f"Deleted model: {model_key}"}
            
        except Exception as e:
            return {"success": False, "error": f"Failed to delete model: {str(e)}"}
    
    def load_model(self, model_key: str) -> Dict:
        """Load a model into memory for inference"""
        if not self.is_model_downloaded(model_key):
            return {"success": False, "error": "Model not downloaded. Please download it first."}
        
        # Unload current model if different
        if self.current_model_id and self.current_model_id != model_key:
            self.unload_model()
        
        # Already loaded
        if self.current_model_id == model_key:
            return {"success": True, "message": "Model already loaded", "cached": True}
        
        try:
            model_path = self.cache_dir / model_key
            
            # Determine device
            device = "cuda" if torch.cuda.is_available() else "cpu"
            
            # Load tokenizer
            self.current_tokenizer = AutoTokenizer.from_pretrained(str(model_path))
            
            # Load model
            self.current_model = AutoModelForCausalLM.from_pretrained(
                str(model_path),
                torch_dtype=torch.float16 if device == "cuda" else torch.float32,
                device_map="auto" if device == "cuda" else None,
                low_cpu_mem_usage=True
            )
            
            if device == "cpu":
                self.current_model = self.current_model.to(device)
            
            # Create pipeline
            self.current_pipeline = pipeline(
                "text-generation",
                model=self.current_model,
                tokenizer=self.current_tokenizer,
                device=device
            )
            
            self.current_model_id = model_key
            
            return {
                "success": True,
                "message": f"Successfully loaded {AVAILABLE_MODELS[model_key]['name']}",
                "model_key": model_key,
                "device": device
            }
            
        except Exception as e:
            self.unload_model()
            return {"success": False, "error": f"Failed to load model: {str(e)}"}
    
    def unload_model(self):
        """Unload the currently loaded model to free memory"""
        if self.current_model:
            del self.current_model
            del self.current_tokenizer
            del self.current_pipeline
            
        self.current_model = None
        self.current_tokenizer = None
        self.current_pipeline = None
        self.current_model_id = None
        
        # Force garbage collection
        import gc
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
    
    def generate_response(self, prompt: str, max_length: int = 512, temperature: float = 0.7) -> Dict:
        """
        Generate text using the loaded model
        
        Args:
            prompt: Input prompt
            max_length: Maximum length of generated text
            temperature: Sampling temperature
        
        Returns:
            Dict with generated text or error
        """
        if not self.current_pipeline:
            return {"success": False, "error": "No model loaded. Please load a model first."}
        
        try:
            result = self.current_pipeline(
                prompt,
                max_length=max_length,
                temperature=temperature,
                do_sample=True,
                top_p=0.9,
                num_return_sequences=1
            )
            
            generated_text = result[0]['generated_text']
            
            # Remove the prompt from the response
            if generated_text.startswith(prompt):
                generated_text = generated_text[len(prompt):].strip()
            
            return {
                "success": True,
                "text": generated_text,
                "model": self.current_model_id
            }
            
        except Exception as e:
            return {"success": False, "error": f"Generation failed: {str(e)}"}
    
    def get_loaded_model(self) -> Optional[str]:
        """Get the currently loaded model key"""
        return self.current_model_id
    
    def get_cache_size(self) -> str:
        """Get total size of cached models"""
        total_size = sum(
            f.stat().st_size
            for f in self.cache_dir.rglob('*')
            if f.is_file()
        )
        size_gb = total_size / (1024**3)
        return f"{size_gb:.2f}GB"
