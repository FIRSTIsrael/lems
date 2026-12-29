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
  stretch = false,
  linkComponent: Link = 'a'
}: {
  href: string;
  children: ReactNode;
  stretch?: boolean;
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
        '&:hover': { textDecoration: 'underline', textUnderlineOffset: '4px' },
        ...(stretch && {
          // Extend the native link to its positioned parent. Secondary links sit above it.
          '&::after': { content: '""', position: 'absolute', inset: 0 },
          '&:focus-visible': { outline: 'none' },
          '&:focus-visible::after': {
            outline: '3px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2
          }
        })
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
