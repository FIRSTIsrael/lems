'use client';

import { ReactNode, useState } from 'react';
import { Stack, Grid } from '@mui/material';
import { MatchCountdown } from './match-countdown';
import { ActiveMatchPanel } from './active-match-panel';
import { NextMatchPanel, NextMatchParticipant } from './next-match-panel';
import { UpcomingMatches } from './upcoming-matches';
import { StatusLegend } from './status-legend';
import { useFieldStatusData } from './field-status-context';

interface FieldStatusContentProps {
  showUpcomingMatches?: boolean;
  renderNextMatchParticipantAction?: (
    matchId: string,
    participant: NextMatchParticipant
  ) => ReactNode;
}

export function FieldStatusContent({
  showUpcomingMatches = true,
  renderNextMatchParticipantAction
}: FieldStatusContentProps) {
  const { activeMatch, loadedMatch, upcomingMatches, matchLength } = useFieldStatusData();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const openLegend = Boolean(anchorEl);

  const tablesReady = loadedMatch?.participants.filter(p => p.ready && p.team).length || 0;
  const totalTables = loadedMatch?.participants.filter(p => p.team).length || 0;

  return (
    <>
      <Stack spacing={4}>
        <MatchCountdown
          scheduledTime={loadedMatch?.scheduledTime}
          tablesReady={tablesReady}
          totalTables={totalTables}
          matchLength={matchLength}
          onLegendClick={event => setAnchorEl(event.currentTarget)}
        />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <ActiveMatchPanel match={activeMatch} />
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <NextMatchPanel
              match={loadedMatch}
              renderParticipantAction={renderNextMatchParticipantAction}
            />
          </Grid>
        </Grid>

        {showUpcomingMatches && (
          <UpcomingMatches matches={upcomingMatches} loadedMatchId={loadedMatch?.id} />
        )}
      </Stack>

      <StatusLegend open={openLegend} anchorEl={anchorEl} onClose={() => setAnchorEl(null)} />
    </>
  );
}
