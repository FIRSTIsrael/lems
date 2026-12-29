'use client';

import { useRef } from 'react';
import { IconButton, Stack } from '@mui/material';
import { Pause, PlayArrow, Refresh, SkipNext, SkipPrevious, Stop } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { DirectionalIcon } from '@lems/localization';
import { controlHeight } from '../../../../lib/tokens';

export interface TimerControlsProps {
  running: boolean;
  finished: boolean;
  initial: boolean;
  start: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  stageControls?: {
    back?: () => void;
    restart: boolean;
    forward?: () => void;
  };
}

const control = {
  width: controlHeight,
  height: controlHeight,
  borderRadius: 1,
  border: '1px solid',
  borderColor: 'divider',
  color: 'primary.main',
  '&:hover': { bgcolor: 'action.hover', borderColor: 'primary.main' },
  '&.Mui-disabled': { bgcolor: 'background.paper', color: 'action.disabled' }
};

export function TimerControls({
  running,
  finished,
  initial,
  start,
  pause,
  stop,
  reset,
  stageControls
}: TimerControlsProps) {
  const t = useTranslations('practiceTools');
  const playRef = useRef<HTMLButtonElement>(null);
  const label = running ? t('pause') : initial ? t('start') : t('resume');
  const backLabel = stageControls?.restart ? t('restartStage') : t('previous');

  // When an action disables its own button, keep keyboard focus inside the timer.
  const runControl = (action?: () => void) => {
    action?.();
    window.requestAnimationFrame(() => {
      const focused = document.activeElement;
      if (focused === document.body || focused?.matches(':disabled')) {
        playRef.current?.focus({ preventScroll: true });
      }
    });
  };

  return (
    <Stack
      direction="row"
      sx={{ flexWrap: 'wrap', gap: 1, justifyContent: 'center', pt: 1, px: 1 }}
    >
      {stageControls && (
        <IconButton
          title={backLabel}
          aria-label={backLabel}
          disabled={!stageControls.back}
          onClick={() => runControl(stageControls.back)}
          sx={control}
        >
          <DirectionalIcon ltr={SkipPrevious} rtl={SkipNext} />
        </IconButton>
      )}
      <IconButton
        ref={playRef}
        title={label}
        aria-label={label}
        disabled={finished}
        onClick={running ? pause : start}
        sx={{
          ...control,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          borderColor: 'transparent',
          '&:hover': { bgcolor: 'primary.dark' }
        }}
      >
        {running ? <Pause /> : <PlayArrow />}
      </IconButton>
      {stageControls && (
        <IconButton
          title={t('next')}
          aria-label={t('next')}
          disabled={!stageControls.forward}
          onClick={() => runControl(stageControls.forward)}
          sx={control}
        >
          <DirectionalIcon ltr={SkipNext} rtl={SkipPrevious} />
        </IconButton>
      )}
      <IconButton
        title={t('stop')}
        aria-label={t('stop')}
        disabled={!running}
        onClick={() => runControl(stop)}
        sx={{
          ...control,
          color: 'error.main',
          '&:hover': { bgcolor: 'action.hover', borderColor: 'error.main' }
        }}
      >
        <Stop />
      </IconButton>
      <IconButton
        title={t('resetTimer')}
        aria-label={t('resetTimer')}
        disabled={initial || running}
        onClick={() => runControl(reset)}
        sx={control}
      >
        <Refresh />
      </IconButton>
    </Stack>
  );
}
