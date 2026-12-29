'use client';

import { useTranslations } from 'next-intl';
import { Box, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import type { ScoreboardEntry } from '@lems/types/api/portal';
import type { ResultRequest } from './result-request';
import { EmptyResults } from './empty-results';
import { TeamScore } from './team-score';

export function Standings({ scores, ...request }: ResultRequest & { scores: ScoreboardEntry[] }) {
  const t = useTranslations('eventResults');
  const visible = request.selectedTeam
    ? scores.filter(entry => entry.team.slug === request.selectedTeam)
    : scores;
  if (
    !visible.length ||
    (!request.selectedTeam && !visible.some(entry => entry.maxScore != null))
  ) {
    return <EmptyResults kind="scoreboard" />;
  }

  // Keep the division's round columns even if the selected team hasn't scored yet.
  const count = Math.max(...scores.map(entry => entry.scores?.length ?? 0));
  const rounds = Array.from({ length: count }, (_, index) => t('round', { number: index + 1 }));
  const strategy = getRankingStrategy(getEdition(request.division));
  const scoreLabel =
    scores[0].stage === 'PRACTICE'
      ? t(strategy === 'max' ? 'practiceMax' : 'practiceAverage')
      : t(strategy);
  // The API assigns tied ranks and the edition-specific headline score.
  const ordered = [...visible].sort(
    (a, b) => (a.robotGameRank ?? Infinity) - (b.robotGameRank ?? Infinity)
  );

  return (
    <Table
      size="small"
      stickyHeader
      aria-label={`${t('scoreboard')} - ${request.division.name}`}
      sx={{
        tableLayout: 'fixed',
        fontVariantNumeric: 'tabular-nums',
        '& td, & th': { px: 0.5, py: 0.75, borderColor: 'divider', overflowWrap: 'anywhere' },
        '& thead th': {
          top: 'var(--event-menu-height, 0px)',
          color: 'text.secondary',
          fontWeight: 500,
          fontSize: '0.875rem'
        },
        '& tbody a': {
          scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 4rem)'
        },
        // Allow the name to wrap. Move the rounds together below it on narrow boards.
        '& .round-column': { display: 'none' },
        '& .team-score > *': { borderBottomWidth: count ? 0 : 1 },
        [`@container (min-width: ${22 + count * 4.5}rem)`]: {
          '& .round-column': { display: 'table-cell', width: '4.5rem' },
          '& .team-score > *': { borderBottomWidth: 1 },
          '& .round-list': { display: 'none' }
        }
      }}
    >
      <TableHead>
        <TableRow>
          <TableCell scope="col" align="center" sx={{ width: { xs: 44, sm: 72 } }}>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              {t('rank')}
            </Box>
            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
              <span aria-hidden>#</span>
              <Box component="span" sx={visuallyHidden}>
                {t('rank')}
              </Box>
            </Box>
          </TableCell>
          <TableCell scope="col" sx={{ textAlign: 'start' }}>
            {t('team')}
          </TableCell>
          {rounds.map(label => (
            <TableCell key={label} scope="col" className="round-column" align="center">
              {label}
            </TableCell>
          ))}
          <TableCell scope="col" sx={{ textAlign: 'end', width: { xs: 88, sm: 112 } }}>
            {scoreLabel}
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {ordered.map(entry => (
          <TeamScore
            key={entry.team.id}
            {...request}
            entry={entry}
            strategy={strategy}
            rounds={rounds}
          />
        ))}
      </TableBody>
    </Table>
  );
}
