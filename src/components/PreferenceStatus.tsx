import {Pressable,Text,View} from 'react-native';
import {useJourney} from '../hooks/JourneyContext';
import {colors} from '../constants/theme';
export function PreferenceStatus() {
 const {saved}=useJourney();
 if(saved.error)return <View style={{padding:12,gap:8}}><Text accessibilityRole="alert" style={{color:colors.red}}>{saved.error}</Text>
   <Pressable accessibilityRole="button" onPress={()=>void saved.reload()} disabled={saved.busy}><Text style={{color:colors.blue}}>Retry loading preferences</Text></Pressable>
   {!saved.ready&&<Pressable accessibilityRole="button" onPress={()=>void saved.reset()} disabled={saved.busy}><Text style={{color:colors.blue}}>Start with empty saved routes and default settings</Text></Pressable>}
 </View>;
 return !saved.ready||saved.busy?<Text accessibilityLiveRegion="polite" style={{padding:12,color:colors.muted}}>{saved.ready?'Saving…':'Loading saved preferences…'}</Text>:null;
}
