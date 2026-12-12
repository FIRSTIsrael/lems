import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, within } from 'storybook/test';
import { live, orbits, StoryLink, StorySearch } from '../../.storybook/fixtures';
import { PortalHeader } from './portal-header';
import { TeamDay } from './team-day';
import type { TeamActivities } from './team-day-plan';

const at = (hour: string) => new Date('2026-12-12T' + hour + ':00+02:00');
const practiceTable = (start: string, end: string) => ({
  id: 'practice',
  tableNumber: 2,
  side: 'B' as const,
  startTime: at(start).toISOString(),
  endTime: at(end).toISOString()
});
const details = {
  event: {
    id: 'haifa',
    name: live.name,
    slug: live.slug,
    startDate: at('08:00'),
    endDate: at('16:30'),
    timezone: live.timezone,
    completed: false,
    published: false
  },
  division: { id: 'ocean', name: 'Ocean', color: null, futureEdition: false },
  team: { ...orbits, id: orbits.slug, coordinates: null, region: 'IL' }
};
const activities: TeamActivities = {
  matches: [1, 3, 5].map((number, index) => ({
    id: String(number),
    stage: 'RANKING',
    scheduledTime: at(13 + index + ':00'),
    status: 'not-started',
    number,
    round: index + 1,
    table: { id: 'table', name: '1A' }
  })),
  session: {
    id: 'session',
    scheduledTime: at('08:30'),
    status: 'completed',
    room: { id: 'room', name: 'J1' }
  },
  practiceAssignments: [],
  agenda: [
    {
      id: 'lunch',
      startTime: at('12:00'),
      title: 'הפסקה',
      location: 'חצר',
      duration: 1800,
      divisionId: 'ocean',
      visibility: 'public'
    },
    {
      id: 'closing',
      startTime: at('16:00'),
      title: 'טקס סיום',
      location: 'אולם מרכזי',
      duration: 1800,
      divisionId: 'ocean',
      visibility: 'public'
    }
  ]
};

const meta = {
  title: 'Frame/Competition day',
  component: TeamDay,
  parameters: { layout: 'fullscreen' },
  args: {
    details,
    activities,
    performance: { stage: 'RANKING', highestScore: null, robotGameRank: null, scores: [] },
    now: at('12:40').getTime(),
    updatedAt: at('12:39').getTime(),
    refresh: fn(),
    linkComponent: StoryLink
  },
  render: function Preview(args) {
    const [, update] = useGlobals();
    return (
      <>
        <PortalHeader
          pathname="/event/demo-live/team/IL-9101"
          linkComponent={StoryLink}
          onLocaleChange={locale => update({ locale })}
          renderSearch={close => <StorySearch close={close} />}
        />
        <main id="portal-content" tabIndex={-1}>
          <TeamDay {...args} />
        </main>
      </>
    );
  }
} satisfies Meta<typeof TeamDay>;
export default meta;
type Story = StoryObj<typeof meta>;
export const BeforeFirstMatch: Story = {
  play: async ({ canvas, userEvent }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByRole('heading', { level: 1 })).toHaveTextContent('#9101');
    await expect(main.getByText('13:00')).toBeVisible();
    await expect(main.getByText('1A', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.queryByText('08:30')).toBeNull();
    const toggle = main.getByRole('button', { expanded: false });
    await userEvent.click(toggle);
    await expect(main.getByText('08:30')).toBeVisible();
    await userEvent.click(toggle);
  }
};
export const JudgingFirst: Story = {
  args: {
    now: at('08:10').getTime(),
    updatedAt: at('08:09').getTime(),
    activities: { ...activities, session: { ...activities.session!, status: 'not-started' } }
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('08:30', { selector: 'dd bdi' })).toBeVisible();
    await expect(canvas.getByText('J1', { selector: 'dd bdi' })).toBeVisible();
    await expect(canvas.getByText('13:00').closest('li')).toHaveTextContent('1A');
  }
};
export const PracticeTableFirst: Story = {
  args: {
    activities: { ...activities, practiceAssignments: [practiceTable('12:50', '13:00')] }
  },
  play: async ({ canvas, userEvent }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByText('12:50', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.getByText('2B', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.getByText('13:00').closest('li')).toHaveTextContent('1A');
    await userEvent.click(main.getByRole('button', { expanded: false }));
    await expect(main.getByText('12:50', { selector: 'li bdi' })).toBeVisible();
    await expect(main.getByText('08:30')).toBeVisible();
  }
};
export const Upcoming: Story = {
  args: {
    now: Date.parse('2026-12-11T20:00:00+02:00'),
    updatedAt: undefined,
    activities: {
      ...activities,
      session: { ...activities.session!, status: 'not-started', scheduledTime: at('13:20') },
      practiceAssignments: [practiceTable('13:45', '13:55')]
    }
  },
  play: async ({ canvas }) => {
    const main = within(canvas.getByRole('main'));
    await expect(main.getByText('13:00', { selector: 'dd bdi' })).toBeVisible();
    const timeline = within(main.getByRole('list'));
    await expect(timeline.getAllByRole('listitem')).toHaveLength(7);
    await expect(timeline.getByText('13:00').closest('li')).toHaveTextContent('1A');
    await expect(timeline.getByText('13:20').closest('li')).toHaveTextContent('J1');
    await expect(timeline.getByText('13:45').closest('li')).toHaveTextContent('2B');
  }
};
export const ZeroScore: Story = {
  args: {
    now: at('13:15').getTime(),
    updatedAt: at('13:14').getTime(),
    performance: { stage: 'RANKING', scores: [0, null, null], highestScore: 0, robotGameRank: null }
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('14:00')).toBeVisible();
    await expect(canvas.getAllByText('0')).toHaveLength(2);
  }
};
export const PracticeScore: Story = {
  args: { performance: { stage: 'PRACTICE', scores: [80], highestScore: 80, robotGameRank: 2 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('13:00')).toBeVisible();
  }
};
export const BetweenMatches: Story = {
  args: {
    now: at('14:25').getTime(),
    updatedAt: at('14:24').getTime(),
    performance: { stage: 'RANKING', scores: [325, 380, null], highestScore: 380, robotGameRank: 1 }
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('15:00')).toBeVisible();
  }
};
export const WaitingForPublication: Story = {
  args: { details: { ...details, event: { ...details.event, completed: true } } }
};
export const Published: Story = {
  args: {
    details: { ...details, event: { ...details.event, completed: true, published: true } },
    performance: { stage: 'RANKING', scores: [325, 380, 370], highestScore: 380, robotGameRank: 1 },
    awards: [{ id: '1', name: 'advancement', type: 'TEAM', place: 1, showPlaces: false }]
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('370')).toBeVisible();
    await expect(canvas.getAllByText('380')).toHaveLength(2);
  }
};
export const EmptySchedule: Story = {
  args: { activities: { session: null, matches: [], agenda: [], practiceAssignments: [] } }
};
export const ScheduleUnavailable: Story = {
  args: { activities: undefined, errors: { activities: true }, updatedAt: undefined }
};
export const Offline: Story = {
  args: { errors: { performance: true } },
  play: async ({ canvas, args, userEvent }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /רענון|Refresh|Odśwież/ }));
    await expect(args.refresh).toHaveBeenCalled();
  }
};

export const MatchInProgress: Story = {
  args: {
    now: at('14:01').getTime(),
    updatedAt: at('14:01').getTime(),
    activities: {
      ...activities,
      practiceAssignments: [practiceTable('13:55', '14:05')],
      matches: activities.matches.map(match =>
        match.round === 2 ? { ...match, status: 'in-progress' } : match
      )
    }
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('14:00', { selector: 'dd bdi' })).toBeVisible();
    await expect(canvas.queryByText('13:00')).toBeNull();
    await expect(canvas.getByText('15:00')).toBeVisible();
  }
};

export const Delayed: Story = {
  args: {
    now: at('13:05').getTime(),
    updatedAt: at('13:04').getTime(),
    activities: { ...activities, practiceAssignments: [practiceTable('12:55', '13:10')] }
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('13:00', { selector: 'dd bdi' })).toBeVisible();
    await expect(
      canvas.getByText(/השעה המתוכננת עברה|scheduled time has passed|Planowana godzina minęła/i)
    ).toBeVisible();
  }
};
