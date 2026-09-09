import type { TrackingSnapshot, TrackingSource } from '../types/transit';
import { simulateFleet, TICK_MS } from './simulation';

type Listener = (snapshot: TrackingSnapshot) => void;
export interface SimulationClock {
  now(): number;
  every(callback: () => void, ms: number): () => void;
}
const clock: SimulationClock = {
  now: Date.now,
  every(callback, ms) { const timer = setInterval(callback, ms); return () => clearInterval(timer); },
};

export function createMockTrackingSource(timer: SimulationClock = clock): TrackingSource {
  let elapsed = 0;
  let lastTick = 0;
  let snapshot = simulateFleet(0, timer.now());
  let stop: (() => void) | undefined;
  const listeners = new Set<Listener>();
  function tick() {
    const now = timer.now();
    // Discard suspended/background time; resume where the commuter left the demo.
    elapsed += Math.max(0, Math.min(now - lastTick, TICK_MS * 2));
    lastTick = now;
    try { snapshot = simulateFleet(elapsed, now); }
    catch { snapshot = { ...snapshot, error: 'Demo tracking stopped. Pause and resume to retry.' }; }
    listeners.forEach(listener => listener(snapshot));
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      if (!stop) { lastTick = timer.now(); stop = timer.every(tick, TICK_MS); }
      listener(snapshot);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) { stop?.(); stop = undefined; }
      };
    },
  };
}
export const mockTrackingSource = createMockTrackingSource();
