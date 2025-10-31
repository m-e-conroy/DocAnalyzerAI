const fs = require('fs').promises;
const path = require('path');
const { app } = require('electron');
const crypto = require('crypto');
const { getDocumentFromDb, saveDocumentToDb, deleteDocumentFromDb, getAllDocumentsFromDb } = require('./database');
const logger = require('./logger');

// Get application data directory
const APP_DATA_DIR = app.getPath('userData');
const DOCUMENTS_DIR = path.join(APP_DATA_DIR, 'documents');

// Ensure documents directory exists
async function ensureDocumentsDir() {
  try {
    await fs.mkdir(DOCUMENTS_DIR, { recursive: true });
  } catch (error) {
    logger.error('Failed to create documents directory:', error);
  }
}

// Generate unique document ID
function generateDocumentId() {
  return crypto.randomBytes(16).toString('hex');
}

// Get file extension
function getFileExtension(filename) {
  return path.extname(filename).toLowerCase().slice(1);
}

// Get file size
async function getFileSize(filePath) {
  const stats = await fs.stat(filePath);
  return stats.size;
}

// Import a document
async function importDocument(filePath, options = {}) {
  await ensureDocumentsDir();

  try {
    // Validate file exists
    await fs.access(filePath);

    const filename = path.basename(filePath);
    const fileType = getFileExtension(filename);
    const fileSize = await getFileSize(filePath);
    const documentId = generateDocumentId();
    
    // Copy file to documents directory
    const destPath = path.join(DOCUMENTS_DIR, `${documentId}_${filename}`);
    await fs.copyFile(filePath, destPath);

    // Create document metadata
    const document = {
      _id: documentId,
      filename,
      filepath: destPath,
      fileType,
      fileSize,
      uploadDate: new Date(),
      lastAnalyzed: null,
      pageCount: 0, // Will be updated after parsing
      metadata: {},
      thumbnail: null
    };

    // Save to database
    await saveDocumentToDb(document);

    logger.info('Document imported successfully:', documentId);
    return {
      documentId,
      filename,
      fileType,
      fileSize,
      uploadDate: document.uploadDate
    };
  } catch (error) {
    logger.error('Failed to import document:', error);
    throw new Error(`Failed to import document: ${error.message}`);
  }
}

// Delete a document
async function deleteDocument(documentId) {
  try {
    const document = await getDocumentFromDb(documentId);
    
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete physical file
    try {
      await fs.unlink(document.filepath);
    } catch (error) {
      logger.warn('Failed to delete physical file:', error);
    }

    // Delete from database
    await deleteDocumentFromDb(documentId);

    logger.info('Document deleted successfully:', documentId);
  } catch (error) {
    logger.error('Failed to delete document:', error);
    throw new Error(`Failed to delete document: ${error.message}`);
  }
}

// Get list of all documents
async function getDocumentList() {
  try {
    const documents = await getAllDocumentsFromDb();
    
    // Return simplified list
    return documents.map(doc => ({
      id: doc._id,
      filename: doc.filename,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      uploadDate: doc.uploadDate,
      lastAnalyzed: doc.lastAnalyzed,
      pageCount: doc.pageCount
    }));
  } catch (error) {
    logger.error('Failed to get document list:', error);
    throw new Error(`Failed to get document list: ${error.message}`);
  }
}

// Get document preview
async function getDocumentPreview(documentId) {
  try {
    const document = await getDocumentFromDb(documentId);
    
    if (!document) {
      throw new Error('Document not found');
    }

    return {
      id: document._id,
      filename: document.filename,
      fileType: document.fileType,
      filepath: document.filepath,
      thumbnail: document.thumbnail,
      metadata: document.metadata,
      pageCount: document.pageCount
    };
  } catch (error) {
    logger.error('Failed to get document preview:', error);
    throw new Error(`Failed to get document preview: ${error.message}`);
  }
}

// Update document metadata
async function updateDocumentMetadata(documentId, metadata) {
  try {
    const document = await getDocumentFromDb(documentId);
    
    if (!document) {
      throw new Error('Document not found');
    }

    document.metadata = { ...document.metadata, ...metadata };
    document.lastAnalyzed = new Date();
    
    await saveDocumentToDb(document);
    
    logger.info('Document metadata updated:', documentId);
  } catch (error) {
    logger.error('Failed to update document metadata:', error);
    throw new Error(`Failed to update document metadata: ${error.message}`);
  }
}

module.exports = {
  importDocument,
  deleteDocument,
  getDocumentList,
  getDocumentPreview,
  updateDocumentMetadata,
  DOCUMENTS_DIR
};
