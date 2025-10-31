<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- Header -->
    <div class="p-4 border-b border-gray-300 bg-white">
      <h2 class="text-lg font-semibold">Document Library</h2>
      <p class="text-sm text-gray-500">{{ documentCount }} documents</p>
    </div>

    <!-- Document List -->
    <div class="flex-1 overflow-auto p-2">
      <div v-if="documentStore.loading" class="flex items-center justify-center h-32">
        <el-icon class="is-loading"><Loading /></el-icon>
      </div>

      <div v-else-if="documents.length === 0" class="text-center py-8 text-gray-500">
        <div class="text-4xl mb-2">📂</div>
        <p>No documents yet</p>
        <p class="text-sm">Import a document to get started</p>
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="doc in documents"
          :key="doc.id"
          @click="selectDocument(doc.id)"
          :class="[
            'p-3 rounded-lg cursor-pointer transition-all',
            selectedDocumentId === doc.id
              ? 'bg-primary text-white shadow-md'
              : 'bg-white hover:bg-gray-100'
          ]"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1 min-w-0">
              <div class="flex items-center space-x-2 mb-1">
                <span class="text-lg">{{ getFileIcon(doc.fileType) }}</span>
                <span class="font-medium truncate">{{ doc.filename }}</span>
              </div>
              <div :class="[
                'text-xs',
                selectedDocumentId === doc.id ? 'text-white/80' : 'text-gray-500'
              ]">
                {{ formatFileSize(doc.fileSize) }}
                <span v-if="doc.pageCount"> • {{ doc.pageCount }} pages</span>
              </div>
              <div :class="[
                'text-xs',
                selectedDocumentId === doc.id ? 'text-white/60' : 'text-gray-400'
              ]">
                {{ formatDate(doc.uploadDate) }}
              </div>
            </div>
            <el-dropdown @command="handleCommand($event, doc.id)">
              <el-button
                type="text"
                :class="selectedDocumentId === doc.id ? 'text-white' : ''"
                size="small"
              >
                <el-icon><More /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="analyze">Analyze</el-dropdown-item>
                  <el-dropdown-item command="export">Export Original</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>Delete</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="p-4 border-t border-gray-300 bg-white space-y-2">
      <el-button @click="importDocument" type="primary" class="w-full">
        <el-icon><Plus /></el-icon>
        <span>Import Document</span>
      </el-button>
      <el-button @click="importBatch" class="w-full">
        <el-icon><FolderOpened /></el-icon>
        <span>Batch Import</span>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Loading, More, Plus, FolderOpened } from '@element-plus/icons-vue';
import { useDocumentStore } from '../stores/documents';

const documentStore = useDocumentStore();

const documents = computed(() => documentStore.documents);
const documentCount = computed(() => documentStore.documentCount);
const selectedDocumentId = computed(() => documentStore.selectedDocumentId);

const selectDocument = (documentId) => {
  documentStore.selectDocument(documentId);
};

const importDocument = async () => {
  const result = await window.electronAPI.openFileDialog();
  if (result.success) {
    try {
      await documentStore.importDocument(result.filePath);
      ElMessage.success('Document imported successfully');
    } catch (error) {
      ElMessage.error('Failed to import document: ' + error.message);
    }
  }
};

const importBatch = async () => {
  const result = await window.electronAPI.openFilesDialog();
  if (result.success) {
    const files = result.filePaths;
    ElMessage.info(`Importing ${files.length} documents...`);
    
    let successCount = 0;
    for (const filePath of files) {
      try {
        await documentStore.importDocument(filePath);
        successCount++;
      } catch (error) {
        console.error('Failed to import:', filePath, error);
      }
    }
    
    ElMessage.success(`Imported ${successCount} of ${files.length} documents`);
  }
};

const handleCommand = async (command, documentId) => {
  switch (command) {
    case 'analyze':
      documentStore.selectDocument(documentId);
      break;
    case 'export':
      ElMessage.info('Export feature coming soon');
      break;
    case 'delete':
      try {
        await ElMessageBox.confirm(
          'Are you sure you want to delete this document?',
          'Delete Document',
          {
            confirmButtonText: 'Delete',
            cancelButtonText: 'Cancel',
            type: 'warning'
          }
        );
        await documentStore.deleteDocument(documentId);
        ElMessage.success('Document deleted');
      } catch (error) {
        // User cancelled
      }
      break;
  }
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

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return d.toLocaleDateString();
};
</script>
