import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import { EventFilter, visibleEvents } from '../app/[locale]/events/event-filter';
import {
  EventsSearchSection,
  filterEvents
} from '../app/[locale]/events/components/events-search-section';
import { eventExamples, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { SeasonField } from './season-field';
import { DirectoryTitle } from './directory-title';
import { PortalHeader } from './portal-header';
import { PageContainer } from './page-container';
import { PageHeading } from './page-heading';
import { Feedback } from './feedback';
import { DirectoryList, EventRow } from './directory-rows';

function EventDirectory() {
  const t = useTranslations('pages.events');
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(EventFilter.ALL);
  const matches = filterEvents(eventExamples, query, locale);
  const visible = visibleEvents(matches, filter);
  return (
    <PageContainer>
      <PageHeading
        title={<DirectoryTitle page="events" />}
        actions={
          <SeasonField
            label={t('select-season')}
            seasons={[{ slug: 'bioglow', name: 'BIOGLOW (Demo)' }]}
            value="bioglow"
            onChange={fn()}
          />
        }
      />
      <EventsSearchSection
        searchValue={query}
        onSearchChange={setQuery}
        filterTab={filter}
        onFilterChange={setFilter}
        events={matches}
      />
      {visible.length ? (
        <DirectoryList>
          {visible.map(event => (
            <EventRow
              key={event.slug}
              event={event}
              linkComponent={StoryLink}
              flag={
                <span role="img" aria-label="IL">
                  🇮🇱
                </span>
              }
            />
          ))}
        </DirectoryList>
      ) : (
        <Feedback
          kind="empty"
          title={t('no-events.title')}
          message={t('no-events.search-message')}
        />
      )}
    </PageContainer>
  );
}

const meta = {
  title: 'Frame/Portal',
  component: PortalHeader,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    linkComponent: { control: false },
    onLocaleChange: { control: false },
    renderSearch: { control: false }
  },
  args: {
    pathname: '/events',
    onLocaleChange: fn(),
    linkComponent: StoryLink,
    renderSearch: close => <StorySearch close={close} />
  },
  render: function Frame(args) {
    const [, updateGlobals] = useGlobals();
    return (
      <>
        <PortalHeader
          {...args}
          onLocaleChange={locale => {
            args.onLocaleChange(locale);
            updateGlobals({ locale });
          }}
        />
        <main id="portal-content" tabIndex={-1}>
          {args.pathname === '/events' && <EventDirectory />}
        </main>
      </>
    );
  }
} satisfies Meta<typeof PortalHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Directory: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveAccessibleName();
    await expect(within(canvas.getByRole('main')).getAllByRole('link')).toHaveLength(3);
  }
};

export const SearchDialog: Story = {
  args: { pathname: '/event/demo-live' },
  play: async ({ canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const button = canvasElement.querySelector<HTMLButtonElement>(
      'button[aria-haspopup="dialog"]'
    )!;
    await userEvent.click(button);
    const dialog = await body.findByRole('dialog');
    const input = within(dialog).getByRole('combobox');
    await expect(input).toHaveFocus();
    await userEvent.type(input, '9101');
    const option = await body.findByRole('option');
    await expect(option).toHaveTextContent('Orbits');
    await expect(option).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
  }
};

export const HomeHeader: Story = {
  args: { pathname: '/' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('button[aria-haspopup="dialog"]')).toBeNull();
  }
};

export const ReturnToCompetition: Story = {
  args: { pathname: '/tools/scorer', fromTeam: '/event/demo-live/team/IL-9101' },
  play: async ({ canvas, args }) => {
    const header = within(canvas.getByRole('banner'));
    await expect(
      header.getByRole('link', { name: /חזרה ללו|Back to the team|Wróć do harmonogramu/ })
    ).toHaveAttribute('href', args.fromTeam);
  }
};
