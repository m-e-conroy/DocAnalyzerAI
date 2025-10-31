<template>
  <div class="h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50">
    <div class="max-w-4xl mx-auto p-8 text-center">
      <div class="mb-8">
        <h1 class="text-5xl font-bold text-primary mb-4">Welcome to DocAnalyzer AI</h1>
        <p class="text-xl text-gray-600 mb-8">
          Intelligent document analysis powered by IBM Granite AI and Docling
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div class="card hover:shadow-lg transition-shadow">
          <div class="text-4xl mb-4">📄</div>
          <h3 class="text-lg font-semibold mb-2">Multi-Format Support</h3>
          <p class="text-gray-600 text-sm">
            Import PDF, DOCX, XLSX, TXT, and image files
          </p>
        </div>

        <div class="card hover:shadow-lg transition-shadow">
          <div class="text-4xl mb-4">🤖</div>
          <h3 class="text-lg font-semibold mb-2">AI-Powered Analysis</h3>
          <p class="text-gray-600 text-sm">
            Ask questions in natural language and get instant answers
          </p>
        </div>

        <div class="card hover:shadow-lg transition-shadow">
          <div class="text-4xl mb-4">🔒</div>
          <h3 class="text-lg font-semibold mb-2">100% Local Processing</h3>
          <p class="text-gray-600 text-sm">
            Your documents never leave your machine
          </p>
        </div>
      </div>

      <div class="space-y-4">
        <button
          @click="handleImport"
          class="btn btn-primary text-lg px-8 py-4 shadow-lg hover:shadow-xl"
        >
          <span class="text-2xl mr-2">+</span>
          Import Your First Document
        </button>

        <div class="text-sm text-gray-500">
          or drag and drop a file anywhere
        </div>
      </div>

      <!-- Recent Documents -->
      <div v-if="recentDocuments.length > 0" class="mt-12">
        <h2 class="text-2xl font-semibold mb-4">Recent Documents</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="doc in recentDocuments"
            :key="doc.id"
            @click="openDocument(doc.id)"
            class="card cursor-pointer hover:shadow-lg transition-shadow flex items-center space-x-4"
          >
            <div class="text-3xl">
              {{ getFileIcon(doc.fileType) }}
            </div>
            <div class="flex-1 text-left">
              <div class="font-medium">{{ doc.filename }}</div>
              <div class="text-sm text-gray-500">
                {{ formatDate(doc.uploadDate) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Start Guide -->
      <div v-if="showTutorial" class="mt-12 card text-left">
        <div class="flex items-start justify-between mb-4">
          <h3 class="text-lg font-semibold">Quick Start Guide</h3>
          <button @click="closeTutorial" class="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>
        <ol class="space-y-2 text-gray-700">
          <li class="flex items-start">
            <span class="font-semibold mr-2">1.</span>
            <span>Import a document using the button above or drag & drop</span>
          </li>
          <li class="flex items-start">
            <span class="font-semibold mr-2">2.</span>
            <span>Ask questions about your document in natural language</span>
          </li>
          <li class="flex items-start">
            <span class="font-semibold mr-2">3.</span>
            <span>Export results as tables, charts, or summaries</span>
          </li>
          <li class="flex items-start">
            <span class="font-semibold mr-2">4.</span>
            <span>Process multiple documents in batch mode</span>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDocumentStore } from '../stores/documents';
import { useSettingsStore } from '../stores/settings';

const router = useRouter();
const documentStore = useDocumentStore();
const settingsStore = useSettingsStore();

const showTutorial = ref(true);

const recentDocuments = computed(() => {
  return documentStore.documents.slice(0, 6);
});

onMounted(async () => {
  await documentStore.loadDocuments();
  await settingsStore.loadSettings();
  showTutorial.value = settingsStore.settings.ui.showTutorial;
});

const handleImport = async () => {
  const result = await window.electronAPI.openFileDialog();
  if (result.success) {
    await documentStore.importDocument(result.filePath);
    router.push('/analysis');
  }
};

const openDocument = (documentId) => {
  documentStore.selectDocument(documentId);
  router.push('/analysis');
};

const closeTutorial = () => {
  showTutorial.value = false;
  settingsStore.updateSettings({
    ui: {
      ...settingsStore.settings.ui,
      showTutorial: false
    }
  });
};

const getFileIcon = (fileType) => {
  const icons = {
    pdf: '📕',
    docx: '📘',
    xlsx: '📊',
    txt: '📝',
    jpg: '🖼️',
    png: '🖼️',
    default: '📄'
  };
  return icons[fileType] || icons.default;
};

const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
</script>
