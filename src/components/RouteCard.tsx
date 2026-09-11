import {Pressable,StyleSheet,Text,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import type {DemoRoute,Jeepney} from '../types/transit';
import {useJourney} from '../hooks/JourneyContext';
import {routeTravelMinutes} from '../services/tripPlanning';
import {colors} from '../constants/theme';
export function RouteCard({route,vehicles,onOpen}:{route:DemoRoute;vehicles:readonly Jeepney[];onOpen:()=>void}) {
 const {saved}=useJourney();
 const favorite=saved.preferences.favorites.includes(route.id);
 const times=routeTravelMinutes(route);
 const active=vehicles.filter(v=>v.routeId===route.id&&v.status==='Operating').length;
 return <View style={[styles.card,{borderLeftColor:route.color}]}>
   <View style={styles.row}><Text style={[styles.code,{color:route.color}]}>{route.code}</Text>
     <Pressable accessibilityRole="button" accessibilityLabel={(favorite?'Unsave ':'Save ')+route.code} accessibilityState={{selected:favorite,disabled:!saved.ready||saved.busy}}
       disabled={!saved.ready||saved.busy} onPress={()=>void saved.toggleFavorite(route.id)} style={styles.icon}>
       <Ionicons name={favorite?'bookmark':'bookmark-outline'} size={23} color={colors.blue}/>
     </Pressable>
   </View>
   <Text style={styles.title}>{route.name}</Text>
   <Text style={styles.note}>{route.origin} ⇄ {route.destination}</Text>
   <Text style={styles.note}>{times[0]} min out / {times[1]} min back · Approx. at 20 km/h</Text>
   <Text style={styles.note}>{active} operating demo jeepneys</Text>
   <Pressable accessibilityRole="button" accessibilityLabel={'View '+route.code+' on map'} onPress={onOpen} style={styles.button}><Text style={styles.link}>View route on map</Text></Pressable>
 </View>;
}
const styles=StyleSheet.create({card:{padding:16,gap:8,backgroundColor:colors.white,borderRadius:20,borderLeftWidth:4},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},code:{fontSize:22,fontWeight:'800'},icon:{padding:10},title:{fontSize:15,fontWeight:'700',color:colors.navy},note:{fontSize:12,lineHeight:18,color:colors.muted},button:{padding:12,borderRadius:12,backgroundColor:colors.paleBlue,alignItems:'center'},link:{fontSize:13,fontWeight:'700',color:colors.blue}});
