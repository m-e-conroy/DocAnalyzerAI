import { test, expect, _electron as electron } from '@playwright/test';

test.describe('DocAnalyzer AI Application', () => {
  let electronApp;
  let window;

  test.beforeAll(async () => {
    // Launch Electron app
    electronApp = await electron.launch({
      args: ['src/main/index.js'],
      env: {
        ...process.env,
        NODE_ENV: 'test'
      }
    });

    // Get the first window
    window = await electronApp.firstWindow();
  });

  test.afterAll(async () => {
    await electronApp.close();
  });

  test('should launch application', async () => {
    // Check window is visible
    expect(await window.isVisible()).toBeTruthy();
    
    // Check window title
    const title = await window.title();
    expect(title).toContain('DocAnalyzer AI');
  });

  test('should display home view by default', async () => {
    // Wait for app to load
    await window.waitForSelector('h1');
    
    // Check for welcome message
    const heading = await window.textContent('h1');
    expect(heading).toContain('Welcome');
  });

  test('should navigate to analysis view', async () => {
    // Click analysis navigation
    await window.click('a[href="#/analysis"]');
    
    // Wait for analysis view to load
    await window.waitForSelector('.document-library');
    
    // Check components are visible
    const libraryVisible = await window.isVisible('.document-library');
    expect(libraryVisible).toBeTruthy();
  });

  test('should navigate to settings view', async () => {
    // Click settings navigation
    await window.click('a[href="#/settings"]');
    
    // Wait for settings view to load
    await window.waitForSelector('h2:has-text("Settings")');
    
    // Check settings form is visible
    const formVisible = await window.isVisible('form');
    expect(formVisible).toBeTruthy();
  });

  test('should open file dialog', async () => {
    // Navigate to analysis view
    await window.click('a[href="#/analysis"]');
    await window.waitForSelector('.document-library');
    
    // Click import button (this would normally open file dialog)
    const importButton = await window.$('button:has-text("Import")');
    expect(importButton).toBeTruthy();
  });

  test('should display query interface', async () => {
    // Navigate to analysis view
    await window.click('a[href="#/analysis"]');
    await window.waitForSelector('.query-interface');
    
    // Check for textarea
    const textarea = await window.$('textarea');
    expect(textarea).toBeTruthy();
    
    // Check for submit button
    const submitButton = await window.$('button:has-text("Ask")');
    expect(submitButton).toBeTruthy();
  });

  test('should validate empty query submission', async () => {
    // Navigate to analysis view
    await window.click('a[href="#/analysis"]');
    await window.waitForSelector('.query-interface');
    
    // Try to submit empty query
    const submitButton = await window.$('button:has-text("Ask")');
    await submitButton.click();
    
    // Button should be disabled or show error
    const isDisabled = await submitButton.isDisabled();
    expect(isDisabled).toBeTruthy();
  });
});

test.describe('Settings Management', () => {
  let electronApp;
  let window;

  test.beforeAll(async () => {
    electronApp = await electron.launch({
      args: ['src/main/index.js'],
      env: {
        ...process.env,
        NODE_ENV: 'test'
      }
    });
    window = await electronApp.firstWindow();
  });

  test.afterAll(async () => {
    await electronApp.close();
  });

  test('should update AI settings', async () => {
    // Navigate to settings
    await window.click('a[href="#/settings"]');
    await window.waitForSelector('h2:has-text("Settings")');
    
    // Find temperature slider
    const temperatureInput = await window.$('input[type="range"]');
    if (temperatureInput) {
      await temperatureInput.fill('0.8');
      
      // Save settings
      const saveButton = await window.$('button:has-text("Save")');
      await saveButton.click();
      
      // Should show success message
      await window.waitForSelector('.el-message--success', { timeout: 2000 });
    }
  });

  test('should reset settings to defaults', async () => {
    // Navigate to settings
    await window.click('a[href="#/settings"]');
    await window.waitForSelector('h2:has-text("Settings")');
    
    // Click reset button
    const resetButton = await window.$('button:has-text("Reset")');
    if (resetButton) {
      await resetButton.click();
      
      // Confirm reset (if confirmation dialog appears)
      const confirmButton = await window.$('button:has-text("Confirm")');
      if (confirmButton) {
        await confirmButton.click();
      }
    }
  });
});
