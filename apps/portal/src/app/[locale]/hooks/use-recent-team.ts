'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { TeamAtEventData } from '@lems/types/api/portal';
import type { RecentTeam } from '../../../ui/portal-home';
import { eventDays } from '../../../ui/team-day-plan';

// A single return link for this tab. Never persist a schedule, result or search history.
const key = 'lems:last-competition-team';
const change = 'lems:recent-team-change';
function read() {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function setRecentTeam(team?: RecentTeam) {
  try {
    if (team) sessionStorage.setItem(key, JSON.stringify(team));
    else sessionStorage.removeItem(key);
    window.dispatchEvent(new Event(change));
  } catch {
    // Private browsing may block storage. All other routes remain available.
  }
}
function subscribe(notify: () => void) {
  window.addEventListener(change, notify);
  return () => window.removeEventListener(change, notify);
}
function parse(value: string | null): RecentTeam | undefined {
  if (!value) return undefined;
  try {
    const team = JSON.parse(value);
    if (
      typeof team?.teamSlug === 'string' &&
      typeof team.eventSlug === 'string' &&
      Number.isSafeInteger(team.number)
    )
      return team;
  } catch {
    return undefined;
  }
}
export function useRecentTeam() {
  const value = useSyncExternalStore(subscribe, read, () => null);
  return { recentTeam: parse(value), onForget: () => setRecentTeam() };
}

export function useRememberTeam(details?: TeamAtEventData) {
  useEffect(() => {
    if (!details) return;
    const { team, event } = details;
    if (event.completed || event.published) return;
    const { today, start, end } = eventDays(
      event.timezone,
      event.startDate,
      event.endDate,
      Date.now()
    );
    if (start <= today && today <= end) {
      setRecentTeam({ teamSlug: team.slug, number: team.number, eventSlug: event.slug });
    }
  }, [details]);
}
