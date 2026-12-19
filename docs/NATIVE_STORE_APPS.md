# App Store / Play Store path (Hama Admin)

The portal is already a **PWA** (install from browser). True **App Store / Play Store** listings use a thin native shell around the same HTTPS site.

## Recommended stack: Capacitor

1. Install (on a machine with Node + Xcode / Android Studio):

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "Hama Admin" "ng.hamaenterprise.admin"
npm install @capacitor/ios @capacitor/android
# point capacitor to production URL or static export
npx cap add ios
npx cap add android
```

2. In `capacitor.config.ts`:

```ts
import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'ng.hamaenterprise.admin',
  appName: 'Hama Admin',
  server: {
    url: 'https://YOUR-PORTAL.vercel.app',
    cleartext: false,
  },
};
export default config;
```

Using `server.url` loads the **live** portal (same login, gate, SSO). No second backend.

3. Icons / splash: export 1024×1024 from `logo.png`.

4. **Play Store:** Google Play Console → create app → upload AAB from Android Studio.
5. **App Store:** Apple Developer account → Xcode archive → App Store Connect.

## What you need from the business
- Apple Developer (~yearly)
- Google Play developer (~one-time)
- Privacy policy URL
- Screenshots of the admin UI

## Security note
Keep **device gate** + login. Store builds still hit the same Vercel origin; do not embed secrets in the native binary.

PWA remains available without store approval.
