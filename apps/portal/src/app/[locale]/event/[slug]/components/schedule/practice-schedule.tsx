'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { TABLE_SIDES } from '@lems/shared/utils/table-pairs';
import type { ScheduleSource, Slot } from '../../event-schedule-model';
import { ScheduleTable } from './schedule-table';
import { PracticeRow } from './practice-row';

interface PracticeScheduleProps {
  slots: Slot[];
  sources: ScheduleSource[];
  clock: Intl.DateTimeFormat;
  date?: Intl.DateTimeFormat;
  now: number;
  event: { slug: string };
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
        const minWidth = (columns + 1) * 3.5 + 'rem';
        return (
          <Box key={division.id} sx={{ flex: `1 1 max(21rem, ${minWidth})`, minWidth: 0 }}>
            {sources.length > 1 && (
              <Typography component="h3" variant="h6" sx={{ mb: 1 }}>
                <bdi>{division.name}</bdi>
              </Typography>
            )}
            <ScheduleTable
              label={[t('practice'), sources.length > 1 && division.name]
                .filter(Boolean)
                .join(' · ')}
              minWidth={minWidth}
              sx={{
                '& thead tr:first-of-type th:first-of-type': { width: 'clamp(3.5rem, 20%, 5rem)' },
                '& tbody th': { height: 36 },
                '& tbody td': { color: 'text.secondary', fontSize: '0.8125rem' },
                ...(paired && {
                  '& thead th[scope="colgroup"] + th, & thead tr + tr th:nth-child(2n+3), & tbody td:nth-of-type(2n+3)':
                    {
                      borderInlineStart: '1px solid',
                      borderColor: 'divider'
                    }
                }),
                '& tbody a': {
                  display: 'grid',
                  placeItems: 'center',
                  minHeight: 35,
                  fontSize: '0.875rem'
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
                    <PracticeRow
                      time={time}
                      entry={entry}
                      columns={columns}
                      index={i}
                      {...rowProps}
                    />
                  </Fragment>
                ))}
              </TableBody>
            </ScheduleTable>
          </Box>
        );
      })}
    </Box>
  );
}
