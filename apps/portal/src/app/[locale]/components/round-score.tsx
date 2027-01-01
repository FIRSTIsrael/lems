import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { colors } from '../../../lib/tokens';

export function topScore(scores?: (number | null)[] | null) {
  const played = scores?.filter(score => score != null) ?? [];
  // A single score has nothing to stand out from.
  return played.length > 1 ? Math.max(...played) : undefined;
}

export function RoundScore({
  value,
  top,
  missing,
  format = String
}: {
  value?: number | null;
  top?: number;
  missing?: ReactNode;
  format?: (value: number) => string;
}) {
  if (value == null) return missing;
  const best = value === top;
  return (
    <Box
      component={best ? 'strong' : 'span'}
      dir="ltr"
      sx={{
        display: 'inline-block',
        minWidth: '2.75rem',
        px: 0.75,
        borderRadius: 1,
        textAlign: 'center',
        fontVariantNumeric: 'tabular-nums',
        ...(best && { fontWeight: 700, bgcolor: colors.best })
      }}
    >
      {format(value)}
    </Box>
  );
}
