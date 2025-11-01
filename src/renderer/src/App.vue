<template>
  <div id="app" class="h-screen flex flex-col overflow-hidden">
    <!-- Header -->
    <header class="bg-primary text-white shadow-lg">
      <div class="container mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <h1 class="text-2xl font-bold">DocAnalyzer AI</h1>
          <nav class="flex space-x-2">
            <router-link
              to="/"
              class="px-4 py-2 rounded-lg hover:bg-primary-light transition-colors"
              active-class="bg-primary-light"
            >
              Home
            </router-link>
            <router-link
              to="/analysis"
              class="px-4 py-2 rounded-lg hover:bg-primary-light transition-colors"
              active-class="bg-primary-light"
            >
              Analysis
            </router-link>
            <router-link
              to="/settings"
              class="px-4 py-2 rounded-lg hover:bg-primary-light transition-colors"
              active-class="bg-primary-light"
            >
              Settings
            </router-link>
          </nav>
        </div>
        <div class="flex items-center space-x-4">
          <el-button
            type="primary"
            @click="importDocument"
            icon="Plus"
          >
            Import Document
          </el-button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 overflow-hidden">
      <router-view />
    </main>

    <!-- Status Bar -->
    <footer class="bg-gray-100 border-t border-gray-300 px-4 py-2 text-sm text-gray-600">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <span>Status: {{ status }}</span>
          <span v-if="lastUpdated">Last Updated: {{ lastUpdated }}</span>
        </div>
        <div class="flex items-center space-x-2">
          <span>Processing: {{ processingCount }} docs</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDocumentStore } from './stores/documents';

const router = useRouter();
const documentStore = useDocumentStore();

const status = ref('Ready');
const lastUpdated = ref('');
const processingCount = computed(() => documentStore.processingCount || 0);

const importDocument = async () => {
  const result = await window.electronAPI.openFileDialog();
  if (result.success) {
    await documentStore.importDocument(result.filePath);
    router.push('/analysis');
  }
};

// Update last updated time
setInterval(() => {
  if (documentStore.lastUpdate) {
    const now = new Date();
    const minutes = Math.floor((now - documentStore.lastUpdate) / 60000);
    if (minutes === 0) {
      lastUpdated.value = 'Just now';
    } else if (minutes === 1) {
      lastUpdated.value = '1 min ago';
    } else {
      lastUpdated.value = `${minutes} mins ago`;
    }
  }
}, 60000);
</script>
