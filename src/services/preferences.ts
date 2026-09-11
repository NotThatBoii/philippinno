export interface Preferences {version:1; favorites:string[]; nearbyRadiusKm:5|10; hideFull:boolean}
export const DEFAULT_PREFERENCES: Preferences = {version:1,favorites:[],nearbyRadiusKm:5,hideFull:false};
export const PREFERENCES_KEY='jeepney-preview.preferences.v1';
export interface PreferenceStorage {getItem(key:string):Promise<string|null>;setItem(key:string,value:string):Promise<void>}
export function decodePreferences(raw:string|null, validIds:readonly string[]):Preferences {
  if(raw===null) return {...DEFAULT_PREFERENCES,favorites:[]};
  const value:unknown=JSON.parse(raw);
  if(!value || typeof value!=='object' || !('version' in value) || value.version!==1) throw new Error('Unsupported saved preferences');
  const data=value as Partial<Preferences>;
  return {version:1,favorites:Array.isArray(data.favorites)?[...new Set(data.favorites.filter(id=>typeof id==='string'&&validIds.includes(id)))]:[],
    nearbyRadiusKm:data.nearbyRadiusKm===10?10:5,hideFull:data.hideFull===true};
}
export function createPreferenceRepository(storage:PreferenceStorage,validIds:readonly string[]) {
  return {
    load: async()=>decodePreferences(await storage.getItem(PREFERENCES_KEY),validIds),
    save: async(value:Preferences)=>{await storage.setItem(PREFERENCES_KEY,JSON.stringify(decodePreferences(JSON.stringify(value),validIds)));},
  };
}
