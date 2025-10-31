const { ipcMain, dialog } = require('electron');
const { importDocument, deleteDocument, getDocumentList, getDocumentPreview } = require('./file-manager');
const { processQuery, cancelQuery } = require('./python-bridge');
const { exportResult } = require('./export-manager');
const { 
  createSession, 
  loadSession, 
  saveSession, 
  deleteSession,
  getQueryHistory,
  saveFeedback
} = require('./database');
const { getSettings, updateSettings, resetSettings } = require('./settings-manager');
const logger = require('./logger');

function setupIpcHandlers(mainWindow) {
  // Document Operations
  ipcMain.handle('document:import', async (event, filePath, options) => {
    try {
      logger.info('Importing document:', filePath);
      const result = await importDocument(filePath, options);
      return { success: true, data: result };
    } catch (error) {
      logger.error('Document import failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('document:delete', async (event, documentId) => {
    try {
      await deleteDocument(documentId);
      return { success: true };
    } catch (error) {
      logger.error('Document deletion failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('document:getList', async () => {
    try {
      const documents = await getDocumentList();
      return { success: true, data: documents };
    } catch (error) {
      logger.error('Failed to get document list:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('document:getPreview', async (event, documentId) => {
    try {
      const preview = await getDocumentPreview(documentId);
      return { success: true, data: preview };
    } catch (error) {
      logger.error('Failed to get document preview:', error);
      return { success: false, error: error.message };
    }
  });

  // Analysis Operations
  ipcMain.handle('analysis:query', async (event, documentId, query, outputFormat) => {
    try {
      logger.info('Processing query:', query);
      const result = await processQuery(documentId, query, outputFormat);
      return { success: true, data: result };
    } catch (error) {
      logger.error('Query processing failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('analysis:cancel', async () => {
    try {
      await cancelQuery();
      return { success: true };
    } catch (error) {
      logger.error('Failed to cancel query:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('analysis:getHistory', async (event, documentId) => {
    try {
      const history = await getQueryHistory(documentId);
      return { success: true, data: history };
    } catch (error) {
      logger.error('Failed to get query history:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('analysis:feedback', async (event, queryId, rating) => {
    try {
      await saveFeedback(queryId, rating);
      return { success: true };
    } catch (error) {
      logger.error('Failed to save feedback:', error);
      return { success: false, error: error.message };
    }
  });

  // Export Operations
  ipcMain.handle('export:result', async (event, queryId, format, destination) => {
    try {
      const filePath = await exportResult(queryId, format, destination);
      return { success: true, filePath };
    } catch (error) {
      logger.error('Export failed:', error);
      return { success: false, error: error.message };
    }
  });

  // Session Operations
  ipcMain.handle('session:create', async (event, name) => {
    try {
      const session = await createSession(name);
      return { success: true, data: session };
    } catch (error) {
      logger.error('Failed to create session:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('session:load', async (event, sessionId) => {
    try {
      const session = await loadSession(sessionId);
      return { success: true, data: session };
    } catch (error) {
      logger.error('Failed to load session:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('session:save', async (event, sessionData) => {
    try {
      await saveSession(sessionData);
      return { success: true };
    } catch (error) {
      logger.error('Failed to save session:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('session:delete', async (event, sessionId) => {
    try {
      await deleteSession(sessionId);
      return { success: true };
    } catch (error) {
      logger.error('Failed to delete session:', error);
      return { success: false, error: error.message };
    }
  });

  // Settings Operations
  ipcMain.handle('settings:get', async () => {
    try {
      const settings = await getSettings();
      return { success: true, data: settings };
    } catch (error) {
      logger.error('Failed to get settings:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settings:update', async (event, settings) => {
    try {
      await updateSettings(settings);
      return { success: true };
    } catch (error) {
      logger.error('Failed to update settings:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settings:reset', async () => {
    try {
      await resetSettings();
      return { success: true };
    } catch (error) {
      logger.error('Failed to reset settings:', error);
      return { success: false, error: error.message };
    }
  });

  // File Dialog
  ipcMain.handle('dialog:openFile', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'docx', 'xlsx', 'txt'] },
        { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'tiff', 'bmp'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
      return { success: true, filePath: result.filePaths[0] };
    }
    return { success: false };
  });

  ipcMain.handle('dialog:openFiles', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'docx', 'xlsx', 'txt'] },
        { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'tiff', 'bmp'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
      return { success: true, filePaths: result.filePaths };
    }
    return { success: false };
  });

  // Model Management Operations
  const {
    listModels,
    downloadModel,
    deleteModel,
    loadModel,
    unloadModel,
    getModelInfo
  } = require('./python-bridge');

  ipcMain.handle('model:list', async () => {
    try {
      const models = await listModels();
      return { success: true, data: models };
    } catch (error) {
      logger.error('Failed to list models:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('model:download', async (event, modelKey) => {
    try {
      logger.info('Starting model download:', modelKey);
      
      const result = await downloadModel(modelKey, (progress) => {
        // Send progress updates to renderer
        mainWindow.webContents.send('model:download:progress', {
          modelKey,
          ...progress
        });
      });
      
      return { success: true, data: result };
    } catch (error) {
      logger.error('Model download failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('model:delete', async (event, modelKey) => {
    try {
      const result = await deleteModel(modelKey);
      return { success: true, data: result };
    } catch (error) {
      logger.error('Model deletion failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('model:load', async (event, modelKey) => {
    try {
      logger.info('Loading model:', modelKey);
      const result = await loadModel(modelKey);
      return { success: true, data: result };
    } catch (error) {
      logger.error('Model loading failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('model:unload', async () => {
    try {
      const result = await unloadModel();
      return { success: true, data: result };
    } catch (error) {
      logger.error('Model unloading failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('model:info', async (event, modelKey) => {
    try {
      const info = await getModelInfo(modelKey);
      return { success: true, data: info };
    } catch (error) {
      logger.error('Failed to get model info:', error);
      return { success: false, error: error.message };
    }
  });

  logger.info('IPC handlers setup complete');
}

module.exports = {
  setupIpcHandlers
};
