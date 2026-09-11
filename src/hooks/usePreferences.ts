import {useCallback,useEffect,useRef,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createPreferenceRepository,DEFAULT_PREFERENCES,type Preferences} from '../services/preferences';
import {DEMO_ROUTES} from '../data/routes';
const repository=createPreferenceRepository(AsyncStorage,DEMO_ROUTES.map(r=>r.id));
export function usePreferences() {
  const [preferences,setPreferences]=useState<Preferences>({...DEFAULT_PREFERENCES,favorites:[]});
  const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const locked=useRef(false);
  const reload=useCallback(async()=>{
    if(locked.current)return;
    locked.current=true;setBusy(true);setError('');
    try {setPreferences(await repository.load());setReady(true);}
    catch {setReady(false);setError('Saved preferences could not be loaded. Retry before making changes.');}
    finally{locked.current=false;setBusy(false);}
  },[]);
  useEffect(()=>{void reload();},[reload]);
  const update=async(change:(current:Preferences)=>Preferences,reset=false)=>{
    if(locked.current||(!ready&&!reset))return;
    locked.current=true;setBusy(true);setError('');
    const next=change(preferences);
    try{await repository.save(next);setPreferences(next);setReady(true);}
    catch{setError('Changes could not be saved. Your previous preferences are still active.');}
    finally{locked.current=false;setBusy(false);}
  };
  return {preferences,ready,busy,error,reload,
    toggleFavorite:(id:string)=>update(p=>({...p,favorites:p.favorites.includes(id)?p.favorites.filter(value=>value!==id):[...p.favorites,id]})),
    setRadius:(nearbyRadiusKm:5|10)=>update(p=>({...p,nearbyRadiusKm})),
    setHideFull:(hideFull:boolean)=>update(p=>({...p,hideFull})),
    reset:()=>update(()=>({...DEFAULT_PREFERENCES,favorites:[]}),true)};
}
