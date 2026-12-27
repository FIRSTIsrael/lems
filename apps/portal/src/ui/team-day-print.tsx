import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { Box } from '@mui/material';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import { AwardPlace } from './award-place';
import type { TeamDayProps } from './team-day';
import { matchForRound, scoreForMatch, type TeamDayPlan } from './team-day-plan';
import { ActivityName, ActivityLocation, activityEnd } from './team-day-schedule';
import { TeamIdentity } from './team-identity';
import styles from './team-day-print.module.css';

type PrintProps = Pick<
  TeamDayProps,
  'details' | 'activities' | 'performance' | 'awards' | 'errors' | 'now'
> & {
  plan: TeamDayPlan;
  date: string;
  stale: boolean;
};

// Measure at paper width, including the actual translated names and wrapped text.
// Only the schedule area scales. The QR code and notices always keep their print size.
function fitSheet(sheet: HTMLElement) {
  const space = sheet.querySelector<HTMLElement>('[data-print-space]')!;
  const content = space.firstElementChild as HTMLElement;
  sheet.dataset.measuring = '';
  content.style.removeProperty('zoom');
  const height = space.clientHeight;
  if (height && content.scrollHeight > height) {
    content.style.zoom = String((height - 2) / content.scrollHeight);
  }
  delete sheet.dataset.measuring;
}

function PrintNotices({
  timezone,
  printedAt,
  stale,
  url
}: {
  timezone: string;
  printedAt: number;
  stale: boolean;
  url: string;
}) {
  const t = useTranslations('teamDay');
  const locale = useLocale();
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(printedAt);
  const time = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(printedAt);
  return (
    <footer>
      <div className={styles.update}>
        <div>
          <strong>{t(stale ? 'printedAt' : 'printAsOf', { date, time })}</strong>
          <div>{t('printLatest')}</div>
          <a dir="ltr" href={url}>
            {url}
          </a>
        </div>
        {url && url.length < 2300 && (
          <QRCodeSVG value={url} size={112} marginSize={4} level="M" aria-hidden />
        )}
      </div>
      <div lang="en" dir="ltr" className={styles.legal}>
        <strong>Think before you print; Go green, go paperless</strong>
        <p>
          <i>FIRST</i>®, the <i>FIRST®</i> logo, <i>FIRST®</i> Robotics Competition, <i>FIRST®</i>{' '}
          Tech Challenge, and <i>FIRST®</i> CANOPY™ are trademarks of For Inspiration and
          Recognition of Science and Technology (<i>FIRST®</i>). LEGO® is a registered trademark of
          the LEGO Group and is a jointly held trademark of <i>FIRST®</i> and the LEGO Group.
        </p>
      </div>
    </footer>
  );
}

export function TeamDayPrint({
  details,
  plan,
  activities,
  performance,
  awards,
  errors,
  stale,
  date,
  now
}: PrintProps) {
  const { team, event, division } = details;
  const t = useTranslations('teamDay');
  const divisionLabel = useTranslations('eventPage')('division');
  const labels = useTranslations('pages.team-in-event');
  const locale = useLocale();
  const edition = getEdition(division);
  const caption = useTranslations('robot-game.headline-score')(getRankingStrategy(edition));
  const { getName } = useAwardTranslations(edition);
  const points = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const timeZone = event.timezone;
  const day = new Intl.DateTimeFormat(locale, { timeZone, day: 'numeric', month: 'short' });
  const clock = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });
  const sheetRef = useRef<HTMLElement>(null);
  const [snapshot, setSnapshot] = useState(() => ({
    time: now,
    url: typeof window === 'undefined' ? '' : window.location.href
  }));
  useEffect(() => {
    function prepare() {
      // The browser snapshots the DOM immediately after beforeprint, before a deferred render.
      // eslint-disable-next-line @eslint-react/dom-no-flush-sync
      flushSync(() => setSnapshot({ time: Date.now(), url: window.location.href }));
      if (sheetRef.current) fitSheet(sheetRef.current);
    }
    window.addEventListener('beforeprint', prepare);
    return () => window.removeEventListener('beforeprint', prepare);
  }, []);
  const practice = performance?.stage === 'PRACTICE';
  const matchesWithScores = plan.matches.some(match => scoreForMatch(match, performance) != null);
  return (
    <article
      ref={sheetRef}
      data-team-print=""
      className={styles.sheet}
      data-density={
        plan.entries.length > 21 ? 'dense' : plan.entries.length > 12 ? 'compact' : 'normal'
      }
    >
      {/* Scope the unnamed page rule to this route. A named page can create a leading blank sheet. */}
      <style media="print">{'@page { size: A4 portrait; margin: 0; }'}</style>
      <div className={styles.space} data-print-space="">
        <div>
          <div className={styles.masthead}>
            <div>
              <strong>{t('schedule')}</strong>
              <div>
                <bdi>{event.name}</bdi> · {divisionLabel} <bdi>{division.name}</bdi>
              </div>
              <div>{date}</div>
            </div>
            <Box
              component="img"
              src="/assets/fll-horizontal.svg"
              alt="FIRST LEGO League Challenge"
              sx={{ width: '52mm', height: 'auto' }}
            />
          </div>
          <div className={styles.team}>
            <TeamIdentity
              team={team}
              size="large"
              secondary={
                <>
                  <bdi>{team.city}</bdi>
                  {team.city && team.affiliation && ' · '}
                  <bdi>{team.affiliation}</bdi>
                </>
              }
            />
          </div>
          {stale && <p>{t('stale')}</p>}
          {performance?.highestScore != null && (
            <div className={styles.summary}>
              <span>
                {practice ? t('practiceScore') : caption}{' '}
                <strong>{points.format(performance.highestScore)}</strong>
              </span>
              {!practice && performance.robotGameRank != null && (
                <span>
                  {t('rank')} <strong>{performance.robotGameRank}</strong>
                </span>
              )}
              {performance.scores.map((value, index) => {
                const round = index + 1;
                if (value == null || matchForRound(plan.matches, performance, round)) return null;
                return (
                  <span key={performance.stage + '-' + round}>
                    {t('round', { round })} <strong>{points.format(value)}</strong>
                  </span>
                );
              })}
            </div>
          )}
          {errors?.performance && !performance && <p>{t('scoreError')}</p>}
          {plan.ended && !event.published && <p>{t('pending')}</p>}
          {plan.entries.length ? (
            <table>
              <thead>
                <tr>
                  <th scope="col" className={styles.time}>
                    {t('planned')}
                  </th>
                  <th scope="col">{t('activity')}</th>
                  <th scope="col" className={styles.place}>
                    {t('location')}
                  </th>
                  {matchesWithScores && (
                    <th scope="col" className={styles.points}>
                      {t('points')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {plan.entries.map((entry, index) => {
                  const startOfDay =
                    plan.multiDay &&
                    (index === 0 ||
                      plan.day.format(entry.time) !==
                        plan.day.format(plan.entries[index - 1].time));
                  const end = activityEnd(entry);
                  const score =
                    entry.kind === 'match' ? scoreForMatch(entry.match, performance) : null;
                  return (
                    <tr key={entry.key} className={startOfDay ? styles.newDay : undefined}>
                      <td>
                        {startOfDay && <small>{day.format(entry.time)} </small>}
                        <bdi dir="ltr">
                          <time dateTime={new Date(entry.time).toISOString()}>
                            {clock.format(entry.time)}
                          </time>
                          {end != null && (
                            <>
                              {' '}
                              -{' '}
                              <time dateTime={new Date(end).toISOString()}>
                                {clock.format(end)}
                              </time>
                            </>
                          )}
                        </bdi>
                      </td>
                      <td>
                        <ActivityName entry={entry} />
                      </td>
                      <td>
                        <ActivityLocation entry={entry} />
                      </td>
                      {matchesWithScores && <td>{score != null ? points.format(score) : null}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p>
              {t(
                !activities
                  ? errors?.activities
                    ? 'scheduleError'
                    : 'loading'
                  : plan.ended
                    ? 'noHistory'
                    : 'noSchedule'
              )}
            </p>
          )}
          {event.published && !!awards?.length && (
            <div className={styles.awards}>
              <strong>{labels('awards.title')}</strong>
              {awards.map(award => (
                <span key={award.id}>
                  {award.showPlaces && <AwardPlace place={award.place} />} {getName(award.name)}
                </span>
              ))}
            </div>
          )}
          {errors?.awards && !awards && <p>{t('awardsError')}</p>}
        </div>
      </div>
      <PrintNotices
        timezone={timeZone}
        printedAt={snapshot.time}
        stale={stale || !activities}
        url={snapshot.url}
      />
    </article>
  );
}
