'use client';

import { useEffect, type Dispatch } from 'react';

export type PracticeClockTick = { type: 'TICK_BY'; count: number };

export function usePracticeClock(running: boolean, dispatch: Dispatch<PracticeClockTick>) {
  useEffect(() => {
    if (!running) return;

    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      if (now < lastTick) lastTick = now;

      // Catch up after throttling and keep fractional seconds for the next tick.
      const count = Math.floor((now - lastTick) / 1000);
      if (count === 0) return;
      lastTick += count * 1000;
      dispatch({ type: 'TICK_BY', count });
    }, 500);

    return () => window.clearInterval(interval);
  }, [running, dispatch]);
}

export function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
