import type { PickupStop } from '../types/arrival';
import { USC_TALAMBAN } from './landmarks';
// Approximate roadside pickup references, not surveyed boarding bays.
export const PICKUP_STOPS: PickupStop[] = [
  { ...USC_TALAMBAN, id: 'usc-south', name: 'USC-TC entrance', directionLabel: 'Toward Colon / Mandaue / Consolacion', services: [{routeId:'13C',direction:'outbound'},{routeId:'13H',direction:'outbound'},{routeId:'24G',direction:'inbound'}] },
  { ...USC_TALAMBAN, id: 'usc-north', name: 'USC-TC entrance', directionLabel: 'Toward Tintay / Pit-os', services: [{routeId:'13C',direction:'inbound'},{routeId:'13H',direction:'inbound'},{routeId:'24G',direction:'outbound'}] },
  { id: 'country-north', name: 'Gaisano Country Mall', directionLabel: 'Toward Tintay', latitude:10.3392502,longitude:123.9114875, services:[{routeId:'13C',direction:'inbound'}] },
  { id:'ayala-north',name:'Ayala terminal frontage',directionLabel:'Toward Tintay',latitude:10.3190768,longitude:123.9034478,services:[{routeId:'13C',direction:'inbound'}] },
  { id:'colon-north',name:'Colon Obelisk',directionLabel:'Toward Tintay',latitude:10.2979734,longitude:123.9036774,services:[{routeId:'13C',direction:'inbound'}] },
  { id:'mandaue-return',name:'Mandaue Public Market',directionLabel:'Toward Pit-os',latitude:10.327787,longitude:123.941407,services:[{routeId:'13H',direction:'inbound'}] },
  { id:'consolacion-south',name:'SM Consolacion highway',directionLabel:'Toward Pit-os',latitude:10.3792244,longitude:123.9647202,services:[{routeId:'24G',direction:'outbound'}] },
  { id:'pitos-south',name:'Pit-os terminal approach',directionLabel:'Toward Mandaue / Consolacion',latitude:10.3963948,longitude:123.9216928,services:[{routeId:'13H',direction:'outbound'},{routeId:'24G',direction:'inbound'}] },
];
