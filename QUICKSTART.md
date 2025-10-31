# 🚀 Quick Start Guide

Get DocAnalyzer AI running in 5 minutes!

## Step 1: Install Dependencies (2 minutes)

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies
pip install -r src/python/requirements.txt
```

## Step 2: Start Development Server (30 seconds)

```bash
npm run dev
```

The application will launch automatically!

## Step 3: Download Your First AI Model (3 minutes)

**No API key needed!** Use local AI models:

1. Launch the application
2. Click **"Settings"** in the navigation
3. In **AI Configuration**, ensure **"Use Local Model"** is checked
4. Click **"Manage Models"** button
5. Find **"Granite Docling 258M"** (Recommended)
6. Click **"Download"** and wait (~1GB download)
7. Once downloaded, click **"Load Model"**

✅ You're ready to analyze documents offline!

## Step 4: Try It Out! (2 minutes)

### Import a Sample Document
1. Click **"Analysis"** in the navigation
2. Click **"Import Document"** button
3. Navigate to `resources/sample-docs/`
4. Select `sample-invoice.txt` or `sample-report.txt`

### Ask a Question
1. Select the imported document from the library
2. In the query box, type: **"Summarize this document"**
3. Select output format: **"Text"**
4. Click **"Ask"** or press **Ctrl+Enter**

### View Results
- See the AI-generated answer (from your local model!)
- Check confidence score
- View extracted data
- Export results if needed

## That's It! 🎉

You're now running DocAnalyzer AI!

---

## Local Models vs Cloud API

### 🎯 Local Models (Recommended - Default)
- ✅ **No API key or account needed**
- ✅ **Works completely offline** (after initial download)
- ✅ **100% privacy** - data never leaves your machine
- ✅ **No usage costs**
- ✅ **GPU acceleration** when available
- ✅ **Specialized Docling models** for documents

**Available Models:**
- **Granite Docling 258M** (Recommended) - ~1GB, document-optimized
- **Granite 4.0 350M** - ~1.4GB, lightweight
- **Granite 4.0 H-1B** - ~4GB, balanced performance

See [MODELS.md](./MODELS.md) for the complete guide.

### ☁️ Cloud API (Optional Alternative)

Want to use IBM's cloud API instead?

1. Visit [IBM watsonx.ai](https://www.ibm.com/watsonx)
2. Create an account and generate API key
3. Configure environment:
```bash
cp .env.example .env
# Edit .env and add:
IBM_GRANITE_API_KEY=your_actual_api_key_here
IBM_GRANITE_PROJECT_ID=your_project_id_here
```
4. In Settings → AI Configuration, uncheck **"Use Local Model"**
5. Restart: `npm run dev`

### 🧪 Mock Mode (Development Fallback)
- Automatic fallback if no model or API key
- Generates sample responses for testing
- Perfect for UI development

---

## Quick Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm run build:renderer   # Build frontend only

# Testing
npm test                 # Run all tests
npm run test:unit        # Unit tests only
npm run test:e2e         # E2E tests

# Production
npm run build:dist       # Build for current OS
npm run build:win        # Build for Windows
npm run build:mac        # Build for macOS
npm run build:linux      # Build for Linux
```

---

## Troubleshooting

### "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Python import errors
```bash
pip install --upgrade -r src/python/requirements.txt
```

### Port already in use
- Kill process on port 5173 or 3000
- Or change port in `vite.config.js`

### Application won't start
1. Check Node.js version: `node --version` (need 18+)
2. Check Python version: `python --version` (need 3.10+)
3. Check logs in console

---

## Next Steps

1. **Explore Features**: Try different document types and queries
2. **Read Documentation**: Check README.md for detailed info
3. **Run Tests**: `npm test` to verify everything works
4. **Customize**: Modify components in `src/renderer/src/`
5. **Build**: Create production builds with `npm run build:dist`

---

## Sample Queries to Try

With **sample-invoice.txt**:
- "What is the total amount due?"
- "Extract all line items into a table"
- "When is the payment due?"

With **sample-report.txt**:
- "Summarize the key findings"
- "What was the revenue growth?"
- "Extract all financial metrics into a table"

With **sample-data.csv**:
- "Calculate the average profit"
- "Which month had the highest revenue?"
- "Create a summary of the trends"

---

## Help & Resources

- 🤖 **Local AI Models Guide**: See MODELS.md
- 📖 **Full Documentation**: See README.md
- 🔧 **Build Guide**: See BUILD.md
- 🧪 **Testing Guide**: See tests/README.md
- 📊 **Project Status**: See PROJECT_STATUS.md
- 🎨 **Design Docs**: See docs/design.txt
- ⚙️ **Technical Specs**: See docs/technical.txt

---

## Development Tips

1. **Hot Reload**: Changes auto-refresh in dev mode
2. **DevTools**: Press F12 for Chrome DevTools
3. **Vue DevTools**: Install browser extension for debugging
4. **Console Logs**: Check for errors and debug info
5. **Network Tab**: Monitor IPC communication

---

**Enjoy building with DocAnalyzer AI! 🚀**

Need help? Check the documentation or open an issue!
