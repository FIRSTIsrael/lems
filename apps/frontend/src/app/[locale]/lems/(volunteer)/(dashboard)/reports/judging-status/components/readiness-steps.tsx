'use client';

import { useTranslations } from 'next-intl';
import { Chip, Stack } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import type { JudgingSession } from '../graphql';

interface ReadinessStepsProps {
  session: JudgingSession;
}

export const NotArrivedChip: React.FC = () => {
  const t = useTranslations('pages.judging-status.steps');
  return (
    <Chip
      size="small"
      icon={<WarningAmberRoundedIcon />}
      label={t('not-arrived')}
      color="warning"
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
};

/**
 * The lead queuer flow for a single team: arrived at the venue -> called -> queued at the room
 */
export const ReadinessSteps: React.FC<ReadinessStepsProps> = ({ session }) => {
  const t = useTranslations('pages.judging-status.steps');
  const arrived = !!session.team?.arrived;

  const steps = [
    { key: 'called', done: session.called || session.queued },
    { key: 'queued', done: session.queued }
  ];

  return (
    <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {!arrived && <NotArrivedChip />}
      {arrived &&
        steps.map(step => (
          <Chip
            key={step.key}
            size="small"
            icon={step.done ? <CheckCircleRoundedIcon /> : <RadioButtonUncheckedRoundedIcon />}
            label={t(step.key)}
            color={step.done ? 'success' : 'default'}
            variant={step.done ? 'filled' : 'outlined'}
            sx={{ fontWeight: 600, ...(!step.done && { color: 'text.disabled' }) }}
          />
        ))}
    </Stack>
  );
};
