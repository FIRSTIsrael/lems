'use client';

import { useTranslations } from 'next-intl';
import { TableCell, TableRow } from '@mui/material';
import { Link } from '../../../../../../i18n/navigation';
import type { ScheduleEntry } from '../../event-schedule-model';
import { teamHref } from '../../../../../../lib/links';
import { TeamNumber } from '../../../../components/team-identity';
import { colors } from '../../../../../../lib/tokens';
import { rowColor } from './schedule-table';

export interface PracticeRowProps {
  time: number;
  entry: Extract<ScheduleEntry, { kind: 'practice' }>;
  columns: number;
  index: number;
  clock: Intl.DateTimeFormat;
  now: number;
  event: { slug: string };
}

export function PracticeRow({ time, entry, columns, index, clock, now, event }: PracticeRowProps) {
  const t = useTranslations('eventSchedule');
  const until = t('until', { time: clock.format(entry.end) });
  return (
    <TableRow id={`slot-${entry.division.id}-${time}`} sx={{ bgcolor: rowColor(index) }}>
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
