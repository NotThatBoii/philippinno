import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../navigation/types';
import { DESTINATIONS } from '../data/destinations';
import { capacityLabel } from '../data/passengerLoad';
import { searchMatches } from '../services/tripPlanning';
import { ActivityIndicator, Image, Keyboard, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
  const {location, stop, selectedVehicleId, setSelectedVehicleId,mapRequest,destinationId,setDestinationId} = useJourney();
  const navigation=useNavigation<BottomTabNavigationProp<TabParamList>>();
  const appliedMapRequest=useRef(0);
  const destination=DESTINATIONS.find(item=>item.id===destinationId);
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
  useFocusEffect(useCallback(()=>{
    if(mapRequest&&appliedMapRequest.current!==mapRequest.sequence){
      appliedMapRequest.current=mapRequest.sequence;
      setSelectedRouteId(mapRequest.routeId);
      setHiddenRouteIds(ids=>ids.filter(id=>id!==mapRequest.routeId));
      setOverviewRequest(value=>value+1);
      setExpanded(true);
      setQuery('');
    }
  },[mapRequest]));
  const matches = DEMO_ROUTES.filter(item => searchMatches(query,item.code+' '+item.name));
  const destinationMatches=DESTINATIONS.filter(item=>searchMatches(query,item.name+' '+item.aliases));
  const openDestination=(id:string)=>{setDestinationId(id);setQuery('');Keyboard.dismiss();navigation.navigate('Routes');};
  const selectRoute = (id: string | null) => {
    setSelectedRouteId(id);
    setSelectedVehicleId(null);
    setDestinationId(null);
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
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.brandIdentity}>
          <Image source={require('../../assets/largo-symbol.png')} resizeMode="contain" style={styles.symbol} />
          <View><Text numberOfLines={1} style={styles.wordmark}>LARGO</Text><View style={styles.underline} /></View>
        </View>
        <Text numberOfLines={1} style={styles.attribution}>by <Text style={{fontWeight:'700'}}>PhilippInno</Text></Text>
      </View>
    <View style={styles.searchRow}>
      <Ionicons name="search-outline" size={20} color={colors.muted} />
      <TextInput accessibilityLabel="Search routes or destinations" placeholder="Where to? · Route or destination" placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} style={styles.searchInput} returnKeyType="search"
        onSubmitEditing={() => { if(destinationMatches.length===1)openDestination(destinationMatches[0].id);else if (matches.length === 1) selectRoute(matches[0].id); }} />
      {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.iconButton}>
        <Ionicons name="close" size={20} color={colors.navy} />
      </Pressable>}
    </View>
    </View>
    <View style={styles.map}>
      <TransitMap coordinate={location.coordinate} routes={DEMO_ROUTES} vehicles={tracking.vehicles}
        selectedRouteId={selectedRouteId} hiddenRouteIds={hiddenRouteIds} overviewRequest={overviewRequest}
        recenterRequest={recenterRequest} onSelectVehicle={selectVehicle} pickupStop={stop} selectedVehicleId={selectedVehicleId} destination={destination} />
      {!!query.trim() && <ScrollView style={styles.results} keyboardShouldPersistTaps="handled">
        {matches.map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => selectRoute(item.id)} style={styles.result}>
          <Text style={[styles.title, {color: item.color}]}>{item.code}</Text><Text style={styles.detail}>{item.name}</Text>
        </Pressable>)}
        {destinationMatches.map(item=><Pressable key={'destination-'+item.id} accessibilityRole="button" accessibilityLabel={'Destination '+item.name} onPress={()=>openDestination(item.id)} style={styles.result}><Text style={styles.title}>{item.name}</Text><Text style={styles.detail}>Destination · Find direct routes</Text></Pressable>)}
        {!matches.length&&!destinationMatches.length&&<Text style={styles.detail}>No demo routes or landmarks match.</Text>}
      </ScrollView>}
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
          <Text numberOfLines={1} style={styles.title}>{vehicle ? vehicle.id + ' · ' + capacityLabel(vehicle.capacity) : route ? route.code + ' · ' + route.origin + ' ⇄ ' + route.destination : 'Cebu routes · Demo GPS'}</Text>
          <Text numberOfLines={1} style={styles.detail}>{arrival ? etaLabel(arrival) + ' · To ' + stop.name : 'Tap a jeepney or route for details'}</Text>
        </View>
        <Ionicons name={expanded ? 'chevron-down' : 'chevron-up'} size={20} color={colors.navy} />
      </Pressable>
      {expanded && <ScrollView contentContainerStyle={styles.sheetContent}>
        {destination && <Text style={styles.title}>Destination · {destination.name}</Text>}
        {route && !vehicle && <Text style={styles.detail}>{route.name}</Text>}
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
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, gap: 8 },
  brandIdentity: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  symbol: { width: 38, height: 36 },
  wordmark: { fontSize: 26, lineHeight: 30, fontWeight: '900', fontStyle: 'italic', paddingRight: 3, color: colors.white },
  underline: { height: 2, width: 24, backgroundColor: colors.gold, borderRadius: 1 },
  attribution: { fontSize: 12, color: '#E2E8F0', textAlign: 'right', flexShrink: 1 },
  header: { backgroundColor: colors.navy, paddingTop: 5, borderBottomColor: colors.gold, borderBottomWidth: 2 },
  searchRow: { backgroundColor: colors.white, marginHorizontal: 12, marginVertical: 6, paddingLeft: 14, paddingRight: 4, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 14, color: colors.navy },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  map: { flex: 1, minHeight: 180, overflow: 'hidden' },
  mapButtons: { position: 'absolute', right: 12, top: 60, gap: 10 },
  floatingButton: { width: 46, height: 46, backgroundColor: colors.white, borderRadius: 23, alignItems: 'center', justifyContent: 'center', elevation: 4, boxShadow: '0px 2px 8px #10254522' },
  results: { position: 'absolute', top: 4, left: 12, right: 12, maxHeight:'75%', backgroundColor: colors.white, borderRadius: 12, padding: 12, elevation: 6, zIndex: 2 },
  result: { paddingVertical: 10, gap: 4 },
  notice: { position: 'absolute', bottom: 24, left: 12, right: 12, backgroundColor: colors.white, padding: 10, borderRadius: 10 },
  sheet: { borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  expanded: { maxHeight: '27%' },
  sheetHeader: { minHeight: 60, paddingHorizontal: 18, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 12 },
  sheetContent: { paddingHorizontal: 18, paddingBottom: 12, gap: 8 },
  title: { color: colors.navy, fontSize: 14, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 12, lineHeight: 17 },
});
