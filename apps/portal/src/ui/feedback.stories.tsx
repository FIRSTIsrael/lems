import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useTranslations } from 'next-intl';
import GroupsIcon from '@mui/icons-material/Groups';
import { Feedback } from './feedback';

const meta = {
  title: 'Patterns/Feedback',
  component: Feedback,
  parameters: { layout: 'padded' }
} satisfies Meta<typeof Feedback>;

export default meta;
type Story = StoryObj;

export const Loading: Story = {
  render: function LoadingSeason() {
    const t = useTranslations('pages.season');
    return <Feedback kind="loading" message={t('loading')} />;
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar')).toHaveAccessibleName();
  }
};

export const NoResults: Story = {
  render: function NoTeams() {
    const t = useTranslations('pages.teams.no-results');
    return (
      <Feedback kind="empty" title={t('title')} message={t('message')} icon={<GroupsIcon />} />
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toBeVisible();
  }
};

const retry = fn().mockName('Retry');

export const ErrorWithRetry: Story = {
  render: function SeasonError() {
    const t = useTranslations('pages.season');
    return (
      <Feedback kind="error" message={t('error')} action={{ label: t('retry'), onClick: retry }} />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeVisible();
    const button = canvas.getByRole('button');
    await expect(button).toHaveAccessibleName();
    button.focus();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(retry).toHaveBeenCalled();
  }
};
