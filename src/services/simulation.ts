import { DEMO_ROUTES } from '../data/routes';
import type { Capacity, Jeepney, TrackingSnapshot } from '../types/transit';
import { pointAtDistance, directionalTripPosition, routeLengthKm } from '../utils/routeGeometry';

export const TICK_MS = 2000;
export const PLAYBACK_SPEED = 4;
const capacities: Capacity[] = ['Low', 'Moderate', 'Almost Full', 'Full'];
const routes = DEMO_ROUTES.map(route => ({ ...route, outboundLength: routeLengthKm(route.coordinates), inboundLength: routeLengthKm(route.returnCoordinates) }));

/** Pure, deterministic snapshots make both the clock and GPS source replaceable. */
export function simulateFleet(elapsedMs: number, timestamp: number): TrackingSnapshot {
  const vehicles: Jeepney[] = [];
  for (const [routeIndex, route] of routes.entries()) {
    for (let slot = 0; slot < route.vehicleCount; slot++) {
      const index = routeIndex * 5 + slot;
      const status = 'Operating';
      const speed = 20 + (index % 4) * 3;
      const length = route.outboundLength + route.inboundLength;
      const travelled = length * ((slot + 0.15) / route.vehicleCount) + (speed * Math.max(0, elapsedMs) * PLAYBACK_SPEED) / 3600000;
      const position = directionalTripPosition(travelled, route.outboundLength, route.inboundLength);
      vehicles.push({
        id: `${route.code}-${String(slot + 1).padStart(2, '0')}`, routeId: route.id,
        ...pointAtDistance(position.direction === 'outbound' ? route.coordinates : route.returnCoordinates, position.distance),
        direction: position.direction, speed, status,
        capacity: capacities[index % capacities.length], lastUpdated: timestamp,
      });
    }
  }
  return { vehicles, updatedAt: timestamp, error: null };
}
