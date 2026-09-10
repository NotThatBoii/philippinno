import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { useUserLocation } from './useUserLocation';
import { PICKUP_STOPS } from '../data/stops';
function useJourneyState() {
  const location = useUserLocation();
  const [stopId, setStopId] = useState(PICKUP_STOPS[0].id);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  return { location, stop: PICKUP_STOPS.find(stop => stop.id === stopId) ?? PICKUP_STOPS[0], setStopId,
    selectedVehicleId, setSelectedVehicleId, paused, togglePause: () => setPaused(value => !value) };
}
const JourneyContext = createContext<ReturnType<typeof useJourneyState> | null>(null);
export function JourneyProvider({children}: PropsWithChildren) {
  const value = useJourneyState();
  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}
export function useJourney() {
  const value = useContext(JourneyContext);
  if (!value) throw new Error('JourneyProvider is required.');
  return value;
}
