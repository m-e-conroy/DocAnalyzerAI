import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useSettingsStore = defineStore('settings', () => {
  // State
  const settings = ref({
    app: {
      theme: 'light',
      language: 'en',
      firstRun: true
    },
    ai: {
      model: 'granite-13b-chat',
      temperature: 0.7,
      maxTokens: 500,
      useLocalModel: true,
      localModelKey: 'granite-docling-258m'
    },
    documents: {
      maxFileSize: 104857600,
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
  });

  const loading = ref(false);
  const error = ref(null);

  // Actions
  async function loadSettings() {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.getSettings();
      if (result.success) {
        settings.value = result.data;
      } else {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function updateSettings(newSettings) {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.updateSettings(newSettings);
      if (result.success) {
        settings.value = { ...settings.value, ...newSettings };
      } else {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function resetSettings() {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.resetSettings();
      if (result.success) {
        await loadSettings();
      } else {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  function clearError() {
    error.value = null;
  }

  return {
    // State
    settings,
    loading,
    error,
    // Actions
    loadSettings,
    updateSettings,
    resetSettings,
    clearError
  };
});
