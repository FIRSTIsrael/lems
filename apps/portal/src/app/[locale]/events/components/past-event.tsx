'use client';

import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import { eventPath } from '../../../../lib/links';
import type { CatalogEvent } from '../../../../lib/event-catalog';
import { EventDate } from '../../components/homepage/event-date';
import { EventInfo } from '../../components/homepage/event-info';
import { HomeLink } from '../../components/home-link';

export function PastEvent({ event, country }: { event: CatalogEvent; country?: string }) {
  const t = useTranslations('pages.index.home');
  const href = eventPath(event.slug);
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        position: 'relative',
        isolation: 'isolate',
        alignItems: 'center',
        gridTemplateColumns: 'minmax(0,1fr) auto',
        columnGap: 2,
        rowGap: 0.75,
        borderBlockStart: '1px solid',
        borderColor: 'divider',
        py: { xs: 1.5, sm: 2.5 },
        overflowWrap: 'anywhere',
        '@media (min-width:720px)': {
          gridTemplateColumns: 'minmax(0,1fr) minmax(0,25%) minmax(0,20%)',
          columnGap: 3
        }
      }}
    >
      <Box
        sx={{ gridColumn: { xs: '1 / -1' }, '@media (min-width:720px)': { gridColumn: 'auto' } }}
      >
        <Typography
          component="p"
          sx={{ fontWeight: 500, fontSize: { xs: '1.125rem', md: '1.25rem' } }}
        >
          <bdi>{event.name}</bdi>
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ mt: 0.25, fontSize: { xs: '0.9375rem', md: '1rem' } }}
        >
          <EventInfo event={event} country={country} />
        </Typography>
      </Box>
      <Typography component="span" sx={{ fontSize: { xs: '0.9375rem', md: '1rem' } }}>
        <EventDate event={event} />
      </Typography>
      <Box sx={{ justifySelf: 'end', maxWidth: '100%' }}>
        <HomeLink href={event.published ? `${href}?tab=1` : href} context={event.name} stretch>
          {t(event.published ? 'viewResults' : 'open')}
        </HomeLink>
      </Box>
    </Box>
  );
}
