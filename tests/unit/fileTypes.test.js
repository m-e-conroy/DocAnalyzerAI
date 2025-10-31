import { describe, it, expect, beforeEach } from 'vitest';
import { getFileCategory, isSupported, getFileIcon } from '@/utils/fileTypes';

describe('fileTypes utility', () => {
  describe('getFileCategory', () => {
    it('should categorize document types correctly', () => {
      expect(getFileCategory('pdf')).toBe('document');
      expect(getFileCategory('docx')).toBe('document');
      expect(getFileCategory('txt')).toBe('document');
    });

    it('should categorize spreadsheet types correctly', () => {
      expect(getFileCategory('xlsx')).toBe('spreadsheet');
      expect(getFileCategory('csv')).toBe('spreadsheet');
      expect(getFileCategory('xls')).toBe('spreadsheet');
    });

    it('should categorize image types correctly', () => {
      expect(getFileCategory('jpg')).toBe('image');
      expect(getFileCategory('png')).toBe('image');
      expect(getFileCategory('gif')).toBe('image');
    });

    it('should categorize presentation types correctly', () => {
      expect(getFileCategory('pptx')).toBe('presentation');
      expect(getFileCategory('ppt')).toBe('presentation');
    });

    it('should handle unknown extensions', () => {
      expect(getFileCategory('unknown')).toBe('other');
      expect(getFileCategory('')).toBe('other');
    });

    it('should be case insensitive', () => {
      expect(getFileCategory('PDF')).toBe('document');
      expect(getFileCategory('JpG')).toBe('image');
    });
  });

  describe('isSupported', () => {
    it('should return true for supported types', () => {
      expect(isSupported('pdf')).toBe(true);
      expect(isSupported('docx')).toBe(true);
      expect(isSupported('xlsx')).toBe(true);
      expect(isSupported('jpg')).toBe(true);
    });

    it('should return false for unsupported types', () => {
      expect(isSupported('exe')).toBe(false);
      expect(isSupported('zip')).toBe(false);
      expect(isSupported('mp4')).toBe(false);
    });

    it('should be case insensitive', () => {
      expect(isSupported('PDF')).toBe(true);
      expect(isSupported('DOCX')).toBe(true);
    });

    it('should handle empty input', () => {
      expect(isSupported('')).toBe(false);
      expect(isSupported(null)).toBe(false);
    });
  });

  describe('getFileIcon', () => {
    it('should return specific icons for known types', () => {
      expect(getFileIcon('pdf')).toBe('📄');
      expect(getFileIcon('docx')).toBe('📝');
      expect(getFileIcon('xlsx')).toBe('📊');
      expect(getFileIcon('jpg')).toBe('🖼️');
    });

    it('should return category icons for supported types', () => {
      expect(getFileIcon('odt')).toBe('📄'); // document category
      expect(getFileIcon('ods')).toBe('📊'); // spreadsheet category
    });

    it('should return default icon for unsupported types', () => {
      expect(getFileIcon('unknown')).toBe('📎');
      expect(getFileIcon('')).toBe('📎');
    });

    it('should be case insensitive', () => {
      expect(getFileIcon('PDF')).toBe('📄');
      expect(getFileIcon('JpG')).toBe('🖼️');
    });
  });
});
