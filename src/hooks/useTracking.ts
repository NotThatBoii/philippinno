import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { mockTrackingSource } from '../services/mockTrackingSource';
import type { TrackingSource } from '../types/transit';
import { useJourney } from './JourneyContext';

export function useTracking(source: TrackingSource = mockTrackingSource) {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const { paused, togglePause } = useJourney();
  const [snapshot, setSnapshot] = useState(source.getSnapshot);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);
  const running = focused && foreground && !paused;
  useEffect(() => {
    setSnapshot(source.getSnapshot());
    if (running) return source.subscribe(setSnapshot);
  }, [source, running]);
  return { ...snapshot, running, paused, togglePause };
}
