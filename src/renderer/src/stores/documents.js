import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useDocumentStore = defineStore('documents', () => {
  // State
  const documents = ref([]);
  const selectedDocumentId = ref(null);
  const loading = ref(false);
  const error = ref(null);
  const lastUpdate = ref(new Date());

  // Getters
  const selectedDocument = computed(() => {
    return documents.value.find(doc => doc.id === selectedDocumentId.value);
  });

  const documentCount = computed(() => documents.value.length);

  const processingCount = computed(() => {
    return documents.value.filter(doc => doc.processing).length;
  });

  // Actions
  async function loadDocuments() {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.getDocumentList();
      if (result.success) {
        documents.value = result.data;
        lastUpdate.value = new Date();
      } else {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function importDocument(filePath, options = {}) {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.importDocument(filePath, options);
      if (result.success) {
        documents.value.push({
          ...result.data,
          processing: false
        });
        selectedDocumentId.value = result.data.documentId;
        lastUpdate.value = new Date();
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

  async function deleteDocument(documentId) {
    loading.value = true;
    error.value = null;

    try {
      const result = await window.electronAPI.deleteDocument(documentId);
      if (result.success) {
        documents.value = documents.value.filter(doc => doc.id !== documentId);
        if (selectedDocumentId.value === documentId) {
          selectedDocumentId.value = null;
        }
        lastUpdate.value = new Date();
      } else {
        error.value = result.error;
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function getDocumentPreview(documentId) {
    try {
      const result = await window.electronAPI.getDocumentPreview(documentId);
      if (result.success) {
        return result.data;
      } else {
        error.value = result.error;
        return null;
      }
    } catch (err) {
      error.value = err.message;
      return null;
    }
  }

  function selectDocument(documentId) {
    selectedDocumentId.value = documentId;
  }

  function clearError() {
    error.value = null;
  }

  return {
    // State
    documents,
    selectedDocumentId,
    loading,
    error,
    lastUpdate,
    // Getters
    selectedDocument,
    documentCount,
    processingCount,
    // Actions
    loadDocuments,
    importDocument,
    deleteDocument,
    getDocumentPreview,
    selectDocument,
    clearError
  };
});
