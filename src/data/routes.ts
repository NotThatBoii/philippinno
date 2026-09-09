import type { DemoRoute } from '../types/transit';

// Hand-drawn Cebu corridors for simulation, not verified road paths or official route codes.
export const DEMO_ROUTES: DemoRoute[] = [
  {
    id: 'DEMO-01', code: 'D01', name: 'Talamban ↔ Colon',
    origin: 'Talamban', destination: 'Colon', color: '#245BEB', isDemo: true,
    coordinates: [
      { latitude: 10.3694, longitude: 123.9179 },
      { latitude: 10.3603, longitude: 123.9144 },
      { latitude: 10.3501, longitude: 123.9120 },
      { latitude: 10.3403, longitude: 123.9101 },
      { latitude: 10.3304, longitude: 123.9063 },
      { latitude: 10.3210, longitude: 123.9035 },
      { latitude: 10.3152, longitude: 123.9000 },
      { latitude: 10.3091, longitude: 123.8961 },
      { latitude: 10.3033, longitude: 123.8972 },
      { latitude: 10.2980, longitude: 123.8990 },
    ],
  },
  {
    id: 'DEMO-02', code: 'D02', name: 'Lahug ↔ Carbon',
    origin: 'Lahug', destination: 'Carbon', color: '#C65C39', isDemo: true,
    coordinates: [
      { latitude: 10.3403, longitude: 123.8947 },
      { latitude: 10.3347, longitude: 123.8958 },
      { latitude: 10.3298, longitude: 123.8981 },
      { latitude: 10.3248, longitude: 123.8986 },
      { latitude: 10.3197, longitude: 123.8931 },
      { latitude: 10.3155, longitude: 123.8913 },
      { latitude: 10.3096, longitude: 123.8930 },
      { latitude: 10.3040, longitude: 123.8955 },
      { latitude: 10.2980, longitude: 123.8990 },
      { latitude: 10.2932, longitude: 123.8992 },
    ],
  },
  {
    id: 'DEMO-03', code: 'D03', name: 'Guadalupe ↔ Ayala',
    origin: 'Guadalupe', destination: 'Ayala', color: '#7B55C7', isDemo: true,
    coordinates: [
      { latitude: 10.3285, longitude: 123.8764 },
      { latitude: 10.3250, longitude: 123.8800 },
      { latitude: 10.3205, longitude: 123.8834 },
      { latitude: 10.3162, longitude: 123.8862 },
      { latitude: 10.3155, longitude: 123.8913 },
      { latitude: 10.3197, longitude: 123.8931 },
      { latitude: 10.3211, longitude: 123.8970 },
      { latitude: 10.3184, longitude: 123.9041 },
    ],
  },
];
