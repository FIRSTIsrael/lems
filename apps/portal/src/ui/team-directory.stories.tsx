import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fireEvent, fn, within } from 'storybook/test';
import type { Team } from '@lems/types/api/portal';
import { live, navigate, orbits, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { PortalHeader } from './portal-header';
import { minimumQueryLength } from './portal-search-targets';
import { TeamDirectory, type TeamDirectoryProps } from './team-directory';
import { resolveTeamSearch } from './team-search';

const workshop = { slug: 'haifa-practice', name: 'מפגש קבוצות הצפון', location: 'חיפה' };
const recent = { teamSlug: orbits.slug, eventSlug: live.slug, number: orbits.number };
const names = [
  'Orbits',
  'פוטונים',
  'Pixel Pulse',
  'צוות הגלקסיה',
  'Iskry',
  'Lunar Labs',
  'Byte Builders',
  'מפרשים'
];
const cities = ['חיפה', 'תל אביב', 'אשדוד', 'ירושלים', 'Warszawa', 'באר שבע', 'נתניה', 'רעננה'];
const teams: Team[] = names.map((name, index) => {
  const number = orbits.number + index;
  const region = index === 4 ? 'PL' : 'IL';
  const slug = region + '-' + number;
  return {
    ...orbits,
    id: slug,
    slug,
    number,
    region,
    name,
    city: cities[index],
    affiliation: 'Lab ' + (index + 1),
    coordinates: null,
    todayEvents: [live]
  };
});
const profiles = teams.map(team => ({ ...team, todayEvents: [] }));
const multipleEvents = { ...teams[0], todayEvents: [live, workshop] };
const profile = '/teams/IL-9101';
const teamDay = '/event/demo-live/team/IL-9101';

function Preview(args: TeamDirectoryProps) {
  const [query, setQuery] = useState(args.query);
  const [forgotten, setForgotten] = useState(false);
  const { region, term } = resolveTeamSearch(query, ['IL', 'PL']);
  const needle = term.toLowerCase();
  const matches = args.teams?.filter(
    team =>
      (!region || team.region === region) &&
      (term.length < minimumQueryLength ||
        String(team.number).startsWith(needle) ||
        [team.name, team.affiliation, team.city].some(value =>
          value.toLowerCase().includes(needle)
        ))
  );
  return (
    <TeamDirectory
      {...args}
      teams={matches}
      totalCount={matches?.length}
      recent={forgotten ? undefined : args.recent}
      onForget={() => {
        setForgotten(true);
        args.onForget?.();
      }}
      query={query}
      search={{ region, term }}
      onQueryChange={value => {
        setQuery(value);
        args.onQueryChange(value);
      }}
    />
  );
}

const meta = {
  title: 'Frame/Teams',
  component: TeamDirectory,
  parameters: { layout: 'fullscreen' },
  args: {
    teams,
    numberOfPages: 1,
    page: 1,
    query: '',
    search: { region: '', term: '' },
    onQueryChange: fn(),
    onPageChange: fn(),
    onRetry: fn(),
    onForget: fn(),
    linkComponent: StoryLink
  },
  argTypes: { linkComponent: { control: false } },
  render: function Frame(args) {
    const [, update] = useGlobals();
    return (
      <>
        <PortalHeader
          pathname="/teams"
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
} satisfies Meta<typeof TeamDirectory>;
export default meta;
type Story = StoryObj<typeof meta>;

function destinations(container: HTMLElement) {
  return within(container)
    .queryAllByRole('link')
    .map(link => link.getAttribute('href'));
}

export const CompetitionDay: Story = {
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    await expect(within(main).getByRole('heading', { level: 1 })).toBeVisible();
    await expect(within(main).getByRole('link', { name: live.name })).toHaveAttribute(
      'href',
      '/event/demo-live'
    );
    const links = within(main).getAllByRole('link', { name: /9101/ });
    await expect(links.map(link => link.getAttribute('href'))).toEqual([profile, teamDay]);
    await expect(links[0]).toHaveAccessibleName(/Orbits/);
    await expect(destinations(main)).toContain('/event/demo-live/team/PL-9105');
  }
};

export const MixedEvents: Story = {
  args: {
    teams: [multipleEvents, teams[1], { ...teams[2], todayEvents: [workshop] }, profiles[3]]
  },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole('main');
    const summary = main.querySelector('details > summary')!;
    await expect(summary).toHaveTextContent(orbits.name);
    await userEvent.click(summary);
    await expect(destinations(main)).toContain(teamDay);
    await expect(destinations(main)).toContain('/event/haifa-practice/team/IL-9101');
    await expect(destinations(main)).toContain('/teams/IL-9104');
  }
};

export const NoEventsToday: Story = {
  args: { teams: profiles },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole('main');
    const links = destinations(main);
    await expect(links).toContain(profile);
    await expect(links).not.toContain(teamDay);
    navigate.mockClear();
    const input = within(main).getByRole('searchbox');
    await userEvent.type(input, '9101{Enter}');
    await expect(navigate).toHaveBeenCalledWith(profile);
    await userEvent.clear(input);
  }
};

export const ExactNumber: Story = {
  play: async ({ canvas, userEvent }) => {
    navigate.mockClear();
    const input = within(canvas.getByRole('main')).getByRole('searchbox');
    await userEvent.type(input, '#9101{Enter}');
    await expect(navigate).toHaveBeenCalledTimes(1);
    await expect(navigate).toHaveBeenCalledWith(teamDay);
  }
};

export const ExactNumberMultipleEvents: Story = {
  args: { teams: [multipleEvents, teams[1]] },
  play: async ({ canvas, userEvent }) => {
    navigate.mockClear();
    const main = canvas.getByRole('main');
    const input = within(main).getByRole('searchbox');
    await userEvent.type(input, '9101');
    const chooser = main.querySelector('details')!;
    await expect(chooser).not.toHaveAttribute('open');
    await userEvent.keyboard('{Enter}');
    await expect(chooser).toHaveAttribute('open');
    await expect(destinations(chooser)).toEqual([teamDay, '/event/haifa-practice/team/IL-9101']);
    await expect(navigate).not.toHaveBeenCalled();
  }
};

export const DuplicateNumbers: Story = {
  args: {
    teams: [profiles[0], { ...profiles[4], id: 'PL-9101', slug: 'PL-9101', number: 9101 }],
    query: '#9101'
  },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole('main');
    const links = destinations(main);
    await expect(links).toContain(profile);
    await expect(links).toContain('/teams/PL-9101');
    navigate.mockClear();
    await userEvent.click(within(main).getByRole('searchbox'));
    await userEvent.keyboard('{Enter}');
    await expect(navigate).not.toHaveBeenCalled();
  }
};

export const MixedDirections: Story = {
  args: {
    teams: [
      {
        ...profiles[0],
        name: 'רובוטיקה בגליל Robotics & Engineering Club 2026',
        affiliation: 'מרכז מדעים וטכנולוגיה אזורי קמפוס הגליל העליון'
      },
      {
        ...profiles[4],
        name: 'Młodzi konstruktorzy robotów i odkrywcy kosmosu',
        affiliation: 'Szkoła Podstawowa im. Marii Skłodowskiej-Curie'
      },
      profiles[6]
    ]
  },
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    await expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth + 1);
    await expect(within(main).getByRole('link', { name: /Robotics/ })).toHaveAttribute(
      'href',
      profile
    );
  }
};

export const SearchResult: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const main = canvas.getByRole('main');
    await userEvent.type(within(main).getByRole('searchbox'), 'orb');
    await expect(args.onQueryChange).toHaveBeenLastCalledWith('orb');
    const mark = within(main).getByText(/^orb$/i, { selector: 'mark' });
    await expect(mark).toBeVisible();
    await expect(mark.closest('a')).toHaveAttribute('href', profile);
    await expect(destinations(main)).toContain(teamDay);
  }
};

export const EmptyRecovery: Story = {
  args: { query: 'Missing club' },
  play: async ({ canvas, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    const input = main.getByRole('searchbox');
    await expect(main.queryByRole('link', { name: /9101/ })).toBeNull();
    const search = main.getByRole('search');
    const reset = main.getAllByRole('button').find(button => !search.contains(button))!;
    await userEvent.click(reset);
    await expect(args.onQueryChange).toHaveBeenLastCalledWith('');
    await expect(input).toHaveValue('');
    await expect(main.getByRole('link', { name: /Orbits/ })).toBeVisible();
  }
};

export const CountrySearch: Story = {
  args: { teams: profiles },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole('main');
    const input = within(main).getByRole('searchbox');
    await expect(within(main).queryByRole('combobox')).toBeNull();
    const results = () => destinations(main).filter(href => href?.startsWith('/teams/'));
    for (const [query, region] of [
      ['Israel', 'IL'],
      ['ישראל', 'IL'],
      ['PL', 'PL']
    ]) {
      await userEvent.type(input, query);
      const expected = profiles
        .filter(team => team.region === region)
        .map(team => '/teams/' + team.slug);
      await expect(results()).toEqual(expected);
      await userEvent.clear(input);
      await expect(results()).toHaveLength(profiles.length);
    }
  }
};

export const RecentTeam: Story = {
  args: { recent },
  play: async ({ canvas }) => {
    await expect(
      destinations(canvas.getByRole('main')).filter(href => href === teamDay)
    ).toHaveLength(2);
  }
};

export const RemoveShortcut: Story = {
  args: { recent },
  play: async ({ canvas, userEvent, args }) => {
    const main = canvas.getByRole('main');
    await userEvent.click(
      within(main).getByRole('button', { name: /הסרת הקיצור|Remove team|Usuń skrót/ })
    );
    await expect(args.onForget).toHaveBeenCalledTimes(1);
    await expect(destinations(main).filter(href => href === teamDay)).toHaveLength(1);
  }
};

export const ExpiredShortcut: Story = {
  args: { teams: profiles, recent },
  play: async ({ canvas }) => {
    await expect(destinations(canvas.getByRole('main'))).not.toContain(teamDay);
  }
};

// The portal's horizontal brand asset exercises image sizing only.
const wide = '/assets/first-horizontal.svg';
export const ImageFallbacks: Story = {
  args: {
    teams: [
      { ...profiles[0], logoUrl: wide },
      { ...profiles[1], logoUrl: 'data:image/png;base64,AA==' },
      profiles[2]
    ]
  },
  play: async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    const image = (number: number) =>
      within(main.getByRole('link', { name: new RegExp(String(number)) })).getByAltText('');
    await expect(image(9101)).toHaveAttribute('src', wide);
    await expect(image(9101)).toHaveStyle({ objectFit: 'contain' });
    await fireEvent.error(image(9102));
    await expect(image(9102)).toHaveAttribute('src', '/assets/default-avatar.svg');
    await expect(image(9103)).toHaveAttribute('src', '/assets/default-avatar.svg');
  }
};

export const Loading: Story = { args: { teams: undefined } };
export const Offline: Story = {
  args: { teams: undefined, error: true },
  play: async ({ canvas, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('alert')).toBeVisible();
    await userEvent.click(
      main.getByRole('button', { name: /נסו שוב|ניסיון נוסף|Try again|Retry|Spróbuj ponownie/i })
    );
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
  }
};
