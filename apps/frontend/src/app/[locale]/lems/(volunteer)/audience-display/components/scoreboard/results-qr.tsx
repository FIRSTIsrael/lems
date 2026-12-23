'use client';

import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { FitText, Ltr, Panel } from '@lems/presentations';
import { useEvent } from '../../../components/event-context';

const PORTAL_HOST = 'fll-events.firstisrael.org.il';

export const ResultsQr = () => {
  const { eventSlug } = useEvent();
  const t = useTranslations('pages.audience-display.scoreboard');
  const link = `${PORTAL_HOST}/event/${eventSlug}`;

  return (
    <Panel name="qr" width={461} height={369} flipX sx={{ insetInlineStart: 1364, top: 155 }}>
      <Box sx={{ position: 'absolute', left: 141, top: 54, lineHeight: 0 }}>
        <QRCodeSVG
          value={`https://${link}`}
          size={181}
          bgColor="transparent"
          fgColor="#fff"
          marginSize={0}
        />
      </Box>
      <Box
        sx={{
          position: 'absolute',
          insetInline: 30,
          top: 256,
          color: '#fff',
          textAlign: 'center',
          lineHeight: 1.2
        }}
      >
        <FitText max={36} min={22} sx={{ height: 46 }}>
          {t('full-results')}
        </FitText>
        <FitText max={20} min={12} sx={{ height: 28 }}>
          <Ltr>{link}</Ltr>
        </FitText>
      </Box>
    </Panel>
  );
};
