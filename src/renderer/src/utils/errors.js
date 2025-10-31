// Error handling utilities

export class AppError extends Error {
  constructor(message, code, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date();
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      details: this.details,
      timestamp: this.timestamp
    };
  }
}

// Error codes
export const ERROR_CODES = {
  // File errors
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  FILE_NOT_SUPPORTED: 'FILE_NOT_SUPPORTED',
  FILE_READ_ERROR: 'FILE_READ_ERROR',
  FILE_WRITE_ERROR: 'FILE_WRITE_ERROR',
  
  // Query errors
  QUERY_INVALID: 'QUERY_INVALID',
  QUERY_TOO_SHORT: 'QUERY_TOO_SHORT',
  QUERY_TOO_LONG: 'QUERY_TOO_LONG',
  QUERY_TIMEOUT: 'QUERY_TIMEOUT',
  
  // AI errors
  AI_NOT_AVAILABLE: 'AI_NOT_AVAILABLE',
  AI_RATE_LIMIT: 'AI_RATE_LIMIT',
  AI_PROCESSING_ERROR: 'AI_PROCESSING_ERROR',
  AI_INVALID_RESPONSE: 'AI_INVALID_RESPONSE',
  
  // Database errors
  DB_CONNECTION_ERROR: 'DB_CONNECTION_ERROR',
  DB_QUERY_ERROR: 'DB_QUERY_ERROR',
  DB_WRITE_ERROR: 'DB_WRITE_ERROR',
  
  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',
  
  // Export errors
  EXPORT_ERROR: 'EXPORT_ERROR',
  EXPORT_FORMAT_INVALID: 'EXPORT_FORMAT_INVALID',
  
  // Settings errors
  SETTINGS_INVALID: 'SETTINGS_INVALID',
  SETTINGS_SAVE_ERROR: 'SETTINGS_SAVE_ERROR',
  
  // Generic errors
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED'
};

// Error handlers
export function handleError(error, context = {}) {
  // Log error
  console.error('Error occurred:', {
    error: error instanceof AppError ? error.toJSON() : {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    context
  });
  
  // Create user-friendly error message
  let message = 'An unexpected error occurred';
  
  if (error instanceof AppError) {
    message = error.message;
  } else if (error.message) {
    message = error.message;
  }
  
  return {
    success: false,
    error: {
      message,
      code: error.code || ERROR_CODES.UNKNOWN_ERROR,
      details: error.details || null
    }
  };
}

export function isRetryableError(error) {
  if (!(error instanceof AppError)) {
    return false;
  }
  
  const retryableCodes = [
    ERROR_CODES.NETWORK_ERROR,
    ERROR_CODES.NETWORK_TIMEOUT,
    ERROR_CODES.AI_RATE_LIMIT,
    ERROR_CODES.DB_CONNECTION_ERROR
  ];
  
  return retryableCodes.includes(error.code);
}

export async function retryOperation(operation, options = {}) {
  const maxRetries = options.maxRetries || 3;
  const delay = options.delay || 1000;
  const backoff = options.backoff || 2;
  
  let lastError;
  let currentDelay = delay;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxRetries || !isRetryableError(error)) {
        throw error;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, currentDelay));
      currentDelay *= backoff;
    }
  }
  
  throw lastError;
}

export function getErrorMessage(error) {
  if (!error) return 'Unknown error';
  
  if (error instanceof AppError) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'Unknown error';
}

export function getUserFriendlyMessage(error) {
  if (!error) return 'An error occurred';
  
  const errorCode = error.code || ERROR_CODES.UNKNOWN_ERROR;
  
  const messages = {
    [ERROR_CODES.FILE_NOT_FOUND]: 'The file could not be found',
    [ERROR_CODES.FILE_TOO_LARGE]: 'The file is too large to process',
    [ERROR_CODES.FILE_NOT_SUPPORTED]: 'This file type is not supported',
    [ERROR_CODES.FILE_READ_ERROR]: 'Unable to read the file',
    [ERROR_CODES.FILE_WRITE_ERROR]: 'Unable to save the file',
    [ERROR_CODES.QUERY_INVALID]: 'The query is invalid',
    [ERROR_CODES.QUERY_TOO_SHORT]: 'The query is too short',
    [ERROR_CODES.QUERY_TOO_LONG]: 'The query is too long',
    [ERROR_CODES.QUERY_TIMEOUT]: 'The query timed out',
    [ERROR_CODES.AI_NOT_AVAILABLE]: 'AI service is not available',
    [ERROR_CODES.AI_RATE_LIMIT]: 'Too many requests. Please try again later',
    [ERROR_CODES.AI_PROCESSING_ERROR]: 'AI processing failed',
    [ERROR_CODES.AI_INVALID_RESPONSE]: 'Invalid response from AI',
    [ERROR_CODES.DB_CONNECTION_ERROR]: 'Database connection failed',
    [ERROR_CODES.DB_QUERY_ERROR]: 'Database query failed',
    [ERROR_CODES.DB_WRITE_ERROR]: 'Unable to save to database',
    [ERROR_CODES.NETWORK_ERROR]: 'Network error occurred',
    [ERROR_CODES.NETWORK_TIMEOUT]: 'Request timed out',
    [ERROR_CODES.EXPORT_ERROR]: 'Export failed',
    [ERROR_CODES.EXPORT_FORMAT_INVALID]: 'Invalid export format',
    [ERROR_CODES.SETTINGS_INVALID]: 'Invalid settings',
    [ERROR_CODES.SETTINGS_SAVE_ERROR]: 'Unable to save settings',
    [ERROR_CODES.VALIDATION_ERROR]: 'Validation failed',
    [ERROR_CODES.PERMISSION_DENIED]: 'Permission denied',
    [ERROR_CODES.UNKNOWN_ERROR]: 'An unexpected error occurred'
  };
  
  return messages[errorCode] || messages[ERROR_CODES.UNKNOWN_ERROR];
}
