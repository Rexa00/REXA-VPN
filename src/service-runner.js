/**
 * Service Runner
 * Standalone service runner for Windows
 */

const path = require('path');
const fs = require('fs');
const REXAVPNService = require('./main');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Redirect console to file
const logFile = path.join(logsDir, 'service.log');
const logStream = fs.createWriteStream(logFile, { flags: 'a' });

const log = (msg) => {
  const timestamp = new Date().toISOString();
  const message = `[${timestamp}] ${msg}`;
  console.log(message);
  logStream.write(message + '\n');
};

// Override console methods
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

console.log = (...args) => {
  const msg = args.join(' ');
  originalLog(msg);
  logStream.write(`[${new Date().toISOString()}] ${msg}\n`);
};

console.error = (...args) => {
  const msg = args.join(' ');
  originalError(msg);
  logStream.write(`[${new Date().toISOString()}] ERROR: ${msg}\n`);
};

console.warn = (...args) => {
  const msg = args.join(' ');
  originalWarn(msg);
  logStream.write(`[${new Date().toISOString()}] WARN: ${msg}\n`);
};

log('Starting REXA VPN Service...');

// Start the service
const service = new REXAVPNService();
service.init().catch(error => {
  log('Failed to start service: ' + error.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  log('SIGTERM signal received: closing HTTP server');
  if (service.serviceManager && service.serviceManager.stopServer) {
    service.serviceManager.stopServer();
  }
  if (service.ipManager && service.ipManager.stopAutoUpdate) {
    service.ipManager.stopAutoUpdate();
  }
  if (service.connectionManager && service.connectionManager.stopHealthCheck) {
    service.connectionManager.stopHealthCheck();
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  log('SIGINT signal received: closing HTTP server');
  if (service.serviceManager && service.serviceManager.stopServer) {
    service.serviceManager.stopServer();
  }
  if (service.ipManager && service.ipManager.stopAutoUpdate) {
    service.ipManager.stopAutoUpdate();
  }
  if (service.connectionManager && service.connectionManager.stopHealthCheck) {
    service.connectionManager.stopHealthCheck();
  }
  process.exit(0);
});

log('✅ Service is running');
