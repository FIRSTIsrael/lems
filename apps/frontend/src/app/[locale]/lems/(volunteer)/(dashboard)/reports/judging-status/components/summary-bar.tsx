'use client';

import { useTranslations } from 'next-intl';
import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { Countdown } from '../../../../../../../../lib/time/countdown';
import { useJudgingStatus } from '../judging-status-context';

interface StatProps {
  label: string;
  value: React.ReactNode;
  color?: string;
  children?: React.ReactNode;
}

const Stat: React.FC<StatProps> = ({ label, value, color = 'text.primary', children }) => (
  <Stack spacing={0.75} sx={{ flex: '1 0 auto', minWidth: 110 }}>
    <Typography
      variant="caption"
      sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        fontWeight: 800,
        fontSize: '1.75rem',
        lineHeight: 1.1,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        color
      }}
    >
      <bdi dir="ltr">{value}</bdi>
    </Typography>
    {children}
  </Stack>
);

export const SummaryBar: React.FC = () => {
  const t = useTranslations('pages.judging-status.summary');
  const { rooms, summary, now } = useJudgingStatus();
  const { inSession, late, notArrived, completed, total, averageDelay } = summary;

  return (
    <Paper sx={{ px: { xs: 2.5, md: 3.5 }, py: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 5, rowGap: 3 }}>
        <Stat label={t('time')} value={now.format('HH:mm:ss')} />
        <Stat label={t('in-session')} value={`${inSession}/${rooms.length}`} color="primary.main" />
        <Stat label={t('late')} value={`${late}`} color={late > 0 ? 'error.main' : undefined} />
        <Stat
          label={t('not-arrived')}
          value={`${notArrived}`}
          color={notArrived > 0 ? 'error.main' : undefined}
        />
        <Stat
          label={t('average-delay')}
          value={
            averageDelay === null ? (
              '—'
            ) : (
              <Countdown
                targetDate={now.subtract(averageDelay, 'second').toDate()}
                allowNegativeValues
                variant="inherit"
                component="span"
              />
            )
          }
          color={averageDelay !== null && averageDelay > 120 ? 'error.main' : undefined}
        />
        <Stat label={t('completed')} value={`${completed}/${total}`} color="success.main">
          <LinearProgress
            variant="determinate"
            color="success"
            value={total > 0 ? (completed / total) * 100 : 0}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Stat>
      </Box>
    </Paper>
  );
};
