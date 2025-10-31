const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Document Operations
  importDocument: (filePath, options) => ipcRenderer.invoke('document:import', filePath, options),
  deleteDocument: (documentId) => ipcRenderer.invoke('document:delete', documentId),
  getDocumentList: () => ipcRenderer.invoke('document:getList'),
  getDocumentPreview: (documentId) => ipcRenderer.invoke('document:getPreview', documentId),
  
  // Analysis Operations
  processQuery: (documentId, query, outputFormat) => ipcRenderer.invoke('analysis:query', documentId, query, outputFormat),
  cancelQuery: () => ipcRenderer.invoke('analysis:cancel'),
  getQueryHistory: (documentId) => ipcRenderer.invoke('analysis:getHistory', documentId),
  submitFeedback: (queryId, rating) => ipcRenderer.invoke('analysis:feedback', queryId, rating),
  
  // Export Operations
  exportResult: (queryId, format, destination) => ipcRenderer.invoke('export:result', queryId, format, destination),
  
  // Session Operations
  createSession: (name) => ipcRenderer.invoke('session:create', name),
  loadSession: (sessionId) => ipcRenderer.invoke('session:load', sessionId),
  saveSession: (sessionData) => ipcRenderer.invoke('session:save', sessionData),
  deleteSession: (sessionId) => ipcRenderer.invoke('session:delete', sessionId),
  
  // Settings Operations
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (settings) => ipcRenderer.invoke('settings:update', settings),
  resetSettings: () => ipcRenderer.invoke('settings:reset'),
  
  // Dialog Operations
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  openFilesDialog: () => ipcRenderer.invoke('dialog:openFiles'),
  
  // Model Management Operations
  listModels: () => ipcRenderer.invoke('model:list'),
  downloadModel: (modelKey) => ipcRenderer.invoke('model:download', modelKey),
  deleteModel: (modelKey) => ipcRenderer.invoke('model:delete', modelKey),
  loadModel: (modelKey) => ipcRenderer.invoke('model:load', modelKey),
  unloadModel: () => ipcRenderer.invoke('model:unload'),
  getModelInfo: (modelKey) => ipcRenderer.invoke('model:info', modelKey),
  
  // Listen for model download progress
  onModelDownloadProgress: (callback) => {
    ipcRenderer.on('model:download:progress', (event, data) => callback(data));
  },
  removeModelDownloadProgress: () => {
    ipcRenderer.removeAllListeners('model:download:progress');
  }
});

// Expose a version string
contextBridge.exposeInMainWorld('versions', {
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron
});
