import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import type { TransitMapProps } from '../types/transit';
import type { Coordinate } from '../types/location';
import { USC_TALAMBAN } from '../data/landmarks';

/** A coordinate-based schematic for testing GPS without a native Maps SDK. */
export function TransitMap(props: TransitMapProps) {
  const [showFallback, setShowFallback] = useState(false);
  if (showFallback) return <View style={{flex: 1}}><SchematicMap {...props} />
    <Pressable accessibilityRole="button" onPress={() => setShowFallback(false)} style={{padding: 10, alignItems: 'center'}}><Text>Close optional schematic</Text></Pressable>
  </View>;
  return <View style={{flex: 1, backgroundColor: '#EDF2F5', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14}}>
    <Text style={{fontSize: 19, fontWeight: '700', color: colors.navy}}>Open the street map on Android</Text>
    <Text style={{color: colors.muted, textAlign: 'center', lineHeight: 22}}>Scan the Expo QR code with Expo Go on your phone to see Cebu streets, moving jeepneys and route overlays.</Text>
    <Pressable accessibilityRole="button" onPress={() => setShowFallback(true)} style={{padding: 14, borderRadius: 12, backgroundColor: colors.white}}>
      <Text style={{color: colors.blue}}>Show optional web schematic</Text>
    </Pressable>
  </View>;
}

function SchematicMap({ routes, vehicles, selectedRouteId, hiddenRouteIds, onSelectVehicle, pickupStop, destination }: TransitMapProps) {
  const [size, setSize] = useState({ width: 390, height: 300 });
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const visibleRoutes = routes.filter(route => !hiddenRouteIds.includes(route.id));
  const visibleVehicles = vehicles.filter(vehicle => !hiddenRouteIds.includes(vehicle.routeId));
  const points = [...visibleRoutes.filter(route => !selectedRouteId || route.id === selectedRouteId).flatMap(route => [...route.coordinates, ...route.returnCoordinates]), USC_TALAMBAN, pickupStop];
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
    {visibleRoutes.flatMap(route => [route.coordinates, route.returnCoordinates].map((path, direction) => <View key={`${route.id}-${direction}`} style={StyleSheet.absoluteFill} pointerEvents="none">
      {path.slice(1).map((point, index) => {
        const start = project(path[index]); const end = project(point);
        const length = Math.hypot(end.x - start.x, end.y - start.y);
        return <View key={index} style={{ position: 'absolute', height: direction ? 2 : 4, width: length, backgroundColor: route.color,
          opacity: !selectedRouteId || selectedRouteId === route.id ? (direction ? 0.6 : 0.9) : 0.15,
          left: (start.x + end.x) / 2 - length / 2, top: (start.y + end.y) / 2 - 2,
          transform: [{ rotate: `${Math.atan2(end.y - start.y, end.x - start.x)}rad` }] }} />;
      })}
    </View>))}
    {visibleVehicles.map(vehicle => {
      const point = project(vehicle); const route = routes.find(item => item.id === vehicle.routeId)!;
      return <Pressable key={vehicle.id} accessibilityRole="button" accessibilityLabel={`${vehicle.id}, ${route.code}, ${vehicle.status}, demo`}
        onPress={() => { setSelectedVehicle(vehicle.id); onSelectVehicle(vehicle.id); }} style={[styles.marker, { left: point.x - 15, top: point.y - 15, opacity: !selectedRouteId || selectedRouteId === route.id ? 1 : 0.3,
          backgroundColor: vehicle.status === 'Operating' ? route.color : colors.muted }]}>
        <Text style={styles.markerText}>{vehicle.id.slice(-2)}</Text>
      </Pressable>;
    })}
    <Text accessibilityLabel="USC Talamban Campus landmark" style={{ position: 'absolute', left: project(USC_TALAMBAN).x - 25,
      top: project(USC_TALAMBAN).y - 12, color: '#086143', backgroundColor: 'white', fontSize: 10, padding: 3, borderRadius: 4 }}>● USC-TC</Text>
    <Text accessibilityLabel={'Pickup: ' + pickupStop.name} style={{position:'absolute',left:project(pickupStop).x-20,top:project(pickupStop).y+12,fontSize:10,color:'#946000',backgroundColor:'white'}}>⚑ Pickup</Text>
    {destination&&<Text accessibilityLabel={'Destination: '+destination.name} style={{position:'absolute',left:project(destination).x-25,top:project(destination).y-12,fontSize:10,color:'#B33544',backgroundColor:'white'}}>⚑ Destination</Text>}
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
