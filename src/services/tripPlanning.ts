import type {DemoRoute,Jeepney} from '../types/transit';
import type {PickupStop} from '../types/arrival';
import type {Destination} from '../data/destinations';
import {projectToRoute,nearbyArrivals} from './arrival';
import {routeLengthKm} from '../utils/routeGeometry';
export const PLANNING_SPEED_KMH=20;
export const normalizeSearch=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export const searchMatches=(query:string,text:string)=>normalizeSearch(query).split(' ').filter(Boolean).every(word=>normalizeSearch(text).includes(word));
export function routeTravelMinutes(route:DemoRoute) {return [route.coordinates,route.returnCoordinates].map(path=>Math.ceil(routeLengthKm(path)/PLANNING_SPEED_KMH*60));}
export function planDirectTrips(routes:readonly DemoRoute[],pickup:PickupStop,destination:Destination,vehicles:readonly Jeepney[],now:number) {
 return routes.flatMap(route=>{
   const services=pickup.services.filter(service=>service.routeId===route.id);
   return services.flatMap(service=>{
     const path=service.direction==='outbound'?route.coordinates:route.returnCoordinates;
     const from=projectToRoute(pickup,path),to=projectToRoute(destination,path);
     if(!from||!to||from.offsetKm>.15||to.offsetKm>.15||to.progressKm-from.progressKm<.1)return [];
     const distanceKm=to.progressKm-from.progressKm;
     const arrivals=nearbyArrivals(vehicles.filter(v=>v.direction===service.direction),[route],pickup,pickup,now,5);
     return [{route,direction:service.direction,distanceKm,rideMinutes:Math.ceil(distanceKm/PLANNING_SPEED_KMH*60),arrivals}];
   });
 }).sort((a,b)=>a.rideMinutes-b.rideMinutes||a.route.code.localeCompare(b.route.code));
}
