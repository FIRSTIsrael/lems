'use client';

import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';
import {
  DISPLAY_ASSETS,
  DISPLAY_COLORS,
  DISPLAY_FONT,
  FitText,
  Scenery
} from '@lems/presentations';
import { Minifigure } from './minifigure';
import { SupportersStrip } from './supporters-strip';

interface WelcomeDisplayProps {
  eventName: string;
  teamCount: number;
}

export const WelcomeDisplay: React.FC<WelcomeDisplayProps> = ({ eventName, teamCount }) => {
  const t = useTranslations('pages.audience-display.welcome');

  return (
    <>
      <Scenery variant="tall" />
      <Minifigure pose="welcome" sx={{ insetInlineStart: 361, top: -36 }} />
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: 733,
          top: 521,
          height: 97,
          minWidth: 173,
          p: '15.7px',
          pr: '28px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          borderRadius: '13px',
          bgcolor: DISPLAY_COLORS.pale,
          color: DISPLAY_COLORS.text,
          boxShadow: '0 18px 32px #00000026',
          fontFamily: DISPLAY_FONT,
          fontWeight: 700,
          lineHeight: 1.1
        }}
      >
        <Box
          sx={{
            width: 66,
            height: 66,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '13px',
            bgcolor: DISPLAY_COLORS.text
          }}
        >
          <img src={`${DISPLAY_ASSETS}/users-four.svg`} alt="" width={40} height={40} />
        </Box>
        <div>
          <Box sx={{ fontSize: 17 }}>{t('teams')}</Box>
          <Box sx={{ mt: '4px', fontSize: 30 }}>{teamCount}</Box>
        </div>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: 918,
          top: 249,
          width: 660,
          color: DISPLAY_COLORS.heading
        }}
      >
        <FitText max={37} min={24} sx={{ height: 46, lineHeight: 1.25 }}>
          {t('title')}
        </FitText>
        <FitText
          max={74}
          min={36}
          lines={3}
          sx={{ height: 270, mt: '6px', justifyContent: 'flex-start', lineHeight: 1.21 }}
        >
          {eventName}
        </FitText>
      </Box>
      <SupportersStrip />
    </>
  );
};
