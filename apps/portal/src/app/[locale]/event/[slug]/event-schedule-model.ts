import type {
  AgendaEvent,
  EventDetailsDivision,
  JudgingSession,
  RobotGameMatch,
  Team
} from '@lems/types/api/portal';
import {
  generatePracticeTableTimeSlots,
  isTimeSlotBlocked
} from '@lems/shared/utils/practice-tables';
import {
  getPairStartIds,
  orderTablesByPair,
  TABLE_SIDES,
  type TableSide
} from '@lems/shared/utils/table-pairs';

export const scheduleFilters = ['agenda', 'field', 'judging', 'practice'] as const;
export type ScheduleFilter = (typeof scheduleFilters)[number];
type Division = Pick<EventDetailsDivision, 'name' | 'id' | 'futureEdition'>;
export type ScheduledTeam = Pick<Team, 'number' | 'name' | 'slug'> & { logoUrl?: string | null };
export type Place = { id: string; name: string; team: ScheduledTeam | null };

export interface PracticeTables {
  config: {
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
    tableCount: number;
    blockedTimeSlots: { start: string; end: string; reason?: string }[];
  };
  assignments: {
    team: ScheduledTeam;
    tableIndex: number;
    side?: TableSide | null;
    startTime: string;
  }[];
}

export interface ScheduleSource {
  division: Division;
  field?: RobotGameMatch[];
  judging?: JudgingSession[];
  practice?: PracticeTables | null;
  agenda?: AgendaEvent[];
  failed?: ScheduleFilter[];
}

type RoundEntry = {
  kind: 'round';
  stage: 'judgingRound' | 'practiceRound' | 'rankingRound';
  number: number;
  divisions: Division[];
  matches?: number[];
};

export type AgendaEntry =
  RoundEntry | { kind: 'agenda'; item: AgendaEvent; divisions: Division[]; end: number };

export type ScheduleEntry =
  | AgendaEntry
  | { kind: 'practice'; division: Division; end: number; pairs: Place[][]; blocked?: string };

export type Slot = { time: number; entries: ScheduleEntry[] };

// The agenda shows one start per round, even when several rooms or divisions run together.
function addRounds(source: ScheduleSource, at: (time: number) => Slot, day: Intl.DateTimeFormat) {
  const { division, judging = [], field = [] } = source;
  function add(time: number, stage: RoundEntry['stage'], number: number, matches?: number[]) {
    const { entries } = at(time);
    const existing = entries.find(
      entry =>
        entry.kind === 'round' &&
        entry.stage === stage &&
        entry.number === number &&
        entry.matches?.join() === matches?.join()
    );
    if (existing?.kind === 'round') {
      if (!existing.divisions.includes(division)) existing.divisions.push(division);
    } else {
      entries.push({ kind: 'round', stage, number, matches, divisions: [division] });
    }
  }
  for (const session of judging) {
    add(new Date(session.scheduledTime).getTime(), 'judgingRound', session.number);
  }
  const rounds = new Map<string, RobotGameMatch[]>();
  for (const match of field) {
    if (match.stage !== 'PRACTICE' && match.stage !== 'RANKING') continue;
    const key = [day.format(new Date(match.scheduledTime)), match.stage, match.round].join('/');
    const round = rounds.get(key);
    if (round) round.push(match);
    else rounds.set(key, [match]);
  }
  for (const matches of rounds.values()) {
    const { stage, round } = matches[0];
    const start = Math.min(...matches.map(m => new Date(m.scheduledTime).getTime()));
    add(
      start,
      stage === 'PRACTICE' ? 'practiceRound' : 'rankingRound',
      round,
      matches.map(m => m.number).sort((a, b) => a - b)
    );
  }
}

export function showsActivity(filter: ScheduleFilter, kind: ScheduleFilter) {
  return filter === kind || (filter === 'agenda' && (kind === 'judging' || kind === 'field'));
}

export interface AssignmentRow {
  id: string;
  time: number;
  match?: RobotGameMatch;
  teams: Map<string, ScheduledTeam | null>;
}

export interface AssignmentGrid {
  division: Division;
  columns: { id: string; name: string; startsPair: boolean }[];
  rows: AssignmentRow[];
}

export function judgingGrid({ division, judging = [] }: ScheduleSource): AssignmentGrid {
  const rooms = new Map(judging.map(({ room }) => [room.id, room]));
  const rows = new Map<number, AssignmentRow>();
  for (const { scheduledTime, room, team } of judging) {
    const time = new Date(scheduledTime).getTime();
    const row = rows.get(time) ?? { id: `${division.id}-${time}`, time, teams: new Map() };
    row.teams.set(room.id, team);
    rows.set(time, row);
  }
  return {
    division,
    columns: [...rooms.values()]
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      .map(room => ({ ...room, startsPair: false })),
    rows: [...rows.values()].sort((a, b) => a.time - b.time)
  };
}

export function fieldGrid({ division, field = [] }: ScheduleSource): AssignmentGrid {
  const matches = field.filter(match => match.stage !== 'TEST');
  const tables = orderTablesByPair([
    ...new Map(
      matches.flatMap(match => match.participants.map(({ table }) => [table.id, table] as const))
    ).values()
  ]);
  const pairStarts = division.futureEdition ? getPairStartIds(tables) : undefined;
  return {
    division,
    columns: tables.map(({ id, name }) => ({ id, name, startsPair: !!pairStarts?.has(id) })),
    rows: matches
      .map(match => ({
        id: match.id,
        time: new Date(match.scheduledTime).getTime(),
        match,
        teams: new Map(match.participants.map(({ table, team }) => [table.id, team]))
      }))
      .sort((a, b) => a.time - b.time || a.match.number - b.match.number)
  };
}

function practiceSlots(
  division: Division,
  { config, assignments }: PracticeTables,
  at: (time: number) => Slot
) {
  const { startTime, endTime, slotDurationMinutes, tableCount, blockedTimeSlots } = config;
  if (slotDurationMinutes <= 0 || !tableCount) return;
  const sides = division.futureEdition ? TABLE_SIDES : [null];
  const tables = Array.from({ length: tableCount }, (_, index) =>
    sides.map(side => ({ id: `${index}:${side ?? ''}`, name: `${index + 1}${side ?? ''}` }))
  );
  const teams = new Map(
    assignments.map(a => [`${Date.parse(a.startTime)}:${a.tableIndex}:${a.side ?? ''}`, a.team])
  );
  let previousBlock;
  for (const start of generatePracticeTableTimeSlots(startTime, endTime, slotDurationMinutes)) {
    const time = Date.parse(start);
    const block = blockedTimeSlots.find(item => isTimeSlotBlocked(start, item.start, item.end));
    // A break spans multiple table slots. Show its range only once.
    if (block && previousBlock === block) continue;
    previousBlock = block;
    const pairs = block
      ? []
      : tables.map(sides =>
          sides.map(({ name, id }) => ({ id, name, team: teams.get(`${time}:${id}`) ?? null }))
        );
    at(time).entries.push({
      kind: 'practice',
      division,
      end: block
        ? Date.parse(block.end)
        : Math.min(time + slotDurationMinutes * 60000, Date.parse(endTime)),
      blocked: block ? (block.reason ?? '') : undefined,
      pairs
    });
  }
}

export function scheduleSlots(
  sources: ScheduleSource[],
  filter: 'agenda' | 'practice',
  timezone: string
) {
  const slots = new Map<number, Slot>();
  const at = (time: number): Slot => {
    let slot = slots.get(time);
    if (!slot) {
      slot = { time, entries: [] };
      slots.set(time, slot);
    }
    return slot;
  };
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone });
  for (const source of sources) {
    const { division, agenda, practice } = source;
    if (filter === 'practice') {
      if (practice) practiceSlots(division, practice, at);
      continue;
    }
    for (const item of agenda ?? []) {
      const time = new Date(item.startTime).getTime();
      const entries = at(time).entries;
      const common = entries.find(
        entry =>
          entry.kind === 'agenda' &&
          entry.item.title === item.title &&
          entry.item.duration === item.duration &&
          entry.item.location === item.location
      );
      if (common?.kind === 'agenda') {
        if (!common.divisions.includes(division)) common.divisions.push(division);
      } else
        entries.push({
          kind: 'agenda',
          item,
          divisions: [division],
          end: time + item.duration * 1000
        });
    }
    addRounds(source, at, day);
  }
  return [...slots.values()].sort((a, b) => a.time - b.time);
}

export function collapsedPractice(slots: Slot[], now: number) {
  // Concurrent divisions can share a start time but have different slot lengths.
  let hiddenCount = 0;
  const remaining = slots.flatMap(slot => {
    const entries = slot.entries.filter(entry => entry.kind === 'practice' && entry.end > now);
    if (entries.length < slot.entries.length) hiddenCount++;
    return entries.length ? [{ ...slot, entries }] : [];
  });
  return remaining.length ? { hiddenCount, remaining } : { hiddenCount: 0, remaining: slots };
}

export function collapsedMatches(grids: AssignmentGrid[], now: number) {
  const times = [...new Set(grids.flatMap(grid => grid.rows.map(row => row.time)))].sort(
    (a, b) => a - b
  );
  // A scheduled start alone doesn't establish match status. Keep the preceding time visible.
  const upcoming = times.findIndex(time => time >= now);
  const start = upcoming > 3 ? times[upcoming - 1] : -Infinity;
  const remaining = grids.map(grid => ({
    ...grid,
    rows: grid.rows.filter(row => row.time >= start)
  }));
  const count = (items: AssignmentGrid[]) => items.reduce((sum, { rows }) => sum + rows.length, 0);
  return { hiddenCount: count(grids) - count(remaining), remaining };
}
