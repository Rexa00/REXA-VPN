/**
 * REXA VPN Frontend Application
 * Handles UI interactions and API calls
 */

class REXAVPNApp {
  constructor() {
    this.apiBase = 'http://localhost:8080/api';
    this.refreshInterval = null;
    this.logs = [];
    this.init();
  }

  init() {
    console.log('🚀 REXA VPN App Initializing...');
    this.setupEventListeners();
    this.refreshStatus();
    this.startAutoRefresh();
    this.addLog('✅ Application started');
  }

  setupEventListeners() {
    document.getElementById('connectBtn').addEventListener('click', () => this.connect());
    document.getElementById('disconnectBtn').addEventListener('click', () => this.disconnect());
    
    document.getElementById('autoStartCheck').addEventListener('change', (e) => {
      this.addLog('Auto start: ' + (e.target.checked ? 'Enabled' : 'Disabled'));
    });
    
    document.getElementById('autoUpdateCheck').addEventListener('change', (e) => {
      this.addLog('Auto update: ' + (e.target.checked ? 'Enabled' : 'Disabled'));
    });
    
    document.getElementById('loggingCheck').addEventListener('change', (e) => {
      this.addLog('Logging: ' + (e.target.checked ? 'Enabled' : 'Disabled'));
    });
  }

  async connect() {
    try {
      console.log('🔗 Connecting...');
      this.addLog('🔗 Attempting to connect...');
      
      const response = await fetch(`${this.apiBase}/connect`, { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        this.showNotification('✅ متصل شد', 'success');
        this.addLog('✅ Connected successfully');
        this.refreshStatus();
      } else {
        this.showNotification('❌ خطا در اتصال', 'error');
        this.addLog('❌ ' + data.message);
      }
    } catch (error) {
      console.error('❌ Connect Error:', error);
      this.showNotification('❌ خطا در اتصال', 'error');
      this.addLog('❌ Connection error: ' + error.message);
    }
  }

  async disconnect() {
    try {
      console.log('🔌 Disconnecting...');
      this.addLog('🔌 Attempting to disconnect...');
      
      const response = await fetch(`${this.apiBase}/disconnect`, { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        this.showNotification('✅ قطع شد', 'success');
        this.addLog('✅ Disconnected successfully');
        this.refreshStatus();
      } else {
        this.showNotification('❌ خطا در قطع', 'error');
        this.addLog('❌ ' + data.message);
      }
    } catch (error) {
      console.error('❌ Disconnect Error:', error);
      this.showNotification('❌ خطا در قطع', 'error');
      this.addLog('❌ Disconnection error: ' + error.message);
    }
  }

  async refreshStatus() {
    try {
      const [statusRes, ipsRes] = await Promise.all([
        fetch(`${this.apiBase}/status`),
        fetch(`${this.apiBase}/ips`)
      ]);
      
      if (!statusRes.ok || !ipsRes.ok) throw new Error('API Error');
      
      const status = await statusRes.json();
      const ips = await ipsRes.json();
      
      this.updateUI(status, ips);
    } catch (error) {
      console.error('❌ Refresh Error:', error);
    }
  }

  updateUI(status, ips) {
    const { connection, ips: ipStatus } = status;
    
    // Update status
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    if (connection.isConnected) {
      statusDot.classList.add('connected');
      statusText.textContent = '✅ متصل';
    } else {
      statusDot.classList.remove('connected');
      statusText.textContent = '🔴 قطع';
    }
    
    // Update IP counts
    document.getElementById('ipv4Count').textContent = ipStatus.ipv4Count;
    document.getElementById('ipv6Count').textContent = ipStatus.ipv6Count;
    
    // Update last update time
    if (ipStatus.lastUpdate) {
      const lastUpdate = new Date(ipStatus.lastUpdate);
      document.getElementById('lastUpdate').textContent = lastUpdate.toLocaleString('fa-IR');
    }
    
    // Update stats
    document.getElementById('connectCount').textContent = connection.stats.connects;
    document.getElementById('reconnectCount').textContent = connection.stats.reconnects;
    
    const uptime = Math.floor(status.service.uptime / 3600);
    document.getElementById('uptime').textContent = uptime + 'h';
  }

  startAutoRefresh() {
    this.refreshInterval = setInterval(() => {
      this.refreshStatus();
    }, 5000); // Refresh every 5 seconds
  }

  addLog(message) {
    const timestamp = new Date().toLocaleTimeString('fa-IR');
    this.logs.unshift({ message, timestamp });
    
    // Keep only last 50 logs
    if (this.logs.length > 50) {
      this.logs.pop();
    }
    
    this.updateLogs();
  }

  updateLogs() {
    const logContainer = document.getElementById('logContainer');
    logContainer.innerHTML = this.logs.map(log => 
      `<div class="log-entry">${log.message} <span class="log-time">${log.timestamp}</span></div>`
    ).join('');
  }

  showNotification(message, type) {
    console.log(`[${type.toUpperCase()}] ${message}`);
    this.addLog(message);
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new REXAVPNApp();
  });
} else {
  new REXAVPNApp();
}
