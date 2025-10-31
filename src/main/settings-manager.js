const Store = require('electron-store');
const logger = require('./logger');

const store = new Store({
  name: 'settings',
  defaults: {
    app: {
      theme: 'light',
      language: 'en',
      firstRun: true
    },
    ai: {
      model: 'granite-13b-chat',
      temperature: 0.3,
      maxTokens: 500,
      localInference: true
    },
    documents: {
      maxFileSize: 104857600, // 100MB
      autoCleanup: true,
      retentionDays: 30
    },
    processing: {
      enableOCR: true,
      ocrLanguage: 'eng',
      extractTables: true,
      extractImages: false,
      parallelProcessing: true
    },
    export: {
      defaultFormat: 'csv',
      includeMetadata: true,
      compression: false
    },
    ui: {
      defaultView: 'analysis',
      showTutorial: true,
      panelLayout: 'three-column',
      fontSize: 'medium'
    }
  }
});

async function getSettings() {
  try {
    return store.store;
  } catch (error) {
    logger.error('Failed to get settings:', error);
    throw error;
  }
}

async function updateSettings(newSettings) {
  try {
    // Merge with existing settings
    const currentSettings = store.store;
    const mergedSettings = { ...currentSettings, ...newSettings };
    
    store.store = mergedSettings;
    logger.info('Settings updated');
  } catch (error) {
    logger.error('Failed to update settings:', error);
    throw error;
  }
}

async function resetSettings() {
  try {
    store.clear();
    logger.info('Settings reset to defaults');
  } catch (error) {
    logger.error('Failed to reset settings:', error);
    throw error;
  }
}

module.exports = {
  getSettings,
  updateSettings,
  resetSettings
};
