# Raise at Home Android app

A Trusted Web Activity (TWA): the app opens https://www.raiseathome.com full screen in Chrome,
without the address bar. Website changes appear in the app straight away; the app only needs
a new version when its name, icon or settings change.

- Package name: `com.raiseathome.app`
- Full-screen (no address bar) depends on `site/.well-known/assetlinks.json` (made by `src/build.py`,
  `APP_CERTS`) listing the SHA-256 of the signing key. If Google Play App Signing is used, add
  Play's app-signing SHA-256 to `APP_CERTS` as well.
- Build: the "Build Android app" GitHub Action runs on any change under `android/` (or by hand from the
  Actions tab) and attaches an UNSIGNED `.apk` and `.aab` to a draft release.
- Sign: with `rah-release.keystore` (kept privately with its password, never in this repo):
  - APK: `apksigner sign --ks rah-release.keystore --ks-key-alias rah raiseathome-unsigned.apk`
  - AAB (for Google Play): `jarsigner -keystore rah-release.keystore raiseathome-unsigned.aab rah`
- For a new version, raise `versionCode` (and `versionName`) in `app/build.gradle`.
