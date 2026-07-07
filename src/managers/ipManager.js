/**
 * IP Manager - Handles Cloudflare IP Updates
 * Updates every 1 minute automatically
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');

class IPManager extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.ips = {
      ipv4: [],
      ipv6: []
    };
    this.lastUpdate = null;
    this.updateInterval = null;
    this.isUpdating = false;
    this.ipCachePath = path.join(__dirname, '../../data/ips.json');
  }

  async init() {
    console.log('📡 IP Manager Initializing...');
    
    // Load cached IPs
    this.loadCachedIPs();
    
    // Initial update
    await this.updateIPs();
    
    // Start auto-update (every 1 minute)
    this.startAutoUpdate();
    
    console.log('✅ IP Manager Ready');
  }

  /**
   * Update IPs from Cloudflare API
   */
  async updateIPs() {
    if (this.isUpdating) return;
    
    this.isUpdating = true;
    
    try {
      console.log('🔄 Fetching Cloudflare IPs...');
      
      const response = await axios.get(this.config.ipListUrl, {
        timeout: 10000
      });
      
      if (response.data && response.data.result) {
        const { ipv4_cidrs, ipv6_cidrs } = response.data.result;
        
        this.ips.ipv4 = ipv4_cidrs || [];
        this.ips.ipv6 = ipv6_cidrs || [];
        
        this.lastUpdate = new Date();
        
        // Cache IPs
        this.cacheIPs();
        
        console.log(`✅ Updated ${this.ips.ipv4.length} IPv4 and ${this.ips.ipv6.length} IPv6 ranges`);
        
        // Emit update event
        this.emit('updated', {
          ipv4Count: this.ips.ipv4.length,
          ipv6Count: this.ips.ipv6.length,
          timestamp: this.lastUpdate
        });
      }
    } catch (error) {
      console.error('❌ IP Update Error:', error.message);
      this.emit('error', error);
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * Start auto-update interval (1 minute)
   */
  startAutoUpdate() {
    this.updateInterval = setInterval(() => {
      this.updateIPs();
    }, this.config.updateInterval); // 60000ms = 1 minute
    
    console.log(`⏰ Auto-update started: every ${this.config.updateInterval / 1000}s`);
  }

  /**
   * Stop auto-update
   */
  stopAutoUpdate() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      console.log('⏸️ Auto-update stopped');
    }
  }

  /**
   * Get random IP from Cloudflare pool
   */
  getRandomIP(version = 4) {
    const ips = version === 4 ? this.ips.ipv4 : this.ips.ipv6;
    if (ips.length === 0) return null;
    return ips[Math.floor(Math.random() * ips.length)];
  }

  /**
   * Get all IPs
   */
  getAllIPs() {
    return this.ips;
  }

  /**
   * Cache IPs to file
   */
  cacheIPs() {
    try {
      const dir = path.dirname(this.ipCachePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(this.ipCachePath, JSON.stringify({
        ips: this.ips,
        timestamp: this.lastUpdate
      }, null, 2));
    } catch (error) {
      console.error('❌ Cache Error:', error);
    }
  }

  /**
   * Load cached IPs
   */
  loadCachedIPs() {
    try {
      if (fs.existsSync(this.ipCachePath)) {
        const cached = JSON.parse(fs.readFileSync(this.ipCachePath, 'utf8'));
        this.ips = cached.ips;
        this.lastUpdate = new Date(cached.timestamp);
        console.log('📦 Loaded cached IPs');
      }
    } catch (error) {
      console.error('❌ Load Cache Error:', error);
    }
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      ipv4Count: this.ips.ipv4.length,
      ipv6Count: this.ips.ipv6.length,
      lastUpdate: this.lastUpdate,
      isUpdating: this.isUpdating,
      updateInterval: this.config.updateInterval
    };
  }
}

module.exports = IPManager;
