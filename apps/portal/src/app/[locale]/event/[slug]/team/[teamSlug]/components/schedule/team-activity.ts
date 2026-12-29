import type { Activity } from '../../../../../../../../lib/team-day-plan';

export function entryLocation(entry: Exclude<Activity, { kind: 'agenda' }>) {
  switch (entry.kind) {
    case 'judging':
      return entry.room;
    case 'match':
      return entry.match.table.name;
    case 'practice':
      return String(entry.assignment.tableNumber) + (entry.assignment.side ?? '');
  }
}

export function activityEnd(entry: Activity) {
  if (entry.kind === 'practice') return new Date(entry.assignment.endTime).getTime();
  if (entry.kind === 'agenda' && entry.end > entry.time) return entry.end;
}
