import type { Coordinate } from '../types/location';
import type { DemoRoute, Jeepney } from '../types/transit';
import type { Arrival, NearbyArrival, PickupStop } from '../types/arrival';
import { distanceKm } from '../utils/routeGeometry';

const valid = (p: Coordinate) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180;
/** Project onto connected route segments, retaining progress along the directional leg. */
export function projectToRoute(point: Coordinate, path: readonly Coordinate[]) {
  if (!valid(point) || path.length < 2 || !path.every(valid)) return null;
  let progress = 0;
  let best = { progressKm: 0, offsetKm: Infinity };
  const scale = Math.cos(point.latitude * Math.PI / 180);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const dx = (b.longitude - a.longitude) * scale, dy = b.latitude - a.latitude;
    const denominator = dx * dx + dy * dy;
    const fraction = denominator === 0 ? 0 : Math.max(0, Math.min(1,
      (((point.longitude - a.longitude) * scale) * dx + (point.latitude - a.latitude) * dy) / denominator));
    const projected = {latitude: a.latitude + (b.latitude - a.latitude) * fraction, longitude: a.longitude + (b.longitude - a.longitude) * fraction};
    const length = distanceKm(a, b), offset = distanceKm(point, projected);
    if (offset < best.offsetKm) best = {progressKm: progress + length * fraction, offsetKm: offset};
    progress += length;
  }
  return best;
}

/** Physical minutes, not accelerated demo seconds. No traffic/dwell/walking model. */
export function estimateArrival(vehicle: Jeepney, route: DemoRoute, stop: PickupStop, now: number): Arrival {
  const unavailable = (reason: Extract<Arrival, {available:false}>['reason']): Arrival => ({available:false,reason});
  if (vehicle.routeId !== route.id || !stop.services.some(s => s.routeId === route.id)) return unavailable('Not serving this pickup');
  if (vehicle.status !== 'Operating') return unavailable('Out of service');
  if (!Number.isFinite(vehicle.lastUpdated) || !Number.isFinite(now) || now - vehicle.lastUpdated > 60000 || vehicle.lastUpdated > now + 5000) return unavailable('GPS is stale');
  if (!stop.services.some(s => s.routeId === route.id && s.direction === vehicle.direction)) return unavailable('Opposite direction');
  if (!Number.isFinite(vehicle.speed) || vehicle.speed <= 0) return unavailable('Stopped');
  const path = vehicle.direction === 'outbound' ? route.coordinates : route.returnCoordinates;
  const from = projectToRoute(vehicle, path), to = projectToRoute(stop, path);
  if (!from || !to || from.offsetKm > 0.15 || to.offsetKm > 0.15) return unavailable('GPS unavailable');
  const remaining = to.progressKm - from.progressKm;
  if (remaining < -0.03) return unavailable('Already passed pickup');
  const routeDistanceKm = Math.max(0, remaining);
  return {available:true, routeDistanceKm, minutes: routeDistanceKm / vehicle.speed * 60};
}

export function nearbyArrivals(vehicles: readonly Jeepney[], routes: readonly DemoRoute[], stop: PickupStop, anchor: Coordinate, now: number, radiusKm = 5): NearbyArrival[] {
  if (!valid(anchor)) return [];
  return vehicles.flatMap(vehicle => {
    const route = routes.find(r => r.id === vehicle.routeId);
    if (!route) return [];
    const arrival = estimateArrival(vehicle, route, stop, now);
    const distance = distanceKm(vehicle, anchor);
    return arrival.available && Number.isFinite(distance) && distance <= radiusKm ? [{vehicle,arrival,distanceKm:distance}] : [];
  }).sort((a,b) => a.arrival.minutes - b.arrival.minutes || a.distanceKm - b.distanceKm || a.vehicle.id.localeCompare(b.vehicle.id));
}

export function etaLabel(arrival: Arrival) {
  return arrival.available ? (arrival.minutes < 1 ? '<1 min' : Math.ceil(arrival.minutes) + ' min') : arrival.reason;
}
export function distanceLabel(km: number) { return km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km'; }
