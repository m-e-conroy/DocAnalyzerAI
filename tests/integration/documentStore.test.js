import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useDocumentStore } from '@/stores/documents';

describe('Document Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    
    // Mock window.electronAPI
    window.electronAPI = {
      invoke: async (channel, ...args) => {
        if (channel === 'document:getList') {
          return {
            success: true,
            data: [
              {
                id: 'doc1',
                fileName: 'test.pdf',
                filePath: '/path/to/test.pdf',
                fileSize: 1024,
                fileType: 'pdf',
                pageCount: 5,
                importedAt: new Date().toISOString()
              }
            ]
          };
        }
        if (channel === 'document:import') {
          return {
            success: true,
            data: {
              id: 'doc2',
              fileName: args[0].split('/').pop(),
              filePath: args[0],
              fileSize: 2048,
              fileType: 'pdf',
              pageCount: 10,
              importedAt: new Date().toISOString()
            }
          };
        }
        if (channel === 'document:delete') {
          return { success: true };
        }
        if (channel === 'document:getPreview') {
          return {
            success: true,
            data: {
              text: 'Sample preview text',
              metadata: {}
            }
          };
        }
        return { success: false, error: 'Unknown channel' };
      }
    };
  });

  it('should initialize with empty state', () => {
    const store = useDocumentStore();
    
    expect(store.documents).toEqual([]);
    expect(store.selectedDocumentId).toBeNull();
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('should load documents', async () => {
    const store = useDocumentStore();
    
    await store.loadDocuments();
    
    expect(store.documents).toHaveLength(1);
    expect(store.documents[0].id).toBe('doc1');
    expect(store.documents[0].fileName).toBe('test.pdf');
  });

  it('should import a document', async () => {
    const store = useDocumentStore();
    
    const result = await store.importDocument('/path/to/new.pdf');
    
    expect(result.success).toBe(true);
    expect(result.document.id).toBe('doc2');
  });

  it('should select a document', () => {
    const store = useDocumentStore();
    store.documents = [
      { id: 'doc1', fileName: 'test.pdf' }
    ];
    
    store.selectDocument('doc1');
    
    expect(store.selectedDocumentId).toBe('doc1');
    expect(store.selectedDocument.id).toBe('doc1');
  });

  it('should delete a document', async () => {
    const store = useDocumentStore();
    store.documents = [
      { id: 'doc1', fileName: 'test.pdf' }
    ];
    
    const result = await store.deleteDocument('doc1');
    
    expect(result.success).toBe(true);
    expect(store.documents).toHaveLength(0);
  });

  it('should get document preview', async () => {
    const store = useDocumentStore();
    
    const preview = await store.getDocumentPreview('doc1');
    
    expect(preview.success).toBe(true);
    expect(preview.preview.text).toBe('Sample preview text');
  });

  it('should handle errors gracefully', async () => {
    const store = useDocumentStore();
    
    window.electronAPI.invoke = async () => ({
      success: false,
      error: 'Test error'
    });
    
    const result = await store.loadDocuments();
    
    expect(result.success).toBe(false);
    expect(store.error).toBe('Test error');
  });

  it('should compute selected document', () => {
    const store = useDocumentStore();
    store.documents = [
      { id: 'doc1', fileName: 'test1.pdf' },
      { id: 'doc2', fileName: 'test2.pdf' }
    ];
    store.selectedDocumentId = 'doc2';
    
    expect(store.selectedDocument.fileName).toBe('test2.pdf');
  });

  it('should return null for invalid selected document', () => {
    const store = useDocumentStore();
    store.documents = [
      { id: 'doc1', fileName: 'test.pdf' }
    ];
    store.selectedDocumentId = 'invalid';
    
    expect(store.selectedDocument).toBeNull();
  });
});
