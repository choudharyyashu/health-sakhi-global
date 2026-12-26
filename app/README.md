# HealthSakhi — Android TWA (Trusted Web Activity) Setup

This folder holds the TWA configuration for packaging the live **HealthSakhi** web app as a shareable Android `.apk` (and Play Store `.aab`). The backend remains 100% shared.

## What is already prepared
- `frontend/public/icons/` — `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, and `apple-touch-icon.png` generated from the lotus logo.
- `frontend/public/manifest.json` — TWA/PWA compliant (`start_url: "/?source=twa"`, SeaGreen `#2E8B57`, PNG + maskable icons).
- `frontend/index.html` — linked `manifest.json`, `theme-color`, and `apple-touch-icon`.
- `frontend/public/.well-known/assetlinks.json` — Digital Asset Links template (add your SHA-256 fingerprint after generating the keystore).
- `netlify.toml` & `frontend/public/_redirects` — serves `/.well-known/assetlinks.json` as `application/json` without SPA redirect.
- `app/twa-manifest.json` — ready for Bubblewrap CLI.

## Before generating the APK
1. Confirm your exact live Netlify domain in `app/twa-manifest.json` (currently set to `health-sakhi-global.netlify.app`).
2. Deploy the updated `frontend/` build to Netlify so `/manifest.json`, `/icons/*`, and `/.well-known/assetlinks.json` are live over HTTPS.

## Option 1: Fastest (No local Java/Android SDK required) — PWABuilder
1. Open [pwabuilder.com](https://www.pwabuilder.com/) and enter your live Netlify URL.
2. Click **Package for stores → Android → Generate Package**.
3. Set:
   - **Package ID:** `org.healthsakhi.app`
   - **App name:** `HealthSakhi`
   - **Launcher name:** `HealthSakhi`
   - **Theme / Splash color:** `#2E8B57` / `#FFFFFF`
4. Download the zip — it contains the signed `.apk`, `.aab`, `signing.keystore`, and `assetlinks.json`.
5. Copy the `sha256_cert_fingerprints` value from the downloaded `assetlinks.json` into `frontend/public/.well-known/assetlinks.json` and **redeploy Netlify** (this hides the Chrome URL bar and opens the app full-screen).

## Option 2: Local Build with Bubblewrap CLI
Install **JDK 17** and **Android SDK**, then run inside `app/`:

```powershell
npm install -g @bubblewrap/cli
cd app
bubblewrap update
bubblewrap build
```

This generates `app-release-signed.apk` (for direct sharing) and `app-release-bundle.aab` (for Google Play Store). Copy your keystore SHA-256 fingerprint into `frontend/public/.well-known/assetlinks.json` and redeploy Netlify:

```powershell
keytool -list -v -keystore ./android.keystore -alias healthsakhi
```

## Note on Web vs App UI
Because `manifest.json` sets `"start_url": "/?source=twa"`, the frontend can later detect `source=twa` (or `display-mode: standalone`) to show a dedicated App UI while keeping the same backend and codebase.
