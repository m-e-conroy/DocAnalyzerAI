<template>
  <div class="h-full flex flex-col bg-white">
    <!-- Header -->
    <div class="p-4 border-b border-gray-300">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-lg font-semibold">Analysis Results</h3>
        <el-button-group v-if="queryStore.hasResult">
          <el-button @click="activeTab = 'answer'" size="small" :type="activeTab === 'answer' ? 'primary' : ''">
            Answer
          </el-button>
          <el-button @click="activeTab = 'data'" size="small" :type="activeTab === 'data' ? 'primary' : ''">
            Data
          </el-button>
        </el-button-group>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-auto p-4">
      <!-- No Results State -->
      <div v-if="!queryStore.hasResult && !queryStore.loading" 
           class="flex flex-col items-center justify-center h-full text-gray-400">
        <div class="text-6xl mb-4">🤖</div>
        <p class="text-lg text-center">Ask a question to see results</p>
        <p class="text-sm text-center mt-2">
          The AI will analyze your document<br />and provide answers
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="queryStore.loading" class="flex flex-col items-center justify-center h-full">
        <el-icon class="is-loading mb-4" size="large"><Loading /></el-icon>
        <p class="text-gray-600">Analyzing document...</p>
        <p class="text-sm text-gray-500 mt-2">This may take a few moments</p>
      </div>

      <!-- Results Display -->
      <div v-if="queryStore.hasResult && !queryStore.loading">
        <!-- Answer Tab -->
        <div v-if="activeTab === 'answer'" class="space-y-4">
          <!-- Query Display -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p class="text-sm text-blue-600 font-medium mb-1">Question:</p>
            <p class="text-gray-800">{{ queryStore.currentQuery }}</p>
          </div>

          <!-- Answer Display -->
          <div class="bg-white border border-gray-200 rounded-lg p-4">
            <div class="flex items-start justify-between mb-2">
              <p class="text-sm font-medium text-gray-600">Answer:</p>
              <el-tag v-if="result.confidence" :type="getConfidenceType(result.confidence)" size="small">
                {{ (result.confidence * 100).toFixed(0) }}% confidence
              </el-tag>
            </div>
            <div class="prose prose-sm max-w-none">
              <p class="whitespace-pre-wrap">{{ result.answer }}</p>
            </div>
          </div>

          <!-- Sources -->
          <div v-if="result.sources && result.sources.length > 0" class="bg-gray-50 rounded-lg p-4">
            <p class="text-sm font-medium text-gray-600 mb-2">Sources:</p>
            <ul class="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li v-for="(source, index) in result.sources" :key="index">
                {{ source }}
              </li>
            </ul>
          </div>

          <!-- Processing Time -->
          <div class="text-xs text-gray-500 text-center">
            Processed in {{ (result.processingTime / 1000).toFixed(2) }}s
          </div>

          <!-- Feedback -->
          <div class="flex items-center justify-center space-x-2">
            <span class="text-sm text-gray-600">Was this helpful?</span>
            <el-rate
              v-model="feedback"
              @change="submitFeedback"
              :max="5"
              size="small"
            />
          </div>
        </div>

        <!-- Data Tab -->
        <div v-if="activeTab === 'data'">
          <!-- Table View -->
          <div v-if="result.data && Array.isArray(result.data)" class="overflow-auto">
            <el-table :data="result.data" border stripe>
              <el-table-column
                v-for="(value, key) in result.data[0]"
                :key="key"
                :prop="key"
                :label="key"
              />
            </el-table>
          </div>

          <!-- JSON View -->
          <div v-else-if="result.data" class="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto">
            <pre>{{ JSON.stringify(result.data, null, 2) }}</pre>
          </div>

          <!-- No Data -->
          <div v-else class="text-center py-8 text-gray-500">
            <p>No structured data available</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer Actions -->
    <div v-if="queryStore.hasResult" class="p-4 border-t border-gray-300">
      <ExportDialog :result="result" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Loading } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useQueryStore } from '../stores/queries';
import ExportDialog from './ExportDialog.vue';

const queryStore = useQueryStore();

const activeTab = ref('answer');
const feedback = ref(0);

const result = computed(() => queryStore.currentResult || {});

const getConfidenceType = (confidence) => {
  if (confidence >= 0.8) return 'success';
  if (confidence >= 0.6) return 'warning';
  return 'danger';
};

const submitFeedback = async (rating) => {
  if (result.value.queryId) {
    try {
      await queryStore.submitFeedback(result.value.queryId, rating);
      ElMessage.success('Thank you for your feedback!');
    } catch (error) {
      ElMessage.error('Failed to submit feedback');
    }
  }
};
</script>

<style scoped>
.prose {
  line-height: 1.6;
}
</style>
