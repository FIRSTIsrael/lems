'use client';

import { useEffect, useCallback, useRef, useReducer, useMemo } from 'react';
import { useLocale } from 'next-intl';
import { useJudgingSounds } from '@lems/shared';
import type { Edition } from '@lems/shared/edition';
import { getJudgingStages, resolveJudgingStages, JUDGING_DEFAULTS } from '@lems/shared/judging';
import { usePracticeClock, type PracticeClockTick } from '../../hooks/use-practice-clock';

export type PracticeJudgingStage = { id: string; duration: number };

// Founders: 28-minute session in Hebrew (6 min final stage), 30 minutes in English (8 min).
// Future: the official 24-minute flowchart, regardless of locale.
const getPracticeSessionLength = (edition: Edition, locale: string): number => {
  if (edition === 'founders' && locale === 'he') return 28 * 60;
  return JUDGING_DEFAULTS[edition].sessionLengthSeconds;
};

export const getPracticeJudgingStages = (
  edition: Edition,
  locale: string
): PracticeJudgingStage[] =>
  resolveJudgingStages(getJudgingStages(edition), getPracticeSessionLength(edition, locale));

export interface JudgingTimerState {
  currentStage: number;
  stageTimeRemaining: number;
  totalTimeRemaining: number;
  isRunning: boolean;
  isFinished: boolean;
}

export interface JudgingTimerControls {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
  forward: () => void;
  back: () => void;
}

type TimerState = {
  currentStage: number;
  stageTimeRemaining: number;
  isRunning: boolean;
};

type TimerAction =
  'START' | 'PAUSE' | 'RESUME' | 'STOP' | 'RESET' | 'FORWARD' | 'BACK' | PracticeClockTick;

const createTimerReducer = (stages: PracticeJudgingStage[]) => {
  return (state: TimerState, action: TimerAction): TimerState => {
    if (typeof action === 'object') {
      const { count } = action;
      let { currentStage, stageTimeRemaining } = state;
      let remaining = count;

      while (remaining > 0) {
        if (stageTimeRemaining > remaining) {
          stageTimeRemaining -= remaining;
          remaining = 0;
        } else if (currentStage < stages.length - 1) {
          remaining -= stageTimeRemaining;
          currentStage++;
          stageTimeRemaining = stages[currentStage].duration;
        } else {
          return { currentStage, stageTimeRemaining: 0, isRunning: false };
        }
      }

      return { ...state, currentStage, stageTimeRemaining };
    }

    switch (action) {
      case 'START':
      case 'RESUME':
        return { ...state, isRunning: true };
      case 'PAUSE':
        return { ...state, isRunning: false };
      case 'STOP':
      case 'RESET':
        return {
          currentStage: 0,
          stageTimeRemaining: stages[0].duration,
          isRunning: false
        };
      case 'FORWARD': {
        if (state.currentStage < stages.length - 1) {
          const nextIndex = state.currentStage + 1;
          return {
            currentStage: nextIndex,
            stageTimeRemaining: stages[nextIndex].duration,
            isRunning: false
          };
        }
        return state;
      }
      case 'BACK': {
        // If at the start of current stage (within 1 second), go to previous stage
        // Otherwise, restart current stage
        const currentStageDuration = stages[state.currentStage].duration;
        if (state.stageTimeRemaining >= currentStageDuration - 1 && state.currentStage > 0) {
          const prevIndex = state.currentStage - 1;
          return {
            currentStage: prevIndex,
            stageTimeRemaining: stages[prevIndex].duration,
            isRunning: false
          };
        }
        return {
          ...state,
          stageTimeRemaining: currentStageDuration,
          isRunning: false
        };
      }
      default:
        return state;
    }
  };
};

export const useJudgingTimer = (edition: Edition): [JudgingTimerState, JudgingTimerControls] => {
  const locale = useLocale();
  const { playSound } = useJudgingSounds();

  const JUDGING_STAGES = useMemo(
    () => getPracticeJudgingStages(edition, locale),
    [edition, locale]
  );
  const timerReducer = useMemo(() => createTimerReducer(JUDGING_STAGES), [JUDGING_STAGES]);

  const [state, dispatch] = useReducer(timerReducer, {
    currentStage: 0,
    stageTimeRemaining: JUDGING_STAGES[0].duration,
    isRunning: false
  });

  const previousStageRef = useRef(state.currentStage);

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
  }, []);

  const reset = useCallback(() => {
    dispatch('RESET');
  }, []);

  const forward = useCallback(() => {
    dispatch('FORWARD');
  }, []);

  const back = useCallback(() => {
    dispatch('BACK');
  }, []);

  usePracticeClock(state.isRunning, dispatch);

  // Handle stage progression sound
  useEffect(() => {
    if (state.currentStage !== previousStageRef.current) {
      playSound('change');
      previousStageRef.current = state.currentStage;
    }
  }, [state.currentStage, playSound]);

  // Handle timer completion sound
  useEffect(() => {
    if (state.currentStage === JUDGING_STAGES.length - 1 && state.stageTimeRemaining === 0) {
      playSound('end');
    }
  }, [JUDGING_STAGES.length, state.currentStage, state.stageTimeRemaining, playSound]);

  const totalTimeRemaining = useMemo(
    () =>
      JUDGING_STAGES.slice(state.currentStage + 1).reduce((sum, stage) => sum + stage.duration, 0) +
      state.stageTimeRemaining,
    [JUDGING_STAGES, state.currentStage, state.stageTimeRemaining]
  );

  const isFinished =
    state.currentStage >= JUDGING_STAGES.length - 1 && state.stageTimeRemaining === 0;

  const timerState: JudgingTimerState = useMemo(
    () => ({
      currentStage: state.currentStage,
      stageTimeRemaining: state.stageTimeRemaining,
      totalTimeRemaining,
      isRunning: state.isRunning,
      isFinished
    }),
    [state.currentStage, state.stageTimeRemaining, totalTimeRemaining, state.isRunning, isFinished]
  );

  const controls: JudgingTimerControls = useMemo(
    () => ({ start, pause, resume, stop, reset, forward, back }),
    [start, pause, resume, stop, reset, forward, back]
  );

  return [timerState, controls];
};
