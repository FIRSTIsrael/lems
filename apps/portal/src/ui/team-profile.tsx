'use client';

import { useState, type ElementType, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Container, Stack, Typography, useTheme } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { visuallyHidden } from '@mui/utils';
import type { Season, TeamEventResult, TeamSummary } from '@lems/types/api/portal';
import { CopyLink } from './copy-link';
import { Feedback } from './feedback';
import { PageContainer } from './page-container';
import { PageHeading } from './page-heading';
import { PortalFooter } from './portal-footer';
import { SeasonField } from './season-field';
import { TeamIdentity } from './team-identity';
import { teamSeason } from './team-season';
import { SeasonEvent, TeamResult, type SeasonLinks } from './team-season-event';
import { headerHeight } from './tokens';

export interface TeamProfileProps {
  team: TeamSummary;
  seasons: Season[];
  season?: Season;
  events?: TeamEventResult[];
  now: Date;
  onSeasonChange: (slug: string) => void;
  onRetry: () => void;
  error?: boolean;
  directoryHref: string;
  flag?: ReactNode;
  linkComponent?: ElementType;
}

const list = { listStyle: 'none', p: 0, m: 0 };

function Participation({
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

export function TeamProfile({
  team,
  seasons,
  season,
  events,
  now,
  onSeasonChange,
  onRetry,
  error,
  directoryHref,
  flag,
  linkComponent: Link = 'a'
}: TeamProfileProps) {
  const t = useTranslations();
  const locale = useLocale();
  const Back = useTheme().direction === 'rtl' ? ChevronRight : ChevronLeft;
  const country = /^[a-z]{2}$/i.test(team.region)
    ? new Intl.DisplayNames(locale, { type: 'region' }).of(team.region)
    : team.region;
  return (
    <Stack
      sx={{
        minHeight: {
          xs: 'calc(100dvh - ' + headerHeight.xs + 'px)',
          md: 'calc(100dvh - ' + headerHeight.md + 'px)'
        }
      }}
    >
      <Box sx={{ bgcolor: 'primary.main', color: 'common.white' }}>
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            minHeight: 48,
            '& :focus-visible': { outline: '2px solid white', outlineOffset: -2 }
          }}
        >
          <Box
            component={Link}
            href={directoryHref}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              minHeight: 44,
              py: 0.5,
              color: 'inherit',
              fontWeight: 500,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            <Back sx={{ marginInlineStart: -0.5 }} />
            {t('pages.team.not-found.back-to-teams')}
          </Box>
          <CopyLink color="inherit" />
        </Container>
      </Box>
      <Box sx={{ flex: 1 }}>
        <PageContainer>
          <PageHeading
            title={
              <TeamIdentity
                team={team}
                size="profile"
                secondary={
                  <>
                    <bdi>{team.affiliation}</bdi>
                    {team.affiliation && (team.city || country) && ' · '}
                    <bdi>{team.city}</bdi>
                    {team.city && country && ', '}
                    <bdi>{country}</bdi>
                    {flag && (
                      <Box
                        component="span"
                        aria-hidden
                        sx={{
                          display: 'inline-flex',
                          verticalAlign: 'middle',
                          marginInlineStart: 0.75
                        }}
                      >
                        {flag}
                      </Box>
                    )}
                  </>
                }
              />
            }
            actions={
              season &&
              (seasons.length > 1 ? (
                <SeasonField
                  seasons={seasons}
                  value={season.slug}
                  label={t('pages.events.select-season')}
                  onChange={onSeasonChange}
                />
              ) : (
                <Typography
                  sx={{ fontWeight: 500, fontSize: '1.125rem', overflowWrap: 'anywhere' }}
                >
                  {t.rich('pages.index.home.season', {
                    season: season.name,
                    name: chunks => <bdi>{chunks}</bdi>
                  })}
                </Typography>
              ))
            }
          />
          {error && (
            <Box sx={{ mb: 2 }}>
              <Feedback
                kind="error"
                message={t(events ? 'profile.stale' : 'pages.events.error')}
                action={{ label: t('profile.retry'), onClick: onRetry }}
              />
            </Box>
          )}
          {events ? (
            <Participation
              key={season?.slug}
              events={events}
              now={now}
              teamSlug={team.slug}
              linkComponent={Link}
            />
          ) : (
            !error && <Feedback kind="loading" message={t('pages.events.loading')} />
          )}
        </PageContainer>
      </Box>
      <PortalFooter linkComponent={Link} />
    </Stack>
  );
}
