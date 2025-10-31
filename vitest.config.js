import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '*.config.js',
        'src/main/',
        'src/preload/',
        'dist/',
        'out/'
      ]
    },
    include: ['tests/**/*.{test,spec}.js'],
    exclude: ['node_modules', 'dist', 'out', 'tests/e2e']
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/renderer/src'),
      '@stores': resolve(__dirname, 'src/renderer/src/stores'),
      '@components': resolve(__dirname, 'src/renderer/src/components'),
      '@views': resolve(__dirname, 'src/renderer/src/views'),
      '@utils': resolve(__dirname, 'src/renderer/src/utils')
    }
  }
});
