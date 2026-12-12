import type { ElementType, ReactNode } from 'react';
import { Container, Stack, Typography } from '@mui/material';
import { PortalFooter } from './portal-footer';
import { headerHeight } from './tokens';

interface DirectoryFrameProps {
  title: string;
  controls: ReactNode;
  children: ReactNode;
  linkComponent: ElementType;
}

export function DirectoryFrame({ title, controls, children, linkComponent }: DirectoryFrameProps) {
  return (
    <Stack
      sx={{
        minHeight: {
          xs: 'calc(100dvh - ' + headerHeight.xs + 'px)',
          md: 'calc(100dvh - ' + headerHeight.md + 'px)'
        }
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
      <PortalFooter linkComponent={linkComponent} />
    </Stack>
  );
}
