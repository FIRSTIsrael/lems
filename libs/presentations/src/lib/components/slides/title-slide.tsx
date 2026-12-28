'use client';

import React, { useContext } from 'react';
import { motion } from 'motion/react';
import { DeckContext } from '../deck';
import { FitText } from '../display';
import { Slide, SlideContext } from '../slide';
import { AwardPanel } from './award-panel';

const DESCRIPTION_DELAY_SECONDS = 1.5;

interface TitleSlideProps {
  primary: string;
  secondary?: React.ReactNode;
}

/** Fades its content in by itself, a moment after the slide is shown. */
const DelayedDescription: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSlideActive } = useContext(SlideContext);
  const { skipDelays } = useContext(DeckContext);
  const delay = skipDelays ? 0 : DESCRIPTION_DELAY_SECONDS;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isSlideActive ? 1 : 0 }}
      transition={isSlideActive ? { delay, duration: skipDelays ? 0 : 0.6 } : { duration: 0 }}
      style={{ height: '100%' }}
    >
      {children}
    </motion.div>
  );
};

export const TitleSlide: React.FC<TitleSlideProps> = ({ primary, secondary }) => (
  <Slide>
    {secondary ? (
      <AwardPanel title={primary}>
        <DelayedDescription>
          <FitText
            max={42}
            min={26}
            lines={7}
            sx={{ height: '100%', color: '#fff', lineHeight: 1.26 }}
          >
            {secondary}
          </FitText>
        </DelayedDescription>
      </AwardPanel>
    ) : (
      <AwardPanel>
        <FitText
          max={88}
          min={44}
          lines={2}
          sx={{
            height: '100%',
            color: '#fff',
            textAlign: 'center',
            lineHeight: 1.2
          }}
        >
          {primary}
        </FitText>
      </AwardPanel>
    )}
  </Slide>
);
