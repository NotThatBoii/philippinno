import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import type { TransitMapProps } from '../types/transit';
import type { Coordinate } from '../types/location';

/** A coordinate-based schematic for testing GPS without a native Maps SDK. */
export function TransitMap({ routes, vehicles, selectedRouteId }: TransitMapProps) {
  const [size, setSize] = useState({ width: 390, height: 300 });
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const visibleRoutes = routes.filter(route => !selectedRouteId || route.id === selectedRouteId);
  const visibleVehicles = vehicles.filter(vehicle => !selectedRouteId || vehicle.routeId === selectedRouteId);
  const points = visibleRoutes.flatMap(route => route.coordinates);
  const minLat = Math.min(...points.map(point => point.latitude));
  const maxLat = Math.max(...points.map(point => point.latitude));
  const minLon = Math.min(...points.map(point => point.longitude));
  const maxLon = Math.max(...points.map(point => point.longitude));
  const project = (point: Coordinate) => ({
    x: 32 + ((point.longitude - minLon) / Math.max(0.001, maxLon - minLon)) * (size.width - 64),
    y: 45 + ((maxLat - point.latitude) / Math.max(0.001, maxLat - minLat)) * (size.height - 80),
  });
  const selected = visibleVehicles.find(vehicle => vehicle.id === selectedVehicle);
  return <View style={styles.map} onLayout={event => setSize(event.nativeEvent.layout)}>
    <Text style={styles.caption}>CEBU · DEMO SCHEMATIC · NOT A STREET MAP</Text>
    {visibleRoutes.map(route => <View key={route.id} style={StyleSheet.absoluteFill} pointerEvents="none">
      {route.coordinates.slice(1).map((point, index) => {
        const start = project(route.coordinates[index]); const end = project(point);
        const length = Math.hypot(end.x - start.x, end.y - start.y);
        return <View key={index} style={{ position: 'absolute', height: 4, width: length, backgroundColor: route.color, opacity: 0.5,
          left: (start.x + end.x) / 2 - length / 2, top: (start.y + end.y) / 2 - 2,
          transform: [{ rotate: `${Math.atan2(end.y - start.y, end.x - start.x)}rad` }] }} />;
      })}
    </View>)}
    {visibleVehicles.map(vehicle => {
      const point = project(vehicle); const route = routes.find(item => item.id === vehicle.routeId)!;
      return <Pressable key={vehicle.id} accessibilityRole="button" accessibilityLabel={`${vehicle.id}, ${route.code}, ${vehicle.status}, demo`}
        onPress={() => setSelectedVehicle(vehicle.id)} style={[styles.marker, { left: point.x - 15, top: point.y - 15,
          backgroundColor: vehicle.status === 'Operating' ? route.color : colors.muted }]}>
        <Text style={styles.markerText}>{vehicle.id.slice(-2)}</Text>
      </Pressable>;
    })}
    <Text pointerEvents="none" style={styles.footer}>{selected ? `${selected.id} · ${selected.status} · DEMO` : 'Native Google Map available on Android / iOS'}</Text>
  </View>;
}
const styles = StyleSheet.create({
  map: { flex: 1, minHeight: 160, backgroundColor: '#EDF2F5', overflow: 'hidden' },
  caption: { position: 'absolute', top: 12, alignSelf: 'center', fontSize: 9, letterSpacing: 1, color: colors.muted },
  marker: { position: 'absolute', width: 30, height: 30, borderRadius: 10, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  markerText: { fontWeight: '800', fontSize: 10, color: colors.white },
  footer: { position: 'absolute', bottom: 8, alignSelf: 'center', backgroundColor: '#FFFFFFE6', padding: 4, borderRadius: 5, fontSize: 9, color: colors.muted },
});
