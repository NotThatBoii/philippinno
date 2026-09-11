import {PICKUP_STOPS} from './stops';
import {DEMO_ROUTES} from './routes';
import type {Coordinate} from '../types/location';
export interface Destination extends Coordinate {id:string;name:string;aliases:string}
const aliases:Record<string,string>={'usc-south':'USC Talamban campus university','country-north':'Gaisano Country Mall Banilad BTC','ayala-north':'Ayala Center Cebu CBP','colon-north':'Colon downtown obelisk Metro','mandaue-return':'Mandaue Mercado Centro city hall','consolacion-south':'Consolacion SM','pitos-south':'Pit-os Pitos'};
export const DESTINATIONS:Destination[]=[
  ...PICKUP_STOPS.filter(stop=>stop.id!=='usc-north').map(stop=>({id:stop.id,name:stop.name,latitude:stop.latitude,longitude:stop.longitude,aliases:aliases[stop.id]??stop.name})),
  {...DEMO_ROUTES[0].coordinates[0],id:'tintay',name:'Tintay terminal approach',aliases:'Talamban Tintay terminal'},
];
