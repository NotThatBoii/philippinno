import {useCallback,useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {TabParamList} from '../navigation/types';
import {useJourney} from '../hooks/JourneyContext';
import {useTracking} from '../hooks/useTracking';
import {DEMO_ROUTES} from '../data/routes';
import {DESTINATIONS} from '../data/destinations';
import {planDirectTrips,searchMatches} from '../services/tripPlanning';
import {etaLabel,distanceLabel} from '../services/arrival';
import {RouteCard} from '../components/RouteCard';
import {PickupSelector} from '../components/PickupSelector';
import {PreferenceStatus} from '../components/PreferenceStatus';
import {CapacityIndicator} from '../components/CapacityIndicator';
import {colors} from '../constants/theme';
export function RoutesScreen({navigation}:BottomTabScreenProps<TabParamList,'Routes'>) {
 const journey=useJourney(),tracking=useTracking();
 const [mode,setMode]=useState<'routes'|'destinations'>('routes'),[query,setQuery]=useState('');
 useFocusEffect(useCallback(()=>{if(journey.destinationId){setMode('destinations');setQuery('');}},[journey.destinationId]));
 const destination=DESTINATIONS.find(d=>d.id===journey.destinationId);
 const routes=DEMO_ROUTES.filter(r=>searchMatches(query,r.code+' '+r.name+' '+r.origin+' '+r.destination));
 const destinations=DESTINATIONS.filter(d=>searchMatches(query,d.name+' '+d.aliases));
 const plans=destination?planDirectTrips(DEMO_ROUTES,journey.stop,destination,tracking.vehicles,Date.now()):[];
 const openRoute=(id:string)=>{if(mode==='routes')journey.setDestinationId(null);journey.requestRouteMap(id);navigation.navigate('Map');};
 return <SafeAreaView edges={['top']} style={styles.screen}>
   <View style={styles.header}><Text style={styles.title}>Plan your ride</Text><Text style={styles.note}>Cebu demo routes and landmarks</Text>
     <View style={styles.row}>{(['routes','destinations'] as const).map(value=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:mode===value}} onPress={()=>{setMode(value);setQuery('');}} style={[styles.tab,mode===value&&{backgroundColor:colors.paleBlue}]}><Text style={styles.link}>{value==='routes'?'Routes':'Destinations'}</Text></Pressable>)}</View>
     <TextInput accessibilityLabel={mode==='routes'?'Search routes':'Search destinations'} placeholder={mode==='routes'?'Route code or corridor':'Colon, Ayala, USC, Consolacion…'} value={query} onChangeText={setQuery} style={styles.input}/>
   </View>
   <PreferenceStatus/>
   {mode==='destinations'&&<PickupSelector/>}
   <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    {tracking.error&&<Text accessibilityRole="alert" style={styles.note}>{tracking.error}</Text>}
    {mode==='routes'?routes.length?routes.map(route=><RouteCard key={route.id} route={route} vehicles={tracking.vehicles} onOpen={()=>openRoute(route.id)}/>):<Text style={styles.note}>No routes match. Try 13C, 13H or 24G.</Text>:<>
      {(!destination||query.trim())&&<>
        {destinations.length?destinations.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={'Destination '+item.name} onPress={()=>{journey.setDestinationId(item.id);setQuery('');}} style={styles.card}><Text style={styles.subtitle}>{item.name}</Text><Text style={styles.note}>Demo landmark · Find direct routes</Text></Pressable>):<Text style={styles.note}>No demo destinations match. Only the listed Cebu landmarks are supported.</Text>}
      </>}
      {destination&&!query.trim()&&<>
        <View style={styles.card}><Text style={styles.note}>DESTINATION</Text><Text style={styles.subtitle}>{destination.name}</Text><Pressable accessibilityRole="button" onPress={()=>journey.setDestinationId(null)} style={styles.tab}><Text style={styles.link}>Change destination</Text></Pressable></View>
        {!plans.length&&<View style={styles.card}><Text style={styles.subtitle}>No direct demo trip from this pickup</Text><Text style={styles.note}>Choose another pickup or travel direction above. Same-stop trips, destinations behind the pickup and transfers are not offered.</Text></View>}
        {plans.map(plan=><View key={plan.route.id+plan.direction} style={styles.card}>
          <Text style={[styles.subtitle,{color:plan.route.color}]}>{plan.route.code} · {plan.route.name}</Text>
          <Text style={styles.note}>Board at {journey.stop.name} · {journey.stop.directionLabel}</Text>
          <Text style={styles.eta}>{plan.rideMinutes} min ride</Text><Text style={styles.note}>{distanceLabel(plan.distanceKm)} along route · Approx. at 20 km/h</Text>
          <Text style={styles.subtitle}>{plan.arrivals.length?'Approaching pickup (within 5 km)':'No approaching demo jeepney within 5 km'}</Text>
          {plan.arrivals.slice(0,3).map(({vehicle,arrival})=><Pressable key={vehicle.id} accessibilityRole="button" accessibilityLabel={'View '+vehicle.id+' on map'} onPress={()=>{journey.setSelectedVehicleId(vehicle.id);navigation.navigate('Map');}} style={styles.arrival}>
            <Text style={styles.link}>{vehicle.id} · Pickup in {etaLabel(arrival)}</Text><CapacityIndicator capacity={vehicle.capacity}/>
          </Pressable>)}
          <Pressable accessibilityRole="button" accessibilityLabel={'View '+plan.route.code+' trip on map'} onPress={()=>openRoute(plan.route.id)} style={styles.tab}><Text style={styles.link}>View trip route on map</Text></Pressable>
        </View>)}
        <Text style={styles.note}>Direct demo trips only. Pickup and ride estimates exclude traffic, walking and boarding delays; no fares or transfer instructions are predicted.</Text>
      </>}
    </>}
   </ScrollView>
 </SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},header:{padding:18,gap:10},title:{fontSize:27,fontWeight:'800',color:colors.navy},subtitle:{fontSize:15,fontWeight:'700',color:colors.navy},note:{fontSize:12,lineHeight:18,color:colors.muted},row:{flexDirection:'row',gap:8},tab:{padding:12,borderRadius:12,backgroundColor:colors.white},link:{fontSize:13,fontWeight:'700',color:colors.blue},input:{minHeight:46,borderWidth:1,borderColor:colors.border,borderRadius:14,paddingHorizontal:14,backgroundColor:colors.white,color:colors.navy},content:{padding:16,gap:14,paddingBottom:24},card:{padding:16,gap:10,borderRadius:18,backgroundColor:colors.white},eta:{fontSize:24,fontWeight:'800',color:colors.blue},arrival:{paddingVertical:10,gap:8,borderBottomWidth:1,borderColor:colors.border}});
