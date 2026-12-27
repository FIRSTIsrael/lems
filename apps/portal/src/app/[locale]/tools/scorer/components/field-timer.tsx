'use client';

import { PracticeTimer } from '../../components/practice-timer';
import { formatTime } from '../../hooks/use-practice-clock';
import { useFieldTimer } from '../hooks/use-field-timer';

export const FieldTimer = () => {
  const [{ timeRemaining, isRunning, matchLength }, { start, pause, resume, stop, reset }] =
    useFieldTimer();
  const initial = timeRemaining === matchLength;

  return (
    <PracticeTimer
      dockOnMobile
      time={formatTime(timeRemaining)}
      running={isRunning}
      initial={initial}
      finished={timeRemaining === 0}
      start={initial ? start : resume}
      pause={pause}
      stop={stop}
      reset={reset}
    />
  );
};
