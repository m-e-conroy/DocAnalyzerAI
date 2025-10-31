<template>
  <div class="p-4 bg-white">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold">Ask a Question</h3>
    </div>

    <!-- Model Switcher -->
    <div class="mb-4">
      <ModelSwitcher />
    </div>

    <!-- Query Input -->
    <div class="mb-4">
      <el-input
        v-model="query"
        type="textarea"
        :rows="3"
        placeholder="Ask anything about this document... (e.g., 'What is the total revenue?', 'Summarize the main points', 'Extract all dates')"
        :disabled="!selectedDocument || queryStore.loading"
        @keydown.enter.ctrl="handleQuery"
      />
    </div>

    <!-- Output Format Selection -->
    <div class="mb-4">
      <label class="block text-sm font-medium mb-2">Output Format</label>
      <el-select v-model="outputFormat" class="w-full" :disabled="queryStore.loading">
        <el-option label="Text Answer" value="text">
          <span>📝 Text Answer</span>
        </el-option>
        <el-option label="Table" value="table">
          <span>📊 Table</span>
        </el-option>
        <el-option label="Chart" value="chart">
          <span>📈 Chart</span>
        </el-option>
        <el-option label="JSON Data" value="json">
          <span>🔢 JSON Data</span>
        </el-option>
      </el-select>
    </div>

    <!-- Action Buttons -->
    <div class="flex space-x-2">
      <el-button
        type="primary"
        @click="handleQuery"
        :disabled="!canQuery"
        :loading="queryStore.loading"
        class="flex-1"
      >
        <el-icon v-if="!queryStore.loading"><Search /></el-icon>
        {{ queryStore.loading ? 'Analyzing...' : 'Analyze' }}
      </el-button>
      <el-button
        v-if="queryStore.loading"
        @click="cancelQuery"
        type="danger"
      >
        <el-icon><Close /></el-icon>
        Cancel
      </el-button>
    </div>

    <!-- Quick Queries -->
    <div v-if="!queryStore.loading && !queryStore.hasResult" class="mt-4">
      <p class="text-sm font-medium mb-2 text-gray-600">Quick Questions:</p>
      <div class="flex flex-wrap gap-2">
        <el-tag
          v-for="quickQuery in quickQueries"
          :key="quickQuery"
          @click="query = quickQuery"
          class="cursor-pointer hover:opacity-80"
          type="info"
        >
          {{ quickQuery }}
        </el-tag>
      </div>
    </div>

    <!-- Query History -->
    <div v-if="queryStore.recentQueries.length > 0 && !queryStore.loading" class="mt-4">
      <el-divider />
      <p class="text-sm font-medium mb-2 text-gray-600">Recent Queries:</p>
      <div class="space-y-2 max-h-40 overflow-auto">
        <div
          v-for="(historyItem, index) in queryStore.recentQueries"
          :key="index"
          @click="query = historyItem.query"
          class="text-sm p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors"
        >
          <div class="font-medium text-primary">{{ historyItem.query }}</div>
          <div class="text-xs text-gray-500">{{ formatDate(historyItem.timestamp) }}</div>
        </div>
      </div>
    </div>

    <!-- Error Display -->
    <el-alert
      v-if="queryStore.error"
      :title="queryStore.error"
      type="error"
      :closable="true"
      @close="queryStore.clearError()"
      class="mt-4"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Search, Close } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useDocumentStore } from '../stores/documents';
import { useQueryStore } from '../stores/queries';
import ModelSwitcher from './ModelSwitcher.vue';

const documentStore = useDocumentStore();
const queryStore = useQueryStore();

const query = ref('');
const outputFormat = ref('text');

const selectedDocument = computed(() => documentStore.selectedDocument);

const canQuery = computed(() => {
  return selectedDocument.value && query.value.trim().length > 0 && !queryStore.loading;
});

const quickQueries = [
  'Summarize this document',
  'What are the key points?',
  'Extract all numbers',
  'List all dates',
  'Who are the people mentioned?'
];

const handleQuery = async () => {
  if (!canQuery.value) return;

  try {
    await queryStore.processQuery(
      selectedDocument.value.id,
      query.value.trim(),
      outputFormat.value
    );
    ElMessage.success('Analysis complete!');
  } catch (error) {
    ElMessage.error('Analysis failed: ' + error.message);
  }
};

const cancelQuery = async () => {
  try {
    await queryStore.cancelQuery();
    ElMessage.info('Analysis cancelled');
  } catch (error) {
    ElMessage.error('Failed to cancel: ' + error.message);
  }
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
