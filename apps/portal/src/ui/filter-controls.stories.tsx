import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Box } from '@mui/material';
import { ChoiceGroup, FilterInput } from './filter-controls';

const meta = {
  title: 'Patterns/Filter controls',
  component: FilterInput,
  parameters: { layout: 'padded' }
} satisfies Meta<typeof FilterInput>;

export default meta;
type Story = StoryObj;

export const LocalSearch: Story = {
  render: function SearchPreview() {
    const t = useTranslations('pages.teams');
    const [value, setValue] = useState('');
    return <FilterInput placeholder={t('search.placeholder')} value={value} onChange={setValue} />;
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox');
    await expect(input).toHaveAccessibleName();
    await userEvent.type(input, 'Łódź');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
    await userEvent.type(input, 'חיפה');
    await userEvent.click(canvas.getByRole('button'));
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue('');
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
