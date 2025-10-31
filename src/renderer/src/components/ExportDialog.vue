<template>
  <div>
    <el-button @click="dialogVisible = true" type="success" class="w-full">
      <el-icon><Download /></el-icon>
      <span>Export Results</span>
    </el-button>

    <el-dialog
      v-model="dialogVisible"
      title="Export Results"
      width="500px"
    >
      <el-form :model="exportForm" label-width="120px">
        <el-form-item label="Export Format">
          <el-select v-model="exportForm.format" class="w-full">
            <el-option label="CSV" value="csv">
              <span>📊 CSV - Comma-separated values</span>
            </el-option>
            <el-option label="Excel (XLSX)" value="xlsx">
              <span>📗 Excel - Microsoft Excel format</span>
            </el-option>
            <el-option label="JSON" value="json">
              <span>🔢 JSON - JavaScript Object Notation</span>
            </el-option>
            <el-option label="Text File" value="txt">
              <span>📝 Text - Plain text format</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="Include">
          <el-checkbox-group v-model="exportForm.include">
            <el-checkbox label="answer">Answer Text</el-checkbox>
            <el-checkbox label="confidence">Confidence Score</el-checkbox>
            <el-checkbox label="sources">Sources</el-checkbox>
            <el-checkbox label="metadata">Metadata</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="Filename">
          <el-input
            v-model="exportForm.filename"
            placeholder="Enter filename (without extension)"
          >
            <template #append>
              .{{ exportForm.format }}
            </template>
          </el-input>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">Cancel</el-button>
          <el-button
            type="primary"
            @click="handleExport"
            :loading="exporting"
          >
            Export
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Download } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useQueryStore } from '../stores/queries';

const props = defineProps({
  result: {
    type: Object,
    required: true
  }
});

const queryStore = useQueryStore();

const dialogVisible = ref(false);
const exporting = ref(false);

const exportForm = ref({
  format: 'csv',
  include: ['answer', 'confidence', 'sources'],
  filename: `analysis_${Date.now()}`
});

const handleExport = async () => {
  if (!exportForm.value.filename) {
    ElMessage.warning('Please enter a filename');
    return;
  }

  exporting.value = true;

  try {
    const destination = null; // Let the backend choose the destination
    
    const filePath = await queryStore.exportResult(
      props.result.queryId,
      exportForm.value.format,
      destination
    );

    ElMessage.success(`Exported successfully to ${filePath}`);
    dialogVisible.value = false;

    // Reset form
    exportForm.value = {
      format: 'csv',
      include: ['answer', 'confidence', 'sources'],
      filename: `analysis_${Date.now()}`
    };
  } catch (error) {
    ElMessage.error('Export failed: ' + error.message);
  } finally {
    exporting.value = false;
  }
};
</script>
