import type { ElementType } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { EventSummary } from '@lems/types/api/portal';
import { colors } from './tokens';
import { HomeLink } from './home-link';

export type HomeEvent = Pick<
  EventSummary,
  | 'slug'
  | 'status'
  | 'name'
  | 'startDate'
  | 'endDate'
  | 'timezone'
  | 'location'
  | 'teamsRegistered'
  | 'published'
  | 'official'
>;

function featuredEvents(events: HomeEvent[]) {
  const chronological = (a: HomeEvent, b: HomeEvent) =>
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  const today = events.filter(e => e.status === 'active').sort(chronological);
  const upcoming = events.filter(e => e.status === 'upcoming').sort(chronological);
  const past = events
    .filter(e => e.status === 'past')
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
  // Prefer events at the venue today. Reserve a place for recent results when possible.
  const remaining = Math.max(0, 3 - today.length);
  const reserve = past.length && remaining > 1 ? 1 : 0;
  return [...today, ...upcoming.slice(0, remaining - reserve), ...past].slice(0, 3);
}

function EventPanel({
  event,
  linkComponent: Link
}: {
  event: HomeEvent;
  linkComponent: ElementType;
}) {
  const locale = useLocale();
  const t = useTranslations('pages.index.home');
  const labels = useTranslations('pages.index.events');
  const active = event.status === 'active';
  const results = event.status === 'past' && event.published;
  const status = active
    ? 'today'
    : event.status === 'upcoming'
      ? 'upcoming'
      : results
        ? 'results'
        : 'recent';
  const format = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    timeZone: event.timezone
  });
  const date = format.formatRange(new Date(event.startDate), new Date(event.endDate));
  const href = '/event/' + encodeURIComponent(event.slug);
  const primary = results ? href + '?tab=1' : href;
  return (
    <Box
      component="li"
      sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', overflowWrap: 'anywhere' }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
          bgcolor: active ? 'primary.main' : colors.surface,
          color: active ? 'common.white' : 'text.primary',
          px: { xs: 2, md: 2.5, lg: 4 },
          py: { xs: 0.5, md: 1.25 },
          fontSize: { xs: '0.9375rem', md: '1rem' }
        }}
      >
        <span>{t(status)}</span>
        <bdi>{date}</bdi>
      </Stack>
      <Stack
        sx={{
          flex: 1,
          px: { xs: 2, md: 2.5, lg: 4 },
          pt: { xs: 0.75, md: 2.5 },
          pb: { xs: 0.25, md: 1.5 }
        }}
      >
        <Typography
          component="h3"
          sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 400, lineHeight: 1.3 }}
        >
          <bdi>{event.name}</bdi>
        </Typography>
        <Box
          component="p"
          sx={{
            mt: { xs: 0.25, md: 1 },
            mb: { xs: 0, md: 2.75 },
            '@media (max-height:820px)': { mb: { md: 1.25 } },
            color: 'text.secondary',
            fontSize: { xs: '0.9375rem', md: '1rem' }
          }}
        >
          {event.location && (
            <>
              <bdi>{event.location}</bdi>
              {' · '}
            </>
          )}
          {t('teams', { count: event.teamsRegistered })}
          {!event.official && <> · {labels('unofficial-event')}</>}
        </Box>
        <Stack
          direction="row"
          sx={{
            mt: 'auto',
            alignItems: 'center',
            columnGap: { xs: 1.5, md: 2.5 },
            flexWrap: 'wrap'
          }}
        >
          <HomeLink linkComponent={Link} href={primary} context={event.name}>
            {t(results ? 'viewResults' : 'open')}
          </HomeLink>
          {active && (
            <Button
              component={Link}
              href={href + '?tab=1'}
              aria-label={t('scoreboard') + ' - ' + event.name}
              sx={{
                p: 0,
                fontSize: '1rem',
                fontWeight: 500,
                '&:hover': { textDecoration: 'underline', bgcolor: 'transparent' }
              }}
            >
              {t('scoreboard')}
            </Button>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}

export function HomeEvents({
  events,
  linkComponent
}: {
  events: HomeEvent[];
  linkComponent: ElementType;
}) {
  const items = featuredEvents(events);
  const t = useTranslations('pages.index.home');
  if (!items.length) return <Typography>{t('empty')}</Typography>;
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        '& > li + li': {
          borderBlockStart: '1px solid',
          borderColor: 'divider'
        },
        '@media (min-width:768px)': {
          gridTemplateColumns: 'repeat(' + items.length + ',minmax(0,1fr))',
          '& > li + li': {
            borderBlockStart: 0,
            borderInlineStart: '1px solid',
            borderColor: 'divider'
          }
        }
      }}
    >
      {items.map(event => (
        <EventPanel key={event.slug} event={event} linkComponent={linkComponent} />
      ))}
    </Box>
  );
}
