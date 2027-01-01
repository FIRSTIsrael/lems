'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import { controlHeight } from '../../../../../../lib/tokens';
import { ChoiceGroup } from '../../../../components/choice-group';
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
  onShowAwardsChange: (showAwards: boolean) => void;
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
  onShowAwardsChange,
  renderPanel
}: EventResultsProps) {
  const t = useTranslations('eventResults');
  const day = useTranslations('teamDay');
  const teamsById = new Map(teams.map(team => [team.id, team]));
  const kind = published && showAwards ? 'awards' : 'scoreboard';

  return (
    <Stack component="section" sx={{ gap: 2, minWidth: 0 }}>
      <Typography variant="h2" component="h2" sx={{ overflowWrap: 'anywhere' }}>
        {t('title')}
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
      {published && (
        <ChoiceGroup
          label={t('title')}
          value={kind}
          onChange={value => onShowAwardsChange(value === 'awards')}
          options={[
            { value: 'scoreboard', label: t('scoreboard') },
            { value: 'awards', label: t('awards') }
          ]}
        />
      )}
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
            {renderPanel({ kind, division, teamsById, eventSlug })}
          </Box>
        );
      })}
    </Stack>
  );
}
