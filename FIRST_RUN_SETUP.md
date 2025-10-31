# First Time Setup Guide

## ⚠️ Python 3.10+ Required

Your current Python version is **3.9.4**, but this application requires **Python 3.10 or higher**.

### Step 1: Install Python 3.10 or Higher

#### Option A: Install from Microsoft Store (Easiest)
1. Open Microsoft Store
2. Search for "Python 3.12"
3. Click "Get" or "Install"
4. Wait for installation to complete

#### Option B: Install from Python.org
1. Visit https://www.python.org/downloads/
2. Download Python 3.12.x (latest stable)
3. Run installer
4. ✅ **IMPORTANT:** Check "Add Python to PATH"
5. Click "Install Now"

### Step 2: Verify Python Installation

After installing, open a new terminal and verify:

```bash
python --version
# Should show: Python 3.12.x or 3.11.x or 3.10.x
```

### Step 3: Install Python Dependencies

Once Python 3.10+ is installed:

```bash
cd "/c/Users/mconroy/Documents/Projects/Document Analysis"
cd src/python
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

This will install all required packages including:
- docling (document processing)
- transformers (AI models)
- torch (PyTorch for AI)
- langchain (AI framework)
- huggingface-hub (model downloads)
- And many more...

**Note:** This installation may take 10-20 minutes and download ~2-3GB of packages.

### Step 4: Create .env File (Optional - for API mode)

If you want to use IBM Granite Cloud API instead of local models:

```bash
cd "/c/Users/mconroy/Documents/Projects/Document Analysis"
cp .env.example .env
# Edit .env and add your IBM Granite API key
```

**Note:** You can skip this if using local models (recommended).

### Step 5: Start the Application

```bash
npm run dev
```

This will:
1. Start Vite dev server (frontend)
2. Launch Electron app (desktop window)

## Current Status

✅ **Node.js dependencies:** Installed
✅ **Vite dev server:** Running on http://localhost:5173
⏳ **Python dependencies:** Waiting for Python 3.10+
⏳ **Electron app:** Will start once Python is ready

## What You Should See

Once everything is running:

1. **Electron window opens** showing DocAnalyzer AI
2. **Navigation menu** with: Analysis, Settings, About
3. **Settings page:** 
   - Go to Settings → AI Configuration
   - "Use Local Model" should be checked
   - Click "Manage Models" to download your first AI model

## Quick Test After Setup

1. **Download a Model:**
   - Settings → AI Configuration → Manage Models
   - Download "Granite Docling 258M" (~1GB, 2-5 minutes)
   - Click "Load Model"

2. **Import Sample Document:**
   - Go to Analysis view
   - Click "Import Document"
   - Select `resources/sample-docs/sample-invoice.txt`

3. **Ask a Question:**
   - Type: "Summarize this document"
   - Click "Analyze"
   - See AI-generated response!

## Troubleshooting

### "Python not found"
- Make sure Python 3.10+ is installed
- Open a **new terminal** after installation
- Check PATH is set correctly

### "wait-on" keeps waiting
- Check if port 5173 is already in use
- Kill any existing Node/Vite processes
- Try `npm run dev` again

### Electron window doesn't open
- Check console for errors
- Try closing and restarting: Ctrl+C, then `npm run dev`

### Python installation fails
- Try with administrator privileges
- Update pip: `python -m pip install --upgrade pip`
- Install one package at a time to identify issues

### Port already in use
```bash
# Kill processes on port 5173
npx kill-port 5173
npm run dev
```

## Next Steps After First Run

1. ✅ Verify application opens
2. ✅ Download your first AI model
3. ✅ Test with sample documents
4. 📖 Read MODELS.md for model details
5. 📖 Read QUICKSTART.md for features
6. 🎯 Start analyzing your own documents!

## Important Notes

- **First model download:** Requires internet, takes 2-5 minutes for 1GB
- **First model load:** Takes 10-30 seconds (one-time per session)
- **First AI query:** May take 5-10 seconds (model warmup)
- **Subsequent queries:** Much faster (1-5 seconds)

## Need Help?

- Check the console output for error messages
- Review logs in the terminal
- Check TESTING_GUIDE.md for detailed test procedures
- Ensure all prerequisites are met (Node 18+, Python 3.10+)

---

**Current Action Required:** Install Python 3.10 or higher, then run steps 3-5 above.
