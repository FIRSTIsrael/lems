'use client';

import { useTranslations } from 'next-intl';
import { Box, TableCell, TableRow, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { formatHeadlineScore, type RankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import type { ScoreboardEntry } from '@lems/types/api/portal';
import type { ResultRequest } from './result-request';
import { TeamLink } from './result-team-link';

export function TeamScore({
  entry,
  strategy,
  rounds,
  teamsById,
  selectedTeam,
  ...links
}: ResultRequest & { entry: ScoreboardEntry; strategy: RankingStrategy; rounds: string[] }) {
  const t = useTranslations('eventResults');
  const team = teamsById.get(entry.team.id) ?? entry.team;
  const selected = selectedTeam === team.slug;
  const score = entry.maxScore == null ? null : formatHeadlineScore(entry.maxScore, strategy);
  const missing = (
    <>
      <span aria-hidden>—</span>
      <Box component="span" sx={visuallyHidden}>
        {t('missing')}
      </Box>
    </>
  );

  return (
    <>
      <TableRow
        className="team-score"
        id={`result-${team.slug}`}
        aria-current={selected || undefined}
        sx={{ bgcolor: selected ? 'action.selected' : undefined }}
      >
        <TableCell align="center" sx={{ fontSize: '1rem' }}>
          {entry.robotGameRank ?? '-'}
        </TableCell>
        <TableCell component="th" scope="row" sx={{ textAlign: 'start' }}>
          <TeamLink {...links} team={team} />
        </TableCell>
        {rounds.map((label, index) => (
          <TableCell key={label} align="center" className="round-column">
            <bdi dir="ltr">{entry.scores?.[index] ?? missing}</bdi>
          </TableCell>
        ))}
        <TableCell sx={{ textAlign: 'end', fontWeight: 700, fontSize: '1rem' }}>
          <bdi dir="ltr">{score ?? missing}</bdi>
        </TableCell>
      </TableRow>
      {rounds.length > 0 && (
        <TableRow className="round-list" sx={{ bgcolor: selected ? 'action.selected' : undefined }}>
          <TableCell colSpan={3}>
            <Box
              component="dl"
              aria-label={t('details', { team: String(team.number) })}
              sx={{
                m: 0,
                pb: 0.5,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 4.5rem), 1fr))',
                gap: 1,
                textAlign: 'center'
              }}
            >
              {rounds.map((label, index) => (
                <Box component="div" key={label}>
                  <Typography component="dt" variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>
                    <bdi dir="ltr">{entry.scores?.[index] ?? missing}</bdi>
                  </Typography>
                </Box>
              ))}
            </Box>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
