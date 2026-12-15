import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import { eventExamples, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { EventDirectory } from './event-directory';
import { PortalHeader } from './portal-header';
import { colors } from './tokens';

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
    renderSearch: close => <StorySearch close={close} eventsFirst />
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
          {args.pathname === '/events' && (
            <EventDirectory
              season={{ slug: 'bioglow', name: 'BIOGLOW' }}
              events={eventExamples}
              linkComponent={StoryLink}
              onRetry={fn()}
              onSeasonChange={fn()}
            />
          )}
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
    await expect(canvas.queryByRole('tablist')).toBeNull();
    await expect(canvas.queryByRole('searchbox')).toBeNull();
    await expect(within(canvas.getByRole('main')).getAllByRole('list')).toHaveLength(2);
  }
};

export const SearchDialog: Story = {
  args: { pathname: '/teams/IL-9101' },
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

const checkNavigation: Story['play'] = async ({ canvas, canvasElement, userEvent, args }) => {
  const header = within(canvas.getByRole('banner'));
  const nav = header.queryByRole('navigation');
  const body = within(canvasElement.ownerDocument.body);
  if (!nav) {
    const toggle = header.getByRole('button', { name: /תפריט|menu/i });
    await userEvent.click(toggle);
  }
  const menu = within(nav ?? (await body.findByRole('menu')));
  const links = menu.getAllByRole(nav ? 'link' : 'menuitem');
  await expect(links.map(link => link.getAttribute('href'))).toEqual([
    '/events',
    '/teams',
    '/tools/scorer',
    '/tools/rubrics'
  ]);
  const active = links[args.pathname === '/tools/rubrics' ? 3 : 0];
  await expect(active).toHaveAttribute('aria-current', 'page');
  await expect(active).toHaveStyle({ color: colors.ink, fontWeight: '700' });
  await expect(menu.queryByRole('button')).toBeNull();
  if (!nav) await userEvent.keyboard('{Escape}');
};

export const PracticeNavigation: Story = {
  args: { pathname: '/tools/rubrics' },
  play: checkNavigation
};

export const ToolsFromTeam: Story = {
  args: { pathname: '/event/demo-live/team/IL-9101' },
  play: checkNavigation
};
