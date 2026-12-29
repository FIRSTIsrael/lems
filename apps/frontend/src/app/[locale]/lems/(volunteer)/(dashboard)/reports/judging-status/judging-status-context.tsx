'use client';

import dayjs, { Dayjs } from 'dayjs';
import { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';
import { useTime } from '../../../../../../../lib/time/hooks';
import type { QueryData, JudgingSession, Room } from './graphql/types';

export type RoomState = 'in-session' | 'overtime' | 'waiting' | 'late' | 'done' | 'empty';

export interface RoomStatus {
  room: Room;
  state: RoomState;
  current: JudgingSession | null;
  upNext: JudgingSession | null;
  completedCount: number;
  totalCount: number;
}

export interface RoundRow {
  room: Room;
  session: JudgingSession | null;
  state: RoomState;
}

export interface RoundStatus {
  number: number;
  scheduledTime: string | null;
  rows: RoundRow[];
}

export interface JudgingStatusSummary {
  inSession: number;
  late: number;
  notArrived: number;
  completed: number;
  total: number;
  averageDelay: number | null;
}

export interface JudgingStatusContextType {
  rooms: RoomStatus[];
  currentRound: RoundStatus | null;
  nextRound: RoundStatus | null;
  canSkipRound: boolean;
  skipRound: () => void;
  canGoBack: boolean;
  goBackRound: () => void;
  summary: JudgingStatusSummary;
  sessionLength: number;
  now: Dayjs;
}

function getSessionState(session: JudgingSession, sessionLength: number, now: Dayjs): RoomState {
  if (session.status === 'completed') return 'done';
  if (session.status === 'in-progress') {
    const elapsed = session.startTime ? now.diff(dayjs(session.startTime), 'second') : 0;
    return elapsed > sessionLength ? 'overtime' : 'in-session';
  }
  return now.isAfter(dayjs(session.scheduledTime)) ? 'late' : 'waiting';
}

function getRound(
  number: number | undefined,
  rooms: Room[],
  sessions: JudgingSession[],
  sessionLength: number,
  now: Dayjs
): RoundStatus | null {
  if (number === undefined) return null;

  const rows = rooms.map(room => {
    const session =
      sessions.find(s => s.room.id === room.id && s.number === number && s.team) ?? null;
    return {
      room,
      session,
      state: session ? getSessionState(session, sessionLength, now) : ('empty' as const)
    };
  });

  const scheduledTime =
    rows
      .flatMap(row => (row.session ? [row.session.scheduledTime] : []))
      .sort((a, b) => dayjs(a).diff(dayjs(b)))[0] ?? null;

  return { number, scheduledTime, rows };
}

function getRoomStatus(
  room: Room,
  roomSessions: JudgingSession[],
  sessionLength: number,
  now: Dayjs,
  skippedThrough: number
): RoomStatus {
  const sessions = roomSessions
    .filter(session => session.team)
    .sort((a, b) => dayjs(a.scheduledTime).diff(dayjs(b.scheduledTime)));

  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const active = sessions.find(s => s.status === 'in-progress') ?? null;

  // Sessions scheduled before the last started/completed one, or in a manually skipped round, are ignored
  const lastHandledIndex = sessions.findLastIndex(s => s.status !== 'not-started');
  const pending = sessions
    .slice(lastHandledIndex + 1)
    .filter(s => s.status === 'not-started' && s.number > skippedThrough);

  const current = active ?? pending[0] ?? null;
  const upNext = (active ? pending[0] : pending[1]) ?? null;

  const state: RoomState =
    sessions.length === 0
      ? 'empty'
      : current
        ? getSessionState(current, sessionLength, now)
        : 'done';

  return { room, state, current, upNext, completedCount, totalCount: sessions.length };
}

function parseJudgingStatus(
  queryData: QueryData,
  now: Dayjs,
  skippedThrough: number
): Omit<JudgingStatusContextType, 'skipRound' | 'goBackRound'> & {
  backSkippedThrough: number | null;
} {
  const sessions = queryData?.division?.judging.sessions ?? [];
  const sessionLength = queryData?.division?.judging.sessionLength ?? 0;

  const sortedRooms = [...(queryData?.division?.rooms ?? [])].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true })
  );
  const rooms = sortedRooms.map(room =>
    getRoomStatus(
      room,
      sessions.filter(s => s.room.id === room.id),
      sessionLength,
      now,
      skippedThrough
    )
  );

  // The current round is the earliest round any room is still working on
  const roundNumbers = [...new Set(sessions.filter(s => s.team).map(s => s.number))].sort(
    (a, b) => a - b
  );
  const activeNumbers = rooms.flatMap(r => (r.current ? [r.current.number] : []));
  const currentIndex = activeNumbers.length ? roundNumbers.indexOf(Math.min(...activeNumbers)) : -1;
  const currentRound =
    currentIndex < 0
      ? null
      : getRound(roundNumbers[currentIndex], sortedRooms, sessions, sessionLength, now);
  const nextRound =
    currentIndex < 0
      ? null
      : getRound(roundNumbers[currentIndex + 1], sortedRooms, sessions, sessionLength, now);

  const deltas = sessions
    .filter(s => s.status !== 'not-started' && typeof s.startDelta === 'number')
    .map(s => s.startDelta as number);

  const summary: JudgingStatusSummary = {
    inSession: rooms.filter(r => r.state === 'in-session' || r.state === 'overtime').length,
    late: rooms.filter(r => r.state === 'late' || r.state === 'overtime').length,
    notArrived: rooms
      .flatMap(r => [r.current, r.upNext])
      .filter(s => s && s.status === 'not-started' && !s.team?.arrived).length,
    completed: rooms.reduce((sum, r) => sum + r.completedCount, 0),
    total: rooms.reduce((sum, r) => sum + r.totalCount, 0),
    averageDelay: deltas.length
      ? Math.round(deltas.reduce((sum, d) => sum + d, 0) / deltas.length)
      : null
  };

  // A round can be skipped once nothing in it is running, leaving only teams that haven't started
  const canSkipRound =
    !!currentRound &&
    !!nextRound &&
    !currentRound.rows.some(row => row.session?.status === 'in-progress');

  // Going back is possible when the round right before the current one was skipped manually
  const previousIndex = (currentIndex < 0 ? roundNumbers.length : currentIndex) - 1;
  const previousNumber = roundNumbers[previousIndex];
  const backSkippedThrough =
    previousNumber !== undefined && skippedThrough >= previousNumber
      ? (roundNumbers[previousIndex - 1] ?? 0)
      : null;

  return {
    rooms,
    currentRound,
    nextRound,
    canSkipRound,
    canGoBack: backSkippedThrough !== null,
    backSkippedThrough,
    summary,
    sessionLength,
    now
  };
}

const skipStorageKey = (divisionId: string) => `judging-status:skipped-through:${divisionId}`;

const JudgingStatusContext = createContext<JudgingStatusContextType | null>(null);

interface JudgingStatusProviderProps {
  children: ReactNode;
  data: QueryData;
}

export function JudgingStatusProvider({ children, data }: JudgingStatusProviderProps) {
  const now = useTime({ interval: 1000 });
  const divisionId = data?.division?.id ?? '';
  const [skippedThrough, setSkippedThrough] = useState(() =>
    typeof window === 'undefined'
      ? 0
      : Number(window.localStorage.getItem(skipStorageKey(divisionId))) || 0
  );

  const parsed = useMemo(
    () => parseJudgingStatus(data, now, skippedThrough),
    [data, now, skippedThrough]
  );

  const updateSkippedThrough = useCallback(
    (round: number) => {
      window.localStorage.setItem(skipStorageKey(divisionId), String(round));
      setSkippedThrough(round);
    },
    [divisionId]
  );

  const value = useMemo(() => {
    const { backSkippedThrough, ...rest } = parsed;
    return {
      ...rest,
      skipRound: () => {
        if (rest.currentRound) updateSkippedThrough(rest.currentRound.number);
      },
      goBackRound: () => {
        if (backSkippedThrough !== null) updateSkippedThrough(backSkippedThrough);
      }
    };
  }, [parsed, updateSkippedThrough]);

  return <JudgingStatusContext.Provider value={value}>{children}</JudgingStatusContext.Provider>;
}

export function useJudgingStatus() {
  const context = useContext(JudgingStatusContext);
  if (!context) {
    throw new Error('useJudgingStatus must be used within JudgingStatusProvider');
  }
  return context;
}

export function formatDuration(totalSeconds: number) {
  const abs = Math.abs(Math.round(totalSeconds));
  const hours = Math.floor(abs / 3600);
  const minutes = Math.floor((abs % 3600) / 60);
  const seconds = abs % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
