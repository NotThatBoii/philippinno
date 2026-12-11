import {useState} from 'react';
import {Linking,Platform,Pressable,ScrollView,StyleSheet,Switch,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useJourney} from '../hooks/JourneyContext';
import {PreferenceStatus} from '../components/PreferenceStatus';
import brand from '../constants/brand.json';
import {colors} from '../constants/theme';
export function SettingsScreen() {
 const {saved,paused,togglePause,location}=useJourney();
 const [error,setError]=useState('');
 const disabled=!saved.ready||saved.busy;
 return <SafeAreaView edges={['top']} style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
  <Text style={styles.title}>Settings & about</Text><PreferenceStatus/>
  <View style={styles.card}><Text style={styles.heading}>Nearby preferences</Text>
   <View style={styles.row}><View style={styles.copy}><Text style={styles.label}>Wider nearby radius</Text><Text style={styles.note}>{saved.preferences.nearbyRadiusKm} km from you or your pickup</Text></View><Switch trackColor={{true:colors.blue,false:colors.border}} accessibilityLabel="Use 10 km nearby radius" disabled={disabled} value={saved.preferences.nearbyRadiusKm===10} onValueChange={value=>void saved.setRadius(value?10:5)}/></View>
   <View style={styles.row}><View style={styles.copy}><Text style={styles.label}>Hide full jeepneys in Nearby</Text><Text style={styles.note}>Capacity is simulated, not a seat guarantee.</Text></View><Switch trackColor={{true:colors.blue,false:colors.border}} accessibilityLabel="Hide full jeepneys in Nearby" disabled={disabled} value={saved.preferences.hideFull} onValueChange={value=>void saved.setHideFull(value)}/></View>
  </View>
  <View style={styles.card}><Text style={styles.heading}>Demo playback</Text><View style={styles.row}><Text style={styles.label}>Pause simulation</Text><Switch trackColor={{true:colors.blue,false:colors.border}} accessibilityLabel="Pause simulation" value={paused} onValueChange={togglePause}/></View><Text style={styles.note}>4× playback. Pause is shared across tabs and resets when the app restarts.</Text></View>
  <View style={styles.card}><Text style={styles.heading}>Location & privacy</Text><Text style={styles.note}>Location: {location.status}. Permission is requested only when you tap the location button. Your location stays in memory and is not uploaded or saved. Only route bookmarks and Nearby preferences are stored locally.</Text>
   {Platform.OS!=='web'?<Pressable accessibilityRole="button" onPress={()=>void Linking.openSettings().catch(()=>setError('Open your phone settings to manage location permission.'))} style={styles.button}><Text style={styles.link}>Open app permission settings</Text></Pressable>:<Text style={styles.note}>Manage location permissions in your browser site settings.</Text>}
   {!!error&&<Text accessibilityRole="alert" style={styles.note}>{error}</Text>}
  </View>
  <View style={styles.card}><Text style={styles.heading}>{brand.appDisplayName}</Text><Text style={styles.label}>{brand.slogan}</Text><Text style={styles.note}>Developed by PhilippInno — IT Solutions for the Filipino People.</Text><Text style={styles.note}>LarGo is an IoT-powered jeepney tracking and commuter assistance solution for Metro Cebu.</Text><Text style={styles.note}>{brand.appDisplayName} · Version 0.1.0 · Prototype</Text><Text style={styles.note}>This build uses simulated GPS and capacity. Routes and stop references are approximate. ETAs omit traffic and waiting delays. Maps use OpenStreetMap; route geometry © OpenStreetMap contributors (ODbL).</Text></View>
 </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},content:{padding:20,gap:16,paddingBottom:32},title:{fontSize:27,fontWeight:'800',color:colors.navy},card:{padding:18,gap:14,borderRadius:20,backgroundColor:colors.white},heading:{fontSize:18,fontWeight:'700',color:colors.navy},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},copy:{flex:1,gap:4},label:{fontSize:13,fontWeight:'600',color:colors.navy,flexShrink:1},note:{fontSize:12,lineHeight:19,color:colors.muted},button:{padding:12,borderRadius:12,backgroundColor:colors.paleBlue},link:{fontWeight:'700',fontSize:12,color:colors.blue}});
