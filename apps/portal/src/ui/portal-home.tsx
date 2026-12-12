'use client';
import type { ElementType, ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Container, IconButton, Stack, Typography } from '@mui/material';
import Close from '@mui/icons-material/Close';
import { colors, headerHeight } from './tokens';
import { Feedback } from './feedback';
import { HomeEvents } from './home-events';
import type { CatalogEvent } from './event-catalog';
import { HomeLink } from './home-link';
import { PortalFooter } from './portal-footer';
import { teamHref } from './portal-search-targets';

export type RecentTeam = { teamSlug: string; number: number; eventSlug: string };

export interface PortalHomeProps {
  linkComponent?: ElementType;
  search: ReactNode;
  season?: { slug: string; name: string } | null;
  events?: CatalogEvent[];
  error?: boolean;
  onRetry: () => void;
  recentTeam?: RecentTeam;
  onForget?: () => void;
}

export function PortalHome({
  linkComponent: Link = 'a',
  search,
  season,
  events,
  error,
  onRetry,
  recentTeam,
  onForget
}: PortalHomeProps) {
  const t = useTranslations('pages.index.home');
  const ui = useTranslations('pages');
  const actions = useTranslations('layouts.main.app-bar');
  const recentEvent =
    recentTeam && events?.find(e => e.status === 'active' && e.slug === recentTeam.eventSlug);
  const nav = season ? '/events?season=' + encodeURIComponent(season.slug) : '/events';
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: {
          xs: 'calc(100dvh - ' + headerHeight.xs + 'px)',
          md: 'calc(100dvh - ' + headerHeight.md + 'px)'
        }
      }}
    >
      <Box
        sx={{
          flex: '1 1 auto',
          minHeight: 0,
          overflowY: 'auto',
          scrollPaddingBlock: 1,
          '@media(max-height:480px), print': { overflow: 'visible', flex: '0 0 auto' }
        }}
      >
        <Box component="section" sx={{ bgcolor: colors.homeIntro, color: colors.action }}>
          <Container
            maxWidth="lg"
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              alignItems: 'center',
              gap: 2,
              py: { xs: 2.5, sm: 3.5, md: 6 },
              '@media (max-width:359px)': { py: 1.5 },
              '@media (min-width:680px)': {
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                columnGap: 'clamp(24px, 4.4vw, 56px)'
              },
              '@media (min-width:680px) and (max-height:699px)': { py: 3 }
            }}
          >
            <Box>
              <Typography
                component="h1"
                sx={{
                  fontSize: 'clamp(1.875rem, 4.9vw, 3rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                  textWrap: 'balance'
                }}
              >
                {t('title')}
              </Typography>
              <Typography
                sx={{
                  mt: { xs: 1, md: 1.5 },
                  fontSize: { xs: '1rem', md: '1.125rem' },
                  lineHeight: 1.5,
                  textWrap: 'balance'
                }}
              >
                {t('intro')}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              {search}
              {recentTeam && recentEvent && (
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <HomeLink linkComponent={Link} href={teamHref(recentTeam.teamSlug, recentEvent)}>
                    <span>
                      {t.rich('back', {
                        number: chunks => <bdi dir="ltr">#{chunks}</bdi>,
                        numberValue: String(recentTeam.number)
                      })}
                    </span>
                  </HomeLink>
                  {onForget && (
                    <IconButton
                      onClick={onForget}
                      aria-label={t('forget')}
                      sx={{ width: 44, height: 44, color: 'inherit' }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  )}
                </Stack>
              )}
            </Box>
          </Container>
        </Box>
        <Container
          maxWidth="lg"
          sx={{
            pt: { xs: 1.5, sm: 2.5, md: 4 },
            pb: { xs: 1.5, md: 3 },
            '@media (min-width:768px) and (max-height:699px)': { pt: 1.5, pb: 2 }
          }}
        >
          <Stack
            direction="row"
            sx={{
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              columnGap: 1,
              mb: { xs: 0.5, sm: 1.5, md: 3 },
              '@media (min-width:768px) and (max-height:699px)': { mb: 2 }
            }}
          >
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: '1.375rem', sm: '1.625rem', md: '2.25rem' },
                lineHeight: 1.2,
                fontWeight: 400,
                overflowWrap: 'anywhere'
              }}
            >
              {season
                ? t.rich('season', { name: chunks => <bdi>{chunks}</bdi>, season: season.name })
                : actions('events')}
            </Typography>
            <HomeLink linkComponent={Link} href={nav}>
              {t('all')}
            </HomeLink>
          </Stack>
          {error && (
            <Feedback
              kind="error"
              message={events ? t('stale') : ui(season ? 'events.error' : 'season.error')}
              action={{ label: ui('season.retry'), onClick: onRetry }}
            />
          )}
          {events ? (
            <HomeEvents events={events} linkComponent={Link} />
          ) : (
            !error &&
            (season === null ? (
              <Typography>{ui('season.empty')}</Typography>
            ) : (
              <Feedback kind="loading" message={ui('events.loading')} />
            ))
          )}
        </Container>
      </Box>
      <PortalFooter linkComponent={Link} />
    </Box>
  );
}
