'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { TABLE_SIDES } from '@lems/shared/utils/table-pairs';
import { Link } from '../../../../../../i18n/navigation';
import type { ScheduleEntry, ScheduleSource, Slot } from '../../event-schedule-model';
import { teamHref } from '../../../../../../lib/links';
import { TeamNumber } from '../../../../components/team-identity';
import { colors } from '../../../../../../lib/tokens';

interface PracticeScheduleProps {
  slots: Slot[];
  sources: ScheduleSource[];
  clock: Intl.DateTimeFormat;
  date?: Intl.DateTimeFormat;
  now: number;
  event: { slug: string };
}

type PracticeRowProps = Pick<PracticeScheduleProps, 'clock' | 'now' | 'event'> & {
  time: number;
  entry: Extract<ScheduleEntry, { kind: 'practice' }>;
  columns: number;
};

function PracticeRow({ time, entry, columns, clock, now, event }: PracticeRowProps) {
  const t = useTranslations('eventSchedule');
  const until = t('until', { time: clock.format(entry.end) });
  return (
    <TableRow id={`slot-${entry.division.id}-${time}`}>
      <TableCell component="th" scope="row" title={until}>
        <time dir="ltr" dateTime={new Date(time).toISOString()}>
          {clock.format(time)}
        </time>
      </TableCell>
      {entry.blocked !== undefined ? (
        <TableCell colSpan={columns} sx={{ bgcolor: colors.surface }}>
          <bdi>{entry.blocked || t('unavailable')}</bdi> · {until}
        </TableCell>
      ) : (
        entry.pairs.flat().map(({ id, team }) => {
          if (!team) {
            return entry.end > now ? (
              <TableCell key={id}>{t('available')}</TableCell>
            ) : (
              <TableCell key={id} title={t('unassigned')} aria-label={t('unassigned')}>
                —
              </TableCell>
            );
          }
          return (
            <TableCell key={id}>
              <Link
                href={teamHref(team.slug, event)}
                title={team.name}
                aria-label={`#${team.number} ${team.name}`}
              >
                <TeamNumber number={team.number} />
              </Link>
            </TableCell>
          );
        })
      )}
    </TableRow>
  );
}

export function PracticeSchedule({ slots, sources, date, ...rowProps }: PracticeScheduleProps) {
  const t = useTranslations('eventSchedule');
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'start' }}>
      {sources.map(({ division, practice }) => {
        if (!practice) return null;
        const rows = slots.flatMap(({ time, entries }) => {
          const entry = entries.find(
            item => item.kind === 'practice' && item.division.id === division.id
          );
          return entry?.kind === 'practice' ? [{ time, entry }] : [];
        });
        if (!rows.length) return null;
        const tables = Array.from({ length: practice.config.tableCount }, (_, i) => i + 1);
        const paired = division.futureEdition;
        const sides = paired ? TABLE_SIDES.length : 1;
        const columns = tables.length * sides;
        // When all columns fit, keep the header below the event menu as the page scrolls.
        const minWidth = (columns + 1) * 3.5 + 'rem';
        return (
          <Box
            key={division.id}
            sx={{ flex: `1 1 max(21rem, ${minWidth})`, minWidth: 0, containerType: 'inline-size' }}
          >
            {sources.length > 1 && (
              <Typography component="h3" variant="h6" sx={{ mb: 1 }}>
                <bdi>{division.name}</bdi>
              </Typography>
            )}
            <Box
              sx={{
                overflowX: 'auto',
                [`@container (min-width: ${minWidth})`]: { overflow: 'visible' }
              }}
            >
              <Table
                size="small"
                aria-label={`${t('practice')} · ${division.name}`}
                sx={{
                  minWidth,
                  tableLayout: 'fixed',
                  borderCollapse: 'separate',
                  borderSpacing: 0,
                  fontVariantNumeric: 'tabular-nums',
                  '& th, & td': { p: 0, textAlign: 'center', borderColor: 'divider' },
                  '& thead': {
                    position: 'sticky',
                    top: 'var(--event-menu-height, 0px)',
                    zIndex: 2
                  },
                  '& thead th': { height: 32, fontWeight: 600, bgcolor: colors.surface },
                  '& tr > th[rowspan], & tbody th': {
                    width: 'clamp(3.5rem, 20%, 5rem)',
                    position: 'sticky',
                    insetInlineStart: 0,
                    zIndex: 1
                  },
                  '& tbody th': { bgcolor: 'background.paper', fontWeight: 600, height: 36 },
                  '& tbody td': { color: 'text.secondary', fontSize: '0.8125rem' },
                  ...(paired && {
                    '& thead th[scope="colgroup"] + th, & thead tr + tr th:nth-child(2n+3), & tbody td:nth-of-type(2n+3)':
                      {
                        borderInlineStart: '1px solid',
                        borderColor: 'divider'
                      }
                  }),
                  '& tbody tr:hover > *': { bgcolor: 'action.hover' },
                  '& tbody a': {
                    scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 4.5rem)',
                    display: 'grid',
                    placeItems: 'center',
                    minHeight: 35,
                    fontSize: '0.875rem',
                    color: 'primary.main',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                    '&:focus-visible': { outlineOffset: -3 }
                  }
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell scope="col" rowSpan={paired ? 2 : 1}>
                      {t('time')}
                    </TableCell>
                    {tables.map(number => (
                      <TableCell key={number} scope={paired ? 'colgroup' : 'col'} colSpan={sides}>
                        {t('table')} <bdi dir="ltr">{number}</bdi>
                      </TableCell>
                    ))}
                  </TableRow>
                  {paired && (
                    <TableRow>
                      {tables.map(number =>
                        TABLE_SIDES.map(side => (
                          <TableCell key={number + side} scope="col">
                            {side}
                          </TableCell>
                        ))
                      )}
                    </TableRow>
                  )}
                </TableHead>
                <TableBody>
                  {rows.map(({ time, entry }, i) => (
                    <Fragment key={time}>
                      {date && (!i || date.format(time) !== date.format(rows[i - 1].time)) && (
                        <TableRow>
                          <TableCell colSpan={columns + 1} sx={{ height: 36, fontWeight: 600 }}>
                            {date.format(time)}
                          </TableCell>
                        </TableRow>
                      )}
                      <PracticeRow time={time} entry={entry} columns={columns} {...rowProps} />
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
