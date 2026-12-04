# Loma Travel — Native Android app

Native Kotlin + Jetpack Compose app in `android/`, targeting Android 16 (API 36) for current Google Play submission requirements. It uses the **existing** Next.js backend on Vercel
(`/api/search`, `/api/partners`, `/api/partners/{slug}/go`) which already stores searches and click
attribution in **Neon**. No backend change is required, and the website is untouched.

## Add to the repo
1. Copy `android/`, `.github/workflows/loma-android.yml`, `.vercelignore` and this file into the repo root.
2. Branch `feature/loma-native-android-app`, commit, push, open a PR against `main` (do not auto-merge).
3. GitHub -> Actions -> "Android build" -> download the **loma-travel-debug-apk** artifact and install it.

## Vercel / Neon
- The app calls `https://travel.otpprovider.com` (change with `API_BASE_URL` in `android/gradle.properties`).
- Neon is reached only through your Vercel API. The app holds no database URL and no secrets.
- `.vercelignore` stops Vercel from uploading the `android/` folder.

## Signed release (optional, do it once and keep the key forever)
```
keytool -genkeypair -v -keystore loma-release.jks -alias loma -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 loma-release.jks   # paste into the secret below
```
GitHub repo -> Settings -> Secrets -> Actions: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Never commit the `.jks`. Losing it means you cannot update the app.

## Honest status
- Prices: shown only if `offer_cache` has verified offers. Otherwise the app shows partner links (no invented prices).
- Hotels (Booking.com) and rail/bus have no active partner link yet in `lib/affiliate-partners.ts`.
- Destination artwork is generated; drop licensed photos in via `Destination.imageUrl` (Coil is wired).
- Terms/Privacy text is a starting draft: have it reviewed before publishing to Google Play.
- Native Android CI has passed unit tests and generated Debug APK, Release APK and AAB artifacts. Confirm the release signing certificate before Play Store submission.
