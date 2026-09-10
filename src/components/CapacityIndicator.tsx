import { StyleSheet, Text, View } from 'react-native';
import type { Capacity } from '../types/transit';
const levels: Record<Capacity, {bars:number;color:string;hint:string}> = {
  Low:{bars:1,color:'#14734C',hint:'Plenty of room'},
  Moderate:{bars:2,color:'#245BEB',hint:'Some room'},
  'Almost Full':{bars:3,color:'#946000',hint:'Limited room'},
  Full:{bars:4,color:'#B33544',hint:'No room indicated'},
};
export function CapacityIndicator({capacity}: {capacity: Capacity}) {
  const level = levels[capacity];
  return <View accessibilityLabel={'Capacity: ' + capacity + ' — ' + level.hint} style={styles.row}>
    <View style={styles.bars}>{[1,2,3,4].map(n => <View key={n} style={{width:5,height:6+n*3,borderRadius:2,backgroundColor:n<=level.bars?level.color:'#E2E8F2'}} />)}</View>
    <Text style={[styles.text,{color:level.color}]}>{capacity}</Text>
  </View>;
}
const styles=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',gap:7},bars:{flexDirection:'row',gap:2,alignItems:'flex-end'},text:{fontSize:12,fontWeight:'700'}});
