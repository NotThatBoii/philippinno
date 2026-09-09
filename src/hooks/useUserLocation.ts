import { useCallback, useEffect, useRef, useState } from 'react';
import { getForegroundLocation, LocationPermissionError } from '../services/location';
import type { Coordinate, LocationState } from '../types/location';

export function useUserLocation() {
  const [coordinate, setCoordinate] = useState<Coordinate>();
  const [status, setStatus] = useState<LocationState>('idle');
  const [message, setMessage] = useState('Find your position on the map. Your location stays on this device.');
  const [canAskAgain, setCanAskAgain] = useState(true);
  const mounted = useRef(true);
  const pending = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const locate = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setStatus('loading');
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        getForegroundLocation(),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Location took too long. Check your signal and try again.')), 25000);
        }),
      ]);
      if (!mounted.current) return;
      setCoordinate(result);
      setStatus('ready');
      setMessage('Your position is shown in blue. Tap again to refresh it.');
    } catch (error) {
      if (!mounted.current) return;
      if (error instanceof LocationPermissionError) {
        setCanAskAgain(error.canAskAgain);
        setStatus('denied');
        setMessage('Location is off. You can still explore Cebu, or enable permission to find yourself.');
      } else {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Unable to find your location. Please try again.');
      }
    } finally {
      clearTimeout(timeout);
      pending.current = false;
    }
  }, []);
  return { coordinate, status, message, canAskAgain, locate };
}
