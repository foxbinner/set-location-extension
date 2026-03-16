# 📍 Spoof Geolocation (MV3)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?logo=googlechrome&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Chromium-yellow?logo=googlechrome)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)

A Chrome/Chromium extension that spoofs `navigator.geolocation` with user-defined coordinates, supports per-site bypass rules, and provides quick controls from the toolbar popup.

---

## ✨ Highlights

- 🔌 Toggle spoof engine ON/OFF
- 📌 Set latitude/longitude with label + saved history
- 🎲 Randomization and accuracy controls (context menu)
- 🚫 Exception list (domain/pattern based bypass)
- ❌ Optional geolocation deny mode (`enabled = false`)
- 🔍 BrowserLeaks test-page integration
- 🎨 Per-tab action icon states (granted/denied/bypassed/disabled)

---

## 📁 Project Structure

```text
set-location-extension/
├── manifest.json
├── worker.js                 # service worker: content scripts + action states
├── context.js                # context menus and exception list management
├── tld.js                    # domain parser helper
├── README.md
├── LICENSE
└── data/
    ├── protected.js          # isolated world bridge to storage/runtime
    ├── unprotected.js        # main world geolocation/permission overrides
    ├── popup/
    │   ├── index.html
    │   ├── index.css
    │   └── index.js
    ├── editor/
    │   ├── index.html
    │   ├── index.css
    │   └── index.js
    └── icons/
```

---

## 🚀 Install (Developer Mode)

1. Get the source code:
   - **Clone:** `git clone https://github.com/<your-username>/set-location-extension.git`
   - **Or download:** Click **Code → Download ZIP** on this page, then extract the ZIP
2. Open `chrome://extensions`
3. Enable **Developer mode**
4. Click **Load unpacked**
5. Select the `set-location-extension` folder

---

## 🗺️ How to Use

1. Click the extension icon and turn power **ON**
2. Enter coordinates and a label, then click **Apply**
3. Keep **Share Location** enabled to spoof as `granted`
4. Use the context menu on the extension icon for:
   - 🎲 Randomization level
   - 📡 Accuracy radius
   - 🕘 History quick-select
   - 📋 Exception list add/remove/editor
5. Verify output on BrowserLeaks from the popup footer link

---

## 🔐 Permissions

| Permission                  | Purpose                                        |
| --------------------------- | ---------------------------------------------- |
| `storage`                   | Persist preferences, history, and bypass rules |
| `contextMenus`              | Extension action menu controls                 |
| `scripting`                 | Dynamic content script registration            |
| `host_permissions: *://*/*` | Run on target pages                            |

---

## 🔒 Privacy & Responsible Use

- This extension does **not** send your coordinates to a remote server.
- Coordinates, history, and bypass rules are stored locally via `chrome.storage.local`.
- Geolocation spoofing may violate third-party site policies if used improperly.
- Use only where you have permission (testing, development, QA, demos, or personal privacy use).

---

## 🧾 Third-Party Notices

- This project vendors a domain parsing helper in [tld.js](tld.js).
- See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution and license details.

---

## 📝 Notes

- Built for **Manifest V3** service-worker lifecycle.
- If your browser lacks `URLPattern`, bypass matching falls back to hostname substring matching.

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.
