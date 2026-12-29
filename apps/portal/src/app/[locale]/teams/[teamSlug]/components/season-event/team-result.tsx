import { Box, Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { HomeLink } from '../../../../components/home-link';
import { eventPath, teamHref } from '../../../../../../lib/links';
import { colors } from '../../../../../../lib/tokens';
import type { SeasonResult } from '../../team-season';
import { EventDate, type SeasonLinks } from './season-event';
import { SeasonEventAwards } from './season-event-awards';
import { SeasonEventLocation } from './season-event-location';
import { SeasonEventScores } from './season-event-scores';

interface ResultProps extends SeasonLinks {
  item: SeasonResult;
  record: boolean;
  wide: boolean;
  featured: boolean;
}

export function TeamResult({ item, record, wide, featured, teamSlug }: ResultProps) {
  const { event, results } = item;
  const t = useTranslations('profile');
  const teamLink = results || event.hasTeamSchedule;
  const eventHref = eventPath(event.eventSlug);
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
          <SeasonEventLocation event={event} />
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
        <SeasonEventScores item={item} record={record} />
        {!!results?.awards.length && <SeasonEventAwards results={results} />}
      </Box>
      <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2.5, alignSelf: 'start' }}>
        {teamLink && (
          <HomeLink href={teamHref(teamSlug, { slug: event.eventSlug })} context={event.eventName}>
            {t(results ? 'results' : 'schedule')}
          </HomeLink>
        )}
        <HomeLink href={eventHref} context={event.eventName}>
          {t('details')}
        </HomeLink>
      </Stack>
    </Box>
  );
}
