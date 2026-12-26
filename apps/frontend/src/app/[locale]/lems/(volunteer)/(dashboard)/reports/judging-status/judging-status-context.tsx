'use client';

import dayjs, { Dayjs } from 'dayjs';
import { createContext, useContext, useMemo, ReactNode } from 'react';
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
  summary: JudgingStatusSummary;
  sessionLength: number;
  now: Dayjs;
}

function getRoomStatus(
  room: Room,
  roomSessions: JudgingSession[],
  sessionLength: number,
  now: Dayjs
): RoomStatus {
  const sessions = roomSessions
    .filter(session => session.team)
    .sort((a, b) => dayjs(a.scheduledTime).diff(dayjs(b.scheduledTime)));

  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const active = sessions.find(s => s.status === 'in-progress') ?? null;

  // Sessions scheduled before the last started/completed one were skipped, so ignore them
  const lastHandledIndex = sessions.findLastIndex(s => s.status !== 'not-started');
  const pending = sessions.slice(lastHandledIndex + 1).filter(s => s.status === 'not-started');

  const current = active ?? pending[0] ?? null;
  const upNext = (active ? pending[0] : pending[1]) ?? null;

  let state: RoomState;
  if (sessions.length === 0) {
    state = 'empty';
  } else if (!current) {
    state = 'done';
  } else if (current.status === 'in-progress') {
    const elapsed = current.startTime ? now.diff(dayjs(current.startTime), 'second') : 0;
    state = elapsed > sessionLength ? 'overtime' : 'in-session';
  } else {
    state = now.isAfter(dayjs(current.scheduledTime)) ? 'late' : 'waiting';
  }

  return { room, state, current, upNext, completedCount, totalCount: sessions.length };
}

function parseJudgingStatus(queryData: QueryData, now: Dayjs): JudgingStatusContextType {
  const sessions = queryData?.division?.judging.sessions ?? [];
  const sessionLength = queryData?.division?.judging.sessionLength ?? 0;

  const rooms = [...(queryData?.division?.rooms ?? [])]
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map(room =>
      getRoomStatus(
        room,
        sessions.filter(s => s.room.id === room.id),
        sessionLength,
        now
      )
    );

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

  return { rooms, summary, sessionLength, now };
}

const JudgingStatusContext = createContext<JudgingStatusContextType | null>(null);

interface JudgingStatusProviderProps {
  children: ReactNode;
  data: QueryData;
}

export function JudgingStatusProvider({ children, data }: JudgingStatusProviderProps) {
  const now = useTime({ interval: 1000 });
  const value = useMemo(() => parseJudgingStatus(data, now), [data, now]);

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
