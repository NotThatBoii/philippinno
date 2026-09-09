import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { CEBU_REGION } from '../constants/map';
import { colors } from '../constants/theme';
import type { TransitMapProps } from '../types/transit';

export function TransitMap({ coordinate, routes, vehicles, selectedRouteId, overviewRequest }: TransitMapProps) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 12000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (coordinate && ready) map.current?.animateToRegion({ ...coordinate, latitudeDelta: 0.012, longitudeDelta: 0.012 }, 700);
  }, [coordinate, ready]);
  useEffect(() => {
    if (ready) map.current?.fitToCoordinates(routes.filter(route => !selectedRouteId || route.id === selectedRouteId).flatMap(route => route.coordinates), {
      edgePadding: { top: 40, right: 40, bottom: 40, left: 40 }, animated: true,
    });
  }, [ready, routes, selectedRouteId, overviewRequest]);
  return <View style={styles.fill}>
    <MapView ref={map} style={styles.fill} provider={PROVIDER_GOOGLE} initialRegion={CEBU_REGION}
      onMapReady={() => setReady(true)} showsMyLocationButton={false} showsCompass={false}
      toolbarEnabled={false} accessibilityLabel="Cebu City map" mapPadding={{ top: 10, right: 10, bottom: 15, left: 10 }}>
      {routes.filter(route => !selectedRouteId || route.id === selectedRouteId).map(route => <Polyline key={route.id}
        coordinates={route.coordinates} strokeColor={route.color} strokeWidth={5} />)}
      {vehicles.filter(vehicle => !selectedRouteId || vehicle.routeId === selectedRouteId).map(vehicle => {
        const route = routes.find(item => item.id === vehicle.routeId)!;
        return <Marker key={vehicle.id} coordinate={vehicle}
          title={`${vehicle.id} · ${route.code} · DEMO`}
          description={`${route.name} · ${vehicle.status} · Toward ${vehicle.direction === 'outbound' ? route.destination : route.origin}`}
          pinColor={vehicle.status === 'Operating' ? route.color : colors.muted} />;
      })}
      {coordinate && <Marker coordinate={coordinate} title="Your location" description="Last requested position" pinColor={colors.blue} />}
    </MapView>
    {!ready && <View pointerEvents="none" style={styles.loading}>
      <ActivityIndicator color={colors.blue} />
      <Text style={styles.message}>{slow ? 'Map is taking longer to load. Check your internet connection.' : 'Opening Cebu…'}</Text>
    </View>}
  </View>;
}
const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { position: 'absolute', top: '40%', alignSelf: 'center', backgroundColor: colors.white, padding: 18, borderRadius: 16, gap: 10, maxWidth: 270 },
  message: { color: colors.muted, textAlign: 'center', fontSize: 13 },
});
