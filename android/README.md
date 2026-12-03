# Loma Travel Android Preview

This Android app is a native WebView shell around the existing Loma Travel mobile website.

## Preview behavior
- Branded native splash screen.
- Loads the existing Loma Travel experience from the production website.
- Keeps the website's responsive layout, colors, typography, imagery and sections.
- Search fields and controls are intentionally presentation-only in this preview.
- No login, account creation, payment, booking or affiliate actions are enabled.

## Build
The repository GitHub Actions workflow builds a debug APK automatically when Android project files change.

Artifact: \`loma-travel-android-apk\`

The APK is a preview/debug build, not a Play Store signed release.
