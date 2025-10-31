<template>
  <div class="h-full flex">
    <!-- Document Library -->
    <DocumentLibrary class="w-64 border-r border-gray-300" />

    <!-- Document Preview -->
    <DocumentPreview class="flex-1 border-r border-gray-300" />

    <!-- Analysis Results -->
    <div class="w-96 flex flex-col">
      <QueryInterface class="border-b border-gray-300" />
      <ResultsPanel class="flex-1 overflow-auto" />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import DocumentLibrary from '../components/DocumentLibrary.vue';
import DocumentPreview from '../components/DocumentPreview.vue';
import QueryInterface from '../components/QueryInterface.vue';
import ResultsPanel from '../components/ResultsPanel.vue';
import { useDocumentStore } from '../stores/documents';

const documentStore = useDocumentStore();

onMounted(async () => {
  await documentStore.loadDocuments();
});
</script>
