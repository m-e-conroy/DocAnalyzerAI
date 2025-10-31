// File size formatting utilities

export function formatFileSize(bytes, options = {}) {
  if (bytes === 0) return '0 Bytes';
  if (!bytes || bytes < 0) return 'Unknown';
  
  const decimals = options.decimals !== undefined ? options.decimals : 2;
  const useBinary = options.binary !== false; // Use binary (1024) by default
  
  const k = useBinary ? 1024 : 1000;
  const sizes = useBinary 
    ? ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB']
    : ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  
  return `${value.toFixed(decimals)} ${sizes[i]}`;
}

export function parseFileSize(sizeString) {
  if (!sizeString) return 0;
  
  // Extract number and unit
  const match = sizeString.match(/^([\d.]+)\s*([A-Za-z]+)$/);
  if (!match) return 0;
  
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  
  const units = {
    'B': 1,
    'BYTES': 1,
    'KB': 1000,
    'KIB': 1024,
    'MB': 1000000,
    'MIB': 1048576,
    'GB': 1000000000,
    'GIB': 1073741824,
    'TB': 1000000000000,
    'TIB': 1099511627776
  };
  
  const multiplier = units[unit] || units[unit.replace(/S$/, '')] || 1;
  return Math.round(value * multiplier);
}

export function formatPercentage(value, decimals = 1) {
  if (value === null || value === undefined) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatNumber(number, options = {}) {
  if (number === null || number === undefined) return '0';
  
  return number.toLocaleString(undefined, {
    minimumFractionDigits: options.minDecimals || 0,
    maximumFractionDigits: options.maxDecimals || 2,
    ...options
  });
}
