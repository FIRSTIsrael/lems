import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import { live, orbits, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { EventFrame, type EventFrameProps } from './event-frame';
import type { Registration } from './event-view';
import { PortalHeader } from './portal-header';
import { colors } from './tokens';

// The API can return SQL counts as strings despite the numeric DTO.
const teamCount = '42' as unknown as number;
const divisions = [
  { id: 'ocean', name: 'Ocean', color: '#0066B3', teamCount, futureEdition: false },
  { id: 'forest', name: 'Forest', color: '#008753', teamCount, futureEdition: true }
];
const logo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#0066B3"/><circle cx="30" cy="18" r="12" fill="white"/></svg>'
  );
const names = ['Orbits', 'לוויינים', 'Iskry', 'Circuits', 'Lunar Lab', 'מפרשים', 'Nova'];
const roster: Registration[] = divisions.flatMap((division, group) =>
  Array.from({ length: Number(division.teamCount) }, (_, i) => {
    const index = i + group * 42;
    const number = orbits.number + index;
    const lab = Math.floor(index / names.length) + 1;
    const name = names[index % names.length];
    return {
      division,
      team: {
        ...orbits,
        id: String(number),
        number,
        slug: 'IL-' + number,
        name: lab === 1 ? name : name + ' ' + lab,
        affiliation: 'Lab ' + lab,
        logoUrl: index === 0 ? logo : null,
        region: 'IL',
        coordinates: null
      }
    };
  })
);

function Preview(args: EventFrameProps) {
  const [query, setQuery] = useState(args.query);
  const [view, setView] = useState(args.view);
  return (
    <EventFrame
      {...args}
      query={query}
      onQueryChange={value => {
        setQuery(value);
        args.onQueryChange(value);
      }}
      view={view}
      onViewChange={value => {
        setView(value);
        args.onViewChange(value);
      }}
    />
  );
}

const meta = {
  title: 'Frame/Event',
  component: EventFrame,
  parameters: { layout: 'fullscreen' },
  args: {
    event: {
      ...live,
      id: live.slug,
      seasonId: 'bioglow',
      seasonSlug: 'bioglow',
      seasonName: 'BIOGLOW',
      divisions
    },
    status: 'active',
    published: false,
    view: { section: 'teams', filter: 'all' },
    roster,
    query: '',
    onQueryChange: fn(),
    onViewChange: fn(),
    onSelect: fn(),
    onForget: fn(),
    onRetry: fn(),
    linkComponent: StoryLink,
    renderSearch: close => <StorySearch close={close} />
  },
  render: function Frame(args) {
    const [, update] = useGlobals();
    return (
      <>
        <PortalHeader
          pathname={'/event/' + args.event.slug}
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
} satisfies Meta<typeof EventFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FindTeam: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByText(/^84\s/)).toBeVisible();
    const input = main.getByRole('combobox', { name: /מספר|number|numer/i });
    await userEvent.type(input, '#9101');
    const popup = within(canvasElement.ownerDocument.body);
    const option = await popup.findByRole('option', { name: /#9101.*Orbits/ });
    await expect(option).toHaveTextContent('Ocean');
    await expect(within(option).getByAltText('')).toHaveAttribute('src', logo);
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith(roster[0]);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(main.getByRole('button', { name: /ניקוי|clear|wyczyść/i }));
    await expect(input).toHaveValue('');
  }
};

export const Division: Story = {
  args: { status: 'past', published: true },
  play: async ({ canvas, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getAllByRole('listitem')).toHaveLength(84);
    const menu = within(main.getByRole('navigation'));
    const toggle = menu.queryByRole('button');
    if (toggle) await userEvent.click(toggle);
    await userEvent.click(menu.getByRole('radio', { name: 'Forest' }));
    await expect(args.onViewChange).toHaveBeenCalledWith({ ...args.view, division: 'forest' });
    await expect(await main.findAllByRole('listitem')).toHaveLength(42);
    await expect(main.queryByText('#9101')).toBeNull();
    if (toggle) await userEvent.click(toggle);
    await expect(menu.getByRole('radio', { name: 'Forest' })).toBeChecked();
    await expect(menu.queryByRole('combobox')).toBeNull();
    const links = menu.getAllByRole('link');
    await expect(links.map(link => link.getAttribute('href'))).toEqual(
      ['6', '3', '4', '5', '1', '2', '0', 'schedule'].map(
        tab => '/event/demo-live?tab=' + tab + '&division=forest'
      )
    );
    await expect(links[6]).toHaveAttribute('aria-current', 'page');
    await expect(links[6]).toHaveStyle({ color: colors.ink, fontWeight: '700' });
  }
};

export const SelectedScore: Story = {
  args: {
    view: { section: 'results', filter: 'all', team: orbits.slug, division: 'ocean' }
  },
  play: async ({ canvas, userEvent, args }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('combobox')).toHaveAccessibleName(/תוצאות|scoreboard|wynikach/i);
    await userEvent.click(
      main.getByRole('button', { name: /ניקוי בחירת|Clear team|Wyczyść wybór/i })
    );
    await expect(args.onViewChange).toHaveBeenCalledWith({ ...args.view, team: undefined });
    await expect(args.onForget).not.toHaveBeenCalled();
  }
};
