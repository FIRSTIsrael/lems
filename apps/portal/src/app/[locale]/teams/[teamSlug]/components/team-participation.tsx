'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { visuallyHidden } from '@mui/utils';
import type { TeamEventResult } from '@lems/types/api/portal';
import { Feedback } from '../../../components/feedback';
import { teamSeason } from '../team-season';
import { SeasonEvent, type SeasonLinks } from './season-event/season-event';
import { TeamResult } from './season-event/team-result';

const list = { listStyle: 'none', p: 0, m: 0 };

export function TeamParticipation({
  events,
  now,
  ...links
}: SeasonLinks & { events: TeamEventResult[]; now: Date }) {
  const t = useTranslations();
  const { next, past, best } = teamSeason(events, now);
  const [moreEvents, setMoreEvents] = useState(false);
  const [moreResults, setMoreResults] = useState(false);
  const split = !!next.length && !!past.length;
  const nextLimit = Math.max(split ? 2 : 3, next.filter(item => item.today).length);
  if (!events.length) return <Feedback kind="empty" message={t('profile.empty')} />;
  return (
    <Box
      sx={{
        display: 'grid',
        alignItems: 'start',
        gap: { xs: 2.5, md: 3 },
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          md: split ? 'minmax(0,1fr) minmax(0,1.6fr)' : 'minmax(0,1fr)'
        }
      }}
    >
      {!!next.length && (
        <Box component="section">
          <Typography component="h2" sx={visuallyHidden}>
            {t('profile.events')}
          </Typography>
          <Box component="ul" sx={list}>
            {next.slice(0, moreEvents ? next.length : nextLimit).map(({ event, today }, index) => (
              <SeasonEvent
                key={event.eventSlug}
                {...links}
                event={event}
                today={today}
                featured={index === 0 || today}
                wide={!split}
              />
            ))}
          </Box>
          {next.length > nextLimit && !moreEvents && (
            <Button onClick={() => setMoreEvents(true)} endIcon={<ExpandMore />} sx={{ mt: 0.5 }}>
              {t('pages.events.more')} ({next.length - nextLimit})
            </Button>
          )}
        </Box>
      )}
      {!!past.length && (
        <Box component="section">
          <Typography
            component="h2"
            variant="h4"
            sx={{
              pb: 1.5,
              fontWeight: 600,
              ...(split && { borderBottom: 1, borderColor: 'text.primary' })
            }}
          >
            {t('profile.seasonResults')}
          </Typography>
          <Box component="ul" sx={list}>
            {past.slice(0, moreResults ? past.length : 3).map((item, index) => (
              <TeamResult
                key={item.event.eventSlug}
                {...links}
                item={item}
                record={best != null && item.event.official && best === item.score}
                wide={!split}
                featured={!split && index === 0}
              />
            ))}
          </Box>
          {past.length > 3 && !moreResults && (
            <Button onClick={() => setMoreResults(true)} endIcon={<ExpandMore />} sx={{ mt: 0.5 }}>
              {t('profile.moreResults')} ({past.length - 3})
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}
