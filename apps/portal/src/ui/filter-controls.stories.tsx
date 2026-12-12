import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Box } from '@mui/material';
import {
  EventsSearchSection,
  filterEvents
} from '../app/[locale]/events/components/events-search-section';
import { EventFilter } from '../app/[locale]/events/event-filter';
import { ChoiceGroup, FilterInput } from './filter-controls';

const meta = {
  title: 'Patterns/Filter controls',
  component: FilterInput,
  parameters: { layout: 'padded' }
} satisfies Meta<typeof FilterInput>;

export default meta;
type Story = StoryObj;

const events = [
  { name: 'Demo North', location: 'חיפה', status: 'active' },
  { name: 'Demo South', location: 'באר שבע', status: 'upcoming' },
  { name: 'Warszawa', location: 'Łódź', status: 'past' }
] as const;

export const EventFilters: Story = {
  render: function EventFiltersPreview() {
    const locale = useLocale();
    const [search, setSearch] = useState('');
    const [value, setValue] = useState(EventFilter.ALL);
    return (
      <EventsSearchSection
        searchValue={search}
        onSearchChange={setSearch}
        filterTab={value}
        onFilterChange={setValue}
        events={filterEvents([...events], search, locale)}
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox');
    await expect(input).toHaveAccessibleName();
    await expect(canvas.getByRole('radiogroup')).toHaveAccessibleName();
    const options = canvas.getAllByRole('radio');
    await expect(options[0]).toBeChecked();
    await userEvent.type(input, ' demo ');
    await expect(options[0]).toHaveAccessibleName(/\(2\)/);
    await expect(options[3]).toHaveAccessibleName(/\(0\)/);
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
    await userEvent.type(input, 'ŁÓDŹ');
    await expect(options[3]).toHaveAccessibleName(/\(1\)/);
    await expect(options[0]).toHaveAccessibleName(/\(1\)/);
    await userEvent.click(canvas.getByRole('button'));
    await expect(input).toHaveFocus();
    await expect(options[0]).toHaveAccessibleName(/\(3\)/);
    await userEvent.click(options[1]);
    await expect(options[1]).toBeChecked();
    await expect(options[0]).not.toBeChecked();
  }
};

export const Edition: Story = {
  render: function EditionPreview() {
    const t = useTranslations('pages.tools.edition');
    const [value, setValue] = useState('founders');
    return (
      <Box sx={{ maxWidth: 360 }}>
        <ChoiceGroup
          label={t('label')}
          value={value}
          onChange={setValue}
          options={[
            { value: 'founders', label: t('founders') },
            { value: 'future', label: t('future') }
          ]}
        />
      </Box>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const [founders, future] = canvas.getAllByRole('radio');
    await expect(founders).toBeChecked();
    founders.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(future).toHaveFocus();
    await expect(future).toBeChecked();
    await expect(founders).not.toBeChecked();
    await userEvent.click(future);
    await expect(future).toBeChecked();
  }
};
