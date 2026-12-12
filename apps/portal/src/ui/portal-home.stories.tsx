import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import {
  eventExamples,
  live,
  orbits,
  StoryLink,
  StorySearch,
  navigate
} from '../../.storybook/fixtures';
import { PortalHome, type PortalHomeProps } from './portal-home';
import { PortalHeader } from './portal-header';

const events = eventExamples.map(event => ({ ...event, endDate: event.startDate }));
const recent = { teamSlug: orbits.slug, number: orbits.number, eventSlug: live.slug };

function Screen({
  args,
  onLocaleChange
}: {
  args: PortalHomeProps;
  onLocaleChange: ComponentProps<typeof PortalHeader>['onLocaleChange'];
}) {
  const [hidden, setHidden] = useState(false);
  return (
    <>
      <PortalHeader
        pathname="/"
        linkComponent={StoryLink}
        onLocaleChange={onLocaleChange}
        renderSearch={close => <StorySearch close={close} />}
      />
      <main id="portal-content" tabIndex={-1}>
        <PortalHome
          {...args}
          recentTeam={hidden ? undefined : args.recentTeam}
          onForget={() => {
            setHidden(true);
            args.onForget?.();
          }}
        />
      </main>
    </>
  );
}

const meta = {
  title: 'Frame/Home',
  component: PortalHome,
  parameters: { layout: 'fullscreen' },
  args: {
    season: { slug: 'bioglow', name: 'BIOGLOW (Demo)' },
    events,
    onRetry: fn(),
    onForget: fn(),
    linkComponent: StoryLink,
    search: <StorySearch />
  },
  argTypes: { search: { control: false }, linkComponent: { control: false } },
  render: function Render(args) {
    const [, update] = useGlobals();
    return <Screen args={args} onLocaleChange={locale => update({ locale })} />;
  }
} satisfies Meta<typeof PortalHome>;
export default meta;
type Story = StoryObj<typeof meta>;

export const CompetitionDay: Story = {
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(within(items[0]).getByRole('heading')).toHaveTextContent(events[0].name);
    await expect(within(items[1]).getByRole('link')).toHaveAttribute('href', '/event/demo-next');
    await expect(within(items[2]).getByRole('link')).toHaveAttribute(
      'href',
      '/event/demo-past?tab=1'
    );
  }
};
export const FindTeam: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const search = within(canvas.getByRole('search'));
    const submit = search.getByRole('button');
    await userEvent.type(search.getByRole('combobox'), '#9101');
    await within(canvasElement.ownerDocument.body).findByRole('option');
    await userEvent.click(submit);
    await expect(navigate).toHaveBeenCalledWith('/event/demo-live/team/IL-9101');
  }
};
export const ReturnToTeam: Story = {
  args: { recentTeam: recent },
  play: async ({ canvas, userEvent, args }) => {
    const link = canvas.getByRole('link', { name: /9101/ });
    await expect(link).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
    await userEvent.click(
      canvas.getByRole('button', { name: /הסרת הקיצור|Remove team|Usuń skrót/ })
    );
    await expect(args.onForget).toHaveBeenCalled();
    await expect(canvas.queryByRole('link', { name: /9101/ })).toBeNull();
  }
};
export const BetweenEvents: Story = {
  args: { events: [events[2], events[1]], recentTeam: recent },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: /9101/ })).toBeNull();
    await expect(canvas.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(events[1].name);
  }
};
export const BeforePublication: Story = {
  args: { events: [{ ...events[2], published: false }] },
  play: async ({ canvas }) => {
    const item = within(canvas.getByRole('listitem'));
    await expect(item.getByRole('link')).toHaveAttribute('href', '/event/demo-past');
  }
};
export const NoEvents: Story = { args: { events: [] } };
export const NoSeason: Story = { args: { events: undefined, season: null } };
export const Loading: Story = { args: { events: undefined, season: undefined } };
export const NetworkError: Story = {
  args: { events: undefined, error: true },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /נסו שוב|Retry|Try again|Spróbuj ponownie/ })
    );
    await expect(args.onRetry).toHaveBeenCalled();
    await expect(canvas.getByRole('combobox')).toBeEnabled();
  }
};
export const LastUpdate: Story = { args: { error: true } };
