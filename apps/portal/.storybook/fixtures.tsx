import { useState, type ComponentProps } from 'react';
import { fn } from 'storybook/test';
import type { Team } from '@lems/types/api/portal';
import { PortalSearch } from '../src/ui/portal-search';
import { normalizeQuery } from '../src/ui/portal-search-targets';
import type { CatalogEvent } from '../src/ui/event-catalog';

export const live = {
  slug: 'demo-live',
  name: 'מוקדמות חיפה',
  status: 'active',
  startDate: new Date('2026-12-12T08:00:00+02:00'),
  endDate: new Date('2026-12-12T23:59:59+02:00'),
  timezone: 'Asia/Jerusalem',
  location: 'חיפה',
  teamsRegistered: 8,
  official: true,
  futureEdition: false,
  region: 'IL',
  published: false
} satisfies CatalogEvent;

export const orbits = {
  slug: 'IL-9101',
  name: 'Orbits',
  number: 9101,
  affiliation: 'Lab 1',
  city: 'חיפה',
  logoUrl: null
} satisfies Pick<Team, 'slug' | 'name' | 'number' | 'affiliation' | 'city' | 'logoUrl'>;

export const eventExamples: CatalogEvent[] = [
  live,
  {
    ...live,
    slug: 'demo-next',
    name: 'מוקדמות המרכז',
    location: 'תל אביב',
    startDate: new Date('2026-12-19T08:00:00+02:00'),
    endDate: new Date('2026-12-19T23:59:59+02:00'),
    status: 'upcoming'
  },
  {
    ...live,
    slug: 'demo-past',
    name: 'טורניר פתיחת העונה',
    location: 'ירושלים',
    startDate: new Date('2026-12-11T08:00:00+02:00'),
    endDate: new Date('2026-12-11T23:59:59+02:00'),
    status: 'past',
    published: true
  }
];

export const navigate = fn().mockName('Navigate');
export function StoryLink({ href, onClick, ...rest }: ComponentProps<'a'>) {
  return (
    <a
      {...rest}
      href={href}
      onClick={e => {
        e.preventDefault();
        onClick?.(e);
        navigate(href);
      }}
    />
  );
}

const results = [
  {
    type: 'team' as const,
    id: orbits.slug,
    slug: orbits.slug,
    title: `${orbits.name} #${orbits.number}`,
    region: 'IL',
    location: orbits.city,
    todayEvents: [live]
  },
  ...eventExamples.map(event => ({
    type: 'event' as const,
    id: event.slug,
    slug: event.slug,
    title: event.name,
    location: event.location,
    region: 'IL'
  }))
];

export function StorySearch({ close, eventsFirst }: { close?: () => void; eventsFirst?: boolean }) {
  const [query, setQuery] = useState('');
  const term = normalizeQuery(query).toLowerCase();
  return (
    <PortalSearch
      size={close ? 'nav' : 'home'}
      autoFocus={!!close}
      eventsFirst={eventsFirst}
      query={query}
      onQueryChange={setQuery}
      results={results.filter(item =>
        [item.title, item.location].some(text => text.toLowerCase().includes(term))
      )}
      onNavigate={href => {
        close?.();
        navigate(href);
      }}
    />
  );
}
