// Application-wide constants

// Application metadata
export const APP_NAME = 'DocAnalyzer AI';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Intelligent document analysis powered by IBM Granite AI';

// File constraints
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB default
export const MIN_FILE_SIZE = 1; // 1 byte
export const MAX_FILE_NAME_LENGTH = 255;

// Supported file types
export const SUPPORTED_EXTENSIONS = [
  // Documents
  'pdf', 'doc', 'docx', 'txt', 'rtf', 'odt',
  // Spreadsheets
  'xls', 'xlsx', 'csv', 'ods',
  // Images
  'jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'webp',
  // Presentations
  'ppt', 'pptx', 'odp',
  // Other
  'html', 'htm', 'xml', 'json', 'md'
];

// Query constraints
export const MIN_QUERY_LENGTH = 3;
export const MAX_QUERY_LENGTH = 5000;
export const MAX_QUERY_HISTORY = 50;

// AI model settings
export const AI_MODELS = {
  CHAT: 'ibm/granite-13b-chat-v2',
  CODE: 'ibm/granite-20b-code-instruct-v2'
};

export const DEFAULT_AI_SETTINGS = {
  model: AI_MODELS.CHAT,
  temperature: 0.7,
  maxTokens: 2048,
  timeout: 60000 // 60 seconds
};

// Export formats
export const EXPORT_FORMATS = {
  JSON: 'json',
  CSV: 'csv',
  XLSX: 'xlsx',
  TXT: 'txt'
};

export const EXPORT_FORMAT_LABELS = {
  [EXPORT_FORMATS.JSON]: 'JSON',
  [EXPORT_FORMATS.CSV]: 'CSV',
  [EXPORT_FORMATS.XLSX]: 'Excel (XLSX)',
  [EXPORT_FORMATS.TXT]: 'Text (TXT)'
};

// Output formats
export const OUTPUT_FORMATS = {
  TEXT: 'text',
  TABLE: 'table',
  CHART: 'chart',
  JSON: 'json'
};

export const OUTPUT_FORMAT_LABELS = {
  [OUTPUT_FORMATS.TEXT]: 'Text',
  [OUTPUT_FORMATS.TABLE]: 'Table',
  [OUTPUT_FORMATS.CHART]: 'Chart',
  [OUTPUT_FORMATS.JSON]: 'JSON'
};

// Quick query templates
export const QUICK_QUERIES = [
  'Summarize this document',
  'Extract all dates and numbers',
  'List all people mentioned',
  'Identify main topics',
  'Extract financial data'
];

// UI themes
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  AUTO: 'auto'
};

// Languages
export const LANGUAGES = {
  EN: 'en',
  ES: 'es',
  FR: 'fr',
  DE: 'de',
  ZH: 'zh'
};

export const LANGUAGE_LABELS = {
  [LANGUAGES.EN]: 'English',
  [LANGUAGES.ES]: 'Español',
  [LANGUAGES.FR]: 'Français',
  [LANGUAGES.DE]: 'Deutsch',
  [LANGUAGES.ZH]: '中文'
};

// Font sizes
export const FONT_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large'
};

// Confidence thresholds
export const CONFIDENCE_LEVELS = {
  HIGH: 0.8,
  MEDIUM: 0.6,
  LOW: 0.0
};

// Processing options
export const PROCESSING_OPTIONS = {
  OCR: 'ocr',
  TABLES: 'tables',
  IMAGES: 'images',
  FORMULAS: 'formulas'
};

// Status types
export const STATUS_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  LOADING: 'loading'
};

// Error messages
export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: 'File size exceeds maximum allowed size',
  FILE_NOT_SUPPORTED: 'File type is not supported',
  QUERY_TOO_SHORT: 'Query is too short',
  QUERY_TOO_LONG: 'Query is too long',
  INVALID_FILE_NAME: 'Invalid file name',
  NETWORK_ERROR: 'Network error occurred',
  PARSE_ERROR: 'Failed to parse document',
  AI_ERROR: 'AI processing failed',
  EXPORT_ERROR: 'Failed to export results',
  DATABASE_ERROR: 'Database operation failed'
};

// Success messages
export const SUCCESS_MESSAGES = {
  FILE_IMPORTED: 'File imported successfully',
  FILE_DELETED: 'File deleted successfully',
  QUERY_PROCESSED: 'Query processed successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
  EXPORT_COMPLETE: 'Export completed successfully',
  FEEDBACK_SUBMITTED: 'Feedback submitted successfully'
};

// Database collections
export const DB_COLLECTIONS = {
  DOCUMENTS: 'documents',
  QUERIES: 'queries',
  SESSIONS: 'sessions',
  SETTINGS: 'settings'
};

// IPC channels
export const IPC_CHANNELS = {
  DOCUMENT_IMPORT: 'document:import',
  DOCUMENT_DELETE: 'document:delete',
  DOCUMENT_GET_LIST: 'document:getList',
  DOCUMENT_GET_PREVIEW: 'document:getPreview',
  ANALYSIS_QUERY: 'analysis:query',
  ANALYSIS_CANCEL: 'analysis:cancel',
  ANALYSIS_GET_HISTORY: 'analysis:getHistory',
  ANALYSIS_FEEDBACK: 'analysis:feedback',
  EXPORT_RESULT: 'export:result',
  SESSION_CREATE: 'session:create',
  SESSION_LOAD: 'session:load',
  SESSION_SAVE: 'session:save',
  SESSION_DELETE: 'session:delete',
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_RESET: 'settings:reset',
  DIALOG_OPEN_FILE: 'dialog:openFile',
  DIALOG_OPEN_FILES: 'dialog:openFiles'
};

// Local storage keys
export const STORAGE_KEYS = {
  THEME: 'app-theme',
  LANGUAGE: 'app-language',
  TUTORIAL_DISMISSED: 'tutorial-dismissed',
  RECENT_QUERIES: 'recent-queries',
  UI_STATE: 'ui-state'
};

// API endpoints (for mock mode)
export const API_ENDPOINTS = {
  PARSE: '/api/parse',
  QUERY: '/api/query',
  EXPORT: '/api/export'
};

// Timeouts
export const TIMEOUTS = {
  SHORT: 5000,    // 5 seconds
  MEDIUM: 30000,  // 30 seconds
  LONG: 60000,    // 60 seconds
  VERY_LONG: 300000 // 5 minutes
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 10
};

// Chart colors
export const CHART_COLORS = [
  '#1e3a8a', // primary-900
  '#14b8a6', // secondary-500
  '#f59e0b', // accent-500
  '#ef4444', // red-500
  '#10b981', // green-500
  '#6366f1', // indigo-500
  '#ec4899', // pink-500
  '#8b5cf6'  // purple-500
];
