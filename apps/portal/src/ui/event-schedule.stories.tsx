import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { live, orbits, StoryLink } from '../../.storybook/fixtures';
import { EventSchedule } from './event-schedule';
import type { ScheduleSource } from './event-schedule-model';

const team = { ...orbits, id: 'one', region: 'IL' };
const second = { ...team, id: 'two', number: 9102, slug: 'IL-9102', name: 'Lunar Lab' };
const north = { id: 'north', name: 'North', futureEdition: true };
const south = { id: 'south', name: 'South', futureEdition: false };
const opening = {
  id: 'open',
  title: 'Opening',
  startTime: new Date('2026-12-12T06:00:00Z'),
  duration: 1800,
  visibility: 'public' as const,
  location: 'Hall 1',
  divisionId: north.id
};
const scheduledTime = new Date('2026-12-12T07:00:00Z');
const match = {
  id: 'field',
  number: 8,
  round: 2,
  stage: 'RANKING',
  scheduledTime,
  participants: [
    { table: { id: 'b', name: '2B', pairKey: '2', side: 'B' }, team: second },
    { table: { id: 'a', name: '2A', pairKey: '2', side: 'A' }, team }
  ]
};
const sources: ScheduleSource[] = [
  {
    division: north,
    agenda: [opening],
    field: [match, { ...match, id: 'test', stage: 'TEST' }],
    practice: {
      config: {
        tableCount: 1,
        startTime: '2026-12-12T08:00:00Z',
        endTime: '2026-12-12T08:30:00Z',
        slotDurationMinutes: 10,
        blockedTimeSlots: [
          { start: '2026-12-12T08:10:00Z', end: '2026-12-12T08:30:00Z', reason: 'Break' }
        ]
      },
      assignments: [{ team, tableIndex: 0, side: 'B', startTime: '2026-12-12T10:00:00+02:00' }]
    }
  },
  {
    division: south,
    agenda: [{ ...opening, id: 'open-2', divisionId: south.id }],
    judging: [
      {
        id: 'session',
        number: 1,
        scheduledTime,
        room: { id: '3', name: 'J3' },
        team: { ...team, id: 'three', number: 9103, slug: 'IL-9103', name: 'Falcons' }
      }
    ]
  }
];

const meta = {
  title: 'Patterns/Event schedule',
  component: EventSchedule,
  args: {
    event: live,
    filter: 'all',
    earlier: false,
    onEarlierChange: fn(),
    sources,
    now: Date.parse('2026-12-12T06:00:00Z'),
    linkComponent: StoryLink,
    onRetry: fn()
  },
  argTypes: { linkComponent: { control: false } },
  render: function Schedule(args) {
    const [earlier, setEarlier] = useState(args.earlier);
    return (
      <div style={{ maxWidth: 770 }}>
        <EventSchedule {...args} earlier={earlier} onEarlierChange={setEarlier} />
      </div>
    );
  }
} satisfies Meta<typeof EventSchedule>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AllDivisions: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('combobox')).toBeNull();
    await expect(canvas.getAllByText('Opening')).toHaveLength(1);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(canvas.getAllByText('09:00')).toHaveLength(1);
    await expect(canvas.getByText('South')).toBeVisible();
    await expect(canvas.getByText('J3')).toBeVisible();
    await expect(canvas.getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/event/demo-live/team/IL-9101'
    );
  }
};

export const FieldMatches: Story = {
  args: { filter: 'field', sources: [sources[0]], divisionName: north.name },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 2 });
    await expect(within(heading).getByText(north.name)).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
    await expect(canvas.queryByText('Opening')).toBeNull();
    await expect(canvas.queryByText('Break')).toBeNull();
  }
};

export const EventAgenda: Story = {
  args: { filter: 'agenda' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await expect(canvas.getByText('Opening')).toBeVisible();
    await expect(canvas.getByText('Hall 1')).toBeVisible();
    await expect(canvas.getByText('09:00')).toBeVisible();
    await expect(canvas.getByText(/שיפוט|Judging|sędziowsk/i)).toBeVisible();
    await expect(canvas.getByText(/דירוג|Ranking|rankingowa/i)).toBeVisible();
    await expect(canvas.queryByText('Break')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();
  }
};

function parallelDivision(division: ScheduleSource['division'], index: number): ScheduleSource {
  const entrant = (offset: number) => {
    const number = team.number + index * 42 + offset;
    const slug = 'IL-' + number;
    const names = [
      'Orbits',
      'Lunar Lab',
      'פוטונים',
      'Falcons',
      'Young Engineers of the Galilee',
      'Byte Builders'
    ];
    return { ...team, id: slug, number, slug, name: names[offset % names.length] };
  };
  return {
    division,
    judging: Array.from({ length: 6 }, (_, room) => {
      const name = 'J' + (index * 6 + room + 1);
      return { id: name, number: 2, room: { id: name, name }, scheduledTime, team: entrant(room) };
    }),
    field: [0, 1].map(wave => ({
      ...match,
      id: division.id + '-' + wave,
      number: wave + 1,
      round: 1,
      scheduledTime: new Date(scheduledTime.getTime() + wave * 5 * 60_000),
      participants: Array.from({ length: 8 }, (_, tableIndex) => {
        const pairKey = String(index * 4 + Math.floor(tableIndex / 2) + 1);
        const side = tableIndex % 2 === 0 ? 'A' : 'B';
        const name = pairKey + side;
        const assigned = Math.floor(tableIndex / 4) === wave && !(index === 1 && tableIndex === 7);
        return {
          table: { id: name, name, pairKey, side },
          team: assigned ? entrant(6 + tableIndex) : null
        };
      })
    }))
  };
}

const parallel = [parallelDivision(north, 0), parallelDivision(south, 1)];

export const ParallelAgenda: Story = {
  args: {
    filter: 'agenda',
    sources: parallel.map(source => ({
      ...source,
      agenda: [{ ...opening, id: 'opening-' + source.division.id, divisionId: source.division.id }]
    }))
  },
  play: async ({ canvas }) => {
    const times = canvas.getAllByRole('listitem');
    await expect(times).toHaveLength(2);
    await expect(canvas.getAllByText('Opening')).toHaveLength(1);
    await expect(canvas.getAllByText('09:00')).toHaveLength(1);
    await expect(canvas.queryByText('09:05')).toBeNull();
    const rounds = within(times[1]);
    await expect(rounds.getAllByText(/שיפוט|Judging|sędziowsk/i)).toHaveLength(1);
    await expect(rounds.getAllByText(/דירוג|Ranking|rankingowa/i)).toHaveLength(1);
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.queryByText('Orbits')).toBeNull();
  }
};

export const ParallelActivities: Story = {
  args: { sources: parallel },
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('listitem').map(item => within(item));
    await expect(first.getAllByRole('link')).toHaveLength(20);
    await expect(first.getByText('J12')).toBeVisible();
    await expect(first.getByText('1A')).toBeVisible();
    await expect(first.queryByText('3A')).toBeNull();
    await expect(second.getAllByRole('link')).toHaveLength(7);
    await expect(second.getByText('8B')).toBeVisible();
    await expect(second.queryByText('1A')).toBeNull();
  }
};

export const JudgingRooms: Story = {
  args: { sources: parallel, filter: 'judging' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(12);
    await expect(canvas.getByText('J12')).toBeVisible();
    await expect(canvas.queryByText('1A')).toBeNull();
  }
};

export const PairedPractice: Story = {
  args: { filter: 'practice' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1A')).toBeVisible();
    await expect(canvas.getByText('1B')).toBeVisible();
    await expect(canvas.getByRole('link')).toHaveAttribute('href', '/event/demo-live/team/IL-9101');
    await expect(canvas.getAllByText('Break')).toHaveLength(1);
    await expect(canvas.queryByText('10:20')).toBeNull();
  }
};

const available = /^(פנוי|Available|Wolne)$/;
const unassigned = /^(ללא שיבוץ|No team assigned|Nie przypisano drużyny)$/;
const afterPractice = Date.parse('2026-12-12T10:30:00+02:00');

export const PracticeCutoff: Story = {
  args: {
    filter: 'practice',
    now: Date.parse('2026-12-12T10:10:00+02:00'),
    sources: [
      sources[0],
      {
        division: south,
        practice: {
          config: {
            tableCount: 1,
            startTime: '2026-12-12T08:00:00Z',
            endTime: '2026-12-12T08:30:00Z',
            slotDurationMinutes: 10,
            blockedTimeSlots: []
          },
          assignments: []
        }
      }
    ]
  },
  play: async ({ canvas, userEvent }) => {
    const current = within(canvas.getAllByRole('listitem')[0]);
    await expect(current.getByText('10:10')).toBeVisible();
    await expect(current.getByText('North')).toBeVisible();
    await expect(current.getByText('Break')).toBeVisible();
    await expect(current.getByText('South')).toBeVisible();
    await expect(current.getByText(available)).toBeVisible();
    await expect(canvas.queryByText('10:00')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { expanded: false }));
    const earlier = within(canvas.getAllByRole('listitem')[0]);
    await expect(earlier.getByText('10:00')).toBeVisible();
    await expect(earlier.getByRole('link')).toHaveAttribute(
      'href',
      '/event/demo-live/team/IL-9101'
    );
    await expect(earlier.getAllByText(unassigned)).toHaveLength(2);
    await expect(earlier.queryByText(available)).toBeNull();
    await userEvent.click(canvas.getByRole('button', { expanded: true }));
  }
};

export const FinishedPractice: Story = {
  args: { filter: 'practice', now: afterPractice, sources: [sources[0]] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await expect(canvas.getByText('10:00')).toBeVisible();
    await expect(canvas.getByText(unassigned)).toBeVisible();
    await expect(canvas.queryByText(available)).toBeNull();
    await expect(canvas.queryByRole('button')).toBeNull();
  }
};

export const PastPracticeSummary: Story = {
  args: { now: afterPractice },
  play: async ({ canvas, userEvent }) => {
    const summary = canvas.getByText(/^(קבוצה אחת|1 team|1 drużyna)$/);
    await expect(summary).toBeVisible();
    await userEvent.click(summary);
    await expect(canvas.getByText(unassigned)).toBeVisible();
    await expect(canvas.queryByText(available)).toBeNull();
  }
};

export const MultipleDays: Story = {
  args: {
    event: { ...live, endDate: new Date('2026-12-13T16:00:00Z') },
    sources: [
      {
        division: north,
        agenda: [
          opening,
          {
            ...opening,
            id: 'next',
            title: 'Second day',
            startTime: new Date('2026-12-12T22:15:00Z')
          }
        ]
      }
    ]
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(2);
    await expect(canvas.getByText('00:15')).toBeVisible();
  }
};

export const EarlierTimes: Story = {
  args: {
    now: Date.parse('2026-12-12T10:35:00Z'),
    sources: [
      {
        division: north,
        agenda: Array.from({ length: 7 }, (_, index) => ({
          ...opening,
          id: String(index),
          title: 'Session ' + index,
          startTime: new Date(opening.startTime.getTime() + index * 3600000)
        }))
      }
    ]
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByText('Session 0')).toBeNull();
    await userEvent.click(canvas.getByRole('button'));
    await expect(canvas.getByText('Session 0')).toBeVisible();
  }
};

export const PartialFailure: Story = {
  args: { sources: [sources[0], { division: south, failed: ['judging'] }] },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('South');
    await expect(canvas.getByText('Opening')).toBeVisible();
    await userEvent.click(within(canvas.getByRole('alert')).getByRole('button'));
    await expect(args.onRetry).toHaveBeenCalled();
  }
};
export const Loading: Story = { args: { sources: undefined } };
export const NoSchedule: Story = { args: { sources: [{ division: north, practice: null }] } };
