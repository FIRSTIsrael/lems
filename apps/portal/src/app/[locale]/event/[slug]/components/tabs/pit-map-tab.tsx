'use client';

import { useTranslations } from 'next-intl';
import { Typography, Paper, Box, Button } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';
import { useDivision } from '../division-data-context';

export const PitMapTab: React.FC = () => {
  const t = useTranslations('pages.event.pit-map');
  const division = useDivision();

  if (!division.pitMapUrl) return null;

  return (
    <Paper sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2
        }}
      >
        <Typography variant="h2">{t('title')}</Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<OpenInNew />}
          href={division.pitMapUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('open-full-size')}
        </Button>
      </Box>
      <Box sx={{ textAlign: 'center' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={division.pitMapUrl}
          alt={t('title')}
          style={{ maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
        />
      </Box>
    </Paper>
  );
};
