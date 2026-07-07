/**
 * REXA VPN - Main Entry Point
 * Manages both Service and UI
 */

const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import modules
const IPManager = require('./managers/ipManager');
const ConnectionManager = require('./managers/connectionManager');
const ServiceManager = require('./service');

class REXAVPNService {
  constructor() {
    this.config = this.loadConfig();
    this.ipManager = new IPManager(this.config);
    this.connectionManager = new ConnectionManager(this.config);
    this.serviceManager = new ServiceManager(this.config, this.ipManager, this.connectionManager);
  }

  loadConfig() {
    const configPath = path.join(__dirname, '../config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    return this.getDefaultConfig();
  }

  getDefaultConfig() {
    return {
      autoStart: true,
      autoUpdate: true,
      updateInterval: 60000, // 1 minute
      ipListUrl: 'https://api.cloudflare.com/client/v4/ips',
      proxyPort: 8888,
      dashboardPort: 8080,
      reconnectDelay: 5000,
      maxRetries: 3,
      enableLogging: true,
      logPath: path.join(__dirname, '../logs')
    };
  }

  async init() {
    console.log('🚀 REXA VPN Service Initializing...');
    
    try {
      // Initialize managers
      await this.ipManager.init();
      await this.connectionManager.init();
      await this.serviceManager.init();
      
      console.log('✅ REXA VPN Service Ready!');
    } catch (error) {
      console.error('❌ Initialization Error:', error);
      process.exit(1);
    }
  }
}

// Start application
const app = new REXAVPNService();
app.init();

module.exports = REXAVPNService;
