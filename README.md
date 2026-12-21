# Ridovane

An offline-first GPS bike speedometer for iOS and Android, built with React Native + Expo + TypeScript.

## Features

- Live GPS speed, max speed, average speed, distance and ride duration
- Background location recording with Android foreground-service notification
- Pause, resume and finish ride
- SQLite ride history stored on-device
- Ride achievement badges (1080x1920 image) to share to WhatsApp Status, Instagram and other apps, or save to the phone's gallery
- No login, backend, map tiles or network dependency
- Speedometer dial, achievements tab, and a route silhouette on ride badges (start and end hidden, up to 200 m each)
- GPS accuracy and impossible-jump filtering

## 1. Prerequisites

- Node.js LTS
- npm
- Expo account (for EAS cloud builds)
- Xcode on macOS for local iOS builds; Android Studio for local Android builds

## 2. Install

The project targets the current Expo SDK. Let Expo select the matching React Native native package versions:

```bash
npm install
npx expo install react react-native expo-location expo-task-manager expo-sqlite
npx expo install --fix
npx expo-doctor
```

If `npm install` reports a React Native version mismatch, run `npx expo install --fix` and commit the resulting lockfile. Expo SDK packages must be installed with `expo install` so their native versions match the selected SDK.

## 3. Configure identifiers

Edit `app.json`:
- The iOS bundle identifier and Android application ID are `com.aurocode.Ridovane`. Change them before the first store upload if you want a different one.
- Run `eas init`; it adds your EAS project ID to `app.json`.
- Add a 96x96 all-white transparent Android foreground-service icon at `assets/location-icon.png`, or remove `androidForegroundServiceIcon` from the location plugin configuration to use the app icon fallback.

## 4. Run a development build

Background location is not supported in Expo Go. Build and install a development client:

```bash
npm install -g eas-cli
eas login
eas init
eas build --profile development --platform android
eas build --profile development --platform ios
```

For local native runs:

```bash
npx expo prebuild
npx expo run:android
npx expo run:ios
```

## 5. Production builds

```bash
eas build --platform all --profile production
```

Submit separately after testing:

```bash
eas submit --platform android --profile production
eas submit --platform ios --profile production
```

## GPS behaviour and limitations

- The app requests precise foreground location first, then background/Always access. On Android 11+, the background permission flow opens system settings. Explain the reason to the rider before requesting it.
- Android uses a location foreground service with an ongoing notification. iOS uses the `location` background mode and the system location indicator.
- Neither platform guarantees uninterrupted tracking if the user force-quits the app, the OS terminates it, the device powers off, location is disabled, or a manufacturer aggressively restricts background execution. Android behaviour varies by manufacturer.
- Do not promise tracking after force-stop/force-quit. Test on physical devices, not only simulators.
- GPS speed and distance are estimates, not calibrated vehicle instrumentation. Tunnels, dense buildings, weather, device placement and poor satellite visibility affect accuracy.
- Keep the phone securely mounted and do not interact with the app while riding.

## Calculation notes

- Distance uses Haversine distance between accepted GPS fixes. Fixes with reported accuracy worse than 35 m are ignored.
- Speed is the receiver's own speed reading when it has one, otherwise distance over time.
- Slow movement is added up from the last accepted fix until it reaches 3 to 10 m (more for a weaker signal).
- Below 2 km/h the rider counts as stopped: no distance, moving time or route points are added.
- Gaps over 30 seconds are not bridged. Speeds above 220 km/h are rejected.
- Top speed must be held for two fixes in a row. Average speed is distance divided by moving time.
- The screen refreshes only while a ride is recording and visible. Real-world validation is still required.

## Publishing to Google Play

The full step-by-step guide, store listing text and upload graphics are in [`play-store/`](play-store/GUIDE.md).

## Before publishing

1. Add branded app icon, splash screen and a monochrome Android service notification icon.
2. Set final bundle/application identifiers and EAS project ID.
3. Test permission denial, approximate location, backgrounding, screen lock, pause/resume, app relaunch, low battery and device restart.
4. Test on a range of Android OEMs and multiple iPhone models.
5. Review Google Play background location policy and App Store location disclosure requirements. Request only permissions necessary for the user-visible ride recording feature.
6. Add a privacy policy explaining that ride coordinates and ride metrics are stored locally and specify any future data sharing.
7. Run `npx expo-doctor`, `npm run typecheck`, and production builds before release.

## Important implementation note

This starter is a full working application codebase, but it has not been built or field-tested on physical iOS/Android devices in this environment. Treat the first EAS build as an integration test, resolve SDK-specific package alignment, and validate GPS filtering against real ride logs before public release.
