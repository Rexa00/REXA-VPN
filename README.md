# 🌐 REXA VPN - Windows Desktop Application

**یک VPN سروس رایگان برای Windows که خودکار IP‌های Cloudflare رو آپدیت می‌کنه**

## ✨ Features

- ✅ **خودکار IP Update** - هر 1 دقیقه IP‌های جدید دریافت می‌کنه
- ✅ **Always-On Connection** - اتصال هرگز قطع نمی‌شه
- ✅ **Windows Service** - خودکار راه‌اندازی
- ✅ **System Tray** - تاسک بار نمایش
- ✅ **Dashboard Panel** - تنظیمات و مانیتورینگ
- ✅ **100% Free** - بدون هیچ هزینه‌ای
- ✅ **Cloudflare IPs** - IP‌های رایگان و سریع Cloudflare

## 📋 Requirements

- Windows 10/11 (x64)
- .NET Framework 4.8+
- Administrator Rights (برای نصب Service)
- 100MB Disk Space

## 🚀 Installation

### خودکار (MSI Installer)
```bash
REXA-VPN-Setup.msi
```

### دستی
1. فایل‌ها رو extract کن
2. `npm install` اجرا کن
3. `npm run service` برای service
4. `npm run ui` برای UI

## 📖 Usage

### System Tray Icon
- **Connect** - اتصال برقرار کن
- **Disconnect** - قطع کن
- **Settings** - تنظیمات
- **Status** - وضعیت نمایش
- **Dashboard** - داشبورد
- **Exit** - بستن (Service ادامه می‌ده)

### Dashboard
```
http://localhost:8080
```

## ⚙️ Configuration

```json
{
  "autoStart": true,
  "autoUpdate": true,
  "updateInterval": 60000,
  "ipListUrl": "https://api.cloudflare.com/client/v4/ips",
  "proxyPort": 8888,
  "dashboardPort": 8080,
  "reconnectDelay": 5000,
  "maxRetries": 3
}
```

## 📊 Architecture

```
┌─────────────────────────────────┐
│   Windows Service (Background)  │
│  - IP Manager                   │
│  - Connection Manager           │
│  - Auto-Update (Every 1 min)    │
│  - Health Check                 │
└─────────────────────────────────┘
         ↓
┌─────────────────────────────────┐
│   System Tray App (UI)          │
│  - Dashboard                    │
│  - Settings                     │
│  - Notifications                │
└─────────────────────────────────┘
         ↓
┌─────────────────────────────────┐
│   Cloudflare IPs (Free)         │
│  - IPv4 & IPv6                  │
│  - Updated Monthly              │
└─────────────────────────────────┘
```

## 🔒 Security

- ✅ No data logging
- ✅ Encrypted connections
- ✅ Local-only dashboard
- ✅ Admin authentication

## 🛠️ Development

### Clone
```bash
git clone https://github.com/Rexa00/REXA-VPN.git
cd REXA-VPN
```

### Install
```bash
npm install
```

### Run
```bash
npm run dev
```

### Build
```bash
npm run build
```

## 📝 API Endpoints

### Get Status
```bash
curl http://localhost:8080/api/status
```

### Get IPs
```bash
curl http://localhost:8080/api/ips
```

### Connect
```bash
curl -X POST http://localhost:8080/api/connect
```

### Disconnect
```bash
curl -X POST http://localhost:8080/api/disconnect
```

## 📋 Logs

Logs are stored in `logs/` directory:
- `service.log` - Service events
- `connection.log` - Connection events
- `ip-manager.log` - IP update events

## 🐛 Troubleshooting

### Service won't start
```bash
net stop REXAVPNService
net start REXAVPNService
```

### IPs not updating
- Check internet connection
- Verify Cloudflare API is accessible
- Check logs

### Connection issues
- Ensure port 8080 is not in use
- Check firewall settings
- Restart service

## 📄 License

MIT - Free for everyone

## 🤝 Support

- Issues: GitHub Issues
- Questions: GitHub Discussions
- Email: support@rexa-vpn.com

---

**Made with ❤️ for free internet**
