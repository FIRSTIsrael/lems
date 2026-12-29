'use client';

import { useTranslations } from 'next-intl';
import { Stack } from '@mui/material';
import type { Award, ScoreboardEntry } from '@lems/types/api/portal';
import { Feedback } from '../../../../components/feedback';
import type { ResultRequest } from './result-request';
import { Standings } from './standings';
import { Awards } from './event-awards';

interface ResultPanelProps extends ResultRequest {
  scores?: ScoreboardEntry[];
  awards?: Award[] | null;
  error?: boolean;
  onRetry: () => void;
}

export function ResultPanel({ scores, awards, error, onRetry, ...request }: ResultPanelProps) {
  const t = useTranslations('eventResults');
  const season = useTranslations('pages.season');
  const isAwards = request.kind === 'awards';
  const loaded = (isAwards ? awards : scores) !== undefined;
  if (!loaded && !error) return <Feedback kind="loading" message={t(request.kind)} />;

  return (
    <Stack sx={{ gap: 1.5, containerType: 'inline-size' }}>
      {error && (
        <Feedback
          kind="error"
          message={t(loaded ? 'stale' : isAwards ? 'awardError' : 'scoreError')}
          action={{ label: season('retry'), onClick: onRetry }}
        />
      )}
      {loaded &&
        (isAwards ? (
          <Awards {...request} awards={awards ?? []} />
        ) : (
          <Standings {...request} scores={scores ?? []} />
        ))}
    </Stack>
  );
}
