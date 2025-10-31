// Local storage utilities

export function getItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return defaultValue;
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Error writing to localStorage:', error);
    return false;
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error removing from localStorage:', error);
    return false;
  }
}

export function clear() {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
}

export function hasItem(key) {
  return localStorage.getItem(key) !== null;
}

// Typed storage helpers
export function getBoolean(key, defaultValue = false) {
  const value = getItem(key, defaultValue);
  return Boolean(value);
}

export function getNumber(key, defaultValue = 0) {
  const value = getItem(key, defaultValue);
  return Number(value) || defaultValue;
}

export function getString(key, defaultValue = '') {
  const value = getItem(key, defaultValue);
  return String(value || defaultValue);
}

export function getArray(key, defaultValue = []) {
  const value = getItem(key, defaultValue);
  return Array.isArray(value) ? value : defaultValue;
}

export function getObject(key, defaultValue = {}) {
  const value = getItem(key, defaultValue);
  return (typeof value === 'object' && value !== null) ? value : defaultValue;
}

// Storage size utilities
export function getStorageSize() {
  let total = 0;
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }
  
  return total;
}

export function getStorageUsage() {
  const size = getStorageSize();
  const maxSize = 5 * 1024 * 1024; // 5MB typical limit
  
  return {
    used: size,
    available: maxSize - size,
    percentage: (size / maxSize) * 100
  };
}

// Cleanup utilities
export function removeExpiredItems() {
  const now = Date.now();
  const keysToRemove = [];
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key) && key.startsWith('temp_')) {
      try {
        const item = JSON.parse(localStorage[key]);
        if (item.expiry && item.expiry < now) {
          keysToRemove.push(key);
        }
      } catch (error) {
        // Invalid JSON, skip
      }
    }
  }
  
  keysToRemove.forEach(key => removeItem(key));
  return keysToRemove.length;
}

export function setTempItem(key, value, ttlMinutes = 60) {
  const expiry = Date.now() + (ttlMinutes * 60 * 1000);
  return setItem(key, { value, expiry });
}

export function getTempItem(key) {
  const item = getItem(key);
  
  if (!item || !item.expiry) {
    return null;
  }
  
  if (item.expiry < Date.now()) {
    removeItem(key);
    return null;
  }
  
  return item.value;
}
