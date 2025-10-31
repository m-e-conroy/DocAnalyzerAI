// File type utilities

export const FILE_TYPES = {
  DOCUMENT: ['pdf', 'docx', 'doc', 'txt', 'rtf'],
  SPREADSHEET: ['xlsx', 'xls', 'csv'],
  IMAGE: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'tif'],
  PRESENTATION: ['pptx', 'ppt']
};

export function getFileCategory(extension) {
  const ext = extension.toLowerCase().replace('.', '');
  
  if (FILE_TYPES.DOCUMENT.includes(ext)) return 'document';
  if (FILE_TYPES.SPREADSHEET.includes(ext)) return 'spreadsheet';
  if (FILE_TYPES.IMAGE.includes(ext)) return 'image';
  if (FILE_TYPES.PRESENTATION.includes(ext)) return 'presentation';
  
  return 'unknown';
}

export function isSupported(extension) {
  const ext = extension.toLowerCase().replace('.', '');
  return Object.values(FILE_TYPES).flat().includes(ext);
}

export function getFileIcon(extension) {
  const category = getFileCategory(extension);
  
  const icons = {
    document: '📄',
    spreadsheet: '📊',
    image: '🖼️',
    presentation: '📽️',
    unknown: '📎'
  };
  
  // Specific icons for common types
  const specificIcons = {
    pdf: '📕',
    docx: '📘',
    doc: '📘',
    xlsx: '📊',
    xls: '📊',
    txt: '📝',
    csv: '📋',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️'
  };
  
  const ext = extension.toLowerCase().replace('.', '');
  return specificIcons[ext] || icons[category];
}
