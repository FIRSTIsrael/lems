'use client';

import { Typography, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useScoresheetTranslations } from '@lems/localization';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';
import ScoresheetMission from './scoresheet-mission';
import { useMissionContext } from './mission-context';

export const ScoresheetForm: React.FC = () => {
  const scoresheet = useToolScoresheet();
  const t = useTranslations('practiceTools');
  const { getError } = useScoresheetTranslations(scoresheet.season);
  const { validatorErrors: errors } = useMissionContext();

  return (
    <Stack sx={{ '& :focus': { scrollMarginBlockEnd: '10rem' } }}>
      {scoresheet.missions.map((mission, index) => (
        <ScoresheetMission
          key={mission.id}
          missionIndex={index}
          season={scoresheet.season}
          src={`/assets/scoresheet/missions/${scoresheet.season}/${mission.id}.webp`}
          mission={mission}
        />
      ))}
      {errors.length > 0 && (
        <Stack
          id="score-validation"
          tabIndex={-1}
          aria-label={t('errors')}
          role="region"
          sx={{ py: 2, gap: 1 }}
        >
          <Typography component="h2" variant="h6" color="error">
            {t('errors')}
          </Typography>
          {errors.map(error => (
            <Typography key={error.id} color="error">
              {getError(error.id)}
            </Typography>
          ))}
        </Stack>
      )}
    </Stack>
  );
};
