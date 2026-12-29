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
  groupParticipantsByPair,
  TABLE_SIDES,
  type TableSide
} from '@lems/shared/utils/table-pairs';

export const scheduleFilters = ['agenda', 'field', 'judging', 'practice', 'all'] as const;
export type ScheduleFilter = (typeof scheduleFilters)[number];
export type ScheduleKind = Exclude<ScheduleFilter, 'all'>;
type Division = Pick<EventDetailsDivision, 'name' | 'id' | 'futureEdition'>;
type ScheduledTeam = Pick<Team, 'number' | 'name' | 'slug'> & { logoUrl?: string | null };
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
  failed?: ScheduleKind[];
}

type RoundEntry = {
  kind: 'round';
  stage: 'judgingRound' | 'practiceRound' | 'rankingRound';
  number: number;
  divisions: Division[];
  matches?: number[];
};

export type ScheduleEntry =
  | RoundEntry
  | { kind: 'agenda'; item: AgendaEvent; divisions: Division[]; end: number }
  | { kind: 'field'; match: RobotGameMatch; division: Division; pairs: Place[][] }
  | { kind: 'judging'; division: Division; rooms: Place[] }
  | { kind: 'practice'; division: Division; end: number; pairs: Place[][]; blocked?: string };

type Slot = { time: number; entries: ScheduleEntry[] };

// Combine consecutive unbooked slots only after choosing which times to show.
// An all-day free table range must not keep old matches on screen during a live event.
export function compactPracticeRanges(slots: Slot[], day: Intl.DateTimeFormat): Slot[] {
  const ranges = new Map<
    string,
    { day: string; entry: Extract<ScheduleEntry, { kind: 'practice' }> }
  >();
  const visible: Slot[] = [];
  for (const { time, entries } of slots) {
    const activities: ScheduleEntry[] = [];
    for (const entry of entries) {
      if (
        entry.kind !== 'practice' ||
        entry.blocked !== undefined ||
        entry.pairs.some(pair => pair.some(place => place.team))
      ) {
        activities.push(entry);
        continue;
      }
      const date = day.format(time);
      const previous = ranges.get(entry.division.id);
      if (previous?.entry.end === time && previous.day === date) {
        previous.entry.end = entry.end;
      } else {
        const range = { ...entry };
        ranges.set(entry.division.id, { day: date, entry: range });
        activities.push(range);
      }
    }
    if (activities.length) visible.push({ time, entries: activities });
  }
  return visible;
}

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

export function showsActivity(filter: ScheduleFilter, kind: ScheduleKind) {
  return (
    filter === 'all' ||
    filter === kind ||
    (filter === 'agenda' && (kind === 'judging' || kind === 'field'))
  );
}

function practiceSlots(
  division: Division,
  { config, assignments }: PracticeTables,
  at: (time: number) => Slot,
  selectedTeam?: string
) {
  const { startTime, endTime, slotDurationMinutes, tableCount, blockedTimeSlots } = config;
  if (slotDurationMinutes <= 0 || !tableCount) return;
  const sides = division.futureEdition ? TABLE_SIDES : [null];
  const tables = Array.from({ length: tableCount }, (_, index) =>
    sides.map(side => ({ id: index + ':' + (side ?? ''), name: String(index + 1) + (side ?? '') }))
  );
  const teams = new Map(
    assignments.map(a => [
      Date.parse(a.startTime) + ':' + a.tableIndex + ':' + (a.side ?? ''),
      a.team
    ])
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
      : tables
          .map(sides =>
            sides.map(({ name, id }) => ({ id, name, team: teams.get(time + ':' + id) ?? null }))
          )
          .filter(pair => !selectedTeam || pair.some(place => place.team?.slug === selectedTeam));
    if (selectedTeam && !pairs.length) continue;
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
  filter: ScheduleFilter,
  timezone: string,
  selectedTeam?: string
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
  const show = (kind: ScheduleKind) =>
    selectedTeam ? showsActivity(filter, kind) : filter === 'all' || filter === kind;
  const agendaDay =
    filter === 'agenda' && !selectedTeam
      ? new Intl.DateTimeFormat('sv-SE', { timeZone: timezone })
      : null;
  for (const source of sources) {
    const { division, agenda, field, judging, practice } = source;
    if (show('agenda'))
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
    if (agendaDay) addRounds(source, at, agendaDay);
    if (show('field'))
      for (const match of field ?? []) {
        if (match.stage === 'TEST') continue;
        const pairs = groupParticipantsByPair(
          match.participants,
          match.participants.map(p => p.table)
        ).map(group =>
          group.sides.map(({ table, participant }) => ({
            id: table.id,
            name: table.name,
            team: participant?.team ?? null
          }))
        );
        // Staggered matches can include placeholders for every table in the division.
        // Keep both sides of a used pair and show all tables if assignments are pending.
        const activePairs = pairs.filter(pair =>
          pair.some(place =>
            selectedTeam ? place.team?.slug === selectedTeam : place.team !== null
          )
        );
        if (selectedTeam && !activePairs.length) continue;
        at(new Date(match.scheduledTime).getTime()).entries.push({
          kind: 'field',
          division,
          match,
          pairs: activePairs.length ? activePairs : pairs
        });
      }
    if (show('judging'))
      for (const session of judging ?? []) {
        if (selectedTeam && session.team?.slug !== selectedTeam) continue;
        const entries = at(new Date(session.scheduledTime).getTime()).entries;
        const group = entries.find(
          entry => entry.kind === 'judging' && entry.division === division
        );
        const room = { ...session.room, team: session.team };
        if (group?.kind === 'judging') group.rooms.push(room);
        else entries.push({ kind: 'judging', division, rooms: [room] });
      }
    if (show('practice') && practice) practiceSlots(division, practice, at, selectedTeam);
  }
  return [...slots.values()].sort((a, b) => a.time - b.time);
}
