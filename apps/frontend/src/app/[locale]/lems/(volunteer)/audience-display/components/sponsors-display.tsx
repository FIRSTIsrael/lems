'use client';

import { Box } from '@mui/material';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'motion/react';
import { RichText } from '@lems/localization';
import { DISPLAY_COLORS, FitText, Scenery } from '@lems/presentations';
import { useRotatingIndex } from '../hooks/use-rotating-index';
import sponsorImages from '../../../../../../../public/assets/audience-display/sponsors';

const SPONSOR_DURATION_MS = 5000;

const sponsors = Object.values(sponsorImages);

export const SponsorsDisplay = () => {
  const t = useTranslations('pages.audience-display.sponsors');
  const index = useRotatingIndex(sponsors.length, SPONSOR_DURATION_MS);

  const heading = {
    height: 82,
    color: DISPLAY_COLORS.heading,
    textAlign: 'center',
    lineHeight: 1.2
  };

  return (
    <>
      <Scenery variant="low" />
      <Box sx={{ position: 'absolute', insetInlineStart: 243, top: 159, width: 1435 }}>
        <FitText max={66} min={40} sx={heading}>
          <RichText>{tags => t.rich('title', tags)}</RichText>
        </FitText>
        <FitText max={66} min={40} sx={heading}>
          {t('subtitle')}
        </FitText>
      </Box>
      <AnimatePresence initial={false}>
        {sponsors[index] && (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'absolute', left: 498, top: 446, width: 924, height: 240 }}
          >
            <Image src={sponsors[index]} alt="" fill style={{ objectFit: 'contain' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
