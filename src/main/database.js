const Datastore = require('nedb-promises');
const path = require('path');
const { app } = require('electron');
const logger = require('./logger');

const DB_DIR = path.join(app.getPath('userData'), 'db');

// Database instances
let documentsDb;
let queriesDb;
let sessionsDb;
let settingsDb;

// Initialize all databases
async function initDatabase() {
  try {
    // Documents database
    documentsDb = Datastore.create({
      filename: path.join(DB_DIR, 'documents.db'),
      autoload: true
    });

    // Queries database
    queriesDb = Datastore.create({
      filename: path.join(DB_DIR, 'queries.db'),
      autoload: true
    });

    // Sessions database
    sessionsDb = Datastore.create({
      filename: path.join(DB_DIR, 'sessions.db'),
      autoload: true
    });

    // Settings database
    settingsDb = Datastore.create({
      filename: path.join(DB_DIR, 'settings.db'),
      autoload: true
    });

    logger.info('Database initialized');
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
}

// Document operations
async function saveDocumentToDb(document) {
  const result = await documentsDb.update(
    { _id: document._id },
    document,
    { upsert: true, returnUpdatedDocs: true }
  );
  return result.affectedDocuments || document;
}

async function getDocumentFromDb(documentId) {
  return await documentsDb.findOne({ _id: documentId });
}

async function getAllDocumentsFromDb() {
  return await documentsDb.find({}).sort({ uploadDate: -1 });
}

async function deleteDocumentFromDb(documentId) {
  return await documentsDb.remove({ _id: documentId }, {});
}

async function updateDocumentMetadata(documentId, metadata) {
  await documentsDb.update(
    { _id: documentId },
    { $set: { metadata, lastAnalyzed: new Date() } },
    {}
  );
}

// Query operations
async function saveQueryToDb(queryData) {
  const doc = await queriesDb.insert(queryData);
  return doc._id;
}

async function getQueryFromDb(queryId) {
  return await queriesDb.findOne({ _id: queryId });
}

async function getQueryHistory(documentId) {
  return await queriesDb.find({ documentId }).sort({ timestamp: -1 });
}

async function saveFeedback(queryId, rating) {
  await queriesDb.update(
    { _id: queryId },
    { $set: { feedback: rating } },
    {}
  );
}

// Session operations
async function createSession(name) {
  const session = {
    name,
    documentIds: [],
    queryIds: [],
    createdDate: new Date(),
    lastModified: new Date(),
    tags: []
  };
  
  return await sessionsDb.insert(session);
}

async function loadSession(sessionId) {
  return await sessionsDb.findOne({ _id: sessionId });
}

async function saveSession(sessionData) {
  sessionData.lastModified = new Date();
  
  await sessionsDb.update(
    { _id: sessionData._id },
    sessionData,
    { upsert: true }
  );
}

async function deleteSession(sessionId) {
  return await sessionsDb.remove({ _id: sessionId }, {});
}

module.exports = {
  initDatabase,
  saveDocumentToDb,
  getDocumentFromDb,
  getAllDocumentsFromDb,
  deleteDocumentFromDb,
  updateDocumentMetadata,
  saveQueryToDb,
  getQueryFromDb,
  getQueryHistory,
  saveFeedback,
  createSession,
  loadSession,
  saveSession,
  deleteSession
};
