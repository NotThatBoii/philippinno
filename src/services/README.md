# Service boundary

Foreground device location remains separate from tracking. UI components use the
`useUserLocation` hook and do not call the location SDK themselves.

Phase 2 implements `data/routes.ts`, transit types, and `mockTrackingSource.ts`
with a subscribe/unsubscribe API. `simulation.ts` calculates pure snapshots;
the source owns its clock and shares one timer across subscribers. `useTracking`
subscribes only while the Map is focused, the app is active, and playback is enabled.
Phase 3 should add pure ETA utilities and a capacity adapter.
Phase 5 can implement the same tracking interface with a Firestore listener;
a separate Node/Express service can validate and ingest coordinates later.
Do not let a commuter client write vehicle positions to Firestore.

Firebase, Express, and IoT ingestion are intentionally deferred.
