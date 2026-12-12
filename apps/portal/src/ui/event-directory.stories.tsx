import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import { eventExamples, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { EventDirectory } from './event-directory';
import { PortalHeader } from './portal-header';

const season = { slug: 'bioglow', name: 'BIOGLOW' };
const previous = { slug: 'unearthed', name: 'UNEARTHED' };
const [today, upcoming, past] = eventExamples;
const later = {
  ...upcoming,
  slug: 'south-practice',
  name: 'מפגש קבוצות הדרום',
  official: false,
  location: 'באר שבע',
  startDate: new Date('2026-12-26T08:00:00+02:00'),
  endDate: new Date('2026-12-26T17:00:00+02:00')
};

const meta = {
  title: 'Frame/Events',
  component: EventDirectory,
  parameters: { layout: 'fullscreen' },
  args: {
    season,
    seasons: [season],
    events: [past, upcoming, today],
    onRetry: fn(),
    onSeasonChange: fn(),
    linkComponent: StoryLink
  },
  argTypes: { linkComponent: { control: false } },
  render: function Screen(args) {
    const [, update] = useGlobals();
    return (
      <>
        <PortalHeader
          pathname="/events"
          linkComponent={StoryLink}
          onLocaleChange={locale => update({ locale })}
          renderSearch={close => <StorySearch close={close} eventsFirst />}
        />
        <main id="portal-content" tabIndex={-1}>
          <EventDirectory {...args} />
        </main>
      </>
    );
  }
} satisfies Meta<typeof EventDirectory>;

export default meta;
type Story = StoryObj<typeof meta>;

function destinations(item: HTMLElement) {
  return within(item)
    .getAllByRole('link')
    .map(link => link.getAttribute('href'));
}

export const Upcoming: Story = {
  args: { events: [past, later, upcoming, today] },
  play: async ({ canvas }) => {
    const content = canvas.getByRole('main');
    const main = within(content);
    await expect(content).not.toHaveTextContent(season.name);
    await expect(main.queryByRole('combobox')).toBeNull();
    await expect(main.queryByRole('searchbox')).toBeNull();
    await expect(main.queryByRole('tablist')).toBeNull();
    await expect(main.queryByRole('status')).toBeNull();
    const lists = main.getAllByRole('list');
    await expect(lists).toHaveLength(2);
    const current = within(lists[0]).getAllByRole('listitem');
    await expect(current).toHaveLength(3);
    await expect(destinations(current[0])).toContain('/event/demo-live');
    await expect(destinations(current[0])).toContain('/event/demo-live?tab=1');
    await expect(destinations(current[1])).toContain('/event/demo-next');
    await expect(destinations(current[2])).toContain('/event/south-practice');
    const unofficial = /אירוע לא רשמי|Unofficial Event|Nieoficjalne wydarzenie/i;
    await expect(current[0]).not.toHaveTextContent(unofficial);
    await expect(current[2]).toHaveTextContent(unofficial);
    const completed = within(lists[1]).getByRole('listitem');
    await expect(destinations(completed)).toContain('/event/demo-past?tab=1');
  }
};

function checkNoUpcoming(href: string): Story['play'] {
  return async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    const status = main.getByRole('status');
    await expect(status).toBeVisible();
    await expect(status).toHaveTextContent(
      /אין אירועים נוספים בקרוב\.|No more events are scheduled\.|Nie zaplanowano kolejnych wydarzeń\./
    );
    await expect(destinations(main.getByRole('listitem'))).toContain(href);
  };
}

export const NoUpcoming: Story = {
  args: { events: [past] },
  play: checkNoUpcoming('/event/demo-past?tab=1')
};

export const TodayOnly: Story = {
  args: { events: [today] },
  play: checkNoUpcoming('/event/demo-live?tab=1')
};

export const BeforePublication: Story = {
  args: { events: [{ ...past, published: false }] },
  play: async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    await expect(destinations(main.getByRole('listitem'))).toEqual(['/event/demo-past']);
  }
};

export const NoEvents: Story = {
  args: { events: [] },
  play: async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('status')).toBeVisible();
    await expect(main.queryByRole('list')).toBeNull();
  }
};

export const Retry: Story = {
  args: { error: true, events: undefined },
  play: async ({ canvas, args, userEvent }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('alert')).toBeVisible();
    await expect(main.queryByRole('status')).toBeNull();
    await userEvent.click(main.getByRole('button'));
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
  }
};

export const MultipleSeasons: Story = {
  args: {
    seasons: [season, previous],
    events: [
      today,
      {
        ...upcoming,
        name: 'טורניר מוקדמות אזורי לקבוצות המרכז והשרון FIRST LEGO League Challenge',
        endDate: new Date('2026-12-20T17:00:00+02:00')
      },
      past
    ]
  },
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const main = within(canvas.getByRole('main'));
    const body = within(canvasElement.ownerDocument.body);
    const selector = main.getByRole('combobox');
    await expect(selector).toHaveTextContent(season.name);
    await userEvent.click(selector);
    await userEvent.click(await body.findByRole('option', { name: previous.name }));
    await expect(args.onSeasonChange).toHaveBeenCalledWith(previous.slug);
  }
};

export const SearchByCity: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const button = canvas
      .getByRole('banner')
      .querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
    await userEvent.click(button);
    const input = within(await body.findByRole('dialog')).getByRole('combobox');
    await userEvent.type(input, 'חיפה');
    const options = await body.findAllByRole('option');
    await expect(options[0]).toHaveAttribute('href', '/event/demo-live');
    await expect(options[1]).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
  }
};
