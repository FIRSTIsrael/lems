import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { expect, fn, waitFor, within } from 'storybook/test';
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
    seasonSlug: 'bioglow',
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

function teamScreen(container: HTMLElement) {
  return within(container.querySelector<HTMLElement>('[data-team-screen]')!);
}

function isDesktop(container: HTMLElement) {
  return container.ownerDocument.defaultView!.matchMedia('(min-width: 900px)').matches;
}

async function checkNext(container: HTMLElement, time: string) {
  const main = teamScreen(container);
  await expect(main.getByText(time, { selector: 'dd bdi' })).toBeVisible();
  if (isDesktop(container)) {
    await expect(main.getByRole('listitem', { current: 'step' })).toHaveTextContent(time);
    await expect(main.queryByRole('button', { expanded: false })).toBeNull();
    await expect(main.queryByRole('button', { expanded: true })).toBeNull();
  } else {
    await expect(main.queryByRole('listitem', { current: 'step' })).toBeNull();
  }
  return main;
}

async function checkFullSchedule(
  main: ReturnType<typeof teamScreen>,
  times: string[],
  next?: string
) {
  const timeline = within(main.getByRole('list'));
  const rows = timeline.getAllByRole('listitem');
  await expect(rows).toHaveLength(times.length);
  for (const [index, time] of times.entries()) {
    await expect(within(rows[index]).getByText(time, { selector: 'time bdi' })).toBeVisible();
  }
  if (next) {
    await expect(timeline.getByRole('listitem', { current: 'step' })).toBe(
      rows[times.indexOf(next)]
    );
  } else {
    await expect(timeline.queryByRole('listitem', { current: 'step' })).toBeNull();
  }
}

const standardTimes = ['08:30', '12:00', '13:00', '14:00', '15:00', '16:00'];
const refreshLabel = /^(רענון|Refresh|Odśwież)$/;
const retryLabel = /^(נסו שוב|Try again|Spróbuj ponownie)$/;

export const BeforeFirstMatch: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const main = await checkNext(canvasElement, '13:00');
    const heading = main.getByRole('heading', { level: 1 });
    await expect(heading).toHaveTextContent('#9101');
    await expect(within(heading).getByRole('link')).toHaveAttribute(
      'href',
      '/teams/IL-9101?season=bioglow'
    );
    await expect(main.queryByRole('button', { name: refreshLabel })).toBeNull();
    await expect(main.queryByRole('button', { name: retryLabel })).toBeNull();
    await expect(main.getByText(/12:39/)).toBeVisible();
    await expect(
      main.getByRole('button', { name: /העתקת קישור|Copy link|Kopiuj link/ })
    ).toBeVisible();
    const sheet = canvasElement.querySelector('article[data-team-print]')!;
    await expect(sheet.querySelectorAll('th')).toHaveLength(3);
    await expect(sheet).not.toHaveTextContent(
      /עדיין אין ניקוד|No score yet|Nie ma jeszcze wyniku/i
    );
    await expect(main.getByText('1A', { selector: 'dd bdi' })).toBeVisible();
    if (!isDesktop(canvasElement)) {
      await expect(main.queryByText('08:30')).toBeNull();
      await userEvent.click(main.getByRole('button', { expanded: false }));
    }
    await checkFullSchedule(main, standardTimes, '13:00');
    await expect(main.getByText('08:30')).toBeVisible();
    if (!isDesktop(canvasElement)) {
      await userEvent.click(main.getByRole('button', { expanded: true }));
      await expect(main.queryByText('08:30')).toBeNull();
      await expect(main.queryByRole('listitem', { current: 'step' })).toBeNull();
    }
  }
};
export const JudgingFirst: Story = {
  args: {
    now: at('08:10').getTime(),
    updatedAt: at('08:09').getTime(),
    activities: { ...activities, session: { ...activities.session!, status: 'not-started' } }
  },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '08:30');
    await expect(main.getByText('J1', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.getByText('13:00').closest('li')).toHaveTextContent('1A');
  }
};
export const JudgingStillWaiting: Story = {
  ...JudgingFirst,
  args: {
    ...JudgingFirst.args,
    now: at('08:31').getTime(),
    updatedAt: at('08:31').getTime()
  }
};
export const PracticeTableFirst: Story = {
  args: {
    activities: { ...activities, practiceAssignments: [practiceTable('12:50', '13:00')] }
  },
  play: async ({ canvasElement, userEvent }) => {
    const main = await checkNext(canvasElement, '12:50');
    await expect(main.getByText('2B', { selector: 'dd bdi' })).toBeVisible();
    await expect(
      main.getByText('13:00', { selector: 'li time bdi' }).closest('li')
    ).toHaveTextContent('1A');
    if (!isDesktop(canvasElement)) {
      await expect(main.queryByText('08:30')).toBeNull();
      await userEvent.click(main.getByRole('button', { expanded: false }));
    }
    await checkFullSchedule(
      main,
      ['08:30', '12:00', '12:50', '13:00', '14:00', '15:00', '16:00'],
      '12:50'
    );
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
  play: async ({ canvasElement }) => {
    const main = teamScreen(canvasElement);
    await expect(main.getByText('13:00', { selector: 'dd bdi' })).toBeVisible();
    await checkFullSchedule(main, ['12:00', '13:00', '13:20', '13:45', '14:00', '15:00', '16:00']);
    const timeline = within(main.getByRole('list'));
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
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '14:00');
    await expect(main.getAllByText('0')).toHaveLength(2);
  }
};
export const PracticeScore: Story = {
  args: { performance: { stage: 'PRACTICE', scores: [80], highestScore: 80, robotGameRank: 2 } },
  play: async ({ canvasElement }) => {
    await checkNext(canvasElement, '13:00');
  }
};
export const BetweenMatches: Story = {
  args: {
    now: at('14:25').getTime(),
    updatedAt: at('14:24').getTime(),
    performance: { stage: 'RANKING', scores: [325, 380, null], highestScore: 380, robotGameRank: 1 }
  },
  play: async ({ canvasElement }) => {
    await checkNext(canvasElement, '15:00');
  }
};
export const WaitingForPublication: Story = {
  args: { details: { ...details, event: { ...details.event, completed: true } } }
};
export const Published: Story = {
  args: {
    details: {
      ...details,
      event: { ...details.event, seasonSlug: 'unearthed', completed: true, published: true }
    },
    performance: { stage: 'RANKING', scores: [325, 380, 370], highestScore: 380, robotGameRank: 1 },
    awards: [{ id: '1', name: 'advancement', type: 'TEAM', place: 1, showPlaces: false }]
  },
  play: async ({ canvasElement }) => {
    const main = teamScreen(canvasElement);
    await checkFullSchedule(main, standardTimes);
    await expect(within(main.getByRole('heading', { level: 1 })).getByRole('link')).toHaveAttribute(
      'href',
      '/teams/IL-9101?season=unearthed'
    );
    await expect(main.queryByText(/12:39/)).toBeNull();
    await expect(main.queryByRole('button', { name: refreshLabel })).toBeNull();
    await expect(main.queryByRole('button', { name: retryLabel })).toBeNull();
    await expect(main.getByText('370')).toBeVisible();
    await expect(main.getAllByText('380')).toHaveLength(2);
  }
};
export const EmptySchedule: Story = {
  args: { activities: { session: null, matches: [], agenda: [], practiceAssignments: [] } }
};

const checkRetry: Story['play'] = async ({ canvasElement, args, userEvent }) => {
  const main = teamScreen(canvasElement);
  await expect(main.getAllByRole('alert')[0]).toBeVisible();
  await expect(main.queryByRole('button', { name: refreshLabel })).toBeNull();
  const retry = main.getByRole('button', { name: retryLabel });
  await userEvent.click(retry);
  await expect(args.refresh).toHaveBeenCalledTimes(1);
};

export const ScheduleUnavailable: Story = {
  args: { activities: undefined, errors: { activities: true }, updatedAt: undefined },
  play: checkRetry
};
export const ScoresUnavailable: Story = {
  args: { performance: undefined, errors: { performance: true }, updatedAt: undefined },
  play: checkRetry
};
export const ScheduleAndScoresUnavailable: Story = {
  args: {
    activities: undefined,
    performance: undefined,
    errors: { activities: true, performance: true },
    updatedAt: undefined
  },
  play: checkRetry
};
export const Offline: Story = {
  args: { errors: { performance: true } },
  play: checkRetry
};
export const Retrying: Story = {
  args: { errors: { activities: true }, refreshing: true },
  play: async ({ canvasElement, args, userEvent }) => {
    const main = teamScreen(canvasElement);
    const retry = main.getByRole('button', { name: retryLabel });
    await expect(retry).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(retry);
    await expect(args.refresh).not.toHaveBeenCalled();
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
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '14:00');
    if (isDesktop(canvasElement)) {
      await checkFullSchedule(
        main,
        ['08:30', '12:00', '13:00', '13:55', '14:00', '15:00', '16:00'],
        '14:00'
      );
    } else {
      await expect(main.queryByText('13:00')).toBeNull();
    }
    await expect(main.getByText('15:00')).toBeVisible();
  }
};

const lateWarning = /השעה המתוכננת עברה|scheduled time has passed|Planowana godzina minęła/i;
const activePractice = {
  ...activities,
  practiceAssignments: [practiceTable('12:55', '13:10')]
};

export const JudgingInProgress: Story = {
  args: {
    now: at('13:05').getTime(),
    updatedAt: at('13:04').getTime(),
    activities: {
      ...activePractice,
      session: { ...activities.session!, scheduledTime: at('13:02'), status: 'in-progress' }
    }
  },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '13:02');
    await expect(main.getByText('J1', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.getByText(lateWarning).closest('li')).toHaveTextContent('13:00');
  }
};

export const PracticeInProgress: Story = {
  args: {
    now: at('13:05').getTime(),
    updatedAt: at('13:04').getTime(),
    activities: activePractice
  },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '12:55');
    await expect(main.getByText('2B', { selector: 'dd bdi' })).toBeVisible();
    await expect(main.getByText(lateWarning).closest('li')).toHaveTextContent('13:00');
    await expect(main.getByText('14:00')).toBeVisible();
  }
};

export const Delayed: Story = {
  args: {
    now: at('13:10').getTime(),
    updatedAt: at('13:09').getTime(),
    activities: activePractice
  },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '13:00');
    await expect(main.getByText(lateWarning)).toBeVisible();
    await expect(main.getByText(lateWarning).closest('li')).toBeNull();
  }
};

export const LatestUnconfirmedMatch: Story = {
  args: {
    now: at('15:10').getTime(),
    updatedAt: at('15:09').getTime(),
    activities: {
      ...activities,
      matches: [
        ...activities.matches,
        { ...activities.matches[0], id: 'warmup', stage: 'PRACTICE', scheduledTime: at('09:42') }
      ]
    }
  },
  play: async ({ canvasElement, userEvent }) => {
    const main = await checkNext(canvasElement, '15:00');
    await expect(
      main.getByRole('heading', {
        name: /ממתינים לעדכון מהזירה|Waiting for a field update|Czekamy na informacje z pola gry/
      })
    ).toBeVisible();
    await expect(main.getByText(lateWarning)).toBeVisible();
    await expect(main.getByText('16:00')).toBeVisible();
    if (!isDesktop(canvasElement)) {
      await expect(main.queryByText('09:42')).toBeNull();
      await expect(main.queryByText('14:00')).toBeNull();
      await userEvent.click(main.getByRole('button', { expanded: false }));
    }
    await checkFullSchedule(
      main,
      ['08:30', '09:42', '12:00', '13:00', '14:00', '15:00', '16:00'],
      '15:00'
    );
    await expect(main.getByText(lateWarning).closest('li')).toBeNull();
  }
};

export const OneMinuteAfterStart: Story = {
  args: { now: at('14:01').getTime(), updatedAt: at('14:01').getTime() },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '14:00');
    await expect(
      main.getByRole('heading', { name: /המקצה הבא|Next match|Następny mecz/ })
    ).toBeVisible();
    await expect(main.queryByText(lateWarning)).toBeNull();
    await expect(main.getByText('15:00')).toBeVisible();
  }
};

async function checkPrintSheet(container: HTMLElement, expected: Date[]) {
  const main = teamScreen(container);
  await expect(main.queryByRole('button', { name: /הדפס|להדפ|print|druk/i })).toBeNull();
  const sheet = container.querySelector<HTMLElement>('article[data-team-print]')!;
  await expect(sheet).not.toBeVisible();
  const rows = Array.from(sheet.querySelectorAll<HTMLTableRowElement>('table tbody tr'));
  await expect(rows.map(row => row.querySelector('time')?.dateTime)).toEqual(
    expected.map(start => start.toISOString())
  );
  await expect(sheet.querySelectorAll('footer')).toHaveLength(1);
  const footer = sheet.querySelector('footer')!;
  await expect(footer).toHaveTextContent('Think before you print; Go green, go paperless');
  await expect(footer).toHaveTextContent(
    'are trademarks of For Inspiration and Recognition of Science and Technology'
  );
  await waitFor(async () => {
    await expect(footer.querySelector('a')).toHaveAttribute(
      'href',
      container.ownerDocument.location.href
    );
    await expect(footer.querySelector('svg')).toBeInTheDocument();
  });
  return rows;
}

export const PrintFromCollapsed: Story = {
  args: {
    activities: { ...activities, practiceAssignments: [practiceTable('12:15', '12:25')] },
    now: at('13:20').getTime(),
    updatedAt: at('13:19').getTime(),
    performance: {
      stage: 'RANKING',
      scores: [325, null, null],
      highestScore: 325,
      robotGameRank: 1
    }
  },
  play: async ({ canvasElement }) => {
    const main = await checkNext(canvasElement, '14:00');
    const times = ['08:30', '12:00', '12:15', '13:00', '14:00', '15:00', '16:00'];
    if (isDesktop(canvasElement)) {
      await checkFullSchedule(main, times, '14:00');
    } else {
      await expect(main.getByRole('button', { expanded: false })).toBeVisible();
      await expect(main.queryByText('08:30')).toBeNull();
    }
    const rows = await checkPrintSheet(canvasElement, times.map(at));
    await expect(rows[0]).toHaveTextContent('J1');
    await expect(rows[1]).toHaveTextContent('חצר');
    await expect(rows[2]).toHaveTextContent('12:25');
    await expect(rows[2]).toHaveTextContent('2B');
    await expect(rows[3]).toHaveTextContent('1A');
    await expect(rows[3]).toHaveTextContent('325');
    await expect(rows[6]).toHaveTextContent('אולם מרכזי');
  }
};

const dayTwo = (hour: string) => new Date('2026-12-13T' + hour + ':00+02:00');

export const UnstartedJudgingFromPreviousDay: Story = {
  args: {
    details: { ...details, event: { ...details.event, endDate: dayTwo('16:30') } },
    activities: {
      ...activities,
      session: { ...activities.session!, status: 'not-started' },
      matches: [{ ...activities.matches[0], scheduledTime: dayTwo('10:30') }]
    },
    now: dayTwo('10:00').getTime(),
    updatedAt: dayTwo('09:59').getTime()
  },
  play: async ({ canvasElement }) => {
    await checkNext(canvasElement, '10:30');
  }
};

const agenda: [Date, string, string][] = [
  [at('08:00'), 'רישום הקבוצות וקבלת ערכות', 'מבואת הכניסה הצפונית'],
  [at('08:45'), 'טקס פתיחה', 'אולם מרכזי'],
  [at('12:00'), 'ארוחת צהריים', 'חצר'],
  [at('15:00'), 'תערוכת פרויקטים של קבוצות האזור', 'גלריה בקומה השנייה'],
  [at('16:00'), 'סיכום היום הראשון', 'אודיטוריום'],
  [dayTwo('08:15'), 'תדריך לקבוצות ולמנטורים', 'אולם מרכזי'],
  [dayTwo('11:30'), 'צילום קבוצתי', 'רחבת הכניסה'],
  [dayTwo('12:30'), 'ארוחת צהריים', 'חצר'],
  [dayTwo('15:15'), 'הדגמת פתרונות רובוטיים', 'מרכז מדעים וטכנולוגיה'],
  [dayTwo('16:00'), 'מצעד הקבוצות', 'אולם מרכזי'],
  [dayTwo('17:00'), 'טקס הענקת פרסים וסיום התחרות', 'במה מרכזית']
];
const denseActivities: TeamActivities = {
  session: { ...activities.session!, scheduledTime: at('09:30') },
  agenda: agenda.map(([startTime, title, location], index) => ({
    ...activities.agenda[0],
    id: 'agenda-' + index,
    startTime,
    title,
    location
  })),
  practiceAssignments: [
    [at('10:15'), at('10:25')],
    [at('13:00'), at('13:10')],
    [dayTwo('09:10'), dayTwo('09:20')],
    [dayTwo('13:40'), dayTwo('13:50')]
  ].map(([start, end], index) => ({
    id: 'practice-' + index,
    tableNumber: index + 1,
    side: index % 2 ? 'B' : 'A',
    startTime: start.toISOString(),
    endTime: end.toISOString()
  })),
  matches: [
    {
      ...activities.matches[0],
      id: 'warmup',
      stage: 'PRACTICE',
      scheduledTime: at('11:00'),
      status: 'completed'
    },
    { ...activities.matches[0], scheduledTime: at('14:00'), status: 'completed' },
    { ...activities.matches[1], scheduledTime: dayTwo('10:30'), status: 'completed' },
    { ...activities.matches[2], scheduledTime: dayTwo('14:30') }
  ]
};

export const PrintTwoDays: Story = {
  args: {
    details: {
      event: {
        ...details.event,
        name: 'תחרות מוקדמות אזורית בחיפה ובגליל המערבי - Haifa Regional Qualifier',
        endDate: dayTwo('17:30')
      },
      division: { ...details.division, name: 'Ocean - הים התיכון' },
      team: { ...details.team, name: 'Orbits Robotics Club - נבחרת הרובוטיקה של הגליל המערבי' }
    },
    activities: denseActivities,
    now: dayTwo('11:15').getTime(),
    updatedAt: dayTwo('11:14').getTime(),
    performance: { stage: 'RANKING', scores: [325, 0, null], highestScore: 325, robotGameRank: 2 }
  },
  play: async ({ canvasElement }) => {
    const rows = await checkPrintSheet(canvasElement, [
      ...[
        '08:00',
        '08:45',
        '09:30',
        '10:15',
        '11:00',
        '12:00',
        '13:00',
        '14:00',
        '15:00',
        '16:00'
      ].map(at),
      ...[
        '08:15',
        '09:10',
        '10:30',
        '11:30',
        '12:30',
        '13:40',
        '14:30',
        '15:15',
        '16:00',
        '17:00'
      ].map(dayTwo)
    ]);
    await expect(rows[0]).toHaveTextContent('08:00');
    await expect(rows[3]).toHaveTextContent('10:25');
    await expect(rows[4]).not.toHaveTextContent('325');
    await expect(rows[7]).toHaveTextContent('325');
    await expect(rows[10]).toHaveTextContent('08:15');
    await expect(rows[12]).toHaveTextContent(/(?:^|\D)0(?:$|\D)/);
    await expect(rows[15]).toHaveTextContent('4B');
    await expect(rows[15]).toHaveTextContent('13:50');
    await expect(rows[19]).toHaveTextContent('טקס הענקת פרסים וסיום התחרות');
  }
};
