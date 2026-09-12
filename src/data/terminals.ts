import { DEMO_ROUTES } from './routes';
import type { Coordinate } from '../types/location';
export interface RouteTerminal extends Coordinate { id: string; name: string; routeIds: string[] }
// Demo endpoint references, not surveyed boarding bays. Merge shared Pit-os terminus.
export const ROUTE_TERMINALS: RouteTerminal[] = [];
const terminalNames: Record<string, readonly [string,string]> = {
  '13C':['Tintay Terminal','Colon Terminal'],
  '13H':['Pit-os Terminal','Mandaue Terminal'],
  '24G':['Consolacion Terminal','Pit-os Terminal'],
};
for (const route of DEMO_ROUTES) {
  for (const [point, name] of [[route.coordinates[0], terminalNames[route.id][0]], [route.coordinates[route.coordinates.length - 1], terminalNames[route.id][1]]] as const) {
    const existing = ROUTE_TERMINALS.find(t => t.latitude === point.latitude && t.longitude === point.longitude);
    if (existing) existing.routeIds.push(route.id);
    else ROUTE_TERMINALS.push({ ...point, id: `${route.id}-${ROUTE_TERMINALS.length}`, name: name.includes('Terminal') ? name : `${name} · Terminal`, routeIds: [route.id] });
  }
}
