'use client';

import React from 'react';
import { Stack, Paper, Typography, useTheme } from '@mui/material';
import { Deck, DeckRef, DeckView } from '@lems/presentations';

interface SlideDisplayProps {
  label: string;
  deckRef: React.RefObject<DeckRef>;
  initialState: DeckView;
  awardSlides: React.ReactNode[];
  skipDelays?: boolean;
}

export const SlideDisplay: React.FC<SlideDisplayProps> = ({
  label,
  deckRef,
  initialState,
  awardSlides,
  skipDelays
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
            ref={deckRef}
            initialState={initialState}
            enableReinitialize={true}
            skipDelays={skipDelays}
          >
            {awardSlides}
          </Deck>
        </div>
      </Paper>
    </Stack>
  );
};
