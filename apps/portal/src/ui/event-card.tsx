import type { ElementType } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { CatalogEvent } from './event-catalog';
import { colors } from './tokens';
import { HomeLink } from './home-link';

export function EventInfo({
  event,
  country,
  showEdition = true
}: {
  event: CatalogEvent;
  country?: string;
  showEdition?: boolean;
}) {
  const t = useTranslations('pages.index.home');
  const labels = useTranslations('pages.index.events');
  const edition = useTranslations('shared.edition');
  return (
    <>
      {(event.location || country) && (
        <>
          {event.location && <bdi>{event.location}</bdi>}
          {event.location && country && ', '}
          {country && <bdi>{country}</bdi>}
          {' · '}
        </>
      )}
      {t('teams', { count: event.teamsRegistered })}
      {!event.official && <> · {labels('unofficial-event')}</>}
      {showEdition && event.futureEdition && <> · {edition('future')}</>}
    </>
  );
}

export function EventDate({ event, compact = false }: { event: CatalogEvent; compact?: boolean }) {
  const locale = useLocale();
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  const format = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: compact ? undefined : 'numeric',
    timeZone: event.timezone
  });
  return <bdi>{format.formatRange(start, end)}</bdi>;
}

function EventWeekday({ event }: { event: CatalogEvent }) {
  const locale = useLocale();
  const format = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: event.timezone });
  return <bdi>{format.formatRange(new Date(event.startDate), new Date(event.endDate))}</bdi>;
}

export function EventCard({
  event,
  country,
  compact = false,
  linkComponent: Link = 'a'
}: {
  event: CatalogEvent;
  country?: string;
  compact?: boolean;
  linkComponent?: ElementType;
}) {
  const t = useTranslations('pages.index.home');
  const active = event.status === 'active';
  const results = event.status === 'past' && event.published;
  const status = active
    ? 'today'
    : event.status === 'upcoming'
      ? 'upcoming'
      : results
        ? 'results'
        : 'recent';
  const padding = compact ? { xs: 2, md: 2.5, lg: 4 } : { xs: 2, sm: 2.5 };
  const href = '/event/' + encodeURIComponent(event.slug);
  const primary = results ? href + '?tab=1' : href;
  return (
    <Box
      component="li"
      sx={{
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        overflowWrap: 'anywhere',
        ...(!compact && {
          position: 'relative',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          '&:hover': { borderColor: 'text.secondary' },
          '& a:first-of-type::after': { content: '""', position: 'absolute', inset: 0 }
        })
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: 1,
          flexWrap: 'wrap',
          bgcolor: active
            ? 'primary.main'
            : !compact && event.status === 'upcoming'
              ? colors.homeIntro
              : colors.surface,
          color: active ? 'common.white' : 'text.primary',
          px: padding,
          py: compact ? { xs: 0.5, md: 1.25 } : { xs: 1, md: 1.25 },
          fontSize: { xs: '0.9375rem', md: '1rem' }
        }}
      >
        <Box component="span" sx={{ fontWeight: compact ? 400 : 600 }}>
          {!compact && event.status === 'upcoming' ? <EventWeekday event={event} /> : t(status)}
        </Box>
        <EventDate event={event} compact={compact} />
      </Stack>
      <Stack
        sx={{
          flex: 1,
          px: padding,
          pt: compact ? { xs: 0.75, md: 2.5 } : { xs: 1.5, md: 2 },
          pb: compact ? { xs: 0.25, md: 1.5 } : { xs: 0.5, md: 1.25 }
        }}
      >
        <Typography
          component={compact ? 'h3' : 'h2'}
          sx={{
            fontSize: { xs: compact ? '1.25rem' : '1.375rem', md: '1.5rem' },
            fontWeight: compact ? 400 : 500,
            lineHeight: 1.3
          }}
        >
          <bdi>{event.name}</bdi>
        </Typography>
        <Box
          component="p"
          sx={{
            mt: compact ? { xs: 0.25, md: 1 } : 0.75,
            mb: compact ? { xs: 0, md: 2.75 } : { xs: 0.5, md: 1.5 },
            ...(compact && { '@media (max-height:820px)': { mb: { md: 1.25 } } }),
            color: 'text.secondary',
            textWrap: 'pretty',
            fontSize: { xs: '0.9375rem', md: '1rem' }
          }}
        >
          <EventInfo event={event} country={country} showEdition={!compact} />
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
