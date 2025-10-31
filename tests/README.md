# Testing Guide

This directory contains tests for the DocAnalyzer AI application.

## Test Structure

```
tests/
├── unit/              # Unit tests for utilities and pure functions
├── integration/       # Integration tests for components and stores
├── e2e/              # End-to-end tests with Playwright
└── setup.js          # Test setup and mocks
```

## Running Tests

### Unit Tests
```bash
# Run all unit tests
npm run test:unit

# Run tests in watch mode
npm run test:unit -- --watch

# Run with coverage
npm run test:unit -- --coverage
```

### Integration Tests
```bash
# Run integration tests
npm run test:integration

# Run specific test file
npm run test -- tests/integration/documentStore.test.js
```

### End-to-End Tests
```bash
# Run E2E tests
npm run test:e2e

# Run in headed mode (see browser)
npm run test:e2e -- --headed

# Debug E2E tests
npm run test:e2e -- --debug
```

### All Tests
```bash
# Run all tests
npm test
```

## Writing Tests

### Unit Tests
Test pure functions and utilities:

```javascript
import { describe, it, expect } from 'vitest';
import { formatFileSize } from '@/utils/formatters';

describe('formatFileSize', () => {
  it('should format bytes correctly', () => {
    expect(formatFileSize(1024)).toBe('1.00 KiB');
  });
});
```

### Integration Tests
Test components and stores with dependencies:

```javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import MyComponent from '@/components/MyComponent.vue';

describe('MyComponent', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should render correctly', () => {
    const wrapper = mount(MyComponent);
    expect(wrapper.find('h1').text()).toBe('Expected Text');
  });
});
```

### E2E Tests
Test complete user workflows:

```javascript
import { test, expect } from '@playwright/test';

test('should complete document analysis workflow', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.click('text=Analysis');
  // ... more test steps
});
```

## Test Coverage

Target coverage metrics:
- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

Generate coverage report:
```bash
npm run test:unit -- --coverage
```

View HTML coverage report:
```bash
# Report will be in coverage/index.html
open coverage/index.html
```

## Mocking

### Electron APIs
Electron APIs are mocked in `tests/setup.js`:

```javascript
global.window.electronAPI = {
  invoke: vi.fn(),
  on: vi.fn(),
};
```

### Custom Mocks
Create mocks in test files:

```javascript
import { vi } from 'vitest';

const mockFunction = vi.fn().mockResolvedValue({ success: true });
```

## Best Practices

### DO:
- ✅ Write descriptive test names
- ✅ Test one thing per test
- ✅ Use `beforeEach` for setup
- ✅ Mock external dependencies
- ✅ Test edge cases and errors
- ✅ Keep tests fast and isolated
- ✅ Use meaningful assertions

### DON'T:
- ❌ Test implementation details
- ❌ Share state between tests
- ❌ Write brittle selectors
- ❌ Make tests dependent on each other
- ❌ Test external libraries
- ❌ Use real API calls in tests
- ❌ Commit `.only` or `.skip`

## Debugging Tests

### Vitest
```bash
# Run specific test
npm run test:unit -- -t "test name pattern"

# Debug in VS Code
# Add breakpoint and use "Debug Test" code lens
```

### Playwright
```bash
# Run with UI mode
npm run test:e2e -- --ui

# Inspect selectors
npm run test:e2e -- --debug

# Generate test code
npx playwright codegen http://localhost:5173
```

## Continuous Integration

Tests run automatically on:
- Pull requests
- Commits to main branch
- Pre-push hooks (if configured)

CI configuration in `.github/workflows/test.yml`:
```yaml
- name: Run tests
  run: npm test
```

## Test Data

Use fixtures for test data:
```javascript
const testDocument = {
  id: 'test-1',
  fileName: 'test.pdf',
  fileSize: 1024,
  fileType: 'pdf'
};
```

## Troubleshooting

### Tests failing locally
1. Clear node_modules and reinstall: `npm ci`
2. Update test snapshots: `npm run test:unit -- -u`
3. Check for stale mocks or state

### E2E tests timing out
1. Increase timeout in playwright.config.js
2. Add explicit waits: `await page.waitForSelector()`
3. Check if dev server is running

### Coverage not generating
1. Ensure v8 provider is installed: `npm i -D @vitest/coverage-v8`
2. Check vitest.config.js coverage settings
3. Clear cache: `npx vitest --clearCache`

## Additional Resources

- [Vitest Documentation](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
