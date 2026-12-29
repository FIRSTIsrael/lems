'use client';

import { type ReactNode, useRef, useState } from 'react';
import { Box, Button, IconButton, Paper, useMediaQuery } from '@mui/material';
import { Close, DragIndicator, TimerOutlined } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { controlHeight } from '../../../../lib/tokens';
import { useTimerDrag } from '../hooks/use-timer-drag';
import { TimerControls, type TimerControlsProps } from './timer-controls';

interface PracticeTimerProps extends TimerControlsProps {
  time: string;
  docked?: boolean;
  children?: ReactNode;
}

const gutter = { xs: '12px', md: '24px' };
const bottom =
  'calc(var(--score-bar-height, 0px) + max(var(--timer-gap), env(safe-area-inset-bottom)))';

export function PracticeTimer({ time, docked = false, children, ...controls }: PracticeTimerProps) {
  const t = useTranslations('practiceTools');
  const desktop = useMediaQuery(theme => theme.breakpoints.up('md'));
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { panelRef, position, handle } = useTimerDrag(open && desktop);
  const showTime = !open && (controls.running || !controls.initial);

  const close = () => {
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  return (
    <>
      <Button
        ref={triggerRef}
        variant="outlined"
        aria-label={showTime ? `${t('timer')} ${time}` : t('timer')}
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
          zIndex: docked ? 'auto' : 'fab',
          minWidth: controlHeight,
          px: docked || showTime ? 1.5 : 0,
          gap: 1,
          bgcolor: 'background.paper',
          fontVariantNumeric: 'tabular-nums',
          '&:hover': { bgcolor: 'action.hover', borderColor: 'primary.main' },
          '@media print': { display: 'none' }
        }}
      >
        <TimerOutlined fontSize={docked || showTime ? 'small' : 'medium'} />
        {showTime ? <bdi dir="ltr">{time}</bdi> : docked && t('timer')}
      </Button>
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
