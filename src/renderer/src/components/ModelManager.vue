<template>
  <div class="model-manager">
    <div class="manager-header">
      <h3>Local AI Models</h3>
      <p class="description">
        Download and manage IBM Granite models locally. No API key required!
      </p>
    </div>

    <!-- Model List -->
    <div v-if="loading" class="loading-state">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>Loading models...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <el-alert type="error" :title="error" :closable="false" />
    </div>

    <div v-else class="models-list">
      <div
        v-for="model in models"
        :key="model.key"
        class="model-card"
        :class="{ 'is-recommended': model.recommended, 'is-downloaded': model.downloaded }"
      >
        <div class="model-header">
          <div class="model-info">
            <h4>
              {{ model.name }}
              <el-tag v-if="model.recommended" type="success" size="small">Recommended</el-tag>
              <el-tag v-if="model.downloaded" type="info" size="small">Downloaded</el-tag>
              <el-tag v-if="loadedModel === model.key" type="warning" size="small">Loaded</el-tag>
            </h4>
            <p class="model-description">{{ model.description }}</p>
            <div class="model-meta">
              <span class="meta-item">
                <el-icon><Coin /></el-icon>
                {{ model.size }}
              </span>
              <span class="meta-item">
                <el-icon><Collection /></el-icon>
                {{ model.category }}
              </span>
            </div>
          </div>
        </div>

        <!-- Download Progress -->
        <div v-if="downloadingModel === model.key" class="download-progress">
          <el-progress :percentage="downloadProgress" :status="downloadStatus" />
          <p class="progress-message">{{ downloadMessage }}</p>
        </div>

        <!-- Actions -->
        <div class="model-actions">
          <template v-if="!model.downloaded">
            <el-button
              type="primary"
              :loading="downloadingModel === model.key"
              @click="handleDownload(model.key)"
            >
              <el-icon><Download /></el-icon>
              Download Model
            </el-button>
          </template>

          <template v-else>
            <el-button
              v-if="loadedModel !== model.key"
              type="success"
              :loading="loadingModelKey === model.key"
              @click="handleLoad(model.key)"
            >
              <el-icon><Upload /></el-icon>
              Load Model
            </el-button>

            <el-button
              v-else
              type="warning"
              :loading="unloadingModel"
              @click="handleUnload"
            >
              <el-icon><SwitchButton /></el-icon>
              Unload Model
            </el-button>

            <el-button
              type="danger"
              :loading="deletingModel === model.key"
              @click="handleDelete(model.key)"
            >
              <el-icon><Delete /></el-icon>
              Delete
            </el-button>

            <el-button
              type="info"
              @click="showModelInfo(model.key)"
            >
              <el-icon><InfoFilled /></el-icon>
              Info
            </el-button>
          </template>
        </div>
      </div>
    </div>

    <!-- Model Info Dialog -->
    <el-dialog
      v-model="infoDialogVisible"
      title="Model Information"
      width="500px"
    >
      <div v-if="selectedModelInfo" class="model-info-dialog">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="Name">{{ selectedModelInfo.name }}</el-descriptions-item>
          <el-descriptions-item label="ID">{{ selectedModelInfo.id }}</el-descriptions-item>
          <el-descriptions-item label="Size">{{ selectedModelInfo.size }}</el-descriptions-item>
          <el-descriptions-item label="Category">{{ selectedModelInfo.category }}</el-descriptions-item>
          <el-descriptions-item label="Status">
            <el-tag v-if="selectedModelInfo.downloaded" type="success">Downloaded</el-tag>
            <el-tag v-else type="info">Not Downloaded</el-tag>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedModelInfo.download_date" label="Downloaded">
            {{ formatDate(selectedModelInfo.download_date) }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedModelInfo.actual_size" label="Actual Size">
            {{ selectedModelInfo.actual_size }}
          </el-descriptions-item>
        </el-descriptions>

        <p class="model-description-full">{{ selectedModelInfo.description }}</p>
      </div>

      <template #footer>
        <el-button @click="infoDialogVisible = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Storage Info -->
    <div class="storage-info">
      <el-divider />
      <div class="storage-stats">
        <div class="stat-card">
          <div class="stat-value">{{ downloadedCount }}</div>
          <div class="stat-label">Downloaded Models</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ totalCacheSize }}</div>
          <div class="stat-label">Total Cache Size</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ loadedModel ? 'Yes' : 'No' }}</div>
          <div class="stat-label">Model in Memory</div>
        </div>
      </div>
      <div class="info-row">
        <span><el-icon><FolderOpened /></el-icon> Models Directory:</span>
        <code>~/.cache/docanalyzer/models</code>
      </div>
      <div class="info-row">
        <span><el-icon><Refresh /></el-icon></span>
        <div class="button-group">
          <el-button size="small" @click="refreshModels">Refresh List</el-button>
          <el-button 
            v-if="downloadedCount > 0"
            size="small" 
            type="danger"
            @click="handleClearAll"
          >
            Clear All Cache
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Loading,
  Download,
  Upload,
  Delete,
  InfoFilled,
  Coin,
  Collection,
  FolderOpened,
  Refresh,
  SwitchButton
} from '@element-plus/icons-vue';

const models = ref([]);
const loading = ref(false);
const error = ref(null);
const downloadingModel = ref(null);
const downloadProgress = ref(0);
const downloadStatus = ref('');
const downloadMessage = ref('');
const loadingModelKey = ref(null);
const loadedModel = ref(null);
const unloadingModel = ref(false);
const deletingModel = ref(null);
const infoDialogVisible = ref(false);
const selectedModelInfo = ref(null);

// Computed properties for cache stats
const downloadedCount = computed(() => {
  return models.value.filter(m => m.downloaded).length;
});

const totalCacheSize = computed(() => {
  const downloadedModels = models.value.filter(m => m.downloaded && m.actual_size);
  if (downloadedModels.length === 0) return '0 MB';
  
  // Parse sizes and sum them (assuming format like "1.2 GB" or "500 MB")
  let totalMB = 0;
  downloadedModels.forEach(model => {
    const match = model.actual_size?.match(/^([\d.]+)\s*(GB|MB)$/i);
    if (match) {
      const value = parseFloat(match[1]);
      const unit = match[2].toUpperCase();
      totalMB += unit === 'GB' ? value * 1024 : value;
    }
  });
  
  if (totalMB >= 1024) {
    return `${(totalMB / 1024).toFixed(1)} GB`;
  }
  return `${totalMB.toFixed(0)} MB`;
});

// Load models on mount
onMounted(async () => {
  await loadModels();
  
  // Load current settings to see if a model is already loaded
  try {
    const response = await window.electronAPI.getSettings();
    if (response.success && response.data.ai?.localModelKey) {
      loadedModel.value = response.data.ai.localModelKey;
    }
  } catch (err) {
    console.error('Failed to load current model from settings:', err);
  }
  
  // Listen for download progress
  window.electronAPI.onModelDownloadProgress((data) => {
    if (data.modelKey === downloadingModel.value) {
      downloadMessage.value = data.message || '';
      
      if (data.status === 'downloading') {
        downloadStatus.value = '';
        downloadProgress.value = 50; // Indeterminate
      } else if (data.status === 'complete') {
        downloadStatus.value = 'success';
        downloadProgress.value = 100;
      } else if (data.status === 'error') {
        downloadStatus.value = 'exception';
      }
    }
  });
});

onUnmounted(() => {
  window.electronAPI.removeModelDownloadProgress();
});

async function loadModels() {
  loading.value = true;
  error.value = null;
  
  try {
    const response = await window.electronAPI.listModels();
    
    if (response.success) {
      models.value = response.data;
    } else {
      error.value = response.error || 'Failed to load models';
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function handleDownload(modelKey) {
  try {
    await ElMessageBox.confirm(
      'This will download the model files. Depending on your connection, this may take some time.',
      'Confirm Download',
      {
        confirmButtonText: 'Download',
        cancelButtonText: 'Cancel',
        type: 'info'
      }
    );

    downloadingModel.value = modelKey;
    downloadProgress.value = 0;
    downloadMessage.value = 'Starting download...';
    downloadStatus.value = '';

    const response = await window.electronAPI.downloadModel(modelKey);

    if (response.success) {
      ElMessage.success('Model downloaded successfully!');
      await loadModels();
    } else {
      ElMessage.error(response.error || 'Download failed');
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error(err.message || 'Download failed');
    }
  } finally {
    downloadingModel.value = null;
    downloadProgress.value = 0;
    downloadMessage.value = '';
  }
}

async function handleLoad(modelKey) {
  loadingModelKey.value = modelKey;
  
  try {
    const response = await window.electronAPI.loadModel(modelKey);
    
    if (response.success) {
      loadedModel.value = modelKey;
      
      // Update settings to persist the loaded model
      const currentSettings = await window.electronAPI.getSettings();
      if (currentSettings.success) {
        const updatedSettings = {
          ...currentSettings.data,
          ai: {
            ...currentSettings.data.ai,
            useLocalModel: true,
            localModelKey: modelKey
          }
        };
        await window.electronAPI.updateSettings(updatedSettings);
      }
      
      ElMessage.success({
        message: 'Model loaded successfully! You can now use it for document analysis.',
        duration: 5000
      });
    } else {
      ElMessage.error(response.error || 'Failed to load model');
    }
  } catch (err) {
    ElMessage.error(err.message || 'Failed to load model');
  } finally {
    loadingModelKey.value = null;
  }
}

async function handleUnload() {
  unloadingModel.value = true;
  
  try {
    const response = await window.electronAPI.unloadModel();
    
    if (response.success) {
      loadedModel.value = null;
      
      // Update settings to clear the loaded model
      const currentSettings = await window.electronAPI.getSettings();
      if (currentSettings.success) {
        const updatedSettings = {
          ...currentSettings.data,
          ai: {
            ...currentSettings.data.ai,
            useLocalModel: false,
            localModelKey: null
          }
        };
        await window.electronAPI.updateSettings(updatedSettings);
      }
      
      ElMessage.success('Model unloaded successfully');
    } else {
      ElMessage.error(response.error || 'Failed to unload model');
    }
  } catch (err) {
    ElMessage.error(err.message || 'Failed to unload model');
  } finally {
    unloadingModel.value = false;
  }
}

async function handleDelete(modelKey) {
  try {
    await ElMessageBox.confirm(
      'This will permanently delete the model files from your computer. You can download it again later if needed.',
      'Confirm Deletion',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    );

    deletingModel.value = modelKey;

    const response = await window.electronAPI.deleteModel(modelKey);

    if (response.success) {
      ElMessage.success('Model deleted successfully');
      if (loadedModel.value === modelKey) {
        loadedModel.value = null;
      }
      await loadModels();
    } else {
      ElMessage.error(response.error || 'Failed to delete model');
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error(err.message || 'Failed to delete model');
    }
  } finally {
    deletingModel.value = null;
  }
}

async function showModelInfo(modelKey) {
  try {
    const response = await window.electronAPI.getModelInfo(modelKey);
    
    if (response.success) {
      selectedModelInfo.value = response.data;
      infoDialogVisible.value = true;
    } else {
      ElMessage.error(response.error || 'Failed to get model info');
    }
  } catch (err) {
    ElMessage.error(err.message || 'Failed to get model info');
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

async function refreshModels() {
  await loadModels();
  ElMessage.success('Models list refreshed');
}

async function handleClearAll() {
  try {
    await ElMessageBox.confirm(
      `This will delete all ${downloadedCount.value} downloaded models (${totalCacheSize.value}) from your computer. You can download them again later if needed.`,
      'Clear All Model Cache',
      {
        confirmButtonText: 'Delete All',
        cancelButtonText: 'Cancel',
        type: 'warning',
        distinguishCancelAndClose: true
      }
    );

    // Unload current model if any
    if (loadedModel.value) {
      await handleUnload();
    }

    // Delete all downloaded models
    const downloadedModels = models.value.filter(m => m.downloaded);
    for (const model of downloadedModels) {
      deletingModel.value = model.key;
      await window.electronAPI.deleteModel(model.key);
    }
    
    deletingModel.value = null;
    ElMessage.success('All models cleared successfully');
    await loadModels();
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('Failed to clear cache');
    }
  }
}
</script>

<style scoped>
.model-manager {
  max-width: 900px;
}

.manager-header {
  margin-bottom: 24px;
}

.manager-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
}

.description {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.loading-state,
.error-state {
  padding: 40px;
  text-align: center;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #666;
}

.models-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.model-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: white;
  transition: all 0.3s;
}

.model-card.is-recommended {
  border-color: #67c23a;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.1);
}

.model-card.is-downloaded {
  background: #f0f9ff;
}

.model-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.model-header {
  margin-bottom: 16px;
}

.model-info h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.model-description {
  margin: 0 0 12px 0;
  color: #666;
  font-size: 14px;
}

.model-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.download-progress {
  margin: 16px 0;
}

.progress-message {
  margin: 8px 0 0 0;
  font-size: 13px;
  color: #666;
}

.model-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.model-info-dialog {
  padding: 8px 0;
}

.model-description-full {
  margin: 16px 0 0 0;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
}

.storage-info {
  margin-top: 32px;
}

.storage-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

.stat-card:nth-child(2) {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card:nth-child(3) {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
}

.info-row code {
  background: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.button-group {
  display: flex;
  gap: 8px;
}
</style>
