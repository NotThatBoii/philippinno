import type { DemoRoute } from '../types/transit';
import route13C from './route-geometries/13c.json';
import route13H from './route-geometries/13h.json';
import route24G from './route-geometries/24g.json';

// Approximate PDF-reference corridors aligned to OpenStreetMap road vertices.
// Directional shapes and reference limitations are documented in ROUTE_GEOMETRY.md.
export const DEMO_ROUTES: DemoRoute[] = [
  {
    id: '13C', code: '13C', name: 'Talamban (Tintay) ⇄ Colon via Ayala Center Cebu',
    origin: 'Talamban (Tintay)', destination: 'Colon', color: '#245BEB', isDemo: true,
    coordinates: route13C.outbound, returnCoordinates: route13C.inbound, vehicleCount: 5,
  },
  {
    id: '13H', code: '13H', name: 'Pit-os ⇄ Mandaue Centro via A.S. Fortuna',
    origin: 'Pit-os', destination: 'Mandaue Public Market / Centro', color: '#C65C39', isDemo: true,
    coordinates: route13H.outbound, returnCoordinates: route13H.inbound, vehicleCount: 4,
  },
  {
    id: '24G', code: '24G', name: 'Consolacion ⇄ Country Mall via A.S. Fortuna',
    origin: 'Consolacion', destination: 'Gaisano Country Mall / Banilad', color: '#7B55C7', isDemo: true,
    coordinates: route24G.outbound, returnCoordinates: route24G.inbound, vehicleCount: 4,
  },
];
