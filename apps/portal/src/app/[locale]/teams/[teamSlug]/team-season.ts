import type { Season, TeamEventResult } from '@lems/types/api/portal';
import { getEdition } from '@lems/shared/edition';
import {
  getRobotGameHeadlineScore,
  getRankingStrategy
} from '@lems/shared/utils/robot-game-ranking';
import { eventDays } from '../../../../lib/team-day-plan';

export function selectTeamSeason(seasons: Season[], requested: string | null, now: Date) {
  if (requested) return seasons.find(season => season.slug === requested);

  // The public season list is newest first and can include advance registrations.
  return (
    seasons.find(s => new Date(s.startDate) <= now && now <= new Date(s.endDate)) ?? seasons[0]
  );
}

function status(event: TeamEventResult, now: Date) {
  if (event.completed || event.published) return 'past';
  const { today, start, end } = eventDays(event.timezone, event.eventDate, event.endDate, now);
  return end < today ? 'past' : start > today ? 'upcoming' : 'today';
}

export function teamSeason(events: TeamEventResult[], now: Date) {
  const next = [];
  const past = [];
  for (const event of events) {
    const period = status(event, now);
    if (period !== 'past') {
      next.push({ event, today: period === 'today' });
      continue;
    }
    const results = event.published ? event.results : null;
    const strategy = getRankingStrategy(getEdition(results ?? {}));
    const rounds = (results?.matches ?? []).slice().sort((a, b) => a.number - b.number);
    const score = rounds.length
      ? getRobotGameHeadlineScore(
          rounds.map(round => round.score),
          strategy
        )
      : null;
    past.push({ event, results, rounds, score, strategy });
  }

  next.sort(
    (a, b) =>
      Number(b.today) - Number(a.today) ||
      Date.parse(a.event.eventDate) - Date.parse(b.event.eventDate)
  );
  past.sort((a, b) => Date.parse(b.event.endDate) - Date.parse(a.event.endDate));

  // A single season record would be misleading across different scoring methods.
  const official = past.filter(row => row.event.official && row.score != null);
  const comparable = new Set(official.map(row => row.strategy)).size === 1;
  const best = comparable ? Math.max(...official.map(row => row.score!)) : null;
  return { next, past, best };
}

export type SeasonResult = ReturnType<typeof teamSeason>['past'][number];
