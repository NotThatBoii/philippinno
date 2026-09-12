# Validation

## Prototype route and presentation corrections · September 13, 2026

- 24G now runs Consolacion–Pit-os via A.S. Fortuna, Foodland, USC-TC and Bacayan. It joins the existing reference-aligned directional 13H shapes at exact shared Foodland vertices, replacing the Country Mall turnaround. No new straight-line road connection was introduced. Pickup directions/services and the direct-trip regression were updated; Country Mall no longer advertises 24G.
- All route ends have named flag pins on mobile/web, with a single shared Pit-os terminal. Pins follow route visibility and highlighting. Coordinates are derived in the terminal data module from the route endpoints, not hard-coded in UI components.
- Replaced the rising signal bars with a passenger icon, occupancy labels and room hints. Internal simulated capacity values remain compatible with the existing filters and ETA architecture.
- TypeScript, all 18 tests and Android/web exports passed. Existing tests verify exact endpoint joins, road-shape bounds, 12 simulated hours of movement, pickup-to-route proximity and Pit-os–Consolacion trip planning. Browser verification shows the new 24G corridor and terminal pins. No phone was connected for a fresh native check this turn.
- No backend added. Routes remain approximate prototype geometry, not certified service data.

## Mobile OpenStreetMap · September 12, 2026

- Diagnosed on the user's TECNO KJ8 / Expo Go 57.0.9 over wireless ADB: native Google Maps reported authorization failure for `host.exp.exponent`. Changing app layout or route geometry could not repair Expo Go's embedded credentials.
- Replaced the mobile map with WebView 13.16.1 (Expo SDK bundled version), locally bundled Leaflet 1.9.4 and HTTPS OSM tiles. Removed Google Maps dependency/configuration. No Google account/key/billing required.
- Real-device screenshots verified actual Cebu streets, USC-TC, moving jeepney positions, selected 13C highlighting/dimmed other routes, and selected vehicle capacity/arrival details. This is physical Android verification, not a web export substituted for native testing.
- TypeScript, all 18 existing tests, and Android/Hermes + web exports passed. Web map source, simulation, route geometry and ETA calculation remain unchanged. No live traffic calculation added. 24G's requested Pit-os correction remains deferred.
- Mobile code includes tile/loading error notices, retry/remount, validated marker messages, external attribution navigation, stable camera during GPS updates, and shared location/pickup/destination inputs. iOS, offline/recovery and denied-location end-to-end behavior remain manual checks. Embedded Leaflet has pan/pinch/zoom but no native tilt/rotation.
- Leaflet assets/license are checked in with a regeneration script. OSM attribution, app User-Agent and default HTTP caching are retained; there is no tile prefetch or bulk/offline download.

## Street map repair · September 12, 2026

- User clarified Android, Google logo only, with no routes/pins. This matches symptoms in open Expo issue https://github.com/expo/expo/issues/49323 for SDK 57; this is a likely external cause, not confirmed by device logs. Retry/layout changes cannot repair Expo Go's bundled native Maps configuration.

- Web now uses Leaflet 1.9.4 with OpenStreetMap street tiles, attribution, directional route overlays, moving jeepneys, route selection/toggles, pickup/destination/user markers and camera controls. Geometry remains approximate demo data.
- Native MapView explicitly fills its container, uses Google on Android / Apple on iOS, requests light mode, and offers a retry when loading stalls. These are compatibility improvements; the reported phone black map has not been reproduced or confirmed fixed.
- TypeScript and all 18 tests passed. Android/Hermes and web production exports passed. Leaflet CSS warns about unused default marker/layer-control images; our markers use DOM icons and circles.
- Browser visual testing was blocked by the automation runtime failing to initialize, including after reset. No Android device or ADB was available.
- Manual verification: run `npx expo start --clear --go`, scan in compatible Expo Go, check street labels beneath all routes, pan/zoom, select/hide routes, select moving jeepneys, recenter and retry on slow internet. Repeat on web, resize and navigate away/back. Denied location must retain the USC map.

## Phase 4 · September 11, 2026

- TypeScript passed. All 18 tests passed: five new tests cover preference
  persistence across repository instances, write/read failures, malformed data,
  search normalization, pickup direction, unsupported/same-stop destinations,
  USC-to-Colon/Mandaue and Country-Mall-to-Consolacion direct trip plans.
- Final Android/Hermes and web production exports passed.
- AsyncStorage 2.2.0 matches the installed Expo SDK's bundled native module list.
  Package lock updated; no routing, GPS, Firebase or geocoding service added.
- Browser interaction testing was attempted but the computer-use tool could not
  initialize its runtime assets, including after a reset. Phase 4 visual layout,
  actual AsyncStorage relaunch persistence, and navigation clicks therefore remain
  manual checks. Storage logic was tested with an injected storage adapter.
- No physical Android device/emulator was available. Use the Phase 4 checklist
  in README for native route highlighting, destination markers and persistence.

## Phase 3 · September 10, 2026

- TypeScript passed; all 13 tests passed (six new arrival tests plus seven existing
  simulation/geometry/lifecycle tests). Tests cover road-distance ETA around
  bends, progress, opposite direction, passed pickups, stale/invalid GPS,
  stopped/out-of-service vehicles, proximity filtering, ETA sorting, and every
  demo pickup's directional route alignment.
- Android/Hermes and web production exports passed. No dependencies were added.
- Browser checks: Nearby lists ETA-sorted arrivals; a card opens Map details;
  pickup direction changes propagate between tabs and show Opposite direction
  for incompatible vehicles; visual Low/Moderate/Full capacity labels render;
  pause on Map shows Resume on Nearby. Pickup modal and detail sheet reviewed
  at 390 × 844. Native map and the simulation source remain in place.
- Android street tiles, native pickup markers/camera and phone permission flows
  still require physical device testing; no Android device/emulator was available.

## Map-dominant Android layout · September 10, 2026

- TypeScript passed after fixing the installed Maps API's
  `showsPointsOfInterests` property name. All seven simulation tests passed.
- Expo Android/Hermes and web exports passed. Android source-map inspection
  resolves `src/components/TransitMap.tsx` and native `react-native-maps/MapView`;
  `TransitMap.web.tsx` and its schematic are absent from Android.
- A 390 × 844 browser layout check shows a roughly 600 px map area (71% of
  the viewport) with the details sheet collapsed. This verifies shared layout,
  not Android street tiles. The browser schematic is now opt-in.
- No Android SDK/ADB or connected test device was available. Google tiles,
  native gestures, marker taps and location permission outcomes remain unverified
  on a physical Android device. Follow the Android street-map check in README.
- Existing simulation, route coordinates, GPS source and dependencies unchanged.
- Browser interactions passed: searching Pit-os selects 13H, the schematic
  requires opting in, and tapping 13H-01 opens a live capacity/status/speed/
  direction/timestamp sheet. This exercises shared UI callbacks, not native taps.

## Phase 2 route replacement · September 10, 2026

- TypeScript passed. All seven automated geometry, simulation and lifecycle tests
  passed, including 13 vehicles over 12 simulated hours, directional endpoint
  joins, landmark coverage, vertex density and fleet allocation.
- Android, iOS and web production bundles passed. No new dependencies.
- Browser smoke check passed: all 13 route-numbered markers render; each route
  switch removes its fleet; selecting 13H emphasizes it and dims 24G; All restores
  the fleet; pause/resume controls work. USC-TC remains even with all routes hidden.
- Both supplied PDF maps were rendered and inspected. Detailed OSM road overlays
  were reviewed for Ayala/Colon, Pit-os/Tintay, Mandaue Centro, Country Mall and
  the full Consolacion corridor. All 3,319 directional segments follow adjacent
  drivable OSM road vertices. See `src/data/ROUTE_GEOMETRY.md` for source decisions
  and remaining accuracy limits.
- Native Google Maps is retained; physical Android rendering still needs a device
  check. The geometry and fleet replace the original demo data described below.

## Phase 2 · September 10, 2026

- TypeScript: passed.
- `npm test`: all five tests passed. Covers interpolation with uneven/duplicate
  segments, endpoint reflection, 12 hours of route-bound movement for all 12
  vehicles, the stationary vehicle, speed/distance, and timer unsubscribe/resume.
- Android, iOS, and web production bundles: passed.
- Browser: observed movement between GPS ticks, pause held marker position,
  resume restored playback, and D03 filtering showed four vehicles.
- Desktop and 390 × 844 browser layouts reviewed. No new dependencies.
- Native marker/polyline rendering and actual device background transitions
  remain manual device checks; no emulator or device was attached.
- All vehicle positions, capacity fields, route codes, and geometries are demo
  data. Geometry is hand-drawn and must not be treated as official travel routing.

## Phase 1

Checked on Windows with Node 22.17.1.

- `npm run typecheck`: passed.
- `npx expo install --check`: passed, SDK-compatible dependencies.
- `npx expo-doctor`: all 21 checks passed after adding the required `expo-font` peer dependency and plugin.
- `npx expo export --platform all`: Android, iOS, and web bundles produced successfully.
- Expo development server: started; HTTP 200 from the web entry point.
- Browser smoke check: Home renders, all five tabs open, and Explore the map returns to Home.
- Visual check: desktop preview and 390 × 844 viewport reviewed; navigation spacing adjusted.

## Remaining device validation

No physical device or mobile emulator was connected. Native Google Map tiles,
native launch screen, location allow/deny/settings flow, and native accessibility
layout still require the manual checks in README.md. The web preview deliberately
uses a native-map fallback. A successful bundle is not a native runtime test.

## Dependency audit

The installed upstream dependency tree reports 17 moderate advisories (including
transitive dependents) and no high/critical advisories. Root issues are
`decode-uri-component` through React Navigation's `query-string`, and `uuid`
through Expo's Xcode tooling. npm does not offer a compatible automatic fix for
the full tree; suggested force fixes downgrade Expo or splash-screen across SDK
versions. No force downgrade or unverified dependency override was applied.
Review upstream fixes before production release. Deep-link URL parsing is not
configured in Phase 1.

The development server used fallback React Native DevTools because this workspace
cannot write to the system dotslash cache. This did not prevent bundling or the
browser smoke check.
