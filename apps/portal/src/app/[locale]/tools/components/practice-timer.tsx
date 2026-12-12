'use client';

import { ReactNode, useId, useState } from 'react';
import { Box, Button, Container, IconButton, Stack } from '@mui/material';
import {
  Pause,
  PlayArrow,
  Refresh,
  SkipNext,
  SkipPrevious,
  Stop,
  TimerOutlined
} from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { DirectionalIcon } from '@lems/localization';
import { controlHeight } from '../../../../ui/tokens';

export function PracticeBar({
  children,
  maxWidth
}: {
  children: ReactNode;
  maxWidth: 'md' | 'lg';
}) {
  return (
    <Box
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 2,
        bgcolor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: 0.5,
        paddingBlockEnd: 'max(4px, env(safe-area-inset-bottom))',
        '@media print': { display: 'none' }
      }}
    >
      <Container
        maxWidth={maxWidth}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          columnGap: 0.5,
          px: { xs: 1, sm: 3 }
        }}
      >
        {children}
      </Container>
    </Box>
  );
}

interface PracticeTimerProps {
  time: string;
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
  children?: ReactNode;
}

export function PracticeTimer({
  time,
  running,
  finished,
  initial,
  start,
  pause,
  stop,
  reset,
  stageControls,
  children
}: PracticeTimerProps) {
  const t = useTranslations('practiceTools');
  const [open, setOpen] = useState(false);
  const controlsId = useId();
  const label = running ? t('pause') : initial ? t('start') : t('resume');
  const backLabel = stageControls?.restart ? t('restartStage') : t('previous');
  const target = { width: controlHeight, height: controlHeight };

  return (
    <>
      <Button
        aria-expanded={open}
        aria-controls={controlsId}
        aria-label={[t('timer'), time].join(' ')}
        title={t('timer')}
        onClick={() => setOpen(!open)}
        sx={{
          minHeight: controlHeight,
          gap: 0.5,
          px: 1,
          fontVariantNumeric: 'tabular-nums',
          fontWeight: 700,
          color: finished ? 'error.main' : 'primary.main',
          bgcolor: open ? 'action.selected' : undefined
        }}
      >
        <TimerOutlined fontSize="small" />
        <bdi dir="ltr">{time}</bdi>
      </Button>
      <Stack
        id={controlsId}
        direction="row"
        sx={{
          display: open ? 'flex' : 'none',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 1,
          flexBasis: { xs: '100%', sm: 'auto' }
        }}
      >
        {children}
        <Stack direction="row" sx={{ gap: 0.5 }}>
          {stageControls && (
            <IconButton
              title={backLabel}
              aria-label={backLabel}
              disabled={!stageControls.back}
              onClick={stageControls.back}
              sx={target}
            >
              <DirectionalIcon ltr={SkipPrevious} rtl={SkipNext} />
            </IconButton>
          )}
          <IconButton
            title={label}
            aria-label={label}
            disabled={finished || (!stageControls && running && initial)}
            onClick={running ? pause : start}
            color="primary"
            sx={target}
          >
            {running ? <Pause /> : <PlayArrow />}
          </IconButton>
          {stageControls && (
            <IconButton
              title={t('next')}
              aria-label={t('next')}
              disabled={!stageControls.forward}
              onClick={stageControls.forward}
              sx={target}
            >
              <DirectionalIcon ltr={SkipNext} rtl={SkipPrevious} />
            </IconButton>
          )}
          <IconButton
            title={t('stop')}
            aria-label={t('stop')}
            disabled={finished || !running}
            onClick={stop}
            sx={target}
          >
            <Stop />
          </IconButton>
          <IconButton
            title={t('resetTimer')}
            aria-label={t('resetTimer')}
            disabled={initial || running}
            onClick={reset}
            sx={target}
          >
            <Refresh />
          </IconButton>
        </Stack>
      </Stack>
    </>
  );
}
