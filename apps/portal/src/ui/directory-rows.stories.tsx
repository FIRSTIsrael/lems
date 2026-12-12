import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { orbits, eventExamples, live, StoryLink, navigate } from '../../.storybook/fixtures';
import { PageHeading } from './page-heading';
import { DirectoryList, EventRow, TeamIdentity, TeamRow } from './directory-rows';

const meta = {
  title: 'Patterns/Directory rows',
  component: DirectoryList,
  parameters: { layout: 'padded' },
  args: { children: null },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof DirectoryList>;

export default meta;
type Story = StoryObj<typeof meta>;

const israel = (
  <span role="img" aria-label="IL">
    🇮🇱
  </span>
);

export const Events: Story = {
  render: () => (
    <DirectoryList>
      {eventExamples.map(event => (
        <EventRow key={event.slug} event={event} linkComponent={StoryLink} flag={israel} />
      ))}
    </DirectoryList>
  ),
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(3);
    await expect(links[0]).toHaveAttribute('href', '/event/demo-live');
    await expect(links[1]).toHaveAttribute('href', '/event/demo-next');
    await expect(links[2]).toHaveAttribute('href', '/event/demo-past?tab=1');
  }
};

export const Teams: Story = {
  render: () => (
    <DirectoryList>
      <TeamRow linkComponent={StoryLink} team={{ ...orbits, region: 'IL' }} />
      <TeamRow
        linkComponent={StoryLink}
        team={{
          ...orbits,
          region: 'PL',
          slug: 'PL-9105',
          name: 'Iskry (Demo)',
          number: 9105,
          city: 'Warszawa',
          affiliation: 'Demo Lab 5'
        }}
      />
      <TeamRow
        linkComponent={StoryLink}
        team={{
          ...orbits,
          region: 'IL',
          slug: 'IL-9108',
          name: 'רובוטיקה וחדשנות (Demo)',
          number: 9108,
          city: 'רעננה',
          affiliation: 'Demo Lab 8'
        }}
      />
    </DirectoryList>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: /Orbits/ })).toHaveAttribute(
      'href',
      '/teams/IL-9101'
    );
    await expect(canvas.getByText('#9101')).toHaveAttribute('dir', 'ltr');
  }
};

export const TeamDay: Story = {
  render: () => (
    <DirectoryList>
      <TeamRow linkComponent={StoryLink} team={{ ...orbits, region: 'IL', todayEvents: [live] }} />
      <TeamRow
        linkComponent={StoryLink}
        team={{
          ...orbits,
          slug: 'PL-9101',
          region: 'PL',
          name: 'Iskry',
          todayEvents: [
            { slug: 'regional', name: 'Regional', location: 'Łódź' },
            { slug: 'national', name: 'National', location: 'Warszawa' }
          ]
        }}
      />
    </DirectoryList>
  ),
  play: async ({ canvas, userEvent }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(3);
    await expect(links[0]).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
    await expect(links[1]).toHaveAttribute('href', '/event/regional/team/PL-9101');
    await expect(links[2]).toHaveAttribute('href', '/event/national/team/PL-9101');
    links[0].focus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
    await userEvent.tab();
    await expect(links[2]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(navigate).toHaveBeenCalledWith('/event/national/team/PL-9101');
  }
};

export const TeamHeading: Story = {
  render: () => <PageHeading title={<TeamIdentity team={orbits} flag={israel} />} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1, name: /Orbits/ })).toHaveTextContent(
      '#9101'
    );
  }
};
