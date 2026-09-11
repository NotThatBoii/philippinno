import type { Coordinate } from './location';
import type { PickupStop } from './arrival';
import type { Destination } from '../data/destinations';

export type Capacity = 'Low' | 'Moderate' | 'Almost Full' | 'Full';
export type OperatingStatus = 'Operating' | 'Out of service';
export interface DemoRoute {
  id: string;
  code: string;
  name: string;
  origin: string;
  destination: string;
  color: string;
  coordinates: Coordinate[];
  /** Separately traced destination-to-origin path, including one-way loops. */
  returnCoordinates: Coordinate[];
  vehicleCount: number;
  isDemo: true;
}
export interface Jeepney extends Coordinate {
  id: string;
  routeId: string;
  capacity: Capacity;
  status: OperatingStatus;
  /** Kilometres per hour, before the demo playback multiplier. */
  speed: number;
  lastUpdated: number;
  direction: 'outbound' | 'inbound';
}
export interface TrackingSnapshot {
  vehicles: readonly Jeepney[];
  updatedAt: number;
  error: string | null;
}
/** A Firestore or backend adapter can implement this without changing the map. */
export interface TrackingSource {
  getSnapshot(): TrackingSnapshot;
  subscribe(listener: (snapshot: TrackingSnapshot) => void): () => void;
}
export interface TransitMapProps {
  coordinate?: Coordinate;
  routes: readonly DemoRoute[];
  vehicles: readonly Jeepney[];
  selectedRouteId: string | null;
  hiddenRouteIds: readonly string[];
  overviewRequest: number;
  recenterRequest: number;
  onSelectVehicle: (id: string) => void;
  pickupStop: PickupStop;
  selectedVehicleId: string | null;
  destination?: Destination;
}
