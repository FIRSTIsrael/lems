'use client';

import { useEffect, useCallback, useRef, useReducer, useMemo } from 'react';
import { useTimerSounds } from '@lems/shared';
import { usePracticeClock, type PracticeClockTick } from '../../hooks/use-practice-clock';

const MATCH_TIME = 150; // Default match time in seconds (2.5 minutes)

export interface FieldTimerState {
  timeRemaining: number;
  isRunning: boolean;
  matchLength: number;
}

export interface FieldTimerControls {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
}

type TimerState = {
  timeRemaining: number;
  isRunning: boolean;
};

type TimerAction = 'START' | 'PAUSE' | 'RESUME' | 'STOP' | 'RESET' | PracticeClockTick;

const timerReducer = (state: TimerState, action: TimerAction): TimerState => {
  if (typeof action === 'object') {
    const timeRemaining = Math.max(0, state.timeRemaining - action.count);
    return { timeRemaining, isRunning: state.isRunning && timeRemaining > 0 };
  }

  switch (action) {
    case 'START':
    case 'RESUME':
      return { ...state, isRunning: true };
    case 'PAUSE':
      return { ...state, isRunning: false };
    case 'STOP':
    case 'RESET':
      return { isRunning: false, timeRemaining: MATCH_TIME };
  }
};

export const useFieldTimer = (): [FieldTimerState, FieldTimerControls] => {
  const { playSound } = useTimerSounds();

  const [state, dispatch] = useReducer(timerReducer, {
    timeRemaining: MATCH_TIME,
    isRunning: false
  });

  const prevTimeRemainingRef = useRef<number>(MATCH_TIME);

  const start = useCallback(() => {
    dispatch('START');
    playSound('start');
  }, [playSound]);

  const pause = useCallback(() => {
    dispatch('PAUSE');
  }, []);

  const resume = useCallback(() => {
    dispatch('RESUME');
  }, []);

  const stop = useCallback(() => {
    dispatch('STOP');
    playSound('abort');
  }, [playSound]);

  const reset = useCallback(() => {
    dispatch('RESET');
  }, []);

  usePracticeClock(state.isRunning, dispatch);

  useEffect(() => {
    const prev = prevTimeRemainingRef.current;
    const curr = state.timeRemaining;
    prevTimeRemainingRef.current = curr;

    if (curr <= 30 && curr > 0 && prev > 30) {
      playSound('endgame');
    }
    if (curr === 0) {
      playSound('end');
    }
  }, [state.timeRemaining, playSound]);

  const timerState: FieldTimerState = useMemo(
    () => ({
      timeRemaining: state.timeRemaining,
      isRunning: state.isRunning,
      matchLength: MATCH_TIME
    }),
    [state.timeRemaining, state.isRunning]
  );

  const controls: FieldTimerControls = useMemo(
    () => ({ start, pause, resume, stop, reset }),
    [start, pause, resume, stop, reset]
  );

  const result: [FieldTimerState, FieldTimerControls] = useMemo(
    () => [timerState, controls],
    [timerState, controls]
  );

  return result;
};
