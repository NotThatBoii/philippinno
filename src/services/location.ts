import * as Location from 'expo-location';
import type { Coordinate } from '../types/location';

export class LocationPermissionError extends Error {
  constructor(public canAskAgain: boolean) { super('Location permission is required.'); }
}

export async function getForegroundLocation(): Promise<Coordinate> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new LocationPermissionError(permission.canAskAgain);
  if (!(await Location.hasServicesEnabledAsync())) {
    throw new Error('Turn on your device’s location services, then try again.');
  }
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}
