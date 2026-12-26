'use client';

import { useTranslations } from 'next-intl';
import dayjs from 'dayjs';
import { Box, Chip, Divider, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import { TeamInfo } from '../../../components/team-info';
import { formatDuration, RoomState, RoomStatus, useJudgingStatus } from '../judging-status-context';
import { ReadinessSteps } from './readiness-steps';

export const ROOM_STATE_COLORS: Record<
  RoomState,
  'primary' | 'error' | 'info' | 'warning' | 'success' | 'default'
> = {
  'in-session': 'primary',
  overtime: 'error',
  waiting: 'info',
  late: 'warning',
  done: 'success',
  empty: 'default'
};

const paletteColor = (state: RoomState) => {
  const color = ROOM_STATE_COLORS[state];
  return color === 'default' ? 'grey.400' : `${color}.main`;
};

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
        <Stack spacing={1}>
          <TimerValue
            label={t(remaining >= 0 ? 'timer.remaining' : 'timer.overtime')}
            value={`${remaining < 0 ? '+' : ''}${formatDuration(remaining)}`}
            color={accent}
          />
          <LinearProgress
            variant="determinate"
            value={progress}
            color={state === 'overtime' ? 'error' : 'primary'}
            sx={{ height: 8, borderRadius: 4 }}
          />
          {current.startTime && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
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
            </Typography>
          )}
        </Stack>
      );
    }

    const untilStart = dayjs(current.scheduledTime).diff(now, 'second');
    return (
      <Stack spacing={1}>
        <TimerValue
          label={t(untilStart >= 0 ? 'timer.starts-in' : 'timer.late-by')}
          value={formatDuration(untilStart)}
          color={accent}
        />
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('scheduled-at', { time: dayjs(current.scheduledTime).format('HH:mm') })}
        </Typography>
      </Stack>
    );
  };

  return (
    <Paper
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderTop: '6px solid',
        borderColor: accent,
        overflow: 'hidden'
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 1.5, pb: 1 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('room', { name: room.name })}
        </Typography>
        <Chip
          size="small"
          label={t(`room-state.${state}`)}
          color={ROOM_STATE_COLORS[state]}
          sx={{ fontWeight: 700 }}
        />
      </Stack>

      <Stack spacing={2} sx={{ px: 2, pb: 2, flex: 1 }}>
        {current?.team ? (
          <>
            <TeamInfo team={current.team} size="md" />
            {renderTimer()}
            {current.status === 'not-started' && <ReadinessSteps session={current} />}
          </>
        ) : (
          <Stack
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'center', flex: 1, py: 3 }}
          >
            <TaskAltRoundedIcon
              sx={{ fontSize: 48, color: state === 'done' ? 'success.main' : 'text.disabled' }}
            />
            <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {t(state === 'done' ? 'all-done' : 'empty-state.no-sessions')}
            </Typography>
          </Stack>
        )}
      </Stack>

      {current && (
        <>
          <Divider />
          <Box sx={{ px: 2, py: 1.5, bgcolor: 'action.hover' }}>
            <Stack
              direction="row"
              sx={{ alignItems: 'center', justifyContent: 'space-between', mb: upNext ? 1 : 0 }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
              >
                {t('up-next')}
                {upNext && ` · ${dayjs(upNext.scheduledTime).format('HH:mm')}`}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('sessions-progress', { completed: completedCount, total: totalCount })}
              </Typography>
            </Stack>
            {upNext?.team ? (
              <Stack spacing={1}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                  #{upNext.team.number} {upNext.team.name}
                </Typography>
                <ReadinessSteps session={upNext} />
              </Stack>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                {t('no-more')}
              </Typography>
            )}
          </Box>
        </>
      )}
    </Paper>
  );
};

interface TimerValueProps {
  label: string;
  value: string;
  color: string;
}

const TimerValue: React.FC<TimerValueProps> = ({ label, value, color }) => (
  <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
      {label}
    </Typography>
    <Typography
      dir="ltr"
      sx={{
        fontFamily: 'monospace',
        fontWeight: 800,
        fontSize: '2.25rem',
        lineHeight: 1,
        color
      }}
    >
      {value}
    </Typography>
  </Stack>
);
