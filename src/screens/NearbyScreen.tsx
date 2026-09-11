import { useMemo, useState } from 'react';
import { FlatList, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../navigation/types';
import { useJourney } from '../hooks/JourneyContext';
import { useTracking } from '../hooks/useTracking';
import { DEMO_ROUTES } from '../data/routes';
import { nearbyArrivals, distanceLabel, etaLabel } from '../services/arrival';
import { CapacityIndicator } from '../components/CapacityIndicator';
import { PickupSelector } from '../components/PickupSelector';
import { colors } from '../constants/theme';

export function NearbyScreen({navigation}: BottomTabScreenProps<TabParamList,'Nearby'>) {
  const {stop,location,setSelectedVehicleId,saved} = useJourney();
  const tracking = useTracking();
  const [wide,setWide] = useState(false);
  const [error,setError] = useState('');
  const anchor = location.coordinate ?? stop;
  const radius=saved.preferences.nearbyRadiusKm;
  const rows = useMemo(()=>nearbyArrivals(tracking.vehicles,DEMO_ROUTES,stop,anchor,Date.now(),wide?Infinity:radius).filter(item=>!saved.preferences.hideFull||item.vehicle.capacity!=='Full'),[tracking.vehicles,stop,anchor,wide,radius,saved.preferences.hideFull]);
  const locate = () => {
    if (!location.canAskAgain && Platform.OS!=='web') void Linking.openSettings().catch(()=>setError('Open device settings to enable location.'));
    else void location.locate();
  };
  return <SafeAreaView edges={['top']} style={styles.screen}>
    <View style={styles.header}><Text style={styles.title}>Nearby jeepneys</Text><Text style={styles.note}>Approaching your pickup · Shortest ETA first</Text></View>
    <PickupSelector/>
    <View style={styles.toolbar}>
      <Pressable accessibilityRole="button" disabled={location.status==='loading'} onPress={locate} style={styles.button}>
        <Text style={styles.link}>{location.status==='loading'?'Locating…':location.coordinate?'Refresh my location':'Use my location'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={tracking.togglePause} style={styles.button}><Text style={styles.link}>{tracking.paused?'Resume demo':'Pause demo'}</Text></Pressable>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.context}>{location.coordinate?'Distance from your last requested location.':'Location not set — distances from '+stop.name+'.'} {wide?'All approaching vehicles.':'Within '+radius+' km.'} {saved.preferences.hideFull?'Full jeepneys hidden. ':''}Estimates exclude traffic and walking; playback is 4×.</Text>
    {(location.status==='denied'||location.status==='error'||error||tracking.error)&&<Text accessibilityRole="alert" style={styles.context}>{error||tracking.error||location.message}</Text>}
    <Pressable accessibilityRole="button" onPress={()=>setWide(value=>!value)} style={styles.range}><Text style={styles.link}>{wide?'Limit to '+radius+' km':'Show all approaching jeepneys'}</Text></Pressable>
    <FlatList data={rows} keyExtractor={item=>item.vehicle.id} contentContainerStyle={styles.list}
      ListEmptyComponent={<View style={styles.empty}><Text style={styles.cardTitle}>No approaching jeepneys here</Text><Text style={styles.note}>Try another pickup direction or show all approaching vehicles. Stopped, stale, opposite-direction and already-passed jeepneys have no pickup ETA.</Text></View>}
      renderItem={({item})=>{
        const route = DEMO_ROUTES.find(r=>r.id===item.vehicle.routeId)!;
        return <Pressable accessibilityRole="button" accessibilityLabel={item.vehicle.id+', '+etaLabel(item.arrival)+', '+item.vehicle.capacity+'. View on map'}
          onPress={()=>{setSelectedVehicleId(item.vehicle.id);navigation.navigate('Map');}} style={[styles.card,{borderLeftColor:route.color}]}>
          <View style={styles.row}><Text style={styles.cardTitle}>{item.vehicle.id}</Text><Text style={styles.eta}>{etaLabel(item.arrival)}</Text></View>
          <Text style={styles.note}>{route.code} · Toward {item.vehicle.direction==='outbound'?route.destination:route.origin}</Text>
          <View style={styles.row}><CapacityIndicator capacity={item.vehicle.capacity}/><Text style={styles.note}>{item.vehicle.status}</Text></View>
          <Text style={styles.note}>{distanceLabel(item.distanceKm)} {location.coordinate?'from you':'from pickup'} · {distanceLabel(item.arrival.routeDistanceKm)} along route to pickup</Text>
          <Text style={styles.note}>Approx. pickup ETA · Demo GPS · Tap to view on map</Text>
        </Pressable>;
      }}/>
  </SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},header:{padding:20,gap:5},title:{fontSize:27,fontWeight:'800',color:colors.navy},note:{fontSize:12,lineHeight:18,color:colors.muted},toolbar:{flexDirection:'row',paddingHorizontal:14,gap:8,paddingTop:8},button:{padding:12,backgroundColor:colors.white,borderRadius:12},link:{fontSize:12,fontWeight:'700',color:colors.blue},context:{fontSize:11,lineHeight:16,color:colors.muted,paddingHorizontal:18,paddingTop:8},range:{paddingHorizontal:18,paddingVertical:12},list:{padding:16,gap:12,paddingBottom:24},card:{backgroundColor:colors.white,padding:16,borderRadius:18,gap:10,borderLeftWidth:4},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},cardTitle:{fontSize:16,fontWeight:'700',color:colors.navy},eta:{fontSize:23,fontWeight:'800',color:colors.blue},empty:{backgroundColor:colors.white,borderRadius:18,padding:20,gap:10}});
