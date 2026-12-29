import { Box, Stack, Typography } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import type { TeamEventResult } from '@lems/types/api/portal';
import { dateFormat } from '../../../../../../lib/date-format';
import { HomeLink } from '../../../../components/home-link';
import { eventPath, teamHref } from '../../../../../../lib/links';
import { colors } from '../../../../../../lib/tokens';
import { SeasonEventLocation } from './season-event-location';

export interface SeasonLinks {
  teamSlug: string;
}

export function EventDate({ event }: { event: TeamEventResult }) {
  const locale = useLocale();
  const date = dateFormat(locale, event.timezone);
  const start = new Date(event.eventDate);
  return (
    <time dateTime={start.toISOString()}>
      <bdi>{date.formatRange(start, new Date(event.endDate))}</bdi>
    </time>
  );
}

const linkStyle = {
  position: 'relative',
  overflowWrap: 'anywhere',
  '& a': { fontWeight: 500, color: 'primary.main' },
  '&:hover a': { textDecoration: 'underline', textUnderlineOffset: 4 }
};

interface NextProps extends SeasonLinks {
  event: TeamEventResult;
  today: boolean;
  featured: boolean;
  wide: boolean;
}

export function SeasonEvent({ event, today, featured, wide, teamSlug }: NextProps) {
  const t = useTranslations();
  const href = event.hasTeamSchedule
    ? teamHref(teamSlug, { slug: event.eventSlug })
    : eventPath(event.eventSlug);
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
          <SeasonEventLocation event={event} />
        </Typography>
      </Box>
      <Box sx={{ mt: featured && !wide ? 1.25 : 0.25, flexShrink: 0, maxWidth: '100%' }}>
        <HomeLink context={event.eventName} href={href} stretch>
          {t(label)}
        </HomeLink>
      </Box>
    </Stack>
  );
}
