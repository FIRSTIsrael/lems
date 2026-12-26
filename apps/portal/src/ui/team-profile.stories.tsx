import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fireEvent, fn, within } from 'storybook/test';
import { messages as shared, type Locale } from '@lems/localization';
import type { Season, TeamEventResult, TeamSummary } from '@lems/types/api/portal';
import { eventExamples, orbits, StoryLink, StorySearch } from '../../.storybook/fixtures';
import en from '../../locale/en.json';
import he from '../../locale/he.json';
import pl from '../../locale/pl.json';
import { PortalHeader } from './portal-header';
import { teamHref } from './portal-search-targets';
import { selectTeamSeason } from './team-season';
import { TeamProfile, type TeamProfileProps } from './team-profile';

const copy = { en, he, pl };
const season: Season = {
  id: 'bioglow',
  slug: 'bioglow',
  name: 'BIOGLOW',
  startDate: new Date('2026-08-01'),
  endDate: new Date('2027-07-31'),
  logoUrl: null
};
const previous: Season = {
  id: 'unearthed',
  slug: 'unearthed',
  name: 'UNEARTHED',
  startDate: new Date('2025-08-01'),
  endDate: new Date('2026-07-31'),
  logoUrl: null
};
const team: TeamSummary = {
  ...orbits,
  id: orbits.slug,
  region: 'IL',
  coordinates: null,
  lastCompetedSeason: season,
  logoUrl:
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#0066B3"/><circle cx="30" cy="18" r="12" fill="white"/></svg>'
    )
};

const results = {
  awards: [
    { name: 'champions', place: 1 },
    { name: 'advancement', place: null }
  ],
  matches: [
    { number: 2, score: 0 },
    { number: 1, score: 375 },
    { number: 3, score: 405 }
  ],
  robotGameRank: 2,
  futureEdition: false
};
const [today, upcoming, past] = eventExamples.map((event): TeamEventResult => ({
  eventName: event.name,
  eventSlug: event.slug,
  eventDate: event.startDate.toISOString(),
  endDate: event.endDate.toISOString(),
  timezone: event.timezone,
  location: event.location,
  official: event.official,
  divisionName: event.status === 'active' ? 'Ocean' : null,
  hasTeamSchedule: true,
  completed: event.status === 'past',
  published: event.published,
  results: event.published ? results : null
}));
const average = {
  ...past,
  eventName: 'Haifa Open',
  eventSlug: 'haifa-open',
  location: 'חיפה',
  eventDate: '2026-12-01T08:00:00+02:00',
  endDate: '2026-12-01T18:00:00+02:00',
  results: {
    ...results,
    awards: [],
    futureEdition: true,
    matches: [
      { number: 1, score: 100 },
      { number: 2, score: 0 },
      { number: 3, score: 45 }
    ]
  }
};
const archived = {
  ...past,
  eventName: 'Jerusalem Regional',
  eventSlug: 'jerusalem-regional',
  eventDate: '2026-02-08T08:00:00+02:00',
  endDate: '2026-02-08T18:00:00+02:00'
};

function Preview(args: TeamProfileProps) {
  const [slug, setSlug] = useState(args.season?.slug ?? null);
  const selected = selectTeamSeason(args.seasons, slug, args.now);
  return (
    <TeamProfile
      {...args}
      season={selected}
      events={selected?.slug === previous.slug ? [archived] : args.events}
      onSeasonChange={slug => {
        setSlug(slug);
        args.onSeasonChange(slug);
      }}
    />
  );
}

const meta = {
  title: 'Frame/Team profile',
  component: TeamProfile,
  parameters: { layout: 'fullscreen' },
  args: {
    team,
    season,
    seasons: [season],
    events: [past, upcoming, today],
    now: new Date('2026-12-12T13:00:00+02:00'),
    onSeasonChange: fn(),
    onRetry: fn(),
    directoryHref: '/teams?search=9101',
    flag: '🇮🇱',
    linkComponent: StoryLink
  },
  render: function Frame(args) {
    const [, update] = useGlobals();
    return (
      <>
        <PortalHeader
          pathname={teamHref(args.team.slug)}
          linkComponent={StoryLink}
          onLocaleChange={locale => update({ locale })}
          renderSearch={close => <StorySearch close={close} />}
        />
        <main id="portal-content" tabIndex={-1}>
          <Preview {...args} />
        </main>
      </>
    );
  }
} satisfies Meta<typeof TeamProfile>;

export default meta;
type Story = StoryObj<typeof meta>;

function eventLinks(main: HTMLElement) {
  return within(main)
    .getAllByRole('link')
    .map(link => link.getAttribute('href'))
    .filter(href => href?.startsWith('/event/'));
}

function teamLink(event: TeamEventResult) {
  return teamHref(team.slug, { slug: event.eventSlug });
}

export const ThreeEvents: Story = {
  play: async ({ canvas, args, globals }) => {
    const main = canvas.getByRole('main');
    const heading = within(main).getByRole('heading', { level: 1 });
    await expect(heading).toHaveAccessibleName(/#9101.*Orbits.*Lab 1.*חיפה/);
    await expect(within(heading).getByAltText('')).toHaveAttribute('src', team.logoUrl);
    await expect(within(main).getAllByRole('link')[0]).toHaveAttribute('href', args.directoryHref);
    await expect(
      within(main).getByText(copy[globals.locale as Locale].profile.today)
    ).toBeVisible();
    await expect(eventLinks(main)).toEqual([
      teamLink(today),
      teamLink(upcoming),
      teamLink(past),
      '/event/' + past.eventSlug
    ]);
  }
};

export const NoEvents: Story = {
  args: { events: [] },
  play: async ({ canvas, globals }) => {
    const main = canvas.getByRole('main');
    await expect(
      within(main).getByText(copy[globals.locale as Locale].profile.empty)
    ).toBeVisible();
    await expect(eventLinks(main)).toEqual([]);
  }
};

export const Upcoming: Story = {
  args: { events: [upcoming] },
  play: async ({ canvas }) => {
    await expect(eventLinks(canvas.getByRole('main'))).toEqual([teamLink(upcoming)]);
  }
};

export const WithoutAssignment: Story = {
  args: { events: [{ ...upcoming, hasTeamSchedule: false }] },
  play: async ({ canvas }) => {
    await expect(eventLinks(canvas.getByRole('main'))).toEqual(['/event/' + upcoming.eventSlug]);
  }
};

export const TwoEvents: Story = {
  args: { events: [{ ...past, published: false, results: null }, upcoming] },
  play: async ({ canvas, globals }) => {
    const main = canvas.getByRole('main');
    await expect(eventLinks(main)).toEqual([
      teamLink(upcoming),
      teamLink(past),
      '/event/' + past.eventSlug
    ]);
    await expect(
      within(main).getByText(copy[globals.locale as Locale].profile.unpublished)
    ).toBeVisible();
    await expect(within(main).queryAllByRole('definition')).toHaveLength(0);
  }
};

export const PastOnly: Story = {
  args: { events: [{ ...past, hasTeamSchedule: false }] },
  play: async ({ canvas, globals }) => {
    const locale = globals.locale as Locale;
    const main = canvas.getByRole('main');
    const awards = shared[locale].awards;
    await expect(eventLinks(main)).toEqual([teamLink(past), '/event/' + past.eventSlug]);
    await expect(main).toHaveTextContent(awards.champions.name);
    await expect(main).toHaveTextContent(awards.advancement.name);
    await expect(within(main).getByText(copy[locale].profile.best)).toBeVisible();
    await expect(
      within(main)
        .getAllByRole('definition')
        .map(item => item.textContent)
    ).toEqual(['405', '2', '375', '0', '405']);
  }
};

export const ZeroScore: Story = {
  args: {
    events: [
      {
        ...past,
        results: { ...results, awards: [], matches: [{ number: 1, score: 0 }], robotGameRank: null }
      }
    ]
  },
  play: async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getAllByRole('definition').map(item => item.textContent)).toEqual(['0', '0']);
  }
};

export const BestAverage: Story = {
  args: { events: [average] },
  play: async ({ canvas, globals }) => {
    const locale = globals.locale as Locale;
    const main = within(canvas.getByRole('main'));
    await expect(main.getByText(copy[locale].profile.bestAverage)).toBeVisible();
    await expect(main.getAllByRole('definition')[0]).toHaveTextContent(
      new Intl.NumberFormat(locale).format(48.33)
    );
  }
};

export const Unofficial: Story = {
  args: { events: [{ ...past, official: false, results: { ...results, awards: [] } }] },
  play: async ({ canvas, globals }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getAllByRole('definition')[0]).toHaveTextContent('405');
    await expect(main.queryByText(copy[globals.locale as Locale].profile.best)).toBeNull();
  }
};

export const MixedScoring: Story = {
  args: { events: [average, past] },
  play: async ({ canvas, globals }) => {
    const main = canvas.getByRole('main');
    const labels = copy[globals.locale as Locale].profile;
    await expect(eventLinks(main)).toEqual([
      teamLink(past),
      '/event/' + past.eventSlug,
      teamLink(average),
      '/event/' + average.eventSlug
    ]);
    await expect(within(main).queryByText(labels.best)).toBeNull();
    await expect(within(main).queryByText(labels.bestAverage)).toBeNull();
  }
};

export const BrokenLogo: Story = {
  args: { events: [today] },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 1 });
    const image = within(heading).getByAltText('');
    await fireEvent.error(image);
    await expect(image).toHaveAttribute('src', '/assets/default-avatar.svg');
    await expect(heading).toHaveTextContent('Orbits');
  }
};

export const ChangeSeason: Story = {
  args: { seasons: [season, previous] },
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const main = canvas.getByRole('main');
    await userEvent.click(within(main).getByRole('combobox'));
    const popup = within(canvasElement.ownerDocument.body);
    await userEvent.click(await popup.findByRole('option', { name: /UNEARTHED.*2025-2026/ }));
    await expect(args.onSeasonChange).toHaveBeenCalledWith(previous.slug);
    await expect(
      await within(main).findByRole('heading', { name: archived.eventName })
    ).toBeVisible();
    await expect(eventLinks(main)).toEqual([teamLink(archived), '/event/jerusalem-regional']);
  }
};

export const PreviousSeasonOnly: Story = {
  args: { season: undefined, seasons: [previous] },
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    await expect(within(main).queryByRole('combobox')).toBeNull();
    await expect(main).toHaveTextContent(previous.name);
    await expect(eventLinks(main)).toEqual([teamLink(archived), '/event/jerusalem-regional']);
  }
};

export const Unavailable: Story = {
  args: { events: undefined, error: true },
  play: async ({ canvas, globals, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('alert')).toBeVisible();
    await userEvent.click(
      main.getByRole('button', { name: copy[globals.locale as Locale].profile.retry })
    );
    await expect(args.onRetry).toHaveBeenCalledOnce();
  }
};
