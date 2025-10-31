# Local AI Models Guide

DocAnalyzer AI supports running IBM Granite models **locally** on your computer. No API key or internet connection required for inference!

## 🎯 Overview

Instead of relying on cloud APIs, you can download and run AI models directly on your machine. This provides:

- ✅ **No API Costs**: Free to use, no subscription required
- ✅ **Privacy**: Your documents never leave your computer
- ✅ **Offline Use**: Works without internet connection
- ✅ **Full Control**: Choose which model to use
- ✅ **Fast Response**: No network latency

## 📥 Available Models

### Recommended: Granite Docling 258M
- **Size**: ~1GB
- **Purpose**: Optimized specifically for document understanding
- **Best for**: Most document analysis tasks
- **Speed**: Very fast on most hardware

### Other Models

| Model | Size | Parameters | Best For |
|-------|------|------------|----------|
| Granite 4.0 350M | ~1.4GB | 350M | Lightweight general tasks |
| Granite 4.0 H-350M | ~1.4GB | 350M | High-performance small model |
| Granite 4.0 H-1B | ~4GB | 1B | Balanced performance |
| Granite 4.0 Micro | ~6GB | 3B | More complex analysis |
| Granite 4.0 H-Micro | ~6GB | 3B | High-performance micro |

## 🚀 Getting Started

### 1. Enable Local Models

1. Open **Settings** from the navigation menu
2. Under **AI Configuration**, check **"Use Local Model"**
3. The **Local Model Management** section will appear

### 2. Download a Model

1. Click **"Download Model"** on your chosen model (recommend starting with Granite Docling 258M)
2. Confirm the download
3. Wait for the download to complete (progress bar will show status)
4. You'll see a success message when done

### 3. Load the Model

1. Once downloaded, click **"Load Model"**
2. Wait a few moments while the model loads into memory
3. The model status will change to **"Loaded"**
4. You're ready to analyze documents!

### 4. Use It!

1. Go to the **Analysis** view
2. Import a document
3. Ask questions - they'll be processed using your local model!
4. Results will include "Local Model: [model-name]" in the sources

## ⚙️ Technical Details

### System Requirements

**Minimum**:
- 8GB RAM
- 10GB free disk space
- CPU with AVX support

**Recommended**:
- 16GB+ RAM
- 20GB+ free disk space
- NVIDIA GPU with 4GB+ VRAM (optional, for faster inference)

### GPU Acceleration

If you have an NVIDIA GPU:
1. Install CUDA toolkit (11.8 or later)
2. Models will automatically use GPU if available
3. Expect 3-5x faster inference

### Storage Location

Models are stored in:
- **Windows**: `C:\Users\[username]\.cache\docanalyzer\models\`
- **macOS**: `~/.cache/docanalyzer/models/`
- **Linux**: `~/.cache/docanalyzer/models/`

## 🔧 Managing Models

### View Model Information

Click the **"Info"** button on any downloaded model to see:
- Download date
- Actual size on disk
- Model ID
- Category

### Unload a Model

If you need to free up memory:
1. Click **"Unload Model"**
2. Model files stay on disk
3. Re-load anytime with **"Load Model"**

### Delete a Model

To free up disk space:
1. Click **"Delete"** on the model
2. Confirm deletion
3. Model files are permanently removed
4. Can re-download anytime

### Switch Models

To use a different model:
1. Unload the current model (if loaded)
2. Load the desired model
3. All future queries use the new model

## 📊 Model Comparison

### Performance

| Model | Speed | Accuracy | RAM Usage |
|-------|-------|----------|-----------|
| Docling 258M | ⚡⚡⚡ | ⭐⭐⭐⭐ | 2-3GB |
| 350M | ⚡⚡⚡ | ⭐⭐⭐ | 2-3GB |
| 1B | ⚡⚡ | ⭐⭐⭐⭐ | 4-6GB |
| 3B | ⚡ | ⭐⭐⭐⭐⭐ | 8-12GB |

### Use Cases

**Granite Docling 258M**:
- Document summarization
- Information extraction
- Table data extraction
- Invoice/receipt processing
- Contract analysis

**Larger Models (1B-3B)**:
- Complex reasoning
- Multi-document analysis
- Detailed explanations
- Custom formatting
- Advanced queries

## 🆚 Local vs API Models

| Feature | Local Models | API Models |
|---------|-------------|------------|
| Cost | Free | Pay per use |
| Privacy | Complete | Data sent to cloud |
| Speed | Fast (no network) | Network dependent |
| Setup | Download required | API key required |
| Internet | Not needed | Required |
| Model Updates | Manual | Automatic |
| Disk Space | ~1-6GB per model | None |

## 💡 Tips & Best Practices

### Choosing a Model

1. **Start small**: Try Docling 258M first
2. **Test it**: See if it meets your needs
3. **Upgrade if needed**: Download larger models only if necessary

### Performance Optimization

1. **Load once**: Keep the model loaded between queries
2. **Batch queries**: Process multiple documents in one session
3. **Close other apps**: Free up RAM for the model
4. **Use GPU**: If available, enables much faster processing

### Troubleshooting

**Model won't download**:
- Check internet connection
- Ensure sufficient disk space
- Check firewall settings for Hugging Face

**Out of memory error**:
- Close other applications
- Try a smaller model
- Unload and reload the model
- Restart the application

**Slow inference**:
- Ensure model is fully loaded (check status)
- Close background applications
- Consider GPU acceleration
- Try a smaller model

**Model won't load**:
- Check available RAM
- Verify download completed successfully
- Try deleting and re-downloading
- Check logs for error details

## 🔄 Switching Between Local and API

You can switch between local models and API at any time:

### Switch to Local:
1. Settings → AI Configuration
2. Check "Use Local Model"
3. Download and load a model
4. Start analyzing!

### Switch to API:
1. Settings → AI Configuration
2. Uncheck "Use Local Model"
3. Configure API key in .env file
4. Restart application

## 🌐 Model Sources

All models are sourced from Hugging Face:
- **Organization**: [ibm-granite](https://huggingface.co/ibm-granite)
- **License**: Apache 2.0 (open source)
- **Trust**: Official IBM repositories
- **Updates**: Models updated by IBM regularly

## 🔐 Security & Privacy

### Local Models Advantages:
- Documents never sent over network
- No data logging or tracking
- Complete control over your data
- GDPR/compliance friendly

### What's Sent to Hugging Face:
- **During download**: Model files downloaded (standard HTTP)
- **During inference**: Nothing! All processing is local

## 🚦 Quick Start Checklist

- [ ] Enable "Use Local Model" in Settings
- [ ] Download "Granite Docling 258M"
- [ ] Wait for download to complete
- [ ] Click "Load Model"
- [ ] Import a document
- [ ] Ask a question
- [ ] Verify "Local Model" in sources
- [ ] Enjoy private, offline AI!

## 📚 Additional Resources

- [Hugging Face Hub](https://huggingface.co/ibm-granite)
- [Granite Models Documentation](https://github.com/ibm-granite)
- [Transformers Library](https://huggingface.co/docs/transformers/)
- [PyTorch Documentation](https://pytorch.org/docs/)

## 🆘 Getting Help

If you encounter issues:

1. Check the **Info** button on your model
2. Review logs in application data directory
3. Try a different model
4. Check system requirements
5. Open an issue on GitHub

---

**Happy analyzing with local AI!** 🎉

No internet, no API keys, no problem! 🚀
