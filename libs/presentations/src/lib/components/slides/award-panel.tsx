'use client';

import React from 'react';
import { Box } from '@mui/material';
import { DISPLAY_COLORS, FitText, Panel } from '../display';

interface AwardPanelProps {
  title?: React.ReactNode;
  children?: React.ReactNode;
}

/** The two stacked green shapes shared by all full screen awards slides. */
export const AwardPanel: React.FC<AwardPanelProps> = ({ title, children }) => (
  <>
    <Panel
      name="award-back"
      width={1157}
      height={506}
      flipX
      sx={{ insetInlineStart: 381, top: 232 }}
    />
    <Panel
      name="award-front"
      width={1157}
      height={368}
      flipX
      sx={{ insetInlineStart: 381.5, top: 383 }}
    />
    <FitText
      max={50}
      min={32}
      sx={{
        position: 'absolute',
        insetInlineStart: 448,
        top: 286,
        width: 1000,
        height: 76,
        color: DISPLAY_COLORS.text,
        lineHeight: 1.25
      }}
    >
      {title}
    </FitText>
    <Box sx={{ position: 'absolute', insetInlineStart: 463, top: 432, width: 995, height: 290 }}>
      {children}
    </Box>
  </>
);
