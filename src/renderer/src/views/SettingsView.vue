<template>
  <div class="h-full overflow-auto bg-gray-50 p-8">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold mb-8">Settings</h1>

      <!-- General Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">General</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Theme</label>
            <el-select v-model="localSettings.app.theme" class="w-full">
              <el-option label="Light" value="light" />
              <el-option label="Dark" value="dark" />
              <el-option label="Auto" value="auto" />
            </el-select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Language</label>
            <el-select v-model="localSettings.app.language" class="w-full">
              <el-option label="English" value="en" />
              <el-option label="Spanish" value="es" />
              <el-option label="French" value="fr" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- AI Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">AI Configuration</h2>
        <div class="space-y-4">
          <div>
            <el-checkbox v-model="localSettings.ai.useLocalModel">
              Use Local Model (No API Key Required)
            </el-checkbox>
            <p class="text-xs text-gray-500 mt-1">
              Download and run models locally on your computer
            </p>
          </div>
          
          <div v-if="!localSettings.ai.useLocalModel">
            <label class="block text-sm font-medium mb-2">AI Model (API)</label>
            <el-select v-model="localSettings.ai.model" class="w-full">
              <el-option label="Granite 13B Chat" value="granite-13b-chat" />
              <el-option label="Granite 20B Code" value="granite-20b-code" />
            </el-select>
          </div>
          
          <div>
            <label class="block text-sm font-medium mb-2">
              Temperature: {{ localSettings.ai.temperature }}
            </label>
            <el-slider
              v-model="localSettings.ai.temperature"
              :min="0"
              :max="1"
              :step="0.1"
            />
            <p class="text-xs text-gray-500 mt-1">
              Lower values make responses more focused and deterministic
            </p>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Max Tokens</label>
            <el-input-number
              v-model="localSettings.ai.maxTokens"
              :min="100"
              :max="2000"
              :step="100"
            />
          </div>
        </div>
      </div>

      <!-- Local Model Management -->
      <div v-if="localSettings.ai.useLocalModel" class="card mb-6">
        <ModelManager />
      </div>

      <!-- Document Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">Document Processing</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">
              Max File Size: {{ formatFileSize(localSettings.documents.maxFileSize) }}
            </label>
            <el-slider
              v-model="localSettings.documents.maxFileSize"
              :min="10485760"
              :max="524288000"
              :step="10485760"
            />
          </div>
          <div>
            <el-checkbox v-model="localSettings.documents.autoCleanup">
              Auto-cleanup old documents
            </el-checkbox>
          </div>
          <div v-if="localSettings.documents.autoCleanup">
            <label class="block text-sm font-medium mb-2">Retention Days</label>
            <el-input-number
              v-model="localSettings.documents.retentionDays"
              :min="1"
              :max="365"
            />
          </div>
        </div>
      </div>

      <!-- Processing Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">Processing Options</h2>
        <div class="space-y-4">
          <div>
            <el-checkbox v-model="localSettings.processing.enableOCR">
              Enable OCR for images
            </el-checkbox>
          </div>
          <div v-if="localSettings.processing.enableOCR">
            <label class="block text-sm font-medium mb-2">OCR Language</label>
            <el-select v-model="localSettings.processing.ocrLanguage" class="w-full">
              <el-option label="English" value="eng" />
              <el-option label="Spanish" value="spa" />
              <el-option label="French" value="fra" />
              <el-option label="German" value="deu" />
            </el-select>
          </div>
          <div>
            <el-checkbox v-model="localSettings.processing.extractTables">
              Extract tables from documents
            </el-checkbox>
          </div>
          <div>
            <el-checkbox v-model="localSettings.processing.extractImages">
              Extract images from documents
            </el-checkbox>
          </div>
          <div>
            <el-checkbox v-model="localSettings.processing.parallelProcessing">
              Enable parallel processing
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- Export Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">Export Options</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Default Export Format</label>
            <el-select v-model="localSettings.export.defaultFormat" class="w-full">
              <el-option label="CSV" value="csv" />
              <el-option label="XLSX" value="xlsx" />
              <el-option label="JSON" value="json" />
              <el-option label="Text" value="txt" />
            </el-select>
          </div>
          <div>
            <el-checkbox v-model="localSettings.export.includeMetadata">
              Include metadata in exports
            </el-checkbox>
          </div>
          <div>
            <el-checkbox v-model="localSettings.export.compression">
              Enable compression for large exports
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- UI Settings -->
      <div class="card mb-6">
        <h2 class="text-xl font-semibold mb-4">User Interface</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Font Size</label>
            <el-select v-model="localSettings.ui.fontSize" class="w-full">
              <el-option label="Small" value="small" />
              <el-option label="Medium" value="medium" />
              <el-option label="Large" value="large" />
            </el-select>
          </div>
          <div>
            <el-checkbox v-model="localSettings.ui.showTutorial">
              Show tutorial on home page
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-between items-center">
        <el-button @click="resetToDefaults" type="danger" plain>
          Reset to Defaults
        </el-button>
        <div class="space-x-2">
          <el-button @click="cancelChanges">Cancel</el-button>
          <el-button @click="saveSettings" type="primary" :loading="settingsStore.loading">
            Save Settings
          </el-button>
        </div>
      </div>

      <!-- Success Message -->
      <el-alert
        v-if="showSuccess"
        title="Settings saved successfully"
        type="success"
        :closable="false"
        class="mt-4"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useSettingsStore } from '../stores/settings';
import { ElMessage, ElMessageBox } from 'element-plus';
import ModelManager from '../components/ModelManager.vue';

const settingsStore = useSettingsStore();
const localSettings = ref({
  app: { theme: 'light', language: 'en' },
  ai: { useLocalModel: true, model: 'granite-13b-chat', temperature: 0.7, maxTokens: 500 },
  documents: { maxFileSize: 104857600, autoCleanup: true, retentionDays: 30 },
  processing: { enableOCR: true, ocrLanguage: 'eng', extractTables: true, extractImages: false, parallelProcessing: true },
  export: { defaultFormat: 'csv', includeMetadata: true, compression: false },
  ui: { fontSize: 'medium', showTutorial: true }
});
const showSuccess = ref(false);

onMounted(async () => {
  await settingsStore.loadSettings();
  localSettings.value = JSON.parse(JSON.stringify(settingsStore.settings));
});

watch(() => settingsStore.settings, (newSettings) => {
  localSettings.value = JSON.parse(JSON.stringify(newSettings));
}, { deep: true });

const saveSettings = async () => {
  try {
    await settingsStore.updateSettings(localSettings.value);
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error) {
    ElMessage.error('Failed to save settings: ' + error.message);
  }
};

const cancelChanges = () => {
  localSettings.value = JSON.parse(JSON.stringify(settingsStore.settings));
  ElMessage.info('Changes cancelled');
};

const resetToDefaults = async () => {
  try {
    await ElMessageBox.confirm(
      'This will reset all settings to their default values. Continue?',
      'Reset Settings',
      {
        confirmButtonText: 'Reset',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    );
    
    await settingsStore.resetSettings();
    ElMessage.success('Settings reset to defaults');
  } catch (error) {
    // User cancelled
  }
};

const formatFileSize = (bytes) => {
  if (bytes < 1024 * 1024) {
    return Math.round(bytes / 1024) + ' KB';
  } else if (bytes < 1024 * 1024 * 1024) {
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  } else {
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }
};
</script>
