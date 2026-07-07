# 📦 Installation Guide - REXA VPN

## Windows Installation

### Method 1: Auto Installer (Recommended) ⭐

1. Download `REXA-VPN-Setup.msi`
2. Double-click to run installer
3. Follow setup wizard
4. Service automatically starts
5. System tray icon appears

### Method 2: Manual Installation

1. **Extract files:**
   ```bash
   mkdir C:\REXA-VPN
   cd C:\REXA-VPN
   # Extract all files here
   ```

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Run as service:**
   ```bash
   npm run service
   ```

4. **Access Dashboard:**
   ```
   http://localhost:8080
   ```

### Method 3: Development Mode

```bash
git clone https://github.com/Rexa00/REXA-VPN.git
cd REXA-VPN
npm install
npm run dev
```

---

## ⚙️ Configuration

Edit `config.json`:

```json
{
  "autoStart": true,           // Start on boot
  "autoUpdate": true,          // Auto-update IPs every 1 minute
  "updateInterval": 60000,     // 1 minute in milliseconds
  "dashboardPort": 8080,       // Web UI port
  "proxyPort": 8888,           // Proxy port
  "reconnectDelay": 5000,      // Health check delay
  "maxRetries": 3              // Max reconnect tries
}
```

---

## 📖 First Time Setup

1. **Install the application**
   - Run installer or extract files

2. **Service starts automatically**
   - Check Windows Services: `services.msc`
   - Look for "REXAVPNService"

3. **Access Dashboard**
   - Open browser: `http://localhost:8080`
   - Or right-click system tray → Dashboard

4. **Click Connect**
   - Use Connect button to establish connection
   - Status shows green dot when connected

---

## 🚀 Usage

### System Tray
- **Right-click icon** for menu
- **Quick connect/disconnect**
- **Open dashboard**
- **Settings access**

### Dashboard
```
http://localhost:8080
```

### API Endpoints

#### Get Status
```bash
curl http://localhost:8080/api/status
```

#### Get IPs
```bash
curl http://localhost:8080/api/ips
```

#### Connect
```bash
curl -X POST http://localhost:8080/api/connect
```

#### Disconnect
```bash
curl -X POST http://localhost:8080/api/disconnect
```

---

## 🔧 Troubleshooting

### Service won't start
```bash
# Check service status
sc query REXAVPNService

# Restart service
net stop REXAVPNService
net start REXAVPNService
```

### IPs not updating
- Check internet connection
- Verify Cloudflare API is accessible: `ping api.cloudflare.com`
- Check `logs/service.log` for errors

### Dashboard not loading
- Ensure port 8080 is not in use
- Check firewall settings
- Restart service: `net restart REXAVPNService`

### Connection issues
- Verify DNS resolution working
- Check network connectivity
- View logs for detailed error messages

---

## 📋 Logs Location

Logs are stored in `logs/` directory:
- `service.log` - Service events
- `connection.log` - Connection events
- `ip-manager.log` - IP update events

---

## ✅ Verification

1. **Service running:**
   ```bash
   tasklist | find "node"
   ```

2. **Dashboard accessible:**
   ```bash
   curl http://localhost:8080
   ```

3. **IPs updating:**
   - Check dashboard → Status
   - Last Update time should be recent

---

## 🔄 Update IPs Manually

IPs are updated automatically every 1 minute, but you can check manually:

```bash
curl http://localhost:8080/api/ips
```

Response:
```json
{
  "ipv4": [...],
  "ipv6": [...]
}
```

---

## 🔒 Security Notes

- Dashboard is accessible only on localhost (127.0.0.1)
- No data is logged or sent anywhere
- All connections are local
- Cloudflare IPs are fetched from official API

---

## 📝 Uninstall

1. Go to **Control Panel** → **Programs** → **Programs and Features**
2. Find **REXA VPN**
3. Click **Uninstall**
4. Follow prompts

Or manually:
```bash
net stop REXAVPNService
sc delete REXAVPNService
rmdir /s C:\REXA-VPN
```

---

**Need help?** Check GitHub Issues or create a discussion.
