# Hama Admin as phone app + website

The portal is a **PWA**. One deployment on Vercel works in the browser and as an installed app.

## Install on phone

### Android (Chrome)
1. Open the live portal URL (HTTPS).
2. Tap **Install app** when prompted, or Menu → **Install app** / **Add to Home screen**.

### iPhone (Safari)
1. Open the portal in **Safari** (not Chrome in-app).
2. Share → **Add to Home Screen**.
3. Open from the home screen icon (standalone mode).

## Icons
Place PNG icons at:
- `public/icons/icon-192.png`
- `public/icons/icon-512.png`

Until those exist, the app still works; some browsers may use the logo favicon instead. Copy your company `logo.png` resized to 192 and 512 if needed.

## Behaviour
- **Website**: normal browser use unchanged.
- **App**: `display: standalone` — no browser chrome.
- **API calls** are never cached by the service worker.
- Offline: shell may load from cache; live sector data still needs network.

## Files
- `public/manifest.webmanifest`
- `public/sw.js`
- `app/components/PwaRegister.tsx`
