import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useQueryStore = defineStore('queries', () => {
  // State
  const queries = ref([]);
  const currentQuery = ref('');
  const currentResult = ref(null);
  const queryHistory = ref([]);
  const loading = ref(false);
  const error = ref(null);

  // Getters
  const hasResult = computed(() => currentResult.value !== null);

  const recentQueries = computed(() => {
    return queryHistory.value.slice(0, 10);
  });

  // Actions
  async function processQuery(documentId, query, outputFormat = 'text') {
    loading.value = true;
    error.value = null;
    currentQuery.value = query;

    try {
      const result = await window.electronAPI.processQuery(documentId, query, outputFormat);
      
      if (result.success) {
        currentResult.value = result.data;
        
        // Add to history
        queryHistory.value.unshift({
          query,
          timestamp: new Date(),
          result: result.data,
          documentId
        });

        return result.data;
      } else {
        error.value = result.error;
        throw new Error(result.error);
      }
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function cancelQuery() {
    try {
      await window.electronAPI.cancelQuery();
      loading.value = false;
    } catch (err) {
      error.value = err.message;
    }
  }

  async function loadQueryHistory(documentId) {
    try {
      const result = await window.electronAPI.getQueryHistory(documentId);
      if (result.success) {
        queryHistory.value = result.data;
      }
    } catch (err) {
      error.value = err.message;
    }
  }

  async function submitFeedback(queryId, rating) {
    try {
      const result = await window.electronAPI.submitFeedback(queryId, rating);
      if (!result.success) {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    }
  }

  async function exportResult(queryId, format, destination) {
    try {
      const result = await window.electronAPI.exportResult(queryId, format, destination);
      if (result.success) {
        return result.filePath;
      } else {
        error.value = result.error;
        throw new Error(result.error);
      }
    } catch (err) {
      error.value = err.message;
      throw err;
    }
  }

  function clearResult() {
    currentResult.value = null;
    currentQuery.value = '';
  }

  function clearError() {
    error.value = null;
  }

  return {
    // State
    queries,
    currentQuery,
    currentResult,
    queryHistory,
    loading,
    error,
    // Getters
    hasResult,
    recentQueries,
    // Actions
    processQuery,
    cancelQuery,
    loadQueryHistory,
    submitFeedback,
    exportResult,
    clearResult,
    clearError
  };
});
