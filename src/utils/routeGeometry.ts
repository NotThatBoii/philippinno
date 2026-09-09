import type { Coordinate } from '../types/location';

export function distanceKm(a: Coordinate, b: Coordinate): number {
  const radians = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * radians;
  const dLon = (b.longitude - a.longitude) * radians;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function routeLengthKm(points: readonly Coordinate[]): number {
  return points.slice(1).reduce((sum, point, index) => sum + distanceKm(points[index], point), 0);
}

export function pointAtDistance(points: readonly Coordinate[], distance: number): Coordinate {
  if (!points.length) throw new Error('A route needs at least one coordinate.');
  let remaining = Math.max(0, distance);
  for (let i = 1; i < points.length; i++) {
    const segment = distanceKm(points[i - 1], points[i]);
    if (segment === 0) continue;
    if (remaining <= segment) {
      const fraction = remaining / segment;
      return {
        latitude: points[i - 1].latitude + (points[i].latitude - points[i - 1].latitude) * fraction,
        longitude: points[i - 1].longitude + (points[i].longitude - points[i - 1].longitude) * fraction,
      };
    }
    remaining -= segment;
  }
  return { ...points[points.length - 1] };
}

/** Reflect at each terminus instead of jumping from destination back to origin. */
export function roundTripPosition(travelledKm: number, lengthKm: number) {
  if (lengthKm <= 0) return { distance: 0, direction: 'outbound' as const };
  const cycle = ((travelledKm % (2 * lengthKm)) + 2 * lengthKm) % (2 * lengthKm);
  return cycle < lengthKm
    ? { distance: cycle, direction: 'outbound' as const }
    : { distance: 2 * lengthKm - cycle, direction: 'inbound' as const };
}

/** Each direction has its own distance and geometry; endpoints are shared. */
export function directionalTripPosition(travelledKm: number, outboundKm: number, inboundKm: number) {
  const total = outboundKm + inboundKm;
  if (total <= 0) return { distance: 0, direction: 'outbound' as const };
  const cycle = ((travelledKm % total) + total) % total;
  return cycle < outboundKm
    ? { distance: cycle, direction: 'outbound' as const }
    : { distance: cycle - outboundKm, direction: 'inbound' as const };
}
