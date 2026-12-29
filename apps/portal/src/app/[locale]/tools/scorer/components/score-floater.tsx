'use client';

import { useLayoutEffect, useRef } from 'react';
import { Box, Container, Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useScoresheetGeneralTranslations } from '@lems/localization';
import { ResetPractice } from '../../components/reset-practice';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';
import { FieldTimer } from './field-timer';
import { useMissionContext } from './mission-context';
import { MissionPicker } from './mission-picker';

export const ScoreFloater = () => {
  const t = useTranslations('pages.tools.scorer');
  const { points, scoreOverridden, resetScore } = useMissionContext();
  const { getTerm } = useScoresheetGeneralTranslations(useToolScoresheet().season);

  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    // The mission strip, warnings and safe area can change the scoring bar height.
    const measure = () => bar.style.setProperty('--score-bar-height', bar.offsetHeight + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={barRef}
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
        maxWidth="md"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          columnGap: 0.5,
          px: { xs: 1, sm: 3 }
        }}
      >
        <MissionPicker barRef={barRef} />
        <Stack direction="row" sx={{ alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          <Typography
            role="status"
            sx={{
              fontWeight: 700,
              fontSize: '1.125rem',
              fontVariantNumeric: 'tabular-nums',
              paddingInlineStart: 1
            }}
          >
            {t('score', { points })}
          </Typography>
          <ResetPractice tool="score" onReset={resetScore} />
        </Stack>
        <FieldTimer />
        {scoreOverridden && (
          <Typography color="error" variant="body2" sx={{ flexBasis: '100%', textAlign: 'center' }}>
            {getTerm('score-overridden')}
          </Typography>
        )}
      </Container>
    </Box>
  );
};
