import type { Capacity } from '../types/transit';
export const PASSENGER_LOAD: Record<Capacity, {label:string;hint:string;color:string}> = {
  Low: {label:'Low occupancy',hint:'Plenty of room',color:'#14734C'},
  Moderate: {label:'Moderate occupancy',hint:'Some room',color:'#245BEB'},
  'Almost Full': {label:'Almost full',hint:'Limited room',color:'#946000'},
  Full: {label:'Full',hint:'No room',color:'#B33544'},
};
export const capacityLabel = (capacity: Capacity) => PASSENGER_LOAD[capacity].label;
