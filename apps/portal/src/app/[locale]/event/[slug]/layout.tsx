import type { ReactNode } from 'react';
import { EventVisitProvider } from './components/event-visit';

export default function EventLayout({ children }: { children: ReactNode }) {
  return <EventVisitProvider>{children}</EventVisitProvider>;
}
