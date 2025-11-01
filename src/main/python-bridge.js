const { spawn } = require('child_process');
const path = require('path');
const { app } = require('electron');
const { getDocumentFromDb } = require('./database');
const { saveQueryToDb, updateDocumentMetadata } = require('./database');
const logger = require('./logger');

let pythonProcess = null;
let currentQueryId = null;

// Get Python executable path
function getPythonPath() {
  // Use virtual environment if it exists
  const venvPath = 'C:\\docenv\\Scripts\\python.exe';
  const fs = require('fs');
  if (fs.existsSync(venvPath)) {
    return venvPath;
  }
  return process.env.PYTHON_PATH || 'python3.13' || 'python3' || 'python';
}

// Get Python script path
function getPythonScriptPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'python', 'main.py');
  }
  return path.join(__dirname, '../python/main.py');
}

// Start Python worker process
function startPythonWorker() {
  if (pythonProcess) {
    return pythonProcess;
  }

  const pythonPath = getPythonPath();
  const scriptPath = getPythonScriptPath();

  logger.info('Starting Python worker:', pythonPath, scriptPath);

  pythonProcess = spawn(pythonPath, [scriptPath], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  pythonProcess.stdout.on('data', (data) => {
    logger.debug('Python stdout:', data.toString());
  });

  pythonProcess.stderr.on('data', (data) => {
    logger.error('Python stderr:', data.toString());
  });

  pythonProcess.on('close', (code) => {
    logger.info('Python process exited with code:', code);
    pythonProcess = null;
  });

  pythonProcess.on('error', (error) => {
    logger.error('Python process error:', error);
    pythonProcess = null;
  });

  return pythonProcess;
}

// Send request to Python worker
function sendToPython(data) {
  return new Promise((resolve, reject) => {
    const worker = startPythonWorker();
    
    if (!worker) {
      return reject(new Error('Failed to start Python worker'));
    }

    const requestId = Date.now().toString();
    const request = { ...data, requestId };
    
    let responseData = '';

    const dataHandler = (chunk) => {
      responseData += chunk.toString();
      
      // Try to parse complete JSON responses
      try {
        const lines = responseData.split('\n');
        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim();
          if (line) {
            // Check if line starts with { to be valid JSON
            if (line.startsWith('{')) {
              try {
                const response = JSON.parse(line);
                if (response.requestId === requestId) {
                  worker.stdout.removeListener('data', dataHandler);
                  logger.info('Response matched! RequestId:', requestId);
                  
                  if (response.success) {
                    resolve(response.data);
                  } else {
                    reject(new Error(response.error || 'Python worker error'));
                  }
                  return;
                }
              } catch (parseError) {
                // Invalid JSON, skip this line
                logger.error('Failed to parse JSON from Python:', line.substring(0, 200));
              }
            }
          }
        }
        responseData = lines[lines.length - 1];
      } catch (error) {
        // Not complete JSON yet, keep accumulating
      }
    };

    worker.stdout.on('data', dataHandler);

    // Send request
    worker.stdin.write(JSON.stringify(request) + '\n');

    // Timeout after 60 minutes (vision-language models on CPU are EXTREMELY slow)
    setTimeout(() => {
      worker.stdout.removeListener('data', dataHandler);
      reject(new Error('Python worker timeout'));
    }, 3600000);
  });
}

// Parse document using Docling
async function parseDocument(documentId, options = {}) {
  try {
    const document = await getDocumentFromDb(documentId);
    
    if (!document) {
      throw new Error('Document not found');
    }

    logger.info('Parsing document:', documentId);

    const result = await sendToPython({
      action: 'parse_document',
      file_path: document.filepath,
      options: {
        enable_ocr: options.enableOCR !== false,
        extract_tables: options.extractTables !== false,
        extract_images: options.extractImages || false
      }
    });

    // Update document metadata
    await updateDocumentMetadata(documentId, {
      content: result.content,
      pageCount: result.page_count || 0,
      parsed: true,
      parsedAt: new Date()
    });

    logger.info('Document parsed successfully:', documentId);
    return result;
  } catch (error) {
    logger.error('Failed to parse document:', error);
    throw error;
  }
}

// Process query using IBM Granite AI
async function processQuery(documentId, query, outputFormat = 'text') {
  try {
    const document = await getDocumentFromDb(documentId);
    
    if (!document) {
      throw new Error('Document not found');
    }

    // Parse document if not already parsed
    if (!document.metadata.parsed) {
      logger.info('Document not parsed yet - parsing now...');
      await parseDocument(documentId);
      logger.info('Parsing complete - reloading document...');
      // Reload document with updated metadata
      const updatedDoc = await getDocumentFromDb(documentId);
      document.metadata = updatedDoc.metadata;
      logger.info('Document reloaded - proceeding with AI query...');
    }

    logger.info('Processing query for document:', documentId);

    // Get current settings for AI configuration
    const { getSettings } = require('./settings-manager');
    const settings = await getSettings();
    const aiSettings = settings?.ai || {};

    const startTime = Date.now();

    const result = await sendToPython({
      action: 'process_query',
      document_content: document.metadata.content,
      document_filepath: document.filepath,  // Add file path for vision-language models
      query: query,
      output_format: outputFormat,
      model_config: {
        model: aiSettings.model || process.env.AI_MODEL || 'granite-13b-chat',
        temperature: aiSettings.temperature || 0.7,
        max_tokens: aiSettings.maxTokens || 500,
        use_local_model: aiSettings.useLocalModel !== undefined ? aiSettings.useLocalModel : true,
        local_model_key: aiSettings.localModelKey || 'granite-docling-258m'
      }
    });

    const processingTime = Date.now() - startTime;

    // Save query to database
    const queryData = {
      documentId,
      query,
      timestamp: new Date(),
      processingTime,
      result: result,
      outputFormat,
      exported: false,
      feedback: null
    };

    const queryId = await saveQueryToDb(queryData);
    currentQueryId = queryId;

    logger.info('Query processed successfully:', queryId);

    return {
      queryId,
      answer: result.answer,
      confidence: result.confidence,
      sources: result.sources,
      processingTime,
      data: result.data
    };
  } catch (error) {
    logger.error('Failed to process query:', error);
    throw error;
  }
}

// Cancel ongoing query
async function cancelQuery() {
  if (pythonProcess) {
    logger.info('Cancelling Python process');
    pythonProcess.kill();
    pythonProcess = null;
    currentQueryId = null;
  }
}

// List available models
async function listModels() {
  try {
    logger.info('Listing available models');
    const result = await sendToPython({
      action: 'list_models'
    });
    return result.models;
  } catch (error) {
    logger.error('Failed to list models:', error);
    throw error;
  }
}

// Download a model
async function downloadModel(modelKey, progressCallback) {
  try {
    logger.info('Downloading model:', modelKey);
    
    return new Promise((resolve, reject) => {
      const worker = startPythonWorker();
      
      if (!worker) {
        return reject(new Error('Failed to start Python worker'));
      }

      const requestId = Date.now().toString();
      const request = {
        action: 'download_model',
        model_key: modelKey,
        requestId
      };
      
      let responseData = '';
      const responses = [];

      const dataHandler = (chunk) => {
        responseData += chunk.toString();
        
        // Try to parse complete JSON responses
        try {
          const lines = responseData.split('\n');
          for (let i = 0; i < lines.length - 1; i++) {
            const line = lines[i].trim();
            if (line) {
              const response = JSON.parse(line);
              if (response.requestId === requestId) {
                // Check if this is a progress update or final result
                if (response.success && response.data && response.data.type === 'progress') {
                  // Progress update
                  if (progressCallback) {
                    progressCallback(response.data.progress);
                  }
                } else {
                  // Final response
                  worker.stdout.removeListener('data', dataHandler);
                  
                  if (response.success) {
                    resolve(response.data);
                  } else {
                    reject(new Error(response.error || 'Model download failed'));
                  }
                  return;
                }
              }
            }
          }
          responseData = lines[lines.length - 1];
        } catch (error) {
          // Not complete JSON yet, keep accumulating
        }
      };

      worker.stdout.on('data', dataHandler);

      // Send request
      worker.stdin.write(JSON.stringify(request) + '\n');

      // Timeout after 30 minutes (model downloads can take a while)
      setTimeout(() => {
        worker.stdout.removeListener('data', dataHandler);
        reject(new Error('Model download timeout'));
      }, 1800000);
    });
  } catch (error) {
    logger.error('Failed to download model:', error);
    throw error;
  }
}

// Delete a model
async function deleteModel(modelKey) {
  try {
    logger.info('Deleting model:', modelKey);
    const result = await sendToPython({
      action: 'delete_model',
      model_key: modelKey
    });
    return result;
  } catch (error) {
    logger.error('Failed to delete model:', error);
    throw error;
  }
}

// Load a model into memory
async function loadModel(modelKey) {
  try {
    logger.info('Loading model:', modelKey);
    const result = await sendToPython({
      action: 'load_model',
      model_key: modelKey
    });
    return result;
  } catch (error) {
    logger.error('Failed to load model:', error);
    throw error;
  }
}

// Unload the current model
async function unloadModel() {
  try {
    logger.info('Unloading model');
    const result = await sendToPython({
      action: 'unload_model'
    });
    return result;
  } catch (error) {
    logger.error('Failed to unload model:', error);
    throw error;
  }
}

// Get model information
async function getModelInfo(modelKey) {
  try {
    logger.info('Getting model info:', modelKey);
    const result = await sendToPython({
      action: 'get_model_info',
      model_key: modelKey
    });
    return result;
  } catch (error) {
    logger.error('Failed to get model info:', error);
    throw error;
  }
}

// Cleanup on app exit
function cleanup() {
  if (pythonProcess) {
    pythonProcess.kill();
    pythonProcess = null;
  }
}

module.exports = {
  parseDocument,
  processQuery,
  cancelQuery,
  listModels,
  downloadModel,
  deleteModel,
  loadModel,
  unloadModel,
  getModelInfo,
  cleanup
};
