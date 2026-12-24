'use client';

import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';
import { DISPLAY_ASSETS, DISPLAY_FONT } from '@lems/presentations';

const SUPPORTERS = [
  { file: 'first-horizontal.svg', name: 'FIRST' },
  { file: 'fllc-horizontal.svg', name: 'FIRST LEGO League Challenge' },
  { file: 'lego-education.svg', name: 'LEGO Education' },
  { file: 'lego-foundation.svg', name: 'LEGO Foundation' },
  { file: 'rockwell-automation.svg', name: 'Rockwell Automation' }
];

export const SupportersStrip = () => {
  const t = useTranslations('pages.audience-display');

  return (
    <Box sx={{ position: 'absolute', insetInline: 54, bottom: 20 }}>
      <Box
        sx={{
          mb: '16px',
          color: '#fff',
          fontFamily: DISPLAY_FONT,
          fontSize: 35,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          lineHeight: 1.25
        }}
      >
        {t('event-supporters')}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '24px' }}>
        {SUPPORTERS.map(({ file, name }) => (
          <Box
            key={file}
            sx={{ height: 92, p: '16px 28px', borderRadius: '24px', bgcolor: '#fff' }}
          >
            <img
              src={`${DISPLAY_ASSETS}/sponsors/${file}`}
              alt={name}
              style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
};
