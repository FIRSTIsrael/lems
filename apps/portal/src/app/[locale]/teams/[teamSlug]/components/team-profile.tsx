'use client';

import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Container, Stack, Typography } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { DirectionalIcon } from '@lems/localization';
import type { Season, TeamEventResult, TeamSummary } from '@lems/types/api/portal';
import { Link } from '../../../../../i18n/navigation';
import { CopyLink } from '../../../components/copy-link';
import { Feedback } from '../../../components/feedback';
import { PageContainer } from '../../../components/layout/page-container';
import { PageHeading } from '../../../components/layout/page-heading';
import { PortalFooter } from '../../../components/layout/portal-footer';
import { SeasonField } from '../../../components/season-field';
import { TeamIdentity } from '../../../components/team-identity';
import { contentHeight } from '../../../../../lib/tokens';
import { TeamParticipation } from './team-participation';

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
  flag
}: TeamProfileProps) {
  const t = useTranslations();
  const locale = useLocale();
  const country = /^[a-z]{2}$/i.test(team.region)
    ? new Intl.DisplayNames(locale, { type: 'region' }).of(team.region)
    : team.region;
  return (
    <Stack
      sx={{
        minHeight: contentHeight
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
            <DirectionalIcon
              ltr={ChevronLeft}
              rtl={ChevronRight}
              sx={{ marginInlineStart: -0.5 }}
            />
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
            <TeamParticipation key={season?.slug} events={events} now={now} teamSlug={team.slug} />
          ) : (
            !error && <Feedback kind="loading" message={t('pages.events.loading')} />
          )}
        </PageContainer>
      </Box>
      <PortalFooter />
    </Stack>
  );
}
