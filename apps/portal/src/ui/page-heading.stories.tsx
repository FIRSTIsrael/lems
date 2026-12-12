import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SeasonField } from './season-field';
import { FilterInput } from './filter-controls';
import { DirectoryTitle } from './directory-title';
import { PageHeading } from './page-heading';

const meta = {
  title: 'Patterns/Page heading',
  component: PageHeading,
  parameters: { layout: 'padded' }
} satisfies Meta<typeof PageHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

function SeasonSelect() {
  const t = useTranslations('pages.events');
  const [value, setValue] = useState('bioglow');
  return (
    <SeasonField
      label={t('select-season')}
      value={value}
      onChange={setValue}
      seasons={[
        { slug: 'bioglow', name: 'BIOGLOW' },
        { slug: 'unearthed', name: 'UNEARTHED' }
      ]}
    />
  );
}

export const WithSeason: Story = {
  args: { title: <DirectoryTitle page="events" />, actions: <SeasonSelect /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveAccessibleName();
    await expect(canvas.getByRole('combobox')).toHaveAccessibleName();
  }
};

function TeamSearch() {
  const t = useTranslations('pages.teams');
  const [value, setValue] = useState('');
  return <FilterInput placeholder={t('search.placeholder')} value={value} onChange={setValue} />;
}

export const WithSearch: Story = {
  args: { title: <DirectoryTitle page="teams" />, children: <TeamSearch /> }
};
