// Input validation utilities

export function isValidEmail(email) {
  if (!email) return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidUrl(url) {
  if (!url) return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isValidFilePath(filePath) {
  if (!filePath) return false;
  
  // Basic checks for valid file paths
  const invalidChars = /[<>"|?*]/;
  return !invalidChars.test(filePath);
}

export function isValidFileName(fileName) {
  if (!fileName) return false;
  
  // Check for invalid characters in file names
  const invalidChars = /[<>:"/\\|?*\x00-\x1f]/;
  if (invalidChars.test(fileName)) return false;
  
  // Check for reserved names on Windows
  const reservedNames = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'COM2', 'COM3', 'COM4', 
                          'COM5', 'COM6', 'COM7', 'COM8', 'COM9', 'LPT1', 'LPT2', 
                          'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'];
  const nameWithoutExt = fileName.split('.')[0].toUpperCase();
  if (reservedNames.includes(nameWithoutExt)) return false;
  
  return true;
}

export function isValidRange(value, min, max) {
  if (value === null || value === undefined) return false;
  return value >= min && value <= max;
}

export function isValidJson(str) {
  if (!str) return false;
  
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeFileName(fileName) {
  if (!fileName) return 'untitled';
  
  // Replace invalid characters with underscores
  let sanitized = fileName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
  
  // Remove leading/trailing spaces and dots
  sanitized = sanitized.trim().replace(/^\.+|\.+$/g, '');
  
  // Limit length (255 is common file system limit)
  if (sanitized.length > 255) {
    const ext = sanitized.split('.').pop();
    const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf('.'));
    sanitized = nameWithoutExt.substring(0, 255 - ext.length - 1) + '.' + ext;
  }
  
  return sanitized || 'untitled';
}

export function validateQuery(query) {
  const errors = [];
  
  if (!query || typeof query !== 'string') {
    errors.push('Query must be a non-empty string');
  } else {
    if (query.trim().length === 0) {
      errors.push('Query cannot be empty');
    }
    if (query.length > 5000) {
      errors.push('Query is too long (maximum 5000 characters)');
    }
    if (query.trim().length < 3) {
      errors.push('Query is too short (minimum 3 characters)');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateSettings(settings) {
  const errors = [];
  
  // AI settings validation
  if (settings.ai) {
    if (settings.ai.temperature !== undefined) {
      if (!isValidRange(settings.ai.temperature, 0, 1)) {
        errors.push('AI temperature must be between 0 and 1');
      }
    }
    if (settings.ai.maxTokens !== undefined) {
      if (!isValidRange(settings.ai.maxTokens, 1, 8192)) {
        errors.push('AI max tokens must be between 1 and 8192');
      }
    }
  }
  
  // Document settings validation
  if (settings.documents) {
    if (settings.documents.maxFileSize !== undefined) {
      if (settings.documents.maxFileSize < 1024 * 1024) {
        errors.push('Maximum file size must be at least 1 MB');
      }
      if (settings.documents.maxFileSize > 500 * 1024 * 1024) {
        errors.push('Maximum file size cannot exceed 500 MB');
      }
    }
  }
  
  // UI settings validation
  if (settings.ui) {
    if (settings.ui.fontSize !== undefined) {
      const validSizes = ['small', 'medium', 'large'];
      if (!validSizes.includes(settings.ui.fontSize)) {
        errors.push('Font size must be small, medium, or large');
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
