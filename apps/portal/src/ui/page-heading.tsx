import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

export interface PageHeadingProps {
  title: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageHeading({ title, actions, children }: PageHeadingProps) {
  return (
    <Stack sx={{ gap: 2, mb: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          gap: 2,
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
      {children}
    </Stack>
  );
}
