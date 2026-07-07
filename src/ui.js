/**
 * System Tray UI
 * Electron-based system tray application
 */

const { app, Menu, Tray, BrowserWindow, dialog } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

class UIManager {
  constructor(config) {
    this.config = config;
    this.tray = null;
    this.window = null;
  }

  async init() {
    console.log('💻 UI Manager Initializing...');
    
    if (process.env.NODE_ENV !== 'test') {
      this.createTray();
      this.createWindow();
    }
  }

  createTray() {
    const iconPath = path.join(__dirname, '../assets/icon.png');
    
    // Create icon if it doesn't exist
    if (!require('fs').existsSync(iconPath)) {
      console.log('⚠️ Icon not found, using default');
    }
    
    this.tray = new Tray(iconPath || path.join(__dirname, '../assets/default-icon.png'));
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: '🟢 Connect',
        click: async () => {
          console.log('Connecting...');
        }
      },
      {
        label: '🔴 Disconnect',
        click: async () => {
          console.log('Disconnecting...');
        }
      },
      { type: 'separator' },
      {
        label: '⚙️ Settings',
        click: () => {
          this.showWindow();
        }
      },
      {
        label: '📊 Dashboard',
        click: () => {
          require('electron').shell.openExternal(`http://localhost:${this.config.dashboardPort}`);
        }
      },
      { type: 'separator' },
      {
        label: '❌ Exit',
        click: () => {
          app.quit();
        }
      }
    ]);
    
    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip('REXA VPN - Always On');
  }

  createWindow() {
    this.window = new BrowserWindow({
      width: 600,
      height: 700,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      },
      show: false
    });

    const url = isDev
      ? 'http://localhost:3000'
      : `file://${path.join(__dirname, '../public/index.html')}`;
    
    this.window.loadURL(url);
    
    this.window.on('closed', () => {
      this.window = null;
    });
  }

  showWindow() {
    if (this.window) {
      this.window.show();
      this.window.focus();
    }
  }
}

module.exports = UIManager;
