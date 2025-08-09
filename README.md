# Stremio Enhanced – Mark Show Watched / Unwatched

One-click toggle to mark an entire series **watched** or **unwatched** in **Stremio Enhanced**.  
A pill button appears at the **top-right** of series pages. It auto-detects the current state:
- Shows **“Mark Show Watched”** if any episode is unwatched
- Shows **“Mark Show Unwatched”** if every episode is watched

> ⚠️ Works **only** with the desktop app **Stremio Enhanced**. Not compatible with stock Stremio or mobile/TV apps.

---

## Install (two options)

### A) Remote (recommended)
1. Open **Stremio Enhanced** → **Settings → Plugins**.
2. Click **Add Remote Plugin** (or “+”).
3. Paste this raw URL:

```
https://raw.githubusercontent.com/399iejijw9e29ejiwjljasd/stremio-enhanced-mark-show/main/plugins/mark-show.plugin.js
```

### B) Manual
1. Download `mark-show.plugin.js` from `/plugins`.
2. In Enhanced: **Settings → Plugins → Open Plugins Folder**.
3. Drop the file there and restart or toggle the plugin ON.

---

## How it works

- Button appears only on **series detail** pages.
- The script scans the right-side episode list and uses the same UI controls you would click manually.
- Large shows may take a little time; a toast shows progress.

---

## Screenshots

**Series page button**  
![Series page](./screenshots/screenshot-series-button.png)

**Toggling in progress**  
![Toggling](./screenshots/screenshot-toggling.png)

---

## Changelog

See [CHANGELOG](./CHANGELOG.md)

## License

MIT – see [LICENSE](./LICENSE).
