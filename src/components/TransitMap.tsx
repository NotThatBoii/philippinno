import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { CEBU_REGION } from '../constants/map';
import { colors } from '../constants/theme';
import type { TransitMapProps } from '../types/transit';
import { USC_TALAMBAN } from '../data/landmarks';

export function TransitMap({ coordinate, routes, vehicles, selectedRouteId, hiddenRouteIds, overviewRequest, recenterRequest, onSelectVehicle, pickupStop, selectedVehicleId, destination }: TransitMapProps) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const latestVehicles = useRef(vehicles);
  latestVehicles.current = vehicles;
  const previousStop = useRef(pickupStop.id);
  useEffect(() => {
    if (ready && previousStop.current !== pickupStop.id) {
      map.current?.animateToRegion({...pickupStop,latitudeDelta:0.015,longitudeDelta:0.015},700);
      previousStop.current = pickupStop.id;
    }
  }, [ready,pickupStop]);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 12000);
    return () => clearTimeout(timer);
  }, [attempt]);
  useEffect(() => {
    if (ready && recenterRequest > 0) map.current?.animateToRegion(CEBU_REGION, 700);
  }, [recenterRequest, ready]);
  useEffect(() => {
    if (coordinate && ready) map.current?.animateToRegion({ ...coordinate, latitudeDelta: 0.012, longitudeDelta: 0.012 }, 700);
  }, [coordinate, ready]);
  useEffect(() => {
    if (!ready || overviewRequest === 0) return;
    const points = routes.filter(route => !hiddenRouteIds.includes(route.id) && (!selectedRouteId || route.id === selectedRouteId)).flatMap(route => [...route.coordinates, ...route.returnCoordinates]);
    if (!points.length) { map.current?.animateToRegion(CEBU_REGION, 700); return; }
    map.current?.fitToCoordinates([...points, USC_TALAMBAN], {
      edgePadding: { top: 30, right: 60, bottom: 35, left: 30 }, animated: true,
    });
  }, [ready, routes, selectedRouteId, hiddenRouteIds, overviewRequest]);
  useEffect(() => {
    const vehicle = latestVehicles.current.find(item => item.id === selectedVehicleId);
    if (ready && vehicle) map.current?.fitToCoordinates([vehicle,pickupStop], {
      edgePadding:{top:40,right:65,bottom:40,left:40},animated:true,
    });
  }, [ready,selectedVehicleId,pickupStop]);
  return <View style={styles.fill}>
    <MapView key={attempt} ref={map} style={StyleSheet.absoluteFill} provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined} initialRegion={CEBU_REGION}
      onMapLoaded={() => setLoaded(true)} userInterfaceStyle="light"
      onMapReady={() => { setReady(true); if (Platform.OS === 'ios') setLoaded(true); }} showsMyLocationButton={false} showsCompass
      mapType="standard" showsBuildings showsPointsOfInterests scrollEnabled zoomEnabled rotateEnabled pitchEnabled
      toolbarEnabled={false} accessibilityLabel="Cebu City map" mapPadding={{ top: 10, right: 10, bottom: 15, left: 10 }}>
      {routes.filter(route => !hiddenRouteIds.includes(route.id)).flatMap(route => {
        const highlighted = !selectedRouteId || route.id === selectedRouteId;
        return [<Polyline key={`${route.id}-outbound`} coordinates={route.coordinates}
          strokeColor={route.color + (highlighted ? 'FF' : '40')} strokeWidth={highlighted ? 5 : 3} zIndex={highlighted ? 2 : 0} />,
        <Polyline key={`${route.id}-inbound`} coordinates={route.returnCoordinates}
          strokeColor={route.color + (highlighted ? 'B0' : '30')} strokeWidth={highlighted ? 4 : 2} lineDashPattern={[8, 5]} zIndex={highlighted ? 1 : 0} />];
      })}
      {vehicles.filter(vehicle => !hiddenRouteIds.includes(vehicle.routeId)).map(vehicle => {
        const route = routes.find(item => item.id === vehicle.routeId)!;
        return <Marker key={vehicle.id} coordinate={vehicle} onPress={() => onSelectVehicle(vehicle.id)} opacity={!selectedRouteId || selectedRouteId === route.id ? 1 : 0.35}
          title={`${vehicle.id} · ${route.code} · DEMO`}
          description={`${route.name} · ${vehicle.status} · Toward ${vehicle.direction === 'outbound' ? route.destination : route.origin}`}
          pinColor={vehicle.status === 'Operating' ? route.color : colors.muted} />;
      })}
      <Marker coordinate={USC_TALAMBAN} title={USC_TALAMBAN.name} description={USC_TALAMBAN.description}
        pinColor="#17805C" zIndex={10} />
      <Marker key={pickupStop.id} coordinate={pickupStop} title={'Pickup · ' + pickupStop.name} description={pickupStop.directionLabel} pinColor="#946000" zIndex={11}/>
      {destination&&<Marker coordinate={destination} title={'Destination · '+destination.name} pinColor="#B33544" zIndex={12}/>}
      {coordinate && <Marker coordinate={coordinate} title="Your location" description="Last requested position" pinColor={colors.blue} />}
    </MapView>
    {(!ready || (!loaded && slow)) && <View style={styles.loading}>
      <ActivityIndicator color={colors.blue} />
      <Text style={styles.message}>{slow ? 'Map is taking longer to load. Check your internet connection.' : 'Opening Cebu…'}</Text>
      {slow && <Pressable accessibilityRole="button" onPress={() => { setReady(false); setLoaded(false); setSlow(false); setAttempt(value => value + 1); }}><Text style={{ color: colors.blue, textAlign: 'center', padding: 8 }}>Retry street map</Text></Pressable>}
    </View>}
  </View>;
}
const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { position: 'absolute', top: '40%', alignSelf: 'center', backgroundColor: colors.white, padding: 18, borderRadius: 16, gap: 10, maxWidth: 270 },
  message: { color: colors.muted, textAlign: 'center', fontSize: 13 },
});
