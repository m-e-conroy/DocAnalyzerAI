// Test setup file for Vitest
import { vi } from 'vitest';

// Mock Electron APIs
global.window = global.window || {};
global.window.electronAPI = {
  invoke: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  openFile: vi.fn(),
  openFiles: vi.fn(),
};

global.window.documentAPI = {
  import: vi.fn(),
  delete: vi.fn(),
  getList: vi.fn(),
  getPreview: vi.fn(),
};

global.window.versions = {
  node: '18.0.0',
  chrome: '110.0.0',
  electron: '28.0.0',
};

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock;

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Suppress console warnings in tests
global.console = {
  ...console,
  warn: vi.fn(),
  error: vi.fn(),
};
