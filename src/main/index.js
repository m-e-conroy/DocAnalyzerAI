const { app, BrowserWindow } = require('electron');
const path = require('path');
require('dotenv').config();
const { setupIpcHandlers } = require('./ipc-handlers');
const { createMainWindow } = require('./window-manager');
const { initDatabase } = require('./database');
const logger = require('./logger');

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow;

// Initialize the application
async function initialize() {
  try {
    // Initialize database
    await initDatabase();
    logger.info('Database initialized');

    // Create the main window
    mainWindow = createMainWindow();
    
    // Setup IPC handlers
    setupIpcHandlers(mainWindow);
    logger.info('IPC handlers registered');

    // Load the app
    if (process.env.NODE_ENV === 'development') {
      mainWindow.loadURL('http://localhost:5173');
      mainWindow.webContents.openDevTools();
    } else {
      mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    logger.info('Application initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize application:', error);
    app.quit();
  }
}

// This method will be called when Electron has finished initialization
app.whenReady().then(initialize);

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open
  if (BrowserWindow.getAllWindows().length === 0) {
    initialize();
  }
});

// Handle app quit
app.on('before-quit', () => {
  logger.info('Application shutting down');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection at:', promise, 'reason:', reason);
});
