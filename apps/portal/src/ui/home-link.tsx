import type { ElementType, ReactNode } from 'react';
import { Box, useTheme } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { visuallyHidden } from '@mui/utils';

export function HomeLink({
  href,
  context,
  children,
  linkComponent: Link = 'a'
}: {
  href: string;
  children: ReactNode;
  linkComponent?: ElementType;
  context?: string;
}) {
  const rtl = useTheme().direction === 'rtl';
  const Arrow = href.startsWith('https://') ? OpenInNew : rtl ? ArrowBack : ArrowForward;
  return (
    <Box
      component={Link}
      href={href}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        minHeight: 44,
        color: 'text.primary',
        fontSize: '1rem',
        fontWeight: 400,
        textDecoration: 'none',
        '&:hover': { textDecoration: 'underline', textUnderlineOffset: '4px' }
      }}
    >
      {children}
      {context && (
        <Box component="span" sx={visuallyHidden}>
          {' - ' + context}
        </Box>
      )}
      <Arrow sx={{ fontSize: 18, flexShrink: 0 }} />
    </Box>
  );
}
