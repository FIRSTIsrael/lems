import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent } from 'storybook/test';
import { Typography } from '@mui/material';
import { navigate, orbits, StoryLink } from '../../.storybook/fixtures';
import { TeamIdentity } from './team-identity';

// A wide logo makes any accidental cropping of the outer orbit visible.
const logo =
  'data:image/svg+xml,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 40">
    <circle cx="32" cy="20" r="16" fill="#0066B3"/>
    <ellipse cx="32" cy="20" rx="30" ry="8" transform="rotate(-20 32 20)" fill="none" stroke="#121212" stroke-width="3"/>
    <circle cx="58" cy="8" r="5" fill="#ED1C24"/>
  </svg>`);

const meta = {
  title: 'Patterns/Team identity',
  component: TeamIdentity,
  parameters: { layout: 'padded' },
  args: { team: { ...orbits, logoUrl: logo } }
} satisfies Meta<typeof TeamIdentity>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Directory: Story = {
  args: { region: 'IL', secondary: 'חיפה · Lab 1' },
  play: async ({ canvas }) => {
    const image = canvas.getByAltText('');
    await expect(image).toHaveAttribute('src', logo);
    await expect(image).toHaveStyle({ objectFit: 'contain', width: '36px', height: '36px' });
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.getByText('#9101')).toHaveAttribute('dir', 'ltr');
  }
};

export const Compact: Story = {
  args: { size: 'small', team: { ...orbits, name: 'רובוטיקה וחדשנות' } },
  render: args => (
    <StoryLink href="/teams/IL-9101" style={{ display: 'inline-flex', maxWidth: 150 }}>
      <TeamIdentity {...args} />
    </StoryLink>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: /#9101.*רובוטיקה וחדשנות/ });
    await expect(canvas.getByAltText('')).toHaveAttribute('src', '/assets/default-avatar.svg');
    await expect(canvas.getByAltText('')).toHaveStyle({ width: '26px' });
    link.focus();
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledWith('/teams/IL-9101');
  }
};

export const Heading: Story = {
  args: { size: 'large' },
  render: args => (
    <Typography variant="h1">
      <TeamIdentity {...args} />
    </Typography>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveAccessibleName('#9101 Orbits');
    await expect(canvas.getByAltText('')).toHaveStyle({ width: '48px' });
  }
};

export const FailedLogo: Story = {
  play: async ({ canvas }) => {
    const image = canvas.getByAltText('');
    await fireEvent.error(image);
    await expect(image).toHaveAttribute('src', '/assets/default-avatar.svg');
    await expect(canvas.getByText('Orbits')).toBeVisible();
  }
};
