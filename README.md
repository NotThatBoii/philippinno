# Jeepney app by PhilippInno · Phase 1

PhilippInno is our group name, not the final app name. The launcher currently
uses **Jeepney Preview** as a neutral placeholder. Candidates are **JeepneyGro**,
**JeepneyGo**, and **LarGo**; none has been selected. Naming metadata lives in
`src/constants/brand.json`. The repository slug and native identifiers remain stable
during development and can be reviewed once the name is final.

**IT Solutions for the Filipino People**

An Expo / React Native / TypeScript mobile foundation for a Cebu jeepney tracking
app. Phase 1 includes a branded splash with automatic transition, typed five-tab
navigation, a native Google Map centered on Cebu, and on-demand foreground
location. The other tabs are clearly marked previews. There are no tracked
vehicles, simulated routes, arrival estimates, or Firebase connections yet.

## Run

Use Node.js 22.13 or newer (Node 22 LTS recommended) and npm.

```powershell
git clone https://github.com/NotThatBoii/philippinno.git
cd philippinno
npm ci
npm start
```

Open the QR code with an **Expo Go version compatible with SDK 57**, on the same
network. On Android, scan inside Expo Go; on iOS, use Camera. If your installed
Expo Go supports a different SDK, use the matching Expo Go version from
https://expo.dev/go or a development build.

Other commands:

```sh
npm run android       # Launch an installed Android emulator
npm run ios           # iOS simulator: macOS + Xcode required
npm run web           # Browser UI preview; native map is not available on web
npm run typecheck
npx expo install --check
npx expo-doctor
npx expo export --platform all
```

Expo Go needs no personal Maps API keys. Map tiles require internet. The browser
preview shows an explicit native-map placeholder, not a fake live map.

## Google Maps in your own native build

Copy `.env.example` to `.env`. Set the Android and/or iOS Maps keys, enable the
matching Maps SDK in Google Cloud, and restrict each key to the correct bundle
identifier/package and Android signing fingerprint. Both platforms use
`PROVIDER_GOOGLE`. The `react-native-maps` config plugin reads the environment
variables when generating native projects. Rebuild after changing keys.

For local builds, install the Android SDK (or Xcode on macOS), then run
`npx expo run:android` or `npx expo run:ios`. An iOS build requires a Mac. EAS Build
is another option; configure the same variables in its build environment.
No deployment or cloud project has been created for you.

Native Maps keys are embedded client credentials; protect them with platform/API
restrictions. Never put server credentials or Firebase service-account keys in
this app. The reserved `EXPO_PUBLIC_FIREBASE_*` variables will be visible to
clients and need Firestore security rules in Phase 5.

Official setup reference: https://docs.expo.dev/versions/latest/sdk/map-view/

## Project structure

```text
App.tsx                         App shell and splash lifecycle
app.config.ts                   Expo identity, permissions, Maps keys, splash
index.ts                        Expo entry point
src/
  components/                   Brand, button, native map and web fallback
  constants/                    Design tokens and initial Cebu map region
  hooks/                        Location state and request lifecycle
  navigation/                   Typed bottom tabs
  screens/                      Splash, Home, later-phase preview screens
  services/                     Foreground location and architecture notes
  types/                        Shared coordinate and location types
```

Data and utility modules will be added when their features begin. Map rendering
is separate from location acquisition. Future tracking sources should expose a
subscribe/unsubscribe interface so a local simulator can be replaced with a
Firestore listener without rewriting screens. Node/Express ingestion belongs in
Phase 5, alongside validation, authentication, and Firestore rules.

## Location behavior

The app asks for foreground permission only when **Use my location** is tapped.
It makes a one-time location request, centers the map, and marks the last requested
position; **Refresh my location** updates it. It does not watch in the background,
upload, or persist locations. Denial leaves Cebu available for exploration.
Permanent denial offers device settings on native platforms. Disabled services,
timeouts, and lookup errors show a retryable message. In a browser, manage denied
permission using the browser's site settings.

## Manual device check

1. Cold launch: branded splash appears, then Map opens automatically.
2. Pan/zoom the map; check tiles and Google attribution.
3. Tap each tab; verify the preview explanation and return-to-map action.
4. Request location and allow: verify marker and map centering.
5. Deny permission: verify Cebu remains usable; try permanent denial/settings.
6. Disable location services and try again: verify the error and retry.
7. Check a small phone and large accessibility text; the information panel scrolls.

Native permissions, map tiles, and real-device rendering require a physical
device/emulator and are not established by TypeScript or bundle checks alone.

## Next: Phase 2

Add clearly labeled demo Cebu routes and transit types, approximately 10–15 mock
jeepneys, route polylines, and a lifecycle-managed simulator that moves positions
every few seconds along the route geometry. Keep the tracking service replaceable
by Firestore/IoT data later. Phase 3 adds capacity cards and ETA; Phase 4 adds
search, favorites, and settings; Phase 5 adds Firebase and the backend.
