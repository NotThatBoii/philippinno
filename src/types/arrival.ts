import type { Coordinate } from './location';
import type { Jeepney } from './transit';
export interface PickupStop extends Coordinate {
  id: string; name: string; directionLabel: string;
  services: { routeId: string; direction: Jeepney['direction'] }[];
}
export type Arrival = { available: true; minutes: number; routeDistanceKm: number } |
  { available: false; reason: 'Not serving this pickup' | 'Opposite direction' | 'Already passed pickup' | 'Out of service' | 'Stopped' | 'GPS unavailable' | 'GPS is stale' };
export interface NearbyArrival { vehicle: Jeepney; arrival: Extract<Arrival, {available: true}>; distanceKm: number }
