import { useState } from 'react';
import { Box } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { live } from '../../.storybook/fixtures';
import { PortalSearch, type PortalSearchProps } from './portal-search';
import { normalizeQuery } from './portal-search-targets';
import { colors } from './tokens';

const team = {
  type: 'team',
  id: 'team-9101',
  slug: 'IL-9101',
  title: 'Orbits (Demo) #9101',
  location: 'חיפה, Demo Lab 1',
  region: 'IL'
} satisfies PortalSearchProps['results'][number];

function SearchPreview({
  query: initialQuery,
  results,
  onQueryChange,
  ...props
}: PortalSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const term = normalizeQuery(query).toLowerCase();
  const matches = results.filter(result =>
    [result.title, result.location].some(text => text.toLowerCase().includes(term))
  );
  const home = props.size === 'home';

  return (
    <Box
      sx={{
        maxWidth: home ? 800 : 320,
        minHeight: 280,
        ...(home && { bgcolor: colors.homeIntro, p: 2 })
      }}
    >
      <PortalSearch
        {...props}
        query={query}
        onQueryChange={value => {
          setQuery(value);
          onQueryChange(value);
        }}
        results={matches}
      />
    </Box>
  );
}

const meta = {
  title: 'Patterns/Search',
  component: PortalSearch,
  parameters: { layout: 'padded' },
  render: args => <SearchPreview {...args} />,
  args: {
    query: '',
    size: 'nav',
    onQueryChange: fn(),
    onNavigate: fn(),
    results: [
      team,
      {
        type: 'event',
        id: 'event-demo-live',
        slug: 'demo-live',
        title: 'מוקדמות חיפה (Demo)',
        location: 'חיפה',
        region: 'IL'
      }
    ]
  }
} satisfies Meta<typeof PortalSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Navigation: Story = {};

export const TeamToday: Story = {
  args: { size: 'home', results: [{ ...team, todayEvents: [live] }] },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    const popup = within(canvasElement.ownerDocument.body);
    await userEvent.type(input, '#9101');
    const result = await popup.findByRole('option');
    await expect(result).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
    await expect(result).toHaveTextContent('IL #9101');
    await expect(result).toHaveTextContent(live.name);
    await userEvent.keyboard('{Enter}');
    await expect(args.onNavigate).toHaveBeenCalledWith('/event/demo-live/team/IL-9101');
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue('');
    await userEvent.type(input, '9101');
    await expect(await popup.findByRole('option')).toHaveAttribute(
      'href',
      '/event/demo-live/team/IL-9101'
    );
  }
};

export const ChooseEvent: Story = {
  args: {
    query: '9101',
    results: [
      {
        ...team,
        todayEvents: [live, { name: 'Open Lab', location: 'Warszawa', slug: 'open-lab' }]
      }
    ]
  },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    const popup = within(canvasElement.ownerDocument.body);
    await userEvent.click(input);
    const options = await popup.findAllByRole('option');
    await expect(options).toHaveLength(2);
    await expect(options[0]).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
    await expect(options[1]).toHaveAttribute('href', '/event/open-lab/team/IL-9101');
    await expect(options[1]).toHaveAccessibleName(/Open Lab.*Warszawa/);
    await userEvent.keyboard('{Enter}');
    await expect(args.onNavigate).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(input).toHaveAttribute('aria-activedescendant', options[1].id);
    await userEvent.keyboard('{Enter}');
    await expect(args.onNavigate).toHaveBeenCalledWith('/event/open-lab/team/IL-9101');
    await expect(input).toHaveFocus();
  }
};

export const TeamProfile: Story = {
  args: { results: [{ ...team, todayEvents: [] }] },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, '9101');
    const result = await within(canvasElement.ownerDocument.body).findByRole('option');
    await userEvent.click(result);
    await expect(args.onNavigate).toHaveBeenCalledWith('/teams/IL-9101');
    await expect(input).toHaveValue('');
  }
};

export const HomeSubmit: Story = {
  args: { size: 'home', results: [{ ...team, todayEvents: [live] }] },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    const submit = canvas.getByRole('button');
    await expect(submit).toHaveAccessibleName();
    await userEvent.type(input, '#9101');
    await within(canvasElement.ownerDocument.body).findByRole('option');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(submit);
    await expect(args.onNavigate).toHaveBeenCalledTimes(1);
    await expect(args.onNavigate).toHaveBeenCalledWith('/event/demo-live/team/IL-9101');
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  }
};

export const HomeResults: Story = {
  args: { size: 'home', query: 'חיפה' },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    const submit = canvas.getByRole('button', {
      name: canvas.getByRole('search').getAttribute('aria-label') ?? ''
    });
    await userEvent.click(input);
    const popup = within(canvasElement.ownerDocument.body);
    const options = await popup.findAllByRole('option');
    await expect(options).toHaveLength(2);
    await expect(options[0]).toHaveAttribute('href', '/teams/IL-9101');
    await expect(options[1]).toHaveAttribute('href', '/event/demo-live');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(submit);
    await expect(await popup.findAllByRole('option')).toHaveLength(2);
    await expect(input).toHaveFocus();
    await expect(args.onNavigate).not.toHaveBeenCalled();
  }
};

export const Keyboard: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    const popup = within(canvasElement.ownerDocument.body);
    await userEvent.type(input, 'Demo');
    await popup.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onNavigate).toHaveBeenCalledWith('/event/demo-live');
    await expect(input).toHaveValue('');
    await userEvent.type(input, '9101');
    await popup.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveValue('9101');
  }
};

const focus: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('combobox'));
};

export const MinimumLength: Story = { args: { query: '9' }, play: focus };
export const Loading: Story = { args: { query: '9101', loading: true }, play: focus };
export const NoMatches: Story = { args: { query: '9999' }, play: focus };
export const Unavailable: Story = { args: { query: 'Demo', error: true }, play: focus };
