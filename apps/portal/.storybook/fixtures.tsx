import { useState, type ComponentProps } from 'react';
import { fn } from 'storybook/test';
import { PortalSearch } from '../src/ui/portal-search';
import { normalizeQuery } from '../src/ui/portal-search-targets';
import type { EventRow, TeamRow } from '../src/ui/directory-rows';

export const live = {
  slug: 'demo-live',
  name: 'מוקדמות חיפה (Demo)',
  status: 'active',
  startDate: new Date('2026-12-12T08:00:00+02:00'),
  timezone: 'Asia/Jerusalem',
  location: 'חיפה',
  teamsRegistered: 8,
  official: false,
  completed: false,
  published: false
} satisfies ComponentProps<typeof EventRow>['event'];

export const orbits = {
  slug: 'IL-9101',
  name: 'Orbits (Demo)',
  number: 9101,
  affiliation: 'Demo Lab 1',
  city: 'חיפה',
  logoUrl: null
} satisfies ComponentProps<typeof TeamRow>['team'];

export const eventExamples: ComponentProps<typeof EventRow>['event'][] = [
  live,
  {
    ...live,
    slug: 'demo-next',
    name: 'מוקדמות המרכז (Demo)',
    location: 'תל אביב',
    startDate: new Date('2026-12-19T08:00:00+02:00'),
    status: 'upcoming'
  },
  {
    ...live,
    slug: 'demo-past',
    name: 'טורניר פתיחת העונה (Demo)',
    location: 'ירושלים',
    startDate: new Date('2026-12-11T08:00:00+02:00'),
    status: 'past',
    completed: true,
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

export function StorySearch({ close }: { close?: () => void }) {
  const [query, setQuery] = useState('');
  const term = normalizeQuery(query).toLowerCase();
  return (
    <PortalSearch
      size={close ? 'nav' : 'home'}
      autoFocus={!!close}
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
