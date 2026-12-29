'use client';

import { createContext, use, useState, type ReactNode } from 'react';

// Keep navigation context only while the visitor remains inside this event.
interface Visit {
  from: string;
  to: string;
  query: string;
  scroll: number;
  earlier: boolean;
  anchor?: { id: string; top: number };
}

const VisitContext = createContext<{ visit?: Visit; remember: (visit: Visit) => void } | null>(
  null
);

export function EventVisitProvider({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState<Visit>();
  return <VisitContext value={{ visit, remember: setVisit }}>{children}</VisitContext>;
}

export function useEventVisit() {
  const context = use(VisitContext);
  if (!context) throw new Error('Missing event layout');
  return context;
}
