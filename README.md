# 📍 GeoSpoof — Geolocation Override for Chromium (MV3)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?logo=googlechrome&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Chromium-yellow?logo=googlechrome)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-green)

A Chromium browser extension that overrides `navigator.geolocation` with
user-defined coordinates. Designed for **web developers, QA engineers, and
privacy-conscious users** who need to test or control location-aware behavior
in the browser — similar to the geolocation override built into
[Chrome DevTools Sensors](https://developer.chrome.com/docs/devtools/sensors/).

---

## ✨ Features

- 🔌 Toggle the spoof engine on/off from the toolbar
- 📌 Set latitude, longitude, and a human-readable label with saved history
- 🎲 Adjustable randomization offset and accuracy radius (via context menu)
- 🚫 Per-site exception list — bypass spoofing on specific domains or URL patterns
- ❌ Optional geolocation-deny mode (report `PERMISSION_DENIED` to pages)
- 🎨 Per-tab icon badge showing current state (granted / denied / bypassed / disabled)
- 🔍 Quick verification link to BrowserLeaks geolocation test

---

## 📁 Project Structure

```text
set-location-extension/
├── manifest.json              # Extension manifest (Manifest V3)
├── worker.js                  # Service worker: script registration + icon state
├── context.js                 # Context menus and exception-list management
├── tld.js                     # Vendored domain parser (see Third-Party Notices)
├── data/
│   ├── protected.js           # Isolated-world bridge to chrome.storage
│   ├── unprotected.js         # Main-world geolocation/permission overrides
│   ├── popup/                 # Toolbar popup UI
│   ├── editor/                # Exception-list editor UI
│   └── icons/                 # Extension icons (multiple sizes and states)
├── LICENSE
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md
└── README.md
```

---

## 🚀 Installation (Developer Mode)

1. **Get the source:**

   ```bash
   git clone https://github.com/foxbinner/set-location-extension.git
   ```

   Or click **Code > Download ZIP** on this page and extract the archive.

2. Open `chrome://extensions` in your Chromium-based browser.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `set-location-extension` folder.

---

## 🗺️ Usage

1. Click the extension icon and turn power **ON**.
2. Enter coordinates and an optional label, then click **Apply**.
3. Keep **Share Location** enabled to report spoofed coordinates as `granted`,
   or disable it to make pages receive a `PERMISSION_DENIED` error.
4. Right-click the extension icon for additional controls:
   - Randomization level
   - Accuracy radius
   - Location history quick-select
   - Exception list add / remove / editor
5. Verify output via the BrowserLeaks link in the popup footer.

---

## 🔐 Permissions

| Permission                  | Why it is needed                                             |
| --------------------------- | ------------------------------------------------------------ |
| `storage`                   | Persist coordinates, history, and bypass rules locally       |
| `contextMenus`              | Provide quick-access controls on the extension icon          |
| `scripting`                 | Register content scripts that override geolocation APIs      |
| `host_permissions: *://*/*` | Operate on any page the user visits (same scope as DevTools) |

All permissions are the minimum required for core functionality. The extension
requests **no** optional permissions and **no** access to cookies, browsing
history, passwords, or web requests.

---

## 🔒 Privacy

- **No remote communication.** The extension makes zero network requests — no
  telemetry, no analytics, no phone-home endpoints. All logic runs locally.
- **Local-only storage.** Coordinates, history, and bypass rules live in
  `chrome.storage.local` on your device. Nothing is synced or uploaded.
- **No page content access.** The injected scripts modify only the
  `navigator.geolocation` and `navigator.permissions` APIs; they do not read
  or alter page DOM, form data, cookies, or any other browser data.
- **Equivalent to built-in tooling.** This extension provides the same
  capability as Chrome DevTools' **Sensors > Geolocation** override, packaged
  as a toolbar control for convenience.

---

## ⚠️ Intended Use & Disclaimer

This project exists for **legitimate purposes**, including:

- **Development & QA** — test location-aware features without physically
  relocating or using a VPN.
- **Privacy** — prevent sites from learning your real location when you would
  rather not share it.
- **Demos & education** — demonstrate geolocation behavior in workshops,
  tutorials, or presentations.

**Please use responsibly.** Geolocation spoofing may conflict with the terms of
service of some websites. Do not use this tool to commit fraud, misrepresent
your identity for deceptive purposes, or violate any applicable law. The
authors provide this software as-is under the MIT License and accept no
liability for misuse.

---

## 🛡️ Security

If you discover a security vulnerability in this extension, please report it
privately. See [SECURITY.md](SECURITY.md) for instructions.

---

## 🧾 Third-Party Notices

This project vendors a domain-parsing helper in [`tld.js`](tld.js).
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution and
license details.

---

## 📝 Notes

- Built for **Manifest V3** and the service-worker lifecycle.
- If your browser does not support the `URLPattern` API, bypass matching falls
  back to hostname substring matching automatically.

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for
details.
