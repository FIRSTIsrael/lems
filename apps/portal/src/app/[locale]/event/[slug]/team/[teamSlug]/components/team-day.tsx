'use client';

import { Box, Button, Container, Stack, Typography } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { useLocale, useTranslations } from 'next-intl';
import { DirectionalIcon } from '@lems/localization';
import { Flag } from '@lems/shared/components/flag';
import type { Award, TeamAtEventData, TeamRobotPerformance } from '@lems/types/api/portal';
import { Link } from '../../../../../../../i18n/navigation';
import { clockFormat, dateFormat } from '../../../../../../../lib/date-format';
import { colors } from '../../../../../../../lib/tokens';
import { CopyLink } from '../../../../../components/copy-link';
import { Feedback } from '../../../../../components/feedback';
import { eventPath, teamHref } from '../../../../../../../lib/links';
import { TeamIdentity } from '../../../../../components/team-identity';
import { planTeamDay, type TeamActivities } from '../../../../../../../lib/team-day-plan';
import { TeamTimeline } from './schedule/team-timeline';
import { NextActivity } from './schedule/next-activity';
import { TeamDayPrint } from './team-day-print';
import { TeamDayScore } from './team-day-score';

export interface TeamDayProps {
  details: TeamAtEventData;
  activities?: TeamActivities;
  performance?: TeamRobotPerformance;
  awards?: Award[];
  now: number;
  updatedAt?: number;
  refreshing: boolean;
  errors: Record<'details' | 'activities' | 'performance' | 'awards', boolean>;
  refresh: () => void;
  returnHref?: string;
}

const panelStyle = {
  backgroundColor: colors.homeIntro,
  px: { xs: 2, sm: 3 },
  py: { xs: 2, sm: 2.5 },
  overflowWrap: 'anywhere'
} as const;

export function TeamDay({
  details,
  activities,
  performance,
  awards,
  errors,
  now,
  refresh,
  refreshing,
  updatedAt,
  returnHref
}: TeamDayProps) {
  const t = useTranslations('teamDay');
  const retryLabel = useTranslations('pages.season')('retry');
  const locale = useLocale();
  const { team, event, division } = details;
  const showDivision = event.divisionCount > 1;
  const divisionLabel = useTranslations('eventPage')('division');
  const plan = planTeamDay(event, now, activities, performance);
  const formatter = dateFormat(locale, event.timezone);
  const date = formatter.formatRange(new Date(event.startDate), new Date(event.endDate));
  const updateTime =
    !plan.ended &&
    !plan.upcoming &&
    updatedAt != null &&
    clockFormat(locale, event.timezone).format(updatedAt);
  const failures = {
    stale:
      errors.details ||
      (errors.performance && !!performance) ||
      (errors.activities && !!activities) ||
      (errors.awards && !!awards),
    scoreError: errors.performance && !performance,
    awardsError: errors.awards && !awards,
    scheduleError: errors.activities && !activities
  };
  // A retry reloads all resources, so give the first visible error a single action.
  const firstFailure = Object.entries(failures).find(([, failed]) => failed)?.[0];
  function notice(key: keyof typeof failures) {
    if (!failures[key]) return null;
    return (
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 1 }}>
        <Typography role="alert" color="error">
          {t(key)}
        </Typography>
        {firstFailure === key && (
          <Button onClick={refreshing ? undefined : refresh} aria-disabled={refreshing}>
            {retryLabel}
          </Button>
        )}
      </Stack>
    );
  }
  return (
    <>
      <div data-team-screen="">
        <Box sx={{ backgroundColor: 'primary.main', color: 'common.white' }}>
          <Container maxWidth="lg">
            <Box
              component={Link}
              href={
                returnHref ??
                eventPath(event.slug) +
                  (showDivision ? `?division=${encodeURIComponent(division.id)}` : '')
              }
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 48,
                py: 1,
                gap: 1,
                color: 'inherit',
                textDecoration: 'none',
                fontWeight: 500,
                overflowWrap: 'anywhere',
                '&:hover': { textDecoration: 'underline' },
                '&:focus-visible': { outline: '2px solid white', outlineOffset: -3 }
              }}
            >
              <DirectionalIcon
                ltr={ChevronLeft}
                rtl={ChevronRight}
                sx={{ marginInlineStart: -0.5 }}
              />
              <Box component="span" sx={{ flex: 1 }}>
                <bdi>{event.name}</bdi>
              </Box>
              {showDivision && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, maxWidth: '45%' }}>
                  {division.color && (
                    <Box
                      aria-hidden
                      sx={{
                        bgcolor: division.color,
                        border: '1px solid white',
                        borderRadius: '50%',
                        flexShrink: 0,
                        width: 12,
                        height: 12
                      }}
                    />
                  )}
                  <span>
                    {divisionLabel} <bdi>{division.name}</bdi>
                  </span>
                </Box>
              )}
            </Box>
          </Container>
        </Box>
        <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 3 }, pb: 4 }}>
          <Box sx={{ mb: { xs: 2, md: 3 } }}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.625rem', sm: '2rem', md: '2.5rem' },
                overflowWrap: 'anywhere'
              }}
            >
              <Box
                component={Link}
                href={`${teamHref(team.slug)}?season=${encodeURIComponent(event.seasonSlug)}`}
                title={t('profile')}
                sx={{
                  color: 'inherit',
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' }
                }}
              >
                <TeamIdentity team={team} size="large" />
              </Box>
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ mt: 0.25, fontSize: { xs: '0.9375rem', md: '1rem' } }}
            >
              {date}
              {team.region && (
                <>
                  {' · '}
                  <Flag region={team.region} size={18} style={{ verticalAlign: 'middle' }} />
                </>
              )}
            </Typography>
          </Box>

          {failures.stale && <Box sx={{ mb: 2 }}>{notice('stale')}</Box>}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                md: 'minmax(0,1fr) minmax(0,1.6fr)'
              },
              alignItems: 'start',
              gap: { xs: 2, md: 3 }
            }}
          >
            <Stack sx={{ gap: 2, minWidth: 0 }}>
              {!plan.ended && !!plan.entries.length && (
                <Box sx={panelStyle}>
                  <NextActivity plan={plan} timezone={event.timezone} now={now} />
                </Box>
              )}
              <Box sx={panelStyle}>
                <TeamDayScore
                  plan={plan}
                  performance={performance}
                  details={details}
                  awards={awards}
                  scoreError={notice('scoreError')}
                  awardsError={notice('awardsError')}
                />
              </Box>
            </Stack>
            {activities ? (
              <TeamTimeline plan={plan} timezone={event.timezone} />
            ) : (
              (notice('scheduleError') ?? <Feedback kind="loading" message={t('schedule')} />)
            )}
          </Box>
          <Stack
            direction="row"
            sx={{
              mt: 2,
              pt: 1,
              alignItems: 'center',
              gap: 1,
              flexWrap: 'wrap',
              justifyContent: updateTime ? 'space-between' : 'flex-end',
              borderTop: 1,
              borderColor: 'divider'
            }}
          >
            {updateTime && (
              <Typography variant="body2" color="text.secondary">
                {t('updated', { time: updateTime })}
              </Typography>
            )}
            <CopyLink />
          </Stack>
        </Container>
      </div>
      <TeamDayPrint
        details={details}
        plan={plan}
        activities={activities}
        performance={performance}
        awards={awards}
        errors={errors}
        stale={!!failures.stale}
        now={now}
        date={date}
      />
    </>
  );
}
