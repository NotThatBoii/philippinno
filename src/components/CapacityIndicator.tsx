import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Capacity } from '../types/transit';
import { PASSENGER_LOAD } from '../data/passengerLoad';
export function CapacityIndicator({capacity}: {capacity: Capacity}) {
  const level = PASSENGER_LOAD[capacity];
  return <View accessibilityLabel={`Passenger occupancy: ${level.label}. ${level.hint}`} style={styles.row}>
    <Ionicons name="people-outline" size={21} color={level.color}/>
    <View style={{flexShrink:1}}><Text style={[styles.label,{color:level.color}]}>{level.label}</Text><Text style={styles.hint}>{level.hint}</Text></View>
  </View>;
}
const styles=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',gap:7,flexShrink:1},label:{fontSize:12,fontWeight:'700'},hint:{fontSize:11,color:'#52647A',marginTop:2}});
