'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import { controlHeight } from '../../../../../../lib/tokens';
import { EmptyResults } from './empty-results';
import type { Division, ResultRequest, ResultTeam } from './result-request';

export interface EventResultsProps {
  eventSlug: string;
  divisions: Division[];
  divisionName?: string;
  teams: ResultTeam[];
  published: boolean;
  completed: boolean;
  showAwards: boolean;
  selectedTeam?: string;
  renderPanel: (request: ResultRequest) => ReactNode;
}

export function EventResults({
  eventSlug,
  divisions,
  divisionName,
  teams,
  published,
  completed,
  showAwards,
  selectedTeam,
  renderPanel
}: EventResultsProps) {
  const t = useTranslations('eventResults');
  const day = useTranslations('teamDay');
  const teamsById = new Map(teams.map(team => [team.id, team]));
  const kind = published && showAwards ? 'awards' : 'scoreboard';

  return (
    <Stack component="section" sx={{ gap: 2, minWidth: 0 }}>
      <Typography variant="h2" component="h2" sx={{ overflowWrap: 'anywhere' }}>
        {t(kind)}
        {divisionName && (
          <Box
            component="span"
            sx={{ color: 'text.secondary', fontSize: '0.8em', fontWeight: 400 }}
          >
            {' · '}
            <bdi>{divisionName}</bdi>
          </Box>
        )}
      </Typography>
      {completed && !published && <Typography color="text.secondary">{day('pending')}</Typography>}
      {!divisions.length && <EmptyResults kind={kind} />}
      {divisions.map((division, index) => {
        const next = divisions[index + 1];
        const target = next ?? divisions[0];
        return (
          <Box key={division.id} sx={{ minWidth: 0 }}>
            {divisions.length > 1 && (
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  columnGap: 2,
                  mb: 1
                }}
              >
                <Typography
                  id={`${kind}-${division.id}`}
                  tabIndex={-1}
                  variant="h5"
                  component="h3"
                  sx={{
                    scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 16px)',
                    overflowWrap: 'anywhere'
                  }}
                >
                  <bdi>{division.name}</bdi>
                </Typography>
                {kind === 'scoreboard' && (
                  <Button
                    component="a"
                    href={`#scoreboard-${target.id}`}
                    aria-label={`${t(kind)} - ${target.name}`}
                    endIcon={next ? <ArrowDownward /> : <ArrowUpward />}
                    sx={{ px: 0, minHeight: controlHeight, overflowWrap: 'anywhere' }}
                  >
                    <bdi>{target.name}</bdi>
                  </Button>
                )}
              </Stack>
            )}
            {renderPanel({ kind, division, teamsById, eventSlug, selectedTeam })}
          </Box>
        );
      })}
    </Stack>
  );
}
