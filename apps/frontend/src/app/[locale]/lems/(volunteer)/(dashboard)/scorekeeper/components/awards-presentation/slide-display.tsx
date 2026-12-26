'use client';

import React from 'react';
import { Stack, Paper, Typography, useTheme } from '@mui/material';
import { Deck, DeckView } from '@lems/presentations';

interface SlideDisplayProps {
  label: string;
  initialState: DeckView;
  awardSlides: React.ReactNode[];
  skipDelays?: boolean;
  onFinalStepsChange?: (finalStepIndices: number[]) => void;
}

export const SlideDisplay: React.FC<SlideDisplayProps> = ({
  label,
  initialState,
  awardSlides,
  skipDelays,
  onFinalStepsChange
}) => {
  const theme = useTheme();

  return (
    <Stack
      spacing={1.5}
      sx={{
        flex: 1,
        minWidth: 0,
        maxWidth: '50%'
      }}
    >
      <Typography
        variant="subtitle1"
        sx={{
          textAlign: 'center',
          fontWeight: 600,
          color: 'text.secondary',
          fontSize: '0.875rem',
          letterSpacing: 0.5,
          textTransform: 'uppercase'
        }}
      >
        {label}
      </Typography>
      <Paper
        sx={{
          backgroundColor: '#000',
          borderRadius: 2,
          overflow: 'hidden',
          aspectRatio: '16/9',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.shadows[2],
          transition: 'box-shadow 0.3s ease'
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Deck
            initialState={initialState}
            enableReinitialize={true}
            skipDelays={skipDelays}
            onFinalStepsChange={onFinalStepsChange}
          >
            {awardSlides}
          </Deck>
        </div>
      </Paper>
    </Stack>
  );
};
