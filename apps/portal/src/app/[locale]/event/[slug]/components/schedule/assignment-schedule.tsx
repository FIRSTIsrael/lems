'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Link } from '../../../../../../i18n/navigation';
import { placeLabel } from '../../../../../../lib/place-label';
import { teamHref } from '../../../../../../lib/links';
import { colors } from '../../../../../../lib/tokens';
import { TeamLogo, TeamNumber } from '../../../../components/team-identity';
import type { AssignmentGrid, AssignmentRow, ScheduledTeam } from '../../event-schedule-model';
import { rowColor, ScheduleTable } from './schedule-table';

interface AssignmentScheduleProps {
  kind: 'field' | 'judging';
  grids: AssignmentGrid[];
  showDivisions: boolean;
  clock: Intl.DateTimeFormat;
  date?: Intl.DateTimeFormat;
  event: { slug: string };
}

function TeamCell({ team, event }: { team: ScheduledTeam; event: { slug: string } }) {
  return (
    <Box
      component={Link}
      href={teamHref(team.slug, event)}
      title={team.name}
      aria-label={`#${team.number} ${team.name}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.25,
        minHeight: 56,
        py: 0.75,
        px: 0.25,
        color: 'text.primary',
        lineHeight: 1.25
      }}
    >
      <TeamLogo url={team.logoUrl} size={24} />
      <TeamNumber number={team.number} />
      <bdi className="team-name">{team.name}</bdi>
    </Box>
  );
}

export function AssignmentSchedule({
  kind,
  grids,
  showDivisions,
  clock,
  date,
  event
}: AssignmentScheduleProps) {
  const t = useTranslations('eventSchedule');

  // Matches are grouped by round. Multi-day schedules also start a group for each day.
  function groupLabel({ time, match }: AssignmentRow) {
    const round =
      match &&
      t(match.stage === 'PRACTICE' ? 'practiceRound' : 'rankingRound', { round: match.round });
    return [date?.format(time), round].filter(Boolean).join(' · ');
  }

  return (
    <Stack sx={{ gap: 4 }}>
      {grids.map(({ division, columns, rows }) => {
        if (!rows.length) return null;
        let stripe = 0;
        const type = t(kind === 'judging' ? 'room' : 'table');
        const names = columns.map(({ name }) => placeLabel(type, name));
        const headerCells = columns.map(({ id, startsPair }, index) => (
          <TableCell key={id} scope="col" sx={pairStyle(startsPair)}>
            <bdi>{names[index]}</bdi>
          </TableCell>
        ));
        return (
          <Box key={division.id} sx={{ minWidth: 0 }}>
            {showDivisions && (
              <Typography component="h3" variant="h5" sx={{ mb: 1 }}>
                <bdi>{division.name}</bdi>
              </Typography>
            )}
            <ScheduleTable
              label={[t(kind), showDivisions && division.name].filter(Boolean).join(' · ')}
              minWidth={`${3.6 + columns.length * columnWidth(names)}rem`}
              sx={{
                '& thead th, & .repeated-header td': {
                  height: 40,
                  px: 0.25,
                  py: 0.5,
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  lineHeight: 1.25,
                  bgcolor: colors.surface,
                  overflowWrap: 'anywhere'
                },
                '& thead th:first-of-type': { width: '3.6rem' },
                '& td a': { fontSize: '0.8125rem' },
                '& .team-name': { display: 'none' },
                // Show names once every column has room for them.
                [`@container (min-width: ${5 + columns.length * 5.5}rem)`]: {
                  '& thead th': { fontSize: '0.9375rem' },
                  '& thead th:first-of-type': { width: '5rem' },
                  '& td a': { fontSize: '0.9375rem', px: 0.75 },
                  '& .team-name': {
                    display: '-webkit-box',
                    WebkitBoxOrient: 'vertical',
                    WebkitLineClamp: '2',
                    overflow: 'hidden',
                    fontSize: '0.8125rem',
                    overflowWrap: 'anywhere'
                  }
                }
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell scope="col">{t('time')}</TableCell>
                  {headerCells}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, index) => {
                  const group = groupLabel(row);
                  const startsGroup = !!group && (!index || group !== groupLabel(rows[index - 1]));
                  if (startsGroup) stripe = 0;
                  return (
                    <Fragment key={row.id}>
                      {startsGroup && (
                        <TableRow>
                          <TableCell
                            component="th"
                            scope="rowgroup"
                            colSpan={columns.length + 1}
                            sx={{ '&&': { bgcolor: colors.homeIntro, textAlign: 'start' } }}
                          >
                            <Typography
                              component="span"
                              sx={{
                                position: 'sticky',
                                insetInlineStart: 0,
                                display: 'inline-block',
                                px: 1,
                                py: 0.75,
                                fontWeight: 600
                              }}
                            >
                              {group}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                      {startsGroup && index > 0 && (
                        <TableRow className="repeated-header" aria-hidden>
                          <TableCell sx={{ position: 'sticky', insetInlineStart: 0, zIndex: 1 }} />
                          {columns.map(({ id, startsPair }, column) => (
                            <TableCell key={id} sx={pairStyle(startsPair)}>
                              <bdi>{names[column]}</bdi>
                            </TableCell>
                          ))}
                        </TableRow>
                      )}
                      <TableRow id={`slot-${row.id}`} sx={{ bgcolor: rowColor(stripe++) }}>
                        <TableCell component="th" scope="row">
                          <Typography
                            component="time"
                            dir="ltr"
                            dateTime={new Date(row.time).toISOString()}
                            sx={{ display: 'block', fontWeight: 700, lineHeight: 1.3 }}
                          >
                            {clock.format(row.time)}
                          </Typography>
                          {row.match && (
                            <Typography
                              component="span"
                              color="text.secondary"
                              sx={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.3 }}
                            >
                              {t('matchNumber', { number: row.match.number })}
                            </Typography>
                          )}
                        </TableCell>
                        {columns.map(({ id, startsPair }) => {
                          const team = row.teams.get(id);
                          return team ? (
                            <TableCell key={id} sx={pairStyle(startsPair)}>
                              <TeamCell team={team} event={event} />
                            </TableCell>
                          ) : (
                            <TableCell
                              key={id}
                              aria-label={t('unassigned')}
                              sx={{ color: 'text.secondary', ...pairStyle(startsPair) }}
                            >
                              —
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    </Fragment>
                  );
                })}
              </TableBody>
            </ScheduleTable>
          </Box>
        );
      })}
    </Stack>
  );
}

// Fit the longest word of the column names, so that names wrap only between words.
function columnWidth(names: string[]) {
  const longest = Math.max(...names.flatMap(name => name.split(/\s+/)).map(word => word.length));
  return Math.min(6, Math.max(2.8, longest * 0.5 + 0.5));
}

function pairStyle(startsPair: boolean) {
  return startsPair ? { borderInlineStart: '1px solid', borderInlineStartColor: 'divider' } : {};
}
