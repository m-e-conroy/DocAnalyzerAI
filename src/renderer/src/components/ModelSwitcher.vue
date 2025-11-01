<template>
  <div class="model-switcher">
    <el-select
      v-model="selectedModelKey"
      placeholder="Select AI Model"
      size="small"
      :disabled="loading || !useLocalModel"
      @change="handleModelChange"
      class="model-select"
    >
      <el-option
        v-for="model in availableModels"
        :key="model.key"
        :label="model.name"
        :value="model.key"
        :disabled="!model.downloaded"
      >
        <div class="model-option">
          <span class="model-name">{{ model.name }}</span>
          <el-tag v-if="model.key === loadedModel" type="success" size="small">Active</el-tag>
          <el-tag v-else-if="model.downloaded" type="info" size="small">Ready</el-tag>
          <el-tag v-else type="warning" size="small">Not Downloaded</el-tag>
        </div>
      </el-option>
    </el-select>

    <el-tooltip
      v-if="!useLocalModel"
      content="Enable 'Use Local Model' in Settings to use this feature"
      placement="top"
    >
      <el-icon class="info-icon"><InfoFilled /></el-icon>
    </el-tooltip>

    <el-button
      v-if="useLocalModel && selectedModelKey && selectedModelKey !== loadedModel"
      type="primary"
      size="small"
      :loading="switchingModel"
      @click="handleLoadSelected"
    >
      <el-icon><Check /></el-icon>
      Load Model
    </el-button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { InfoFilled, Check } from '@element-plus/icons-vue';
import { useSettingsStore } from '../stores/settings';

const settingsStore = useSettingsStore();

const availableModels = ref([]);
const loadedModel = ref(null);
const loading = ref(false);
const switchingModel = ref(false);
const selectedModelKey = ref(null);

const useLocalModel = computed(() => settingsStore.settings?.ai?.useLocalModel || false);

// Load available models
async function loadModels() {
  loading.value = true;
  try {
    const result = await window.electronAPI.listModels();
    if (result.success && result.data) {
      availableModels.value = result.data;
      
      // Find currently loaded model
      const loaded = result.data.find(m => m.loaded);
      if (loaded) {
        loadedModel.value = loaded.key;
        selectedModelKey.value = loaded.key;
      } else {
        // Check settings for loaded model
        const settingsModelKey = settingsStore.settings?.ai?.localModelKey;
        if (settingsModelKey) {
          loadedModel.value = settingsModelKey;
          selectedModelKey.value = settingsModelKey;
        } else {
          // Set to default
          selectedModelKey.value = 'granite-docling-258m';
        }
      }
    }
  } catch (error) {
    console.error('Failed to load models:', error);
  } finally {
    loading.value = false;
  }
}

// Handle model selection change
function handleModelChange(modelKey) {
  // Just update selection, user needs to click "Load Model" to actually load it
  if (settingsStore.settings?.ai) {
    settingsStore.updateSettings({ 
      ...settingsStore.settings,
      ai: { ...settingsStore.settings.ai, localModelKey: modelKey }
    });
  }
}

// Load the selected model
async function handleLoadSelected() {
  if (!selectedModelKey.value) return;

  switchingModel.value = true;
  try {
    // Unload current model if any
    if (loadedModel.value && loadedModel.value !== selectedModelKey.value) {
      await window.electronAPI.unloadModel();
    }

    // Load new model
    const result = await window.electronAPI.loadModel(selectedModelKey.value);
    if (result.success) {
      loadedModel.value = selectedModelKey.value;
      const modelName = availableModels.value.find(m => m.key === selectedModelKey.value)?.name;
      ElMessage.success(`${modelName} loaded successfully!`);
      
      // Update settings
      settingsStore.updateAI({ localModelKey: selectedModelKey.value });
    } else {
      ElMessage.error(result.error || 'Failed to load model');
    }
  } catch (error) {
    console.error('Error switching model:', error);
    ElMessage.error('Failed to switch model');
  } finally {
    switchingModel.value = false;
  }
}

// Watch for local model setting changes
watch(() => settingsStore.settings?.ai?.useLocalModel, async (newValue) => {
  if (newValue) {
    await loadModels();
  }
});

onMounted(async () => {
  await settingsStore.loadSettings();
  if (useLocalModel.value) {
    await loadModels();
  }
});
</script>

<style scoped>
.model-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
}

.model-select {
  min-width: 250px;
}

.model-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 8px;
}

.model-name {
  flex: 1;
  font-size: 13px;
}

.info-icon {
  color: #909399;
  cursor: help;
}
</style>
