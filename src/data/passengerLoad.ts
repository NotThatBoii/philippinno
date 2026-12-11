import type { Capacity } from '../types/transit';
export const PASSENGER_LOAD: Record<Capacity, {label:string;hint:string;color:string}> = {
  'Seats Available': {label:'Seats Available',hint:'Room to board',color:'#14734C'},
  Full: {label:'Full',hint:'No room',color:'#B33544'},
};
export const capacityLabel = (capacity: Capacity) => PASSENGER_LOAD[capacity].label;
