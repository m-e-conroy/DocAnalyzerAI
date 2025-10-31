# Testing Guide for Local Models Implementation

## Overview

This guide provides step-by-step instructions for testing the local AI models feature in DocAnalyzer AI.

## Prerequisites

Before testing, ensure you have:
- Node.js 18.x or higher
- Python 3.10 or higher  
- At least 8GB RAM
- At least 5GB free disk space
- Stable internet connection (for model downloads)

## Setup

### 1. Install Dependencies

```bash
# Install Node.js dependencies
cd "/c/Users/mconroy/Documents/Projects/Document Analysis"
npm install

# Install Python dependencies
cd src/python
pip install -r requirements.txt
cd ../..
```

### 2. Start the Application

```bash
npm run dev
```

The application should launch automatically. If not, wait for the Vite dev server to start (http://localhost:5173) and Electron will launch.

## Test Plan

### Phase 1: UI Component Tests

#### Test 1.1: Model Manager Component
**Location:** Settings → AI Configuration → Manage Models

✅ **Expected Results:**
- Model Manager displays 6 available Granite models
- Each model card shows:
  - Model name
  - Description
  - Size
  - Category
  - Recommended badge (for Docling 258M)
  - Download button (if not downloaded)
- Storage stats display:
  - Downloaded Models count (initially 0)
  - Total Cache Size (initially 0 MB)
  - Model in Memory status (initially No)
- Models directory path shown: `~/.cache/docanalyzer/models`
- Refresh button is clickable

**Steps:**
1. Launch application
2. Click "Settings" in navigation
3. Scroll to "AI Configuration" section
4. Verify "Use Local Model" checkbox is checked by default
5. Click "Manage Models" button
6. Verify all UI elements are present

#### Test 1.2: Model Switcher Component
**Location:** Analysis View → Query Interface (top section)

✅ **Expected Results:**
- Model selector dropdown displays
- Shows "Select AI Model" placeholder
- Displays all 6 models with status tags:
  - "Not Downloaded" (warning tag) for models not yet downloaded
  - "Ready" (info tag) for downloaded models
  - "Active" (success tag) for currently loaded model
- "Load Model" button appears when different model selected
- Info icon with tooltip when local models disabled

**Steps:**
1. Navigate to Analysis view
2. Verify model switcher appears above query input
3. Click dropdown to see all models
4. Verify status tags are correct

### Phase 2: Model Download Tests

#### Test 2.1: Download Granite Docling 258M (Recommended)
**Duration:** ~2-5 minutes (depends on connection speed)
**Size:** ~1GB

**Steps:**
1. Go to Settings → AI Configuration → Manage Models
2. Find "Granite Docling 258M" card (should have "Recommended" badge)
3. Click "Download Model" button
4. **Verify download progress:**
   - Progress bar appears
   - Progress message updates
   - Download completes successfully
5. **Verify post-download state:**
   - "Downloaded" badge appears on model card
   - "Load Model" button replaces "Download" button
   - "Delete" and "Info" buttons appear
   - Downloaded Models count increases to 1
   - Total Cache Size shows ~1 GB

✅ **Expected Result:** Model downloads successfully, UI updates correctly

⚠️ **Troubleshooting:**
- If download fails: Check internet connection
- If progress stalls: Wait 2-3 minutes, it may be downloading large files
- If error occurs: Check console logs for details

#### Test 2.2: View Model Information
**Steps:**
1. Click "Info" button on downloaded model
2. Dialog appears showing:
   - Model name
   - Model ID (Hugging Face repository)
   - Size
   - Category
   - Status (Downloaded)
   - Download date and time
   - Actual size on disk
   - Full description

✅ **Expected Result:** All information displays correctly

### Phase 3: Model Loading Tests

#### Test 3.1: Load Model into Memory
**Duration:** ~10-30 seconds (cold start)

**Steps:**
1. After downloading model, click "Load Model" button
2. **Verify loading state:**
   - Button shows loading spinner
   - Button text changes to indicate loading
3. **Verify success:**
   - Success message: "[Model Name] loaded successfully!"
   - "Loaded" badge appears on model card
   - "Unload Model" button replaces "Load Model"
   - Model in Memory stat changes to "Yes"
   - Console shows device info (CPU or CUDA)

✅ **Expected Result:** 
- Model loads successfully
- If GPU available: Console shows "cuda" device
- If no GPU: Console shows "cpu" device

**GPU Test (if CUDA available):**
- Check console output for: "Using device: cuda"
- Loading should be faster with GPU
- Inference will be 5-10x faster

#### Test 3.2: Unload Model
**Steps:**
1. Click "Unload Model" button
2. **Verify:**
   - Success message appears
   - "Loaded" badge disappears
   - "Load Model" button appears
   - Model in Memory changes to "No"

✅ **Expected Result:** Model unloads successfully, memory freed

### Phase 4: Model Inference Tests

#### Test 4.1: Query with Local Model
**Prerequisites:** Model must be loaded (Test 3.1)

**Steps:**
1. Navigate to Analysis view
2. Import a sample document:
   - Click "Import Document"
   - Select `resources/sample-docs/sample-invoice.txt`
3. In query interface, verify:
   - Model switcher shows loaded model as "Active"
4. Type query: "Summarize this document"
5. Select output format: "Text"
6. Click "Analyze" or press Ctrl+Enter
7. **Verify processing:**
   - "Analyzing..." shows on button
   - Loading state active
8. **Verify result:**
   - Result appears in Results Panel
   - Response is coherent summary
   - Confidence score displayed
   - Processing time shown

✅ **Expected Result:** 
- Query processes successfully using local model
- Response quality is good
- Processing time: 2-10 seconds (depending on GPU/CPU)

**Performance Benchmarks:**
- **With GPU (CUDA):** 1-3 seconds
- **With CPU:** 5-15 seconds
- **First query** may take longer (model warmup)

#### Test 4.2: Multiple Queries
**Steps:**
1. Submit 3-5 different queries:
   - "What is the total amount?"
   - "Extract all dates"
   - "List all line items"
2. **Verify:**
   - Each query processes successfully
   - Responses are relevant
   - Performance is consistent
   - No memory leaks (check Task Manager)

✅ **Expected Result:** All queries work, no performance degradation

#### Test 4.3: Different Output Formats
**Steps:**
1. Test each output format:
   - **Text:** "Summarize the document"
   - **Table:** "Extract all line items into a table"
   - **Chart:** "Show revenue by month"
   - **JSON:** "Extract all data as JSON"
2. **Verify:** Each format renders correctly

✅ **Expected Result:** All output formats work with local model

### Phase 5: Model Switcher Tests

#### Test 5.1: Switch Between Models
**Prerequisites:** Download 2 different models

**Steps:**
1. Download second model (e.g., Granite 4.0 350M)
2. Wait for download to complete
3. In Analysis view, use Model Switcher:
   - Click model dropdown
   - Select different model
   - Click "Load Model" button
4. **Verify:**
   - Previous model unloads
   - New model loads
   - Success message appears
   - Model switcher shows new model as "Active"
5. Run a query to test new model

✅ **Expected Result:** Model switches successfully, queries work

### Phase 6: Model Management Tests

#### Test 6.1: Delete Single Model
**Steps:**
1. Go to Model Manager
2. Click "Delete" on a downloaded model
3. **Verify confirmation dialog:**
   - Warning message explains deletion
   - "Delete" and "Cancel" buttons present
4. Click "Delete"
5. **Verify:**
   - Success message appears
   - Model card returns to "not downloaded" state
   - "Download" button appears
   - Downloaded count decreases
   - Total cache size decreases

✅ **Expected Result:** Model deletes successfully

#### Test 6.2: Clear All Cache
**Prerequisites:** Have 2+ models downloaded

**Steps:**
1. Click "Clear All Cache" button in storage info
2. **Verify dialog:**
   - Shows count of models to delete
   - Shows total size to free
   - Warning about permanent deletion
3. Click "Delete All"
4. **Verify:**
   - All models deleted
   - All model cards show "Download" button
   - Downloaded count = 0
   - Total cache size = 0 MB
   - Success message appears

✅ **Expected Result:** All models cleared, cache empty

### Phase 7: Settings Integration Tests

#### Test 7.1: Local Model vs API Mode
**Steps:**
1. In Settings, verify "Use Local Model" is checked
2. Download and load a model
3. Submit a query in Analysis view
4. **Verify:** Query uses local model (check console logs)
5. Return to Settings
6. **Uncheck "Use Local Model"**
7. **Verify:**
   - Model Manager disappears
   - API model selector appears
8. Submit another query
9. **Verify:** Falls back to Mock mode (no API key)

✅ **Expected Result:** Switching modes works correctly

#### Test 7.2: Settings Persistence
**Steps:**
1. Download and load a model
2. Set specific model in Model Switcher
3. Close application completely
4. Reopen application
5. **Verify:**
   - "Use Local Model" still checked
   - Selected model remembered
   - Downloaded models still present
   - Need to reload model into memory

✅ **Expected Result:** Settings and downloads persist

### Phase 8: Error Handling Tests

#### Test 8.1: No Internet Connection
**Steps:**
1. Disable internet connection
2. Try to download a model
3. **Verify:** Appropriate error message appears

✅ **Expected Result:** Clear error message, doesn't crash

#### Test 8.2: Insufficient Disk Space
**Note:** This test is destructive, skip if concerned

**Steps:**
1. Fill disk until <1GB free
2. Try to download large model
3. **Verify:** Error message about disk space

✅ **Expected Result:** Graceful error handling

#### Test 8.3: Query Without Loaded Model
**Steps:**
1. Ensure no model is loaded (unload if needed)
2. Keep "Use Local Model" checked
3. Try to submit a query
4. **Verify:** Error message or falls back to API/Mock

✅ **Expected Result:** Doesn't crash, shows helpful message

### Phase 9: Performance Tests

#### Test 9.1: Memory Usage
**Tools:** Task Manager (Windows) / Activity Monitor (Mac)

**Steps:**
1. Note baseline memory usage
2. Load Docling 258M model
3. Check memory increase (~2-4GB expected)
4. Submit 10 queries
5. **Verify:** Memory stays stable
6. Unload model
7. **Verify:** Memory decreases back near baseline

✅ **Expected Result:** No memory leaks, stable performance

#### Test 9.2: CPU/GPU Usage
**Steps:**
1. Monitor CPU/GPU usage during query
2. **With GPU:** Should see GPU spike
3. **Without GPU:** Should see CPU spike
4. After query completes, usage returns to normal

✅ **Expected Result:** Efficient resource utilization

### Phase 10: Documentation Tests

#### Test 10.1: MODELS.md Guide
**Steps:**
1. Open `MODELS.md`
2. Follow the "Getting Started" steps
3. **Verify:** All instructions are accurate and clear

✅ **Expected Result:** User can successfully download and use models

#### Test 10.2: QUICKSTART.md Guide
**Steps:**
1. Pretend you're a new user
2. Follow QUICKSTART.md from beginning
3. **Verify:** All steps work correctly

✅ **Expected Result:** New user can get started without issues

## Test Results Checklist

### Critical Tests (Must Pass)
- [ ] Model Manager UI displays correctly
- [ ] Model download completes successfully
- [ ] Model loads into memory
- [ ] Query processes with local model
- [ ] Model switcher works
- [ ] Settings persist after restart

### Important Tests (Should Pass)
- [ ] Multiple models can be managed
- [ ] Model deletion works
- [ ] Clear all cache works
- [ ] Error handling is graceful
- [ ] No memory leaks
- [ ] GPU acceleration works (if available)

### Nice-to-Have Tests (Optional)
- [ ] All output formats work
- [ ] Performance benchmarks met
- [ ] Documentation is accurate
- [ ] Model switching is fast

## Known Issues / Limitations

1. **First query is slower** - Model warmup takes 5-10 seconds
2. **Large models need more RAM** - 16GB recommended for 1B+ models
3. **Download resume not supported** - Must re-download if interrupted
4. **One model loaded at a time** - Memory efficiency trade-off

## Performance Expectations

### Granite Docling 258M (Recommended)
- Download: 2-5 minutes (1GB)
- Load time: 10-30 seconds
- Query time: 
  - GPU: 1-3 seconds
  - CPU: 5-15 seconds
- RAM usage: 2-4GB

### Granite 4.0 H-1B
- Download: 8-15 minutes (4GB)
- Load time: 30-60 seconds
- Query time:
  - GPU: 2-5 seconds
  - CPU: 15-30 seconds
- RAM usage: 6-8GB

## Reporting Issues

If you encounter any issues during testing:

1. **Check console logs** (F12 in Electron window)
2. **Check Python logs** (terminal where npm run dev started)
3. **Note the exact error message**
4. **Document reproduction steps**
5. **Include system specs:**
   - OS version
   - RAM amount
   - GPU (if any)
   - Python version
   - Node.js version

## Success Criteria

The implementation is considered successful if:

✅ Users can download models without API keys
✅ Models load and run locally
✅ Query processing works correctly
✅ Performance is acceptable (queries complete in <30s)
✅ UI is intuitive and responsive
✅ No critical bugs or crashes
✅ Documentation is clear and accurate

## Next Steps After Testing

Once testing is complete and issues are resolved:

1. Update version number to 1.1.0 (local models feature)
2. Create release notes
3. Build production packages
4. Test production builds on each platform
5. Deploy and announce the new feature

## Additional Resources

- **Models Guide:** `MODELS.md`
- **Quick Start:** `QUICKSTART.md`
- **Build Guide:** `BUILD.md`
- **Implementation Details:** `LOCAL_MODELS_IMPLEMENTATION.md`
