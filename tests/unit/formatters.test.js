import { describe, it, expect, beforeEach, vi } from 'vitest';
import { formatFileSize, formatPercentage, formatNumber, parseFileSize } from '@/utils/formatters';

describe('formatters utility', () => {
  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(100)).toBe('100.00 Bytes');
      expect(formatFileSize(1024)).toBe('1.00 KiB');
      expect(formatFileSize(1048576)).toBe('1.00 MiB');
      expect(formatFileSize(1073741824)).toBe('1.00 GiB');
    });

    it('should handle invalid input', () => {
      expect(formatFileSize(null)).toBe('Unknown');
      expect(formatFileSize(-100)).toBe('Unknown');
      expect(formatFileSize(undefined)).toBe('Unknown');
    });

    it('should respect decimal option', () => {
      expect(formatFileSize(1536, { decimals: 0 })).toBe('2 KiB');
      expect(formatFileSize(1536, { decimals: 1 })).toBe('1.5 KiB');
      expect(formatFileSize(1536, { decimals: 3 })).toBe('1.500 KiB');
    });

    it('should support decimal units', () => {
      expect(formatFileSize(1000, { binary: false })).toBe('1.00 KB');
      expect(formatFileSize(1000000, { binary: false })).toBe('1.00 MB');
    });
  });

  describe('parseFileSize', () => {
    it('should parse size strings correctly', () => {
      expect(parseFileSize('1 KB')).toBe(1000);
      expect(parseFileSize('1 KiB')).toBe(1024);
      expect(parseFileSize('1.5 MB')).toBe(1500000);
      expect(parseFileSize('2 GiB')).toBe(2147483648);
    });

    it('should handle invalid input', () => {
      expect(parseFileSize('')).toBe(0);
      expect(parseFileSize('invalid')).toBe(0);
      expect(parseFileSize(null)).toBe(0);
    });
  });

  describe('formatPercentage', () => {
    it('should format percentages correctly', () => {
      expect(formatPercentage(0.5)).toBe('50.0%');
      expect(formatPercentage(0.875)).toBe('87.5%');
      expect(formatPercentage(1)).toBe('100.0%');
    });

    it('should respect decimal places', () => {
      expect(formatPercentage(0.12345, 0)).toBe('12%');
      expect(formatPercentage(0.12345, 2)).toBe('12.35%');
    });

    it('should handle edge cases', () => {
      expect(formatPercentage(null)).toBe('0%');
      expect(formatPercentage(undefined)).toBe('0%');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with locale', () => {
      const result = formatNumber(1234.56);
      expect(result).toContain('1');
      expect(result).toContain('234');
    });

    it('should handle null/undefined', () => {
      expect(formatNumber(null)).toBe('0');
      expect(formatNumber(undefined)).toBe('0');
    });
  });
});
