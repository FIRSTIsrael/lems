'use client';

import { useTranslations } from 'next-intl';
import dayjs from 'dayjs';
import {
  Avatar,
  Box,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { Flag } from '@lems/shared';
import { formatDuration, RoomState, useJudgingStatus } from '../judging-status-context';
import type { Room } from '../graphql/types';
import type { JudgingSession } from '../graphql';
import { Countdown } from '../../../../../../../../lib/time/countdown';
import { ReadinessSteps } from './readiness-steps';

export const ROOM_STATE_COLORS: Record<
  RoomState,
  'primary' | 'error' | 'info' | 'warning' | 'success' | 'default'
> = {
  'in-session': 'primary',
  overtime: 'error',
  waiting: 'info',
  late: 'error',
  'not-arrived': 'warning',
  done: 'success',
  empty: 'default'
};

const paletteColor = (state: RoomState) => {
  const color = ROOM_STATE_COLORS[state];
  return color === 'default' ? 'grey.400' : `${color}.main`;
};

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

/** Fixed widths shared by both tables so their columns line up; the team column takes the rest */
const COLUMNS = [
  { key: 'room', width: '12%' },
  { key: 'session', width: 80 },
  { key: 'team', width: 'auto' },
  { key: 'status', width: 130 },
  { key: 'time', width: 210 },
  { key: 'readiness', width: 200 }
] as const;

export interface RoomsTableRow {
  room: Room;
  session: JudgingSession | null;
  state: RoomState;
}

interface RoomsTableProps {
  title: string;
  rows: RoomsTableRow[];
  /** Shown in place of the session when a room has nothing to display */
  emptyLabel: (row: RoomsTableRow) => string;
}

export const RoomsTable: React.FC<RoomsTableProps> = ({ title, rows, emptyLabel }) => {
  const t = useTranslations('pages.judging-status');

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Typography variant="h6" sx={{ fontWeight: 700, px: 2.5, py: 2 }}>
        {title}
      </Typography>
      <TableContainer>
        <Table size="small" sx={{ tableLayout: 'fixed', minWidth: 900 }}>
          <colgroup>
            {COLUMNS.map(({ key, width }) => (
              <col key={key} style={{ width }} />
            ))}
          </colgroup>
          <TableHead>
            <TableRow>
              {COLUMNS.map(({ key }) => (
                <TableCell key={key} sx={{ fontWeight: 700 }}>
                  {t(`columns.${key}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row => (
              <RoomsTableRowView key={row.room.id} row={row} emptyLabel={emptyLabel(row)} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

const RoomsTableRowView: React.FC<{ row: RoomsTableRow; emptyLabel: string }> = ({
  row,
  emptyLabel
}) => {
  const t = useTranslations('pages.judging-status');
  const { room, session, state } = row;

  return (
    <TableRow
      sx={{
        '& > td:first-of-type': {
          borderInlineStart: '6px solid',
          borderInlineStartColor: paletteColor(state)
        },
        ...(state === 'done' && { opacity: 0.6 })
      }}
    >
      <TableCell sx={{ fontWeight: 700, ...ellipsis }}>{room.name}</TableCell>
      {session?.team ? (
        <>
          <TableCell sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            #{session.number}
          </TableCell>
          <TableCell>
            <TeamCell team={session.team} />
          </TableCell>
          <TableCell>
            <Chip
              size="small"
              label={t(`room-state.${state}`)}
              color={ROOM_STATE_COLORS[state]}
              sx={{ fontWeight: 700, width: '100%', maxWidth: 110 }}
            />
          </TableCell>
          <TableCell>
            <TimeCell session={session} state={state} />
          </TableCell>
          <TableCell>
            {session.status === 'not-started' && session.team.arrived && (
              <ReadinessSteps session={session} />
            )}
          </TableCell>
        </>
      ) : (
        <TableCell colSpan={COLUMNS.length - 1} sx={{ color: 'text.secondary', fontWeight: 600 }}>
          {emptyLabel}
        </TableCell>
      )}
    </TableRow>
  );
};

const TeamCell: React.FC<{ team: NonNullable<JudgingSession['team']> }> = ({ team }) => {
  const name = `${team.name} #${team.number}`;
  const location = [team.affiliation, team.city].filter(Boolean).join(', ');

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
      <Avatar
        src={team.logoUrl ?? '/assets/default-avatar.svg'}
        sx={{ width: 36, height: 36, flexShrink: 0 }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" title={name} sx={{ fontWeight: 700, ...ellipsis }}>
          {name}
        </Typography>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
          {team.region && (
            <Box sx={{ display: 'inline-flex', flexShrink: 0 }}>
              <Flag region={team.region} size={12} />
            </Box>
          )}
          <Typography
            variant="caption"
            title={location}
            sx={{ color: 'text.secondary', ...ellipsis }}
          >
            {location}
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
};

const TimeCell: React.FC<{ session: JudgingSession; state: RoomState }> = ({ session, state }) => {
  const t = useTranslations('pages.judging-status');
  const { now, sessionLength } = useJudgingStatus();
  const color = paletteColor(state);

  if (session.status === 'completed') {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {session.startTime
          ? t('started-at', { time: dayjs(session.startTime).format('HH:mm') })
          : t('scheduled-at', { time: dayjs(session.scheduledTime).format('HH:mm') })}
      </Typography>
    );
  }

  if (session.status === 'in-progress') {
    const elapsed = session.startTime ? now.diff(dayjs(session.startTime), 'second') : 0;
    const remaining = sessionLength - elapsed;
    const progress = sessionLength > 0 ? Math.min(100, (elapsed / sessionLength) * 100) : 0;

    return (
      <Stack spacing={0.75}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
          <TimerValue color={color}>
            {`${remaining < 0 ? '+' : ''}${formatDuration(remaining)}`}
          </TimerValue>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t(remaining >= 0 ? 'timer.remaining' : 'timer.overtime')}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progress}
          color={state === 'overtime' ? 'error' : 'primary'}
          sx={{ height: 6, borderRadius: 3 }}
        />
        {session.startTime && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('started-at', { time: dayjs(session.startTime).format('HH:mm') })}
            {!!session.startDelta && (
              <Box
                component="span"
                sx={{
                  mx: 0.5,
                  fontWeight: 600,
                  color: session.startDelta > 60 ? 'error.main' : 'text.secondary'
                }}
              >
                (
                {t(session.startDelta > 0 ? 'delta-late' : 'delta-early', {
                  duration: formatDuration(session.startDelta)
                })}
                )
              </Box>
            )}
          </Typography>
        )}
      </Stack>
    );
  }

  const isLate = dayjs(session.scheduledTime).isBefore(now);
  // Don't count down past the scheduled time for a team that isn't here - it's not late, just absent
  if (state === 'not-arrived' && isLate) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {t('scheduled-at', { time: dayjs(session.scheduledTime).format('HH:mm') })}
      </Typography>
    );
  }

  return (
    <Stack spacing={0.25}>
      <TimerValue color={color}>
        <Countdown
          targetDate={dayjs(session.scheduledTime).toDate()}
          allowNegativeValues={isLate}
          variant="inherit"
          component="span"
        />
      </TimerValue>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {t('scheduled-at', { time: dayjs(session.scheduledTime).format('HH:mm') })}
      </Typography>
    </Stack>
  );
};

const TimerValue: React.FC<{ color: string; children: React.ReactNode }> = ({
  color,
  children
}) => (
  <Typography
    sx={{
      fontWeight: 800,
      fontSize: '1.25rem',
      lineHeight: 1,
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
      color
    }}
  >
    <bdi dir="ltr">{children}</bdi>
  </Typography>
);
