/**
 * Windows Service Module
 * Runs as background service with Express API
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

class ServiceManager {
  constructor(config, ipManager, connectionManager) {
    this.config = config;
    this.ipManager = ipManager;
    this.connectionManager = connectionManager;
    this.app = express();
    this.server = null;
  }

  async init() {
    console.log('🏢 Service Manager Initializing...');
    
    // Setup middleware
    this.app.use(cors());
    this.app.use(bodyParser.json());
    this.app.use(bodyParser.urlencoded({ extended: true }));
    
    // Setup routes
    this.setupRoutes();
    
    // Start dashboard server
    this.startServer();
    
    console.log('✅ Service Manager Ready');
  }

  setupRoutes() {
    // Dashboard endpoint
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, '../public/index.html'));
    });

    // API Routes
    this.app.get('/api/status', (req, res) => {
      res.json({
        service: {
          name: 'REXA VPN',
          version: '1.0.0',
          uptime: process.uptime(),
          platform: process.platform,
          startTime: new Date(Date.now() - process.uptime() * 1000)
        },
        connection: this.connectionManager.getStatus(),
        ips: this.ipManager.getStatus()
      });
    });

    this.app.get('/api/ips', (req, res) => {
      res.json(this.ipManager.getAllIPs());
    });

    this.app.post('/api/connect', async (req, res) => {
      const result = await this.connectionManager.connect();
      res.json({ success: result, message: result ? 'Connected' : 'Connection failed' });
    });

    this.app.post('/api/disconnect', async (req, res) => {
      const result = await this.connectionManager.disconnect();
      res.json({ success: result, message: result ? 'Disconnected' : 'Disconnection failed' });
    });

    this.app.get('/api/logs', (req, res) => {
      const logsPath = path.join(__dirname, '../logs');
      if (fs.existsSync(logsPath)) {
        const logs = fs.readdirSync(logsPath);
        res.json({ logs });
      } else {
        res.json({ logs: [] });
      }
    });

    // Serve static files
    this.app.use(express.static(path.join(__dirname, '../public')));

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
  }

  startServer() {
    this.server = this.app.listen(this.config.dashboardPort, '127.0.0.1', () => {
      console.log(`📊 Dashboard running on http://localhost:${this.config.dashboardPort}`);
    });
  }

  stopServer() {
    if (this.server) {
      this.server.close();
      console.log('🛑 Server stopped');
    }
  }
}

module.exports = ServiceManager;
