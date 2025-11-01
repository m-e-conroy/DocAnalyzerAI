const { BrowserWindow } = require('electron');
const path = require('path');

function createMainWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false
    },
    icon: path.join(__dirname, '../../resources/icons/icon.png'),
    title: 'DocAnalyzer AI',
    backgroundColor: '#ffffff',
    show: false
  });

  // Show window when ready to avoid visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Handle window close
  mainWindow.on('closed', () => {
    // Dereference the window object
  });

  return mainWindow;
}

module.exports = {
  createMainWindow
};
