<template>
  <div class="h-full flex flex-col bg-white">
    <!-- Header -->
    <div class="p-4 border-b border-gray-300 flex items-center justify-between">
      <div v-if="selectedDocument">
        <h2 class="text-lg font-semibold truncate">{{ selectedDocument.filename }}</h2>
        <p class="text-sm text-gray-500">
          {{ selectedDocument.fileType.toUpperCase() }} 
          <span v-if="selectedDocument.pageCount"> • {{ selectedDocument.pageCount }} pages</span>
        </p>
      </div>
      <div v-else>
        <h2 class="text-lg font-semibold text-gray-400">No document selected</h2>
      </div>

      <!-- Zoom Controls -->
      <div v-if="selectedDocument" class="flex items-center space-x-2">
        <el-button-group>
          <el-button @click="zoomOut" size="small">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
          <el-button size="small" disabled>{{ zoomLevel }}%</el-button>
          <el-button @click="zoomIn" size="small">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
        </el-button-group>
      </div>
    </div>

    <!-- Preview Content -->
    <div class="flex-1 overflow-auto p-4">
      <div v-if="loading" class="flex items-center justify-center h-full">
        <el-icon class="is-loading" size="large"><Loading /></el-icon>
      </div>

      <div v-else-if="!selectedDocument" class="flex flex-col items-center justify-center h-full text-gray-400">
        <div class="text-6xl mb-4">📄</div>
        <p class="text-lg">Select a document to preview</p>
      </div>

      <div v-else-if="error" class="flex flex-col items-center justify-center h-full text-red-500">
        <div class="text-6xl mb-4">⚠️</div>
        <p class="text-lg">Failed to load preview</p>
        <p class="text-sm">{{ error }}</p>
      </div>

      <div v-else class="preview-content" :style="{ transform: `scale(${zoomLevel / 100})` }">
        <!-- Text Preview -->
        <div v-if="isTextFile" class="bg-gray-50 p-6 rounded-lg font-mono text-sm whitespace-pre-wrap">
          {{ previewContent }}
        </div>

        <!-- Image Preview -->
        <div v-else-if="isImageFile" class="flex items-center justify-center">
          <img :src="previewContent" alt="Document preview" class="max-w-full h-auto shadow-lg" />
        </div>

        <!-- PDF/Document Preview -->
        <div v-else class="bg-gray-50 p-6 rounded-lg">
          <div class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
            <p class="text-sm text-blue-800">
              <el-icon><InfoFilled /></el-icon>
              Document preview available after processing. Click "Analyze" to process this document.
            </p>
          </div>
          
          <!-- Metadata Display -->
          <div v-if="metadata" class="space-y-2">
            <h3 class="font-semibold mb-2">Document Information</h3>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-600">Filename:</span>
                <span class="ml-2 font-medium">{{ selectedDocument.filename }}</span>
              </div>
              <div>
                <span class="text-gray-600">File Type:</span>
                <span class="ml-2 font-medium">{{ selectedDocument.fileType.toUpperCase() }}</span>
              </div>
              <div>
                <span class="text-gray-600">Size:</span>
                <span class="ml-2 font-medium">{{ formatFileSize(selectedDocument.fileSize) }}</span>
              </div>
              <div v-if="selectedDocument.pageCount">
                <span class="text-gray-600">Pages:</span>
                <span class="ml-2 font-medium">{{ selectedDocument.pageCount }}</span>
              </div>
              <div>
                <span class="text-gray-600">Imported:</span>
                <span class="ml-2 font-medium">{{ formatDate(selectedDocument.uploadDate) }}</span>
              </div>
              <div v-if="selectedDocument.lastAnalyzed">
                <span class="text-gray-600">Last Analyzed:</span>
                <span class="ml-2 font-medium">{{ formatDate(selectedDocument.lastAnalyzed) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Page Navigation -->
    <div v-if="selectedDocument && selectedDocument.pageCount > 1" 
         class="p-4 border-t border-gray-300 flex items-center justify-center space-x-4">
      <el-button @click="previousPage" :disabled="currentPage <= 1" size="small">
        <el-icon><ArrowLeft /></el-icon>
        Previous
      </el-button>
      <span class="text-sm">Page {{ currentPage }} of {{ selectedDocument.pageCount }}</span>
      <el-button @click="nextPage" :disabled="currentPage >= selectedDocument.pageCount" size="small">
        Next
        <el-icon><ArrowRight /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { Loading, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, InfoFilled } from '@element-plus/icons-vue';
import { useDocumentStore } from '../stores/documents';

const documentStore = useDocumentStore();

const loading = ref(false);
const error = ref(null);
const previewContent = ref('');
const metadata = ref(null);
const zoomLevel = ref(100);
const currentPage = ref(1);

const selectedDocument = computed(() => documentStore.selectedDocument);

const isTextFile = computed(() => {
  return selectedDocument.value?.fileType === 'txt';
});

const isImageFile = computed(() => {
  const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff'];
  return imageTypes.includes(selectedDocument.value?.fileType);
});

watch(selectedDocument, async (newDoc) => {
  if (newDoc) {
    await loadPreview(newDoc.id);
  } else {
    previewContent.value = '';
    metadata.value = null;
  }
});

const loadPreview = async (documentId) => {
  loading.value = true;
  error.value = null;
  
  try {
    const preview = await documentStore.getDocumentPreview(documentId);
    
    if (preview) {
      metadata.value = preview.metadata;
      
      // Load preview content based on file type
      if (isTextFile.value && preview.metadata?.content?.text) {
        previewContent.value = preview.metadata.content.text.substring(0, 5000);
      } else if (isImageFile.value && preview.filepath) {
        // For images, we would need to load the file
        previewContent.value = `file://${preview.filepath}`;
      }
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const zoomIn = () => {
  if (zoomLevel.value < 200) {
    zoomLevel.value += 10;
  }
};

const zoomOut = () => {
  if (zoomLevel.value > 50) {
    zoomLevel.value -= 10;
  }
};

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const nextPage = () => {
  if (currentPage.value < selectedDocument.value.pageCount) {
    currentPage.value++;
  }
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString();
};
</script>

<style scoped>
.preview-content {
  transform-origin: top left;
  transition: transform 0.2s ease;
}
</style>
