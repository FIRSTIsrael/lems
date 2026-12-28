'use client';

import { useTranslations } from 'next-intl';
import dayjs from 'dayjs';
import { Avatar, Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import { Flag } from '@lems/shared';
import { formatDuration, RoomState, RoomStatus, useJudgingStatus } from '../judging-status-context';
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
  done: 'success',
  empty: 'default'
};

/** Number of grid rows each card spans, so sections line up across cards via subgrid */
export const ROOM_CARD_ROWS = 4;

const paletteColor = (state: RoomState) => {
  const color = ROOM_STATE_COLORS[state];
  return color === 'default' ? 'grey.400' : `${color}.main`;
};

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

interface RoomCardProps {
  status: RoomStatus;
}

export const RoomCard: React.FC<RoomCardProps> = ({ status }) => {
  const t = useTranslations('pages.judging-status');
  const { now, sessionLength } = useJudgingStatus();
  const { room, state, current, upNext, completedCount, totalCount } = status;
  const accent = paletteColor(state);

  const renderTimer = () => {
    if (!current) return null;

    if (current.status === 'in-progress') {
      const elapsed = current.startTime ? now.diff(dayjs(current.startTime), 'second') : 0;
      const remaining = sessionLength - elapsed;
      const progress = sessionLength > 0 ? Math.min(100, (elapsed / sessionLength) * 100) : 0;

      return (
        <Stack spacing={1.25}>
          <TimerValue
            label={t(remaining >= 0 ? 'timer.remaining' : 'timer.overtime')}
            value={`${remaining < 0 ? '+' : ''}${formatDuration(remaining)}`}
            color={accent}
            caption={
              current.startTime && (
                <>
                  {t('started-at', { time: dayjs(current.startTime).format('HH:mm') })}
                  {!!current.startDelta && (
                    <Box
                      component="span"
                      sx={{
                        mx: 0.5,
                        fontWeight: 600,
                        color: current.startDelta > 60 ? 'error.main' : 'text.secondary'
                      }}
                    >
                      (
                      {t(current.startDelta > 0 ? 'delta-late' : 'delta-early', {
                        duration: formatDuration(current.startDelta)
                      })}
                      )
                    </Box>
                  )}
                </>
              )
            }
          />
          <LinearProgress
            variant="determinate"
            value={progress}
            color={state === 'overtime' ? 'error' : 'primary'}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Stack>
      );
    }

    const isLate = dayjs(current.scheduledTime).isBefore(now);
    return (
      <TimerValue
        label={isLate ? undefined : t('timer.starts-in')}
        value={
          <Countdown
            targetDate={dayjs(current.scheduledTime).toDate()}
            allowNegativeValues={isLate}
            variant="inherit"
            component="span"
          />
        }
        color={accent}
        caption={t('scheduled-at', { time: dayjs(current.scheduledTime).format('HH:mm') })}
      />
    );
  };

  return (
    <Paper
      sx={{
        gridRow: `span ${ROOM_CARD_ROWS}`,
        display: 'grid',
        gridTemplateRows: 'subgrid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        rowGap: 0,
        borderTop: '6px solid',
        borderColor: accent,
        overflow: 'hidden',
        minWidth: 0,
        containerType: 'inline-size'
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2.5, pt: 2, pb: 1.5 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, ...ellipsis }}>
          {t('room', { name: room.name })}
        </Typography>
        <Chip
          size="small"
          label={t(`room-state.${state}`)}
          color={ROOM_STATE_COLORS[state]}
          sx={{ fontWeight: 700, flexShrink: 0 }}
        />
      </Stack>

      {current?.team ? (
        <>
          <Box sx={{ px: 2.5, pb: 2 }}>
            <TeamHeader team={current.team} />
          </Box>
          <Stack spacing={2} sx={{ px: 2.5, pb: 2.5 }}>
            {renderTimer()}
            {current.status === 'not-started' && <ReadinessSteps session={current} />}
          </Stack>
        </>
      ) : (
        <Stack
          spacing={1}
          sx={{ gridRow: 'span 2', alignItems: 'center', justifyContent: 'center', py: 3 }}
        >
          <TaskAltRoundedIcon
            sx={{ fontSize: 48, color: state === 'done' ? 'success.main' : 'text.disabled' }}
          />
          <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {t(state === 'done' ? 'all-done' : 'empty-state.no-sessions')}
          </Typography>
        </Stack>
      )}

      <Box
        sx={{
          px: 2.5,
          py: 2,
          bgcolor: 'action.hover',
          borderTop: '1px solid',
          borderColor: 'divider',
          visibility: current ? 'visible' : 'hidden'
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
        >
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
          >
            {t('up-next')}
            {upNext && ` · ${dayjs(upNext.scheduledTime).format('HH:mm')}`}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', flexShrink: 0 }}>
            {t('sessions-progress', { completed: completedCount, total: totalCount })}
          </Typography>
        </Stack>
        {upNext?.team ? (
          <Stack spacing={1}>
            <Typography variant="body2" sx={{ fontWeight: 600, ...ellipsis }}>
              {upNext.team.name} #{upNext.team.number}
            </Typography>
            <ReadinessSteps session={upNext} />
          </Stack>
        ) : (
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            {t('no-more')}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

const TeamHeader: React.FC<{ team: NonNullable<JudgingSession['team']> }> = ({ team }) => {
  const name = `${team.name} #${team.number}`;
  const location = [team.affiliation, team.city].filter(Boolean).join(', ');

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
      <Avatar
        src={team.logoUrl ?? '/assets/default-avatar.svg'}
        sx={{ width: 48, height: 48, flexShrink: 0 }}
      />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="subtitle1" title={name} sx={{ fontWeight: 700, ...ellipsis }}>
          {name}
        </Typography>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
          {team.region && (
            <Box sx={{ display: 'inline-flex', flexShrink: 0 }}>
              <Flag region={team.region} size={14} />
            </Box>
          )}
          <Typography
            variant="body2"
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

interface TimerValueProps {
  label?: string;
  value: React.ReactNode;
  color: string;
  caption?: React.ReactNode;
}

const TimerValue: React.FC<TimerValueProps> = ({ label, value, color, caption }) => (
  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
    <Box sx={{ minWidth: 0, flexShrink: 0 }}>
      {label && (
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {label}
        </Typography>
      )}
      {caption && (
        <Typography
          variant={label ? 'caption' : 'body1'}
          component="div"
          sx={{ color: 'text.secondary', ...(!label && { fontWeight: 600 }) }}
        >
          {caption}
        </Typography>
      )}
    </Box>
    <Typography
      sx={{
        fontWeight: 800,
        fontSize: 'clamp(1.25rem, 8cqi, 2rem)',
        lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        color
      }}
    >
      <bdi dir="ltr">{value}</bdi>
    </Typography>
  </Stack>
);
