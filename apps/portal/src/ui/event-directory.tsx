'use client';

import { useState, type ElementType } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import type { Season } from '@lems/types/api/portal';
import { EventCard, EventDate, EventInfo } from './event-card';
import { groupByPeriod, type CatalogEvent } from './event-catalog';
import { Feedback } from './feedback';
import { HomeLink } from './home-link';
import { PortalFooter } from './portal-footer';
import { SeasonField } from './season-field';
import { headerHeight } from './tokens';

type SeasonOption = Pick<Season, 'slug' | 'name'>;

export interface EventDirectoryProps {
  linkComponent?: ElementType;
  season?: SeasonOption | null;
  seasons?: SeasonOption[];
  events?: CatalogEvent[];
  error?: boolean;
  onRetry: () => void;
  onSeasonChange: (slug: string) => void;
}

function PastEvent({
  event,
  country,
  linkComponent: Link
}: {
  event: CatalogEvent;
  country?: string;
  linkComponent: ElementType;
}) {
  const t = useTranslations('pages.index.home');
  const href = '/event/' + encodeURIComponent(event.slug);
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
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
          {event.published ? (
            <Box
              component={Link}
              href={href}
              sx={{
                display: 'inline-block',
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' }
              }}
            >
              <bdi>{event.name}</bdi>
            </Box>
          ) : (
            <bdi>{event.name}</bdi>
          )}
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
        <HomeLink
          linkComponent={Link}
          href={event.published ? href + '?tab=1' : href}
          context={event.name}
        >
          {t(event.published ? 'viewResults' : 'open')}
        </HomeLink>
      </Box>
    </Box>
  );
}

function EventList({
  items,
  past = false,
  linkComponent
}: {
  items: CatalogEvent[];
  past?: boolean;
  linkComponent: ElementType;
}) {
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
            linkComponent={linkComponent}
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

export function EventDirectory({
  linkComponent: Link = 'a',
  season,
  seasons = [],
  events,
  error,
  onRetry,
  onSeasonChange
}: EventDirectoryProps) {
  const t = useTranslations('pages');
  const fallbackTitle = useTranslations('layouts.main.app-bar')('events');
  const { today, upcoming, past } = groupByPeriod(events ?? []);
  const current = [...today, ...upcoming];
  const title = upcoming.length
    ? t('events.upcoming')
    : today.length
      ? t('events.today')
      : fallbackTitle;
  const noUpcoming = !error && !!events?.length && upcoming.length === 0;
  const chooseSeason = seasons.length > 1 || (!season && !!seasons.length && error);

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
            rowGap: chooseSeason ? 2 : 0,
            mb: { xs: 1.5, md: 3 },
            overflowWrap: 'anywhere'
          }}
        >
          <Typography variant="h1">{title}</Typography>
          {chooseSeason && (
            <SeasonField
              label={t('events.select-season')}
              seasons={seasons}
              value={season?.slug ?? ''}
              onChange={onSeasonChange}
            />
          )}
          {current.length > 2 && past.length > 0 && (
            <Button
              component="a"
              href="#past-events"
              color="inherit"
              endIcon={<ArrowDownward />}
              sx={{
                marginInlineStart: 'auto',
                px: 0,
                fontWeight: 400,
                fontSize: { xs: '0.9375rem', sm: '1rem' },
                '&:hover': {
                  textDecoration: 'underline',
                  bgcolor: 'transparent',
                  textUnderlineOffset: 4
                }
              }}
            >
              {t('events.jumpToPast')}
            </Button>
          )}
        </Stack>
        {error && (
          <Box sx={{ mb: 2 }}>
            <Feedback
              kind="error"
              message={t(events ? 'index.home.stale' : season ? 'events.error' : 'season.error')}
              action={{ label: t('season.retry'), onClick: onRetry }}
            />
          </Box>
        )}
        {!error &&
          !events?.length &&
          (events || season === null ? (
            <Feedback kind="empty" message={t(events ? 'index.home.empty' : 'season.empty')} />
          ) : (
            <Feedback kind="loading" message={t(season ? 'events.loading' : 'season.loading')} />
          ))}
        {current.length > 0 && <EventList items={current} linkComponent={Link} />}
        {noUpcoming && (
          <Typography
            role="status"
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mt: today.length ? 2 : 0 }}
          >
            <InfoOutlined color="primary" />
            {t('events.noUpcoming')}
          </Typography>
        )}
        {past.length > 0 && (
          <Box
            component="section"
            id="past-events"
            tabIndex={-1}
            aria-label={t('events.past')}
            sx={{ scrollMarginBlockStart: 24, '&:focus': { outline: 'none' } }}
          >
            <Typography
              variant="h2"
              sx={{ mt: { xs: 4, md: 6 }, mb: 2, fontSize: { xs: '1.375rem', md: '1.875rem' } }}
            >
              {t('events.past')}
            </Typography>
            <EventList items={past} past linkComponent={Link} />
          </Box>
        )}
      </Container>
      <PortalFooter linkComponent={Link} />
    </Stack>
  );
}
