import { StyleSheet, Text, View } from 'react-native';
import type { DemoRoute, Jeepney } from '../types/transit';
import type { Arrival, PickupStop } from '../types/arrival';
import { CapacityIndicator } from './CapacityIndicator';
import { distanceLabel, etaLabel } from '../services/arrival';
import { colors } from '../constants/theme';
export function JeepneyDetails({vehicle,route,arrival,stop}: {vehicle:Jeepney;route:DemoRoute;arrival:Arrival;stop:PickupStop}) {
  return <View style={styles.content}>
    <View style={styles.row}><Text style={styles.eta}>{etaLabel(arrival)}</Text><CapacityIndicator capacity={vehicle.capacity}/></View>
    <Text style={styles.text}>To {stop.name} · {stop.directionLabel}</Text>
    <Text style={styles.text}>{route.code} · {route.name}</Text>
    <Text style={styles.text}>Destination: {vehicle.direction==='outbound'?route.destination:route.origin}</Text>
    <Text style={styles.text}>{vehicle.status} · {vehicle.speed} km/h{arrival.available?' · '+distanceLabel(arrival.routeDistanceKm)+' along route to pickup':''}</Text>
    <Text style={styles.note}>GPS updated {new Date(vehicle.lastUpdated).toLocaleTimeString()} · Simulated data</Text>
    {vehicle.capacity==='Full'&&<Text style={styles.note}>Full: no boarding space indicated. Consider another jeepney.</Text>}
  </View>;
}
const styles=StyleSheet.create({content:{gap:7},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'},eta:{fontSize:23,fontWeight:'800',color:colors.blue},text:{fontSize:12,lineHeight:18,color:colors.navy},note:{fontSize:11,lineHeight:16,color:colors.muted}});
