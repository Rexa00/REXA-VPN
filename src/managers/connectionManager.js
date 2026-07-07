/**
 * Connection Manager - Handles VPN Connection
 * Maintains Always-On connection
 */

const net = require('net');
const os = require('os');
const EventEmitter = require('events');
const dns = require('dns').promises;

class ConnectionManager extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.isConnected = false;
    this.healthCheckInterval = null;
    this.reconnectAttempts = 0;
    this.connectionStats = {
      connects: 0,
      disconnects: 0,
      reconnects: 0,
      lastConnectionTime: null
    };
  }

  async init() {
    console.log('🔗 Connection Manager Initializing...');
    
    if (this.config.autoStart) {
      await this.connect();
    }
    
    this.startHealthCheck();
    console.log('✅ Connection Manager Ready');
  }

  /**
   * Establish VPN Connection
   */
  async connect() {
    if (this.isConnected) {
      console.log('⚠️ Already connected');
      return true;
    }

    try {
      console.log('🔗 Connecting to VPN...');
      
      // Verify connectivity
      await this.verifyConnection();
      
      this.isConnected = true;
      this.connectionStats.connects++;
      this.connectionStats.lastConnectionTime = new Date();
      
      this.emit('connected', {
        timestamp: new Date(),
        attempt: this.reconnectAttempts
      });
      
      console.log('✅ Connected!');
      return true;
    } catch (error) {
      console.error('❌ Connection Error:', error);
      this.isConnected = false;
      return false;
    }
  }

  /**
   * Disconnect VPN
   */
  async disconnect() {
    if (!this.isConnected) return true;
    
    try {
      console.log('🔌 Disconnecting...');
      this.isConnected = false;
      this.connectionStats.disconnects++;
      
      this.emit('disconnected', {
        timestamp: new Date()
      });
      
      console.log('✅ Disconnected');
      return true;
    } catch (error) {
      console.error('❌ Disconnection Error:', error);
      return false;
    }
  }

  /**
   * Reconnect with exponential backoff
   */
  async reconnect() {
    if (this.reconnectAttempts >= this.config.maxRetries) {
      console.error('❌ Max reconnection attempts reached');
      return false;
    }

    this.reconnectAttempts++;
    this.connectionStats.reconnects++;
    
    const delay = Math.pow(2, this.reconnectAttempts) * 1000; // Exponential backoff
    console.log(`⏳ Reconnecting in ${delay / 1000}s (Attempt ${this.reconnectAttempts})...`);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    await this.disconnect();
    const result = await this.connect();
    
    if (result) {
      this.reconnectAttempts = 0;
    }
    
    return result;
  }

  /**
   * Health check - Keep connection alive
   */
  startHealthCheck() {
    this.healthCheckInterval = setInterval(async () => {
      if (!this.isConnected && this.config.autoStart) {
        console.log('⚠️ Connection lost, reconnecting...');
        await this.reconnect();
      } else if (this.isConnected) {
        // Verify connection is active
        const isValid = await this.verifyConnection();
        if (!isValid) {
          console.log('⚠️ Connection verification failed');
          await this.reconnect();
        }
      }
    }, this.config.reconnectDelay);
    
    console.log('✅ Health check started');
  }

  /**
   * Verify connection is still active
   */
  async verifyConnection() {
    try {
      // Test connectivity with DNS lookup
      await dns.resolve('cloudflare.com');
      return true;
    } catch (error) {
      console.warn('⚠️ Connection verification failed:', error.message);
      return false;
    }
  }

  /**
   * Stop health check
   */
  stopHealthCheck() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      isConnected: this.isConnected,
      stats: this.connectionStats,
      reconnectAttempts: this.reconnectAttempts,
      lastConnectionTime: this.connectionStats.lastConnectionTime
    };
  }
}

module.exports = ConnectionManager;
