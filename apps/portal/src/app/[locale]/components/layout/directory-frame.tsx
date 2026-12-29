import type { ReactNode } from 'react';
import { Container, Stack, Typography } from '@mui/material';
import { PortalFooter } from './portal-footer';
import { contentHeight } from '../../../../lib/tokens';

interface DirectoryFrameProps {
  title: string;
  controls: ReactNode;
  children: ReactNode;
}

export function DirectoryFrame({ title, controls, children }: DirectoryFrameProps) {
  return (
    <Stack
      sx={{
        minHeight: contentHeight
      }}
    >
      <Container maxWidth="lg" sx={{ flex: 1, pt: { xs: 3, md: 4 }, pb: { xs: 4, md: 7 } }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            flexWrap: 'wrap',
            columnGap: { xs: 1.5, sm: 3 },
            rowGap: { xs: 1.5, sm: 2 },
            mb: { xs: 1.5, md: 3 },
            overflowWrap: 'anywhere'
          }}
        >
          <Typography variant="h1">{title}</Typography>
          {controls}
        </Stack>
        {children}
      </Container>
      <PortalFooter />
    </Stack>
  );
}
