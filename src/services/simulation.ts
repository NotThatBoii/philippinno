import { DEMO_ROUTES } from '../data/routes';
import type { Capacity, Jeepney, TrackingSnapshot } from '../types/transit';
import { pointAtDistance, roundTripPosition, routeLengthKm } from '../utils/routeGeometry';

export const TICK_MS = 2000;
export const PLAYBACK_SPEED = 4;
const capacities: Capacity[] = ['Low', 'Moderate', 'Almost Full', 'Full'];
const routes = DEMO_ROUTES.map(route => ({ ...route, length: routeLengthKm(route.coordinates) }));

/** Pure, deterministic snapshots make both the clock and GPS source replaceable. */
export function simulateFleet(elapsedMs: number, timestamp: number): TrackingSnapshot {
  const vehicles: Jeepney[] = [];
  for (const [routeIndex, route] of routes.entries()) {
    for (let slot = 0; slot < 4; slot++) {
      const index = routeIndex * 4 + slot;
      const status = index === 11 ? 'Out of service' : 'Operating';
      const speed = status === 'Operating' ? 20 + (index % 4) * 3 : 0;
      const travelled = route.length * [0.08, 0.43, 1.25, 1.82][slot] + (speed * Math.max(0, elapsedMs) * PLAYBACK_SPEED) / 3600000;
      const position = roundTripPosition(travelled, route.length);
      vehicles.push({
        id: `JEEP-${String(index + 1).padStart(3, '0')}`, routeId: route.id,
        ...pointAtDistance(route.coordinates, position.distance),
        direction: position.direction, speed, status,
        capacity: capacities[index % capacities.length], lastUpdated: timestamp,
      });
    }
  }
  return { vehicles, updatedAt: timestamp, error: null };
}
