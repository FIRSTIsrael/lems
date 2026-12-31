'use client';

import { useTranslations } from 'next-intl';
import { Stack, Typography } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HelpOutlinedIcon from '@mui/icons-material/HelpOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import PersonPinIcon from '@mui/icons-material/PersonPin';
import type { JudgingSession } from '../graphql';

export type ReadinessStep = 'in-session' | 'queued' | 'called' | 'missing' | 'not-arrived';

/** Icons match the field status report */
export const READINESS_STEPS = {
  'in-session': { color: 'success', Icon: CheckCircleIcon },
  queued: { color: 'success', Icon: PersonPinIcon },
  called: { color: 'info', Icon: HourglassEmptyIcon },
  missing: { color: 'disabled', Icon: HelpOutlinedIcon },
  'not-arrived': { color: 'error', Icon: BlockIcon }
} as const;

/** The furthest step a team reached: arrived -> called -> queued at the room -> being judged */
export const ReadinessSteps: React.FC<{ session: JudgingSession }> = ({ session }) => {
  const t = useTranslations('pages.judging-status.steps');
  const step: ReadinessStep | null =
    session.status === 'completed'
      ? null
      : session.status === 'in-progress'
        ? 'in-session'
        : !session.team?.arrived
          ? 'not-arrived'
          : session.queued
            ? 'queued'
            : session.called
              ? 'called'
              : 'missing';
  if (!step) return null;

  const { color, Icon } = READINESS_STEPS[step];
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0 }}>
      <Icon color={color} sx={{ fontSize: '1.5rem', flexShrink: 0 }} />
      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
        {t(step)}
      </Typography>
    </Stack>
  );
};
