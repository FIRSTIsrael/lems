'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button } from '@mui/material';
import type { CatalogEvent } from '../../../../lib/event-catalog';
import { EventCard } from '../../components/homepage/event-card';
import { PastEvent } from './past-event';

export function EventList({ items, past = false }: { items: CatalogEvent[]; past?: boolean }) {
  const t = useTranslations('pages.events');
  const locale = useLocale();
  const countries = new Intl.DisplayNames(locale, { type: 'region' });
  const [limit, setLimit] = useState(6);
  const Item = past ? PastEvent : EventCard;
  return (
    <>
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          ...(past
            ? { borderBottom: 1, borderColor: 'divider' }
            : {
                display: 'grid',
                gap: { xs: 2, md: 3 },
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 328px), 1fr))'
              })
        }}
      >
        {items.slice(0, limit).map(event => (
          <Item
            key={event.slug}
            event={event}
            country={/^[A-Z]{2}$/.test(event.region) ? countries.of(event.region) : event.region}
          />
        ))}
      </Box>
      {items.length > limit && (
        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button variant="outlined" color="inherit" onClick={() => setLimit(limit + 6)}>
            {t(past ? 'morePast' : 'more')}
          </Button>
        </Box>
      )}
    </>
  );
}
