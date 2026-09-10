import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Keyboard, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TransitMap } from '../components/TransitMap';
import { DemoControls } from '../components/DemoControls';
import { useJourney } from '../hooks/JourneyContext';
import { PickupSelector } from '../components/PickupSelector';
import { JeepneyDetails } from '../components/JeepneyDetails';
import { estimateArrival, etaLabel } from '../services/arrival';
import { useTracking } from '../hooks/useTracking';
import { DEMO_ROUTES } from '../data/routes';
import { colors } from '../constants/theme';
import { PLAYBACK_SPEED } from '../services/simulation';

export function HomeScreen() {
  const {location, stop, selectedVehicleId, setSelectedVehicleId} = useJourney();
  const tracking = useTracking();
  const latestVehicles = useRef(tracking.vehicles);
  latestVehicles.current = tracking.vehicles;
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [hiddenRouteIds, setHiddenRouteIds] = useState<string[]>([]);
  const [overviewRequest, setOverviewRequest] = useState(0);
  const [recenterRequest, setRecenterRequest] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const vehicle = tracking.vehicles.find(item => item.id === selectedVehicleId);
  const route = DEMO_ROUTES.find(item => item.id === (vehicle?.routeId ?? selectedRouteId));
  const arrival = vehicle && route ? estimateArrival(vehicle,route,stop,Date.now()) : undefined;
  useFocusEffect(useCallback(() => {
    if (selectedVehicleId) {
      const selected = latestVehicles.current.find(item => item.id === selectedVehicleId);
      if (selected) {
        setSelectedRouteId(selected.routeId);
        setHiddenRouteIds(ids => ids.includes(selected.routeId) ? ids.filter(id => id !== selected.routeId) : ids);
        setExpanded(true);
      }
    }
  }, [selectedVehicleId]));
  const matches = DEMO_ROUTES.filter(item => (item.code + ' ' + item.name).toLowerCase().includes(query.trim().toLowerCase()));
  const selectRoute = (id: string | null) => {
    setSelectedRouteId(id);
    setSelectedVehicleId(null);
    setHiddenRouteIds(ids => id ? ids.filter(value => value !== id) : []);
    setOverviewRequest(value => value + 1);
    setQuery('');
    Keyboard.dismiss();
  };
  const toggleRoute = (id: string) => {
    setHiddenRouteIds(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
    if (selectedRouteId === id) setSelectedRouteId(null);
    if (vehicle?.routeId === id) setSelectedVehicleId(null);
  };
  const selectVehicle = (id: string) => {
    const item = tracking.vehicles.find(value => value.id === id);
    if (!item) return;
    setSelectedVehicleId(id);
    setSelectedRouteId(item.routeId);
    setExpanded(true);
  };
  const locate = () => {
    if (!location.canAskAgain && Platform.OS !== 'web') {
      Linking.openSettings().catch(() => setSettingsError('Open device settings to enable location.'));
    } else { setSettingsError(''); void location.locate(); }
  };
  return <SafeAreaView edges={['top']} style={styles.screen}>
    <View style={styles.searchRow}>
      <Ionicons name="search-outline" size={20} color={colors.muted} />
      <TextInput accessibilityLabel="Search demo routes" placeholder="Search routes · 13C, Pit-os, Colon…" placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} style={styles.searchInput} returnKeyType="search"
        onSubmitEditing={() => { if (matches.length === 1) selectRoute(matches[0].id); }} />
      {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.iconButton}>
        <Ionicons name="close" size={20} color={colors.navy} />
      </Pressable>}
    </View>
    <View style={styles.map}>
      <TransitMap coordinate={location.coordinate} routes={DEMO_ROUTES} vehicles={tracking.vehicles}
        selectedRouteId={selectedRouteId} hiddenRouteIds={hiddenRouteIds} overviewRequest={overviewRequest}
        recenterRequest={recenterRequest} onSelectVehicle={selectVehicle} pickupStop={stop} selectedVehicleId={selectedVehicleId} />
      {!!query.trim() && <View style={styles.results}>
        {matches.length ? matches.map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => selectRoute(item.id)} style={styles.result}>
          <Text style={[styles.title, {color: item.color}]}>{item.code}</Text><Text style={styles.detail}>{item.name}</Text>
        </Pressable>) : <Text style={styles.detail}>No demo routes match. Try 13C, 13H or 24G.</Text>}
      </View>}
      <View style={styles.mapButtons}>
        <Pressable accessibilityRole="button" accessibilityLabel="Recenter on USC Talamban" onPress={() => setRecenterRequest(value => value + 1)} style={styles.floatingButton}>
          <Ionicons name="locate-outline" size={23} color={colors.navy} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={location.canAskAgain ? 'Find my location' : 'Open location settings'}
          disabled={location.status === 'loading'} onPress={locate} style={styles.floatingButton}>
          {location.status === 'loading' ? <ActivityIndicator color={colors.blue} /> : <Ionicons name="navigate" size={21} color={colors.blue} />}
        </Pressable>
      </View>
      {(location.status === 'denied' || location.status === 'error' || settingsError) && <View style={styles.notice}>
        <Text accessibilityLiveRegion="polite" style={styles.detail}>{settingsError || location.message}</Text>
      </View>}
    </View>
    <DemoControls selected={selectedRouteId} select={selectRoute} running={tracking.running} togglePause={tracking.togglePause}
      hiddenRouteIds={hiddenRouteIds} toggleRoute={toggleRoute} />
    <PickupSelector />
    <View style={[styles.sheet, expanded && styles.expanded]}>
      <Pressable accessibilityRole="button" accessibilityLabel={expanded ? 'Collapse map details' : 'Expand map details'}
        accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)} style={styles.sheetHeader}>
        <View style={{flex: 1}}>
          <Text numberOfLines={1} style={styles.title}>{vehicle ? vehicle.id + ' · ' + vehicle.capacity : route ? route.code + ' · ' + route.origin + ' ⇄ ' + route.destination : 'Cebu routes · Demo GPS'}</Text>
          <Text numberOfLines={1} style={styles.detail}>{arrival ? etaLabel(arrival) + ' · To ' + stop.name : 'Tap a jeepney or route for details'}</Text>
        </View>
        <Ionicons name={expanded ? 'chevron-down' : 'chevron-up'} size={20} color={colors.navy} />
      </Pressable>
      {expanded && <ScrollView contentContainerStyle={styles.sheetContent}>
        {route && <Text style={styles.detail}>{route.name}</Text>}
        {vehicle && route && arrival && <JeepneyDetails vehicle={vehicle} route={route} arrival={arrival} stop={stop}/>}
        <Text style={styles.detail}>{tracking.running ? 'Simulation running' : 'Simulation paused'} · {PLAYBACK_SPEED}× playback · {tracking.vehicles.length} demo jeepneys</Text>
        {tracking.error && <Text accessibilityRole="alert" style={styles.detail}>{tracking.error}</Text>}
        <Text style={styles.detail}>Approximate ETA excludes traffic, waiting and walking. Playback is accelerated; ETA uses normal speed. Road geometry © OpenStreetMap contributors.</Text>
      </ScrollView>}
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  searchRow: { marginHorizontal: 12, marginVertical: 6, paddingLeft: 14, paddingRight: 4, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 14, color: colors.navy },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  map: { flex: 1, minHeight: 180, overflow: 'hidden' },
  mapButtons: { position: 'absolute', right: 12, top: 60, gap: 10 },
  floatingButton: { width: 46, height: 46, backgroundColor: colors.white, borderRadius: 23, alignItems: 'center', justifyContent: 'center', elevation: 4, boxShadow: '0px 2px 8px #10254522' },
  results: { position: 'absolute', top: 4, left: 12, right: 12, backgroundColor: colors.white, borderRadius: 12, padding: 12, elevation: 6, zIndex: 2 },
  result: { paddingVertical: 10, gap: 4 },
  notice: { position: 'absolute', bottom: 24, left: 12, right: 12, backgroundColor: colors.white, padding: 10, borderRadius: 10 },
  sheet: { borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  expanded: { maxHeight: '27%' },
  sheetHeader: { minHeight: 60, paddingHorizontal: 18, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 12 },
  sheetContent: { paddingHorizontal: 18, paddingBottom: 12, gap: 8 },
  title: { color: colors.navy, fontSize: 14, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 12, lineHeight: 17 },
});
