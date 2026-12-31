'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Box,
  Divider,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { READINESS_STEPS, type ReadinessStep } from './readiness-steps';

const LegendItem: React.FC<{ marker: React.ReactNode; label: string; description: string }> = ({
  marker,
  label,
  description
}) => (
  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', py: 0.5 }}>
    <Box sx={{ display: 'flex', justifyContent: 'center', minWidth: 24, pt: 0.25 }}>{marker}</Box>
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.4 }}>
        {description}
      </Typography>
    </Box>
  </Stack>
);

export const StatusLegend: React.FC = () => {
  const t = useTranslations('pages.judging-status');
  const theme = useTheme();
  const direction = theme.direction;
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const side = direction === 'rtl' ? 'left' : 'right';
  // The RTL stylis plugin flips `right` to `left` in sx, so this lands under the button either way
  const arrow = {
    position: 'absolute',
    right: 9,
    width: 0,
    height: 0,
    borderLeft: '8px solid transparent',
    borderRight: '8px solid transparent'
  } as const;

  return (
    <>
      <Tooltip title={t('legend.title')}>
        <IconButton
          size="small"
          aria-label={t('legend.title')}
          onClick={event => setAnchorEl(event.currentTarget)}
          sx={{ bgcolor: 'background.default', boxShadow: 1, '&:hover': { boxShadow: 2 } }}
        >
          <InfoOutlinedIcon />
        </IconButton>
      </Tooltip>
      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: side }}
        transformOrigin={{ vertical: 'top', horizontal: side }}
        slotProps={{
          paper: {
            elevation: 8,
            sx: {
              borderRadius: 2,
              minWidth: 280,
              maxWidth: 340,
              mt: 1,
              border: `1px solid ${theme.palette.divider}`,
              overflow: 'visible'
            }
          }
        }}
      >
        <Box
          sx={{ ...arrow, bottom: '100%', borderBottom: `8px solid ${theme.palette.divider}` }}
        />
        <Box
          sx={{
            ...arrow,
            bottom: 'calc(100% - 1px)',
            borderBottom: `8px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.background.paper}`
          }}
        />
        <Box sx={{ p: 2.5, maxHeight: '70vh', overflowY: 'auto' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: 'text.primary' }}>
            {t('legend.title')}
          </Typography>

          <Stack spacing={1} divider={<Divider />}>
            {(Object.keys(READINESS_STEPS) as ReadinessStep[]).map(step => {
              const { color, Icon } = READINESS_STEPS[step];
              return (
                <LegendItem
                  key={step}
                  marker={<Icon fontSize="small" color={color} />}
                  label={t(`steps.${step}`)}
                  description={t(`legend.descriptions.${step}`)}
                />
              );
            })}
            <LegendItem
              marker={
                <Typography sx={{ fontWeight: 700, color: 'text.secondary', lineHeight: 1 }}>
                  —
                </Typography>
              }
              label={t('legend.empty')}
              description={t('legend.descriptions.empty')}
            />
          </Stack>
        </Box>
      </Popover>
    </>
  );
};
