'use client';

import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Typography, Paper, useMediaQuery } from '@mui/material';
import { ScoreboardEntry } from '@lems/types/api/portal/divisions';
import { getRankingStrategy } from '@lems/shared/utils';
import { getEdition } from '@lems/shared/edition';
import { useRealtimeData } from '../../../../../hooks/use-realtime-data';
import { useDivision } from '../../division-data-context';
import { MobileScoreboard } from './mobile-scoreboard';
import { DesktopScoreboard } from './desktop-scoreboard';

export const ScoreboardTab = () => {
  const t = useTranslations('pages.event');
  // A hidden DataGrid cannot measure its container on phones.
  const desktop = useMediaQuery(theme => theme.breakpoints.up('md'));
  const Scoreboard = desktop ? DesktopScoreboard : MobileScoreboard;

  const params = useParams();
  const eventSlug = params.slug as string;

  const division = useDivision();
  const rankingStrategy = getRankingStrategy(getEdition(division));

  const { data: scoreboard } = useRealtimeData<ScoreboardEntry[]>(
    `/portal/divisions/${division.id}/scoreboard`,
    { suspense: true }
  );

  if (!scoreboard) {
    return null; // Should be handled by suspense fallback
  }

  const matchesPerTeam = Math.max(0, ...scoreboard.map(entry => entry.scores?.length || 0));
  const sortedData = [...scoreboard].sort(
    (a, b) => (a.robotGameRank ?? Infinity) - (b.robotGameRank ?? Infinity)
  );

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h2" gutterBottom>
        {t('quick-links.scoreboard')}
      </Typography>

      <Scoreboard
        sortedData={sortedData}
        matchesPerTeam={matchesPerTeam}
        eventSlug={eventSlug}
        rankingStrategy={rankingStrategy}
      />
    </Paper>
  );
};
