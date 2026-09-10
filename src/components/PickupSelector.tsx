import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useJourney } from '../hooks/JourneyContext';
import { PICKUP_STOPS } from '../data/stops';
import { distanceKm } from '../utils/routeGeometry';
import { colors } from '../constants/theme';
export function PickupSelector() {
  const {stop,setStopId,location} = useJourney();
  const [open,setOpen] = useState(false);
  const choose = (id:string) => {setStopId(id);setOpen(false);};
  const nearest = () => {
    if (!location.coordinate) return;
    choose([...PICKUP_STOPS].sort((a,b)=>distanceKm(a,location.coordinate!)-distanceKm(b,location.coordinate!))[0].id);
  };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={'Change pickup: ' + stop.name + ', ' + stop.directionLabel} onPress={()=>setOpen(true)} style={styles.trigger}>
      <Ionicons name="flag-outline" size={17} color={colors.blue}/><Text numberOfLines={1} style={styles.label}>Pickup · {stop.name} · {stop.directionLabel}</Text><Ionicons name="chevron-down" size={15} color={colors.blue}/>
    </Pressable>
    <Modal visible={open} transparent animationType="slide" onRequestClose={()=>setOpen(false)}>
      <View style={styles.backdrop}><View accessibilityViewIsModal style={styles.modal}>
        <View style={styles.heading}><Text style={styles.title}>Choose pickup & direction</Text><Pressable accessibilityRole="button" accessibilityLabel="Close pickup selector" onPress={()=>setOpen(false)} style={styles.close}><Ionicons name="close" size={22}/></Pressable></View>
        <Text style={styles.note}>Demo roadside references. Check the boarding side locally.</Text>
        {location.coordinate && <Pressable accessibilityRole="button" onPress={nearest} style={styles.option}><Text style={styles.label}>Use closest demo stop to my location</Text></Pressable>}
        <ScrollView>{PICKUP_STOPS.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityState={{selected:item.id===stop.id}}
          onPress={()=>choose(item.id)} style={[styles.option,item.id===stop.id&&{backgroundColor:colors.paleBlue}]}>
          <Text style={styles.label}>{item.name}</Text><Text style={styles.note}>{item.directionLabel} · {item.services.map(s=>s.routeId).join(' / ')}</Text>
        </Pressable>)}</ScrollView>
      </View></View>
    </Modal>
  </>;
}
const styles=StyleSheet.create({trigger:{minHeight:38,flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:14,backgroundColor:colors.white},label:{fontSize:12,fontWeight:'600',color:colors.navy,flexShrink:1},backdrop:{flex:1,backgroundColor:'#10254566',justifyContent:'flex-end'},modal:{maxHeight:'80%',backgroundColor:colors.white,borderTopLeftRadius:24,borderTopRightRadius:24,padding:18,paddingBottom:28},heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},title:{fontSize:18,fontWeight:'700',color:colors.navy},close:{padding:12},note:{fontSize:12,color:colors.muted,lineHeight:18},option:{padding:14,borderBottomWidth:1,borderColor:colors.border,gap:4,borderRadius:10}});
