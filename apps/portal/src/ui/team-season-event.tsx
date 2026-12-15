import type { ElementType } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import { useLocale, useTranslations } from 'next-intl';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import type { TeamEventResult } from '@lems/types/api/portal';
import { HomeLink } from './home-link';
import { teamHref } from './portal-search-targets';
import { colors } from './tokens';
import type { SeasonResult } from './team-season';

export interface SeasonLinks {
  teamSlug: string;
  linkComponent: ElementType;
}

function EventDate({ event }: { event: TeamEventResult }) {
  const locale = useLocale();
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: event.timezone
  });
  const start = new Date(event.eventDate);
  return (
    <time dateTime={start.toISOString()}>
      <bdi>{date.formatRange(start, new Date(event.endDate))}</bdi>
    </time>
  );
}

function Location({ event }: { event: TeamEventResult }) {
  const t = useTranslations();
  return (
    <>
      {event.location && <bdi>{event.location}</bdi>}
      {event.divisionName && (
        <>
          {event.location && ' · '}
          {t('eventPage.division')} <bdi>{event.divisionName}</bdi>
        </>
      )}
      {!event.official && (
        <>
          {(event.location || event.divisionName) && ' · '}
          {t('pages.index.events.unofficial-event')}
        </>
      )}
    </>
  );
}

const linkStyle = {
  position: 'relative',
  overflowWrap: 'anywhere',
  '& a': { fontWeight: 500, color: 'primary.main' },
  '& a::after': { content: '""', position: 'absolute', inset: 0 },
  '&:hover a': { textDecoration: 'underline', textUnderlineOffset: 4 }
};

interface NextProps extends SeasonLinks {
  event: TeamEventResult;
  today: boolean;
  featured: boolean;
  wide: boolean;
}

export function SeasonEvent({ event, today, featured, wide, teamSlug, linkComponent }: NextProps) {
  const t = useTranslations();
  const href = event.hasTeamSchedule
    ? teamHref(teamSlug, { slug: event.eventSlug })
    : '/event/' + encodeURIComponent(event.eventSlug);
  const label = !event.hasTeamSchedule
    ? 'profile.details'
    : today
      ? 'teamSearch.schedule'
      : 'profile.schedule';
  return (
    <Stack
      component="li"
      sx={{
        ...linkStyle,
        ...(featured
          ? {
              bgcolor: colors.homeIntro,
              px: { xs: 2, sm: 3 },
              pt: { xs: 2, sm: 2.5 },
              pb: { xs: 1, sm: 1.5 },
              '& a': { color: 'text.primary', fontWeight: 600 }
            }
          : { pt: 2, pb: 1, borderBottom: 1, borderColor: 'divider' }),
        ...(wide && {
          flexDirection: { sm: 'row' },
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          columnGap: 3
        })
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'baseline',
            gap: 1,
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            fontSize: '0.9375rem',
            color: featured ? 'text.primary' : 'text.secondary'
          }}
        >
          {featured && <strong>{t(today ? 'profile.today' : 'profile.next')}</strong>}
          <EventDate event={event} />
        </Stack>
        <Typography
          component="h3"
          variant={featured ? 'h2' : 'h5'}
          sx={{
            mt: featured ? 1.25 : 0.5,
            mb: 0.5,
            fontWeight: featured ? 700 : 500
          }}
        >
          <bdi>{event.eventName}</bdi>
        </Typography>
        <Typography color="text.secondary">
          <Location event={event} />
        </Typography>
      </Box>
      <Box sx={{ mt: featured && !wide ? 1.25 : 0.25, flexShrink: 0, maxWidth: '100%' }}>
        <HomeLink linkComponent={linkComponent} context={event.eventName} href={href}>
          {t(label)}
        </HomeLink>
      </Box>
    </Stack>
  );
}

function Scores({ item, record }: { item: SeasonResult; record: boolean }) {
  const { results, rounds, score, strategy } = item;
  const locale = useLocale();
  const t = useTranslations();
  const labels = useTranslations('robot-game.headline-score');
  const points = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    minimumFractionDigits: strategy === 'average' ? 2 : 0
  });
  if (!results || (score == null && results.robotGameRank == null)) return null;
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: { xs: 1.5, sm: 2.5 },
        '& dl': { display: 'flex', flexWrap: 'wrap', m: 0, gap: { xs: 1.75, sm: 2.5 } },
        '& dt': { typography: 'body2', color: 'text.secondary' },
        '& dd': {
          m: 0,
          fontSize: '1.25rem',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.45
        }
      }}
    >
      <Box component="dl" sx={{ '& dd': { fontWeight: 600 } }}>
        {score != null && (
          <Box>
            <Box component="dt">
              {record
                ? t(strategy === 'max' ? 'profile.best' : 'profile.bestAverage')
                : labels(strategy)}
            </Box>
            <Box component="dd" sx={{ color: record ? 'primary.dark' : 'text.primary' }}>
              {points.format(score)}
            </Box>
          </Box>
        )}
        {results.robotGameRank != null && (
          <Box>
            <Box component="dt">{t('teamDay.rank')}</Box>
            <Box component="dd">{results.robotGameRank}</Box>
          </Box>
        )}
      </Box>
      {rounds.length > 0 && (
        <Box
          component="dl"
          sx={{
            borderInlineStart: { sm: '1px solid' },
            borderColor: { sm: 'divider' },
            paddingInlineStart: { sm: 2.5 }
          }}
        >
          {rounds.map(round => (
            <Box key={round.number}>
              <Box component="dt">{t('teamDay.round', { round: round.number })}</Box>
              <Box
                component="dd"
                sx={
                  strategy === 'max' && round.score === score
                    ? { color: 'primary.dark', fontWeight: 800 }
                    : undefined
                }
              >
                {round.score}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function Awards({ results }: { results: NonNullable<SeasonResult['results']> }) {
  const { getName } = useAwardTranslations(getEdition(results));
  const t = useTranslations('pages.team-in-event.awards');
  const profile = useTranslations('profile');
  const locale = useLocale();
  return (
    <Stack sx={{ gap: 0.5, mt: 1.25 }}>
      {results.awards.map(award => (
        <Stack
          direction="row"
          key={award.name + '-' + award.place}
          sx={{ gap: 1, alignItems: 'center' }}
        >
          <EmojiEventsOutlined aria-hidden sx={{ fontSize: 21, color: 'primary.dark' }} />
          <Typography sx={{ fontWeight: 500 }}>
            {award.name === 'advancement' || (locale === 'en' && award.name === 'judges-award')
              ? getName(award.name)
              : profile('award', { name: getName(award.name) })}
            {award.place != null && <> · {t('place', { place: award.place })}</>}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

interface ResultProps extends SeasonLinks {
  item: SeasonResult;
  record: boolean;
  wide: boolean;
  featured: boolean;
}

export function TeamResult({ item, record, wide, featured, teamSlug, linkComponent }: ResultProps) {
  const { event, results } = item;
  const t = useTranslations('profile');
  const teamLink = results || event.hasTeamSchedule;
  const eventHref = '/event/' + encodeURIComponent(event.eventSlug);
  return (
    <Box
      component="li"
      sx={{
        overflowWrap: 'anywhere',
        '& a': { fontWeight: 500, color: 'primary.main' },
        pt: { xs: 2, sm: 2.5 },
        pb: { xs: 1, sm: 1.5, md: wide ? 2.5 : 1.5 },
        ...(featured
          ? { bgcolor: colors.homeIntro, px: { xs: 2, sm: 3 } }
          : { borderBottom: 1, borderColor: 'divider' }),
        ...(wide && {
          display: { md: 'grid' },
          gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)',
          columnGap: 3,
          alignItems: 'center'
        })
      }}
    >
      <Box sx={{ alignSelf: 'end' }}>
        <Typography variant="h4" component="h3" sx={{ fontWeight: 600 }}>
          <bdi>{event.eventName}</bdi>
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: '0.9375rem', mt: 0.25 }}>
          <EventDate event={event} />
          {(event.location || event.divisionName || !event.official) && ' · '}
          <Location event={event} />
        </Typography>
      </Box>
      <Box
        sx={{
          mt: { xs: 1.5, md: wide ? 0 : 1.5 },
          gridColumn: 2,
          gridRow: '1 / span 2'
        }}
      >
        {!event.published && <Typography color="text.secondary">{t('unpublished')}</Typography>}
        <Scores item={item} record={record} />
        {!!results?.awards.length && <Awards results={results} />}
      </Box>
      <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2.5, alignSelf: 'start' }}>
        {teamLink && (
          <HomeLink
            href={teamHref(teamSlug, { slug: event.eventSlug })}
            linkComponent={linkComponent}
            context={event.eventName}
          >
            {t(results ? 'results' : 'schedule')}
          </HomeLink>
        )}
        <HomeLink href={eventHref} linkComponent={linkComponent} context={event.eventName}>
          {t('details')}
        </HomeLink>
      </Stack>
    </Box>
  );
}
