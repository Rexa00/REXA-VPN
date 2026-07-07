# 🏗️ Build Guide - REXA VPN

## Prerequisites

```bash
npm install -g electron-builder
```

## Build Steps

### 1. Install dependencies
```bash
npm install
```

### 2. Build executable
```bash
npm run build
```

### 3. Create Windows installer
```bash
npm run dist
```

### Output Files

After building, you'll find in `dist/` directory:
- `REXA-VPN-1.0.0.exe` (Portable executable)
- `REXA-VPN-1.0.0.msi` (Windows installer)
- `REXA-VPN-1.0.0-portable.exe` (Portable version)

---

## electron-builder.yml Configuration

Create `electron-builder.yml` in root directory:

```yaml
appId: com.rexa-vpn.app
productName: REXA VPN

files:
  - package.json
  - src/
  - public/
  - config.json
  - assets/

win:
  target:
    - msi
    - nsis
  certificateFile: null
  certificatePassword: null
  signingHashAlgorithms:
    - sha256

msi:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true
  shortcutName: REXA VPN

files:
  - from: .
    to: .
    filter:
      - '!node_modules'
      - '!dist'
      - '!build'
      - '!**/*.log'
```

---

## Code Signing (Optional)

For production builds with code signing:

```bash
export WIN_CSC_KEY_PASSWORD=yourpassword
export CSC_KEY_PASSWORD=yourpassword
npm run dist
```

---

## Development Build

```bash
npm run dev
```

---

## Package for Distribution

1. Build the application
   ```bash
   npm run dist
   ```

2. Upload to GitHub Releases
   ```bash
   gh release create v1.0.0 ./dist/*.msi ./dist/*.exe
   ```

3. Create installer script

---

## Directory Structure

```
REXA-VPN/
├── src/
│   ├── main.js
│   ├── service.js
│   ├── service-runner.js
│   ├── ui.js
│   └── managers/
│       ├── ipManager.js
│       └── connectionManager.js
├── public/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── assets/
│   └── icon.png
├── package.json
├── config.json
└── electron-builder.yml
```

---

## Troubleshooting

### Build fails with "Cannot find node"
- Install Node.js globally
- Restart command prompt

### MSI creation fails
- Install WiX Toolset
- Add to PATH environment variable

### Code signing errors
- Ensure certificate is valid
- Check password is correct

---

**Built with Electron & Node.js**
