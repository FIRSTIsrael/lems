'use client';

import { type ReactNode, useRef, useState } from 'react';
import { Box, Fab, IconButton, Paper, Stack, useMediaQuery } from '@mui/material';
import {
  Close,
  DragIndicator,
  Pause,
  PlayArrow,
  Refresh,
  SkipNext,
  SkipPrevious,
  Stop,
  Timer
} from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { DirectionalIcon } from '@lems/localization';
import { controlHeight } from '../../../../ui/tokens';
import { useTimerDrag } from '../hooks/use-timer-drag';

interface TimerControlsProps {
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

function TimerControls({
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

interface PracticeTimerProps extends TimerControlsProps {
  time: string;
  dockOnMobile?: boolean;
  children?: ReactNode;
}

const gutter = { xs: '12px', md: '24px' };
const bottom =
  'calc(var(--score-bar-height, 0px) + max(var(--timer-gap), env(safe-area-inset-bottom)))';

export function PracticeTimer({
  time,
  dockOnMobile = false,
  children,
  ...controls
}: PracticeTimerProps) {
  const t = useTranslations('practiceTools');
  const desktop = useMediaQuery(theme => theme.breakpoints.up('md'));
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { panelRef, position, handle } = useTimerDrag(open && desktop);
  const showTime = !open && (controls.running || !controls.initial);
  const docked = dockOnMobile && !desktop;

  const close = () => {
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  return (
    <>
      <Fab
        ref={triggerRef}
        color="primary"
        variant={showTime ? 'extended' : 'circular'}
        aria-label={showTime ? t('timer') + ' ' + time : t('timer')}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={t('timer')}
        onClick={() => (open ? close() : setOpen(true))}
        sx={{
          '--timer-gap': gutter,
          position: docked ? 'relative' : 'fixed',
          insetInlineEnd: docked ? 'auto' : gutter,
          bottom: docked ? 'auto' : bottom,
          display: open && !docked ? 'none' : 'inline-flex',
          gap: 0.75,
          height: { xs: 48, md: 56 },
          minWidth: { xs: 48, md: 56 },
          width: showTime ? 'auto' : { xs: 48, md: 56 },
          fontVariantNumeric: 'tabular-nums',
          fontWeight: 600,
          boxShadow: 4,
          '&:hover': { bgcolor: 'primary.dark' },
          '@media print': { display: 'none' }
        }}
      >
        <Timer />
        {showTime && <bdi dir="ltr">{time}</bdi>}
      </Fab>
      {open && (
        <Box
          sx={{
            '--timer-gap': gutter,
            position: 'fixed',
            insetInline: gutter,
            top: gutter,
            bottom,
            pointerEvents: 'none',
            zIndex: 'fab',
            '@media print': { display: 'none' }
          }}
        >
          <Paper
            role="dialog"
            aria-label={t('timer')}
            ref={panelRef}
            elevation={4}
            onKeyDown={event => {
              if (event.key === 'Escape') close();
            }}
            style={position ?? undefined}
            sx={{
              position: 'absolute',
              ...(!position && { insetInlineEnd: 0, bottom: 0 }),
              pointerEvents: 'auto',
              width: '100%',
              maxWidth: controls.stageControls ? 420 : 360,
              maxHeight: '100%',
              overflowY: 'auto',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center',
              pb: 2
            }}
          >
            <Box
              {...handle}
              sx={{
                pt: 2,
                px: 6,
                pb: 1,
                cursor: { md: 'grab' },
                '&:active': { cursor: { md: 'grabbing' } },
                touchAction: { md: 'none' },
                userSelect: 'none'
              }}
            >
              <DragIndicator
                sx={{
                  display: { xs: 'none', md: 'block' },
                  position: 'absolute',
                  insetInlineStart: 12,
                  top: 16,
                  color: 'text.secondary'
                }}
              />
              <Box
                component="bdi"
                dir="ltr"
                role="timer"
                sx={{
                  typography: 'h1',
                  fontSize: { xs: '2.5rem', sm: '3rem' },
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                  color: controls.finished ? 'error.main' : 'text.primary'
                }}
              >
                {time}
              </Box>
            </Box>
            <IconButton
              autoFocus
              onClick={close}
              aria-label={t('close')}
              title={t('close')}
              sx={{
                position: 'absolute',
                insetInlineEnd: 4,
                top: 4,
                width: controlHeight,
                height: controlHeight
              }}
            >
              <Close />
            </IconButton>
            {children}
            <TimerControls {...controls} />
          </Paper>
        </Box>
      )}
    </>
  );
}
