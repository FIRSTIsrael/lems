'use client';

import type { ElementType } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Container, Stack } from '@mui/material';
import { HomeLink } from './home-link';
import { colors } from './tokens';

export function PortalFooter({ linkComponent: Link = 'a' }: { linkComponent?: ElementType }) {
  const t = useTranslations('pages.index.home');
  const ui = useTranslations('pages');
  const actions = useTranslations('layouts.main.app-bar');

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: colors.surface,
        flexShrink: 0,
        pb: 'env(safe-area-inset-bottom)'
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          columnGap: 3,
          py: { xs: 0.25, md: 1.25 },
          '@media(max-width:767px)': {
            display: 'grid',
            gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
            columnGap: 1,
            '& > div': { display: 'contents' },
            '& a': { gap: 0.5, lineHeight: 1.3 }
          },
          '& a': { fontSize: { xs: '0.9375rem', md: '1rem' } }
        }}
      >
        <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 3 }}>
          <HomeLink linkComponent={Link} href="/tools/scorer">
            {actions('scorer')}
          </HomeLink>
          <HomeLink linkComponent={Link} href="/tools/rubrics">
            {actions('rubrics')}
          </HomeLink>
        </Stack>
        <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 3 }}>
          <HomeLink href={ui('index.resources.fll-website-link')}>{t('resources')}</HomeLink>
          <HomeLink href="https://github.com/FIRSTIsrael/lems">{t('source')}</HomeLink>
        </Stack>
      </Container>
    </Box>
  );
}
