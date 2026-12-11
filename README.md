# LarGo by PhilippInno

**[Download LarGo for Android (.apk)](https://github.com/NotThatBoii/philippinno/releases/download/v0.1.0/LarGo-0.1.0.apk)**

**[Download LarGo source code (.zip)](https://github.com/NotThatBoii/philippinno/archive/refs/heads/main.zip)**

Open the downloaded APK on your Android phone and follow the install prompt. LarGo runs without Expo Go.

This folder contains the editable Expo SDK 58 source for the LarGo jeepney tracking prototype. GPS positions and seat availability are simulated. Street tiles require internet access. Running the app requires no API keys or backend setup.

**IT Solutions for the Filipino People**

An Expo / React Native / TypeScript mobile foundation for a Cebu jeepney tracking
app. Phase 1 includes a branded splash with automatic transition, typed five-tab
navigation, an interactive OpenStreetMap centered on Cebu, and on-demand foreground
location. Phase 2 adds three demo corridors, 13 simulated jeepneys, colored route
polylines, route visibility and highlighting, and pause/resume controls. Phase 3
adds pickup selection, direction-aware arrival estimates, capacity indicators,
jeepney details and Nearby arrivals. Phase 4 adds route browsing, demo destination
search, local bookmarks and settings/about. Firebase integration remains deferred.

## Run

Use Node.js 22 LTS (22.13.0 or later in the 22.x series). Open PowerShell in the extracted LarGo folder, beside package.json.

```powershell
npm.cmd ci
npm.cmd run web
```

The web preview opens locally. For mobile, run `npx.cmd expo start --go` and open its QR code with an **Expo Go version compatible with SDK 58**, on the same
network. On Android, scan inside Expo Go; on iOS, use Camera. If your installed
Expo Go supports a different SDK, use the matching Expo Go version from
https://expo.dev/go or a development build.

On macOS or Linux, use `npm` and `npx` without the `.cmd` suffix.

Other commands:

```sh
npm run android       # Launch an installed Android emulator
npm run ios           # iOS simulator: macOS + Xcode required
npm run web           # Interactive OpenStreetMap streets with Leaflet
npm run typecheck
npm test              # Geometry, simulation, and subscription lifecycle tests
npx expo install --check
npx expo-doctor
npx expo export --platform all
```

Mobile and web use Leaflet with OpenStreetMap street tiles. No Google Cloud
account, Maps API key or billing setup is needed. Mobile embeds the map in an
Expo Go-compatible WebView; the browser keeps its existing Leaflet map.
Street tiles require internet. ETA remains a demo calculation that excludes traffic.

## Android street-map check

The earlier Google map failed on the test phone with a confirmed authorization
failure for Expo Go's own package. The mobile map now uses OpenStreetMap instead.
If you still see a Google logo, reload the latest code after installing dependencies.

Run `npx.cmd expo start --clear --go`, then scan the QR code with Expo Go for SDK 58
on Android. Keep the phone and laptop on the same Wi-Fi. Do not press W to test
the native map: that opens the separate web street map. If LAN connectivity fails, use
`npx expo start --tunnel --go`.

The map opens around USC Talamban with OpenStreetMap streets and labels beneath the
colored route overlays. Pan, pinch or use the zoom buttons; tap All to fit the full fleet,
or a route chip to emphasize its corridor. The eye switches hide individual routes.
The crosshair recenters USC-TC; the blue arrow requests your location. Denying
location leaves the map available. Tap a jeepney for capacity, status, speed,
direction and timestamp in the collapsible sheet. Search matches the three
demo route codes and names; it is not a citywide address search.

The compact search, chips and collapsed sheet leave about 70% of a typical
phone viewport for the map. Expanding details temporarily uses more space.
The simulation and route geometry are unchanged.

Leaflet's embedded map does not support rotation/tilt. Route geometry remains
approximate reference data. 24G now reaches Pit-os Terminal via USC-TC; terminal flag pins label both ends of each route.

## Phase 4 routes, destinations and saved preferences

- Routes lists 13C, 13H and 24G with searchable corridors, endpoints, estimated
  outbound/return travel times, operating demo fleet counts and map highlighting.
- Map search also finds demo destinations. Select a landmark, choose the pickup
  and direction, and see compatible direct routes, approaching vehicles within
  5 km of pickup, approximate pickup ETAs, and ride time at an assumed 20 km/h.
  A valid trip can have no currently approaching vehicle.
- Destination search covers eight reference landmarks, not arbitrary addresses.
  Trip planning follows the directional road geometry and excludes stops behind
  the pickup, same-stop journeys and unsupported destinations. Transfers and
  next-loop trips are not invented. Time estimates omit traffic, dwell and walking.
- Bookmark a route in Routes or Saved. Saved routes open on Map and survive
  relaunch through AsyncStorage 2.2.0 (the installed Expo SDK's compatible version).
  Storage is device-local; web storage is separate for each browser origin.
- Settings offers a persisted 5/10 km Nearby radius and an option to hide Full
  vehicles in Nearby, plus session-only simulation pause, permission settings,
  privacy information, group branding and the provisional app name.
- Loading/saving state disables edits until ready. Failed reads/writes show
  recovery messages; failed writes leave previous UI preferences active. Unknown
  saved route IDs are removed during validation. No GPS positions or search
  history are persisted, and no account or Firebase service is required.

Phase 4 manual check:
1. Bookmark 13C, open Saved, reload the app and check it remains bookmarked.
2. Unsave it and verify Saved's empty state; use Browse routes to return.
3. Search Colon from Map with the default USC southbound pickup. Check the 13C
   trip, pickup ETA when a vehicle is approaching, ride time and map button.
4. Change to USC northbound and confirm that Colon has no direct trip.
5. Try Pit-os toward Consolacion for 24G.
6. Toggle the Nearby radius and Full filter in Settings, check Nearby, and
   relaunch to verify both settings persist. Pause/resume should remain shared.

## Phase 3 passenger features

- Choose a pickup and travel direction using the compact Pickup row on Map or
  Nearby. Eight demo choices cover USC-TC, Country Mall, Ayala, Colon, Mandaue,
  Consolacion and Pit-os. These are approximate roadside references.
- Tap a jeepney for route, destination, pickup ETA, capacity, operating status,
  speed, route distance to pickup and GPS timestamp. Passenger availability is shown as Seats Available or Full. Capacity is seeded demo data, not a measured seat count.
- Nearby lists approaching vehicles sorted by ETA, within 5 km of your last
  requested location. Without permission/location, it explicitly measures from
  your selected pickup (USC-TC by default). Show all approaching vehicles removes
  the radius filter. The list's proximity distance is straight-line distance;
  pickup ETA uses distance along the route.
- Tap a Nearby card to open the same jeepney on Map. Pickup, location and pause
  state are shared across the two screens. No location is uploaded or persisted.
- ETA lives in `src/services/arrival.ts`. GPS and pickup coordinates are projected
  onto the vehicle's current directional polyline. Remaining route distance /
  current speed gives physical minutes; the 4× demo playback is not part of ETA.
- Vehicles on the wrong route/direction, already past the pickup, out of service,
  stopped, off-route or with GPS older than 60 seconds receive an explicit
  unavailable reason and are excluded from Nearby arrivals. Full vehicles remain
  visible with a clear Full label. No next-lap arrival is predicted.
- Estimates omit traffic, boarding delays, walking and terminal dwell. Pickup
  projection accepts up to 150 m from the reference road and 30 m arrival tolerance.
  Loop intersections can be ambiguous without GPS history. This is a demo ETA
  model, not an official prediction or boarding guarantee.

Quick check: open Nearby with the default USC southbound pickup; initially 13C-01
and 13H-01 appear. Tap a card, change to USC northbound and check the opposite-
direction message. Return to Nearby to see the northbound fleet. Test pause in
one tab and resume in the other, then try another stop and the empty state.

## Demo GPS

- 13C: Tintay–Colon via Ayala; 13H: Pit-os–Mandaue Centro via A.S. Fortuna;
  24G: Consolacion–Pit-os Terminal via A.S. Fortuna and USC-TC.
- Detailed outbound and inbound shapes use both supplied reference PDFs and
  connected OpenStreetMap road vertices. These remain approximate demo geometry,
  not official current routing. See [geometry sources and limits](src/data/ROUTE_GEOMETRY.md).
- Five vehicles for 13C and four each for 13H and 24G, all operating. IDs use
  the route code and a two-digit number, such as `13C-01`.
- Updates every two seconds. Playback is explicitly accelerated to 4×;
  `speed` remains the underlying km/h value. Change `PLAYBACK_SPEED` in
  `src/services/simulation.ts` to 1 for real-time speed.
- Markers interpolate by distance along their directional path and switch to
  the return path at the endpoint. Both paths join exactly for continuous loops.
- Pause/resume freezes elapsed simulation time. Leaving tracking screens (Map,
  Nearby, Routes and Saved) or backgrounding
  the native app unsubscribes; the final subscriber's removal clears the timer.
  The demo resumes without replaying background time. Relaunch resets the fleet.
- Capacity values are seeded mock fields with visual indicators.
- Tap a route chip to highlight and fit that corridor; other routes become faint.
  Each eye switch independently hides/shows its route and vehicles. All restores
  every route. USC Talamban's road entrance remains a landmark. Tap a native
  marker for its demo ID, route, and status.

## Map assets and native builds

Leaflet 1.9.4 JavaScript and CSS are bundled in `src/components/map/leaflet-assets.json`.
Regenerate with `node scripts/bundle-leaflet.cjs` after a deliberate Leaflet update;
its BSD license is alongside the assets. No runtime JavaScript CDN is needed.
The WebView identifies the app in its User-Agent, uses normal HTTP caching,
shows OpenStreetMap attribution, and requests only tiles needed for the view.
No bulk downloads or offline map prefetch are implemented. Public OSM tiles are
best-effort and subject to https://operations.osmfoundation.org/policies/tiles/;
review hosting/provider capacity before a larger production rollout.

For local builds, install the Android SDK (or Xcode on macOS), then run
`npx expo run:android` or `npx expo run:ios`. An iOS build requires a Mac. EAS Build
is another option. No map credentials are required for either build type.
The repository is linked to the PhilippInno Expo cloud project. To build an APK under a different Expo account, update the owner and EAS project ID in app.config.ts and use the included Android preview profile.

Never put server credentials or Firebase service-account keys in
this app. The reserved `EXPO_PUBLIC_FIREBASE_*` variables will be visible to
clients and need Firestore security rules in Phase 5.

Official mobile container reference: https://docs.expo.dev/versions/latest/sdk/webview/

## Project structure

```text
App.tsx                         App shell and splash lifecycle
app.config.ts                   Expo identity, permissions, splash
index.ts                        Expo entry point
src/
  components/                   Brand, button, native map and web street map
  constants/                    Design tokens and initial Cebu map region
  data/                         Demo Cebu route geometry
  hooks/                        Location and foreground tracking lifecycle
  navigation/                   Typed bottom tabs
  screens/                      Splash, Home, later-phase preview screens
  services/                     Pure simulator, tracking source, location
  types/                        Coordinates, routes, vehicles, source interface
  utils/                        Distance and route interpolation
tests/                          Deterministic simulation and lifecycle tests
```

Map rendering is separate from location acquisition and simulation. The
`TrackingSource` interface exposes snapshots and subscribe/unsubscribe so the
mock source can be replaced with a Firestore listener without rewriting screens.
`useTracking` accepts an injected source. Node/Express ingestion belongs in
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
2. Pan/zoom the map; check tiles and OpenStreetMap attribution.
3. Tap each tab; verify the preview explanation and return-to-map action.
4. Request location and allow: verify marker and map centering.
5. Deny permission: verify Cebu remains usable; try permanent denial/settings.
6. Disable location services and try again: verify the error and retry.
7. Check a small phone and large accessibility text; the information panel scrolls.
8. Watch two or more GPS ticks, select and toggle each route, then choose All:
   13 vehicles. Check USC-TC, the Ayala/Colon loop, Centro, and Country Mall.
9. Pause for several seconds: markers and timestamp stop; resume to continue.
10. Leave Map and return, then background and foreground: no duplicate timer or jump.
11. Check that markers join the separate return path at each route endpoint.

Native permissions, map tiles, and real-device rendering require a physical
device/emulator and are not established by TypeScript or bundle checks alone.

## Next: Phase 5

Add Firebase real-time synchronization, backend ingestion structure and validation
for future IoT GPS integration while retaining replaceable tracking/ETA services.
