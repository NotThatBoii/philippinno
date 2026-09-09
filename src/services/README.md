# Service boundary

Phase 1 implements only foreground device location. UI components use the
`useUserLocation` hook and do not call the location SDK themselves.

Phase 2 should add `data/routes.ts`, transit types, and a mock tracking service
with a subscribe/unsubscribe API. Keep simulation lifecycle outside screens.
Phase 3 should add pure ETA utilities and a capacity adapter.
Phase 5 can implement the same tracking interface with a Firestore listener;
a separate Node/Express service can validate and ingest coordinates later.
Do not let a commuter client write vehicle positions to Firestore.

Firebase, Express, GPS simulation, and IoT ingestion are intentionally deferred.
