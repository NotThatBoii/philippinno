import {Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {TabParamList} from '../navigation/types';
import {useJourney} from '../hooks/JourneyContext';
import {useTracking} from '../hooks/useTracking';
import {DEMO_ROUTES} from '../data/routes';
import {RouteCard} from '../components/RouteCard';
import {PreferenceStatus} from '../components/PreferenceStatus';
import {colors} from '../constants/theme';
export function SavedScreen({navigation}:BottomTabScreenProps<TabParamList,'Saved'>) {
 const journey=useJourney(),tracking=useTracking();
 const routes=DEMO_ROUTES.filter(r=>journey.saved.preferences.favorites.includes(r.id));
 return <SafeAreaView edges={['top']} style={styles.screen}><View style={styles.header}><Text style={styles.title}>Your regular routes</Text><Text style={styles.note}>Saved on this device · No account needed</Text></View><PreferenceStatus/>
   <ScrollView contentContainerStyle={styles.content}>
     {journey.saved.ready&&!routes.length&&<View style={styles.empty}><Text style={styles.title}>Save your first route</Text><Text style={styles.note}>Tap the bookmark beside a route to keep it here.</Text><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Routes')} style={styles.button}><Text style={styles.link}>Browse routes</Text></Pressable></View>}
     {routes.map(route=><RouteCard key={route.id} route={route} vehicles={tracking.vehicles} onOpen={()=>{journey.setDestinationId(null);journey.requestRouteMap(route.id);navigation.navigate('Map');}}/>)}
   </ScrollView>
 </SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},header:{padding:20,gap:8},title:{fontSize:24,fontWeight:'800',color:colors.navy},note:{fontSize:12,lineHeight:18,color:colors.muted},content:{padding:16,gap:14},empty:{padding:20,gap:16,borderRadius:20,backgroundColor:colors.white},button:{padding:14,backgroundColor:colors.paleBlue,borderRadius:12},link:{fontWeight:'700',color:colors.blue}});
