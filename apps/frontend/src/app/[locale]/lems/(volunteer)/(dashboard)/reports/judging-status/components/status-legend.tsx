'use client';

import { useTranslations } from 'next-intl';
import { Typography, Stack, Popover, Box, useTheme, Divider, Chip } from '@mui/material';
import type { RoomState } from '../judging-status-context';
import { ROOM_STATE_COLORS } from './room-card';
import { NotArrivedChip } from './readiness-steps';

const ROOM_STATES: RoomState[] = ['waiting', 'late', 'in-session', 'overtime', 'done'];
const TEAM_STEPS = ['not-arrived', 'called', 'queued'] as const;

interface StatusLegendProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

export const StatusLegend: React.FC<StatusLegendProps> = ({ open, anchorEl, onClose }) => {
  const t = useTranslations('pages.judging-status');
  const theme = useTheme();
  const horizontal = theme.direction === 'rtl' ? 'left' : 'right';

  const renderSection = (
    title: string,
    items: readonly { key: string; chip: React.ReactNode; description: string }[]
  ) => (
    <Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}
      >
        {title}
      </Typography>
      <Stack spacing={1.25} sx={{ mt: 1 }}>
        {items.map(item => (
          <Stack key={item.key} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box sx={{ minWidth: 96 }}>{item.chip}</Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.4 }}>
              {item.description}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal }}
      transformOrigin={{ vertical: 'top', horizontal }}
      slotProps={{
        paper: {
          elevation: 8,
          sx: {
            borderRadius: 2,
            maxWidth: 380,
            mt: 1,
            border: `1px solid ${theme.palette.divider}`
          }
        }
      }}
    >
      <Stack spacing={2} divider={<Divider />} sx={{ p: 2.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {t('legend.title')}
        </Typography>
        {renderSection(
          t('legend.room-states'),
          ROOM_STATES.map(state => ({
            key: state,
            chip: (
              <Chip
                size="small"
                label={t(`room-state.${state}`)}
                color={ROOM_STATE_COLORS[state]}
                sx={{ fontWeight: 700 }}
              />
            ),
            description: t(`legend.descriptions.${state}`)
          }))
        )}
        {renderSection(
          t('legend.team-steps'),
          TEAM_STEPS.map(step => ({
            key: step,
            chip:
              step === 'not-arrived' ? (
                <NotArrivedChip />
              ) : (
                <Chip
                  size="small"
                  label={t(`steps.${step}`)}
                  color="success"
                  sx={{ fontWeight: 600 }}
                />
              ),
            description: t(`legend.descriptions.${step}`)
          }))
        )}
      </Stack>
    </Popover>
  );
};
