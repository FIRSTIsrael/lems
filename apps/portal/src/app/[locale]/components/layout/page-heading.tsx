import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface PageHeadingProps {
  title: ReactNode;
  actions?: ReactNode;
}

export function PageHeading({ title, actions }: PageHeadingProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        gap: 2,
        mb: 3,
        alignItems: { sm: 'center' },
        flexWrap: 'wrap',
        justifyContent: 'space-between'
      }}
    >
      <Typography variant="h1" component="h1" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      {actions && <Box sx={{ maxWidth: '100%' }}>{actions}</Box>}
    </Stack>
  );
}
