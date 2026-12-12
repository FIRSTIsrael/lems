import type { ReactNode } from 'react';
import { Container } from '@mui/material';

export interface PageContainerProps {
  children: ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl';
}

export function PageContainer({ children, maxWidth = 'lg' }: PageContainerProps) {
  return (
    <Container maxWidth={maxWidth} sx={{ py: { xs: 3, sm: 4 } }}>
      {children}
    </Container>
  );
}
