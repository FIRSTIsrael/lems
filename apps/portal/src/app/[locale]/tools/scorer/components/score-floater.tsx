'use client';

import { Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useScoresheetGeneralTranslations } from '@lems/localization';
import { PracticeBar } from '../../components/practice-timer';
import { ResetPractice } from '../../components/reset-practice';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';
import { FieldTimer } from './field-timer';
import { useMissionContext } from './mission-context';
import { MissionPicker } from './mission-picker';

export const ScoreFloater = () => {
  const t = useTranslations('pages.tools.scorer');
  const { points, scoreOverridden, resetScore } = useMissionContext();
  const { getTerm } = useScoresheetGeneralTranslations(useToolScoresheet().season);

  return (
    <PracticeBar maxWidth="md">
      <Stack direction="row" sx={{ alignItems: 'center' }}>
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
      <MissionPicker />
      <FieldTimer />
      {scoreOverridden && (
        <Typography color="error" variant="body2" sx={{ flexBasis: '100%', textAlign: 'center' }}>
          {getTerm('score-overridden')}
        </Typography>
      )}
    </PracticeBar>
  );
};
