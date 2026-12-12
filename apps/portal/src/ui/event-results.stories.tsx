import { Box } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import type { Award } from '@lems/types/api/portal';
import { live, orbits, StoryLink, navigate } from '../../.storybook/fixtures';
import { EventResults, ResultPanel, type ResultRequest, type ResultScore } from './event-results';

const ocean = { id: 'ocean', name: 'Ocean', futureEdition: false };
const forest = { id: 'forest', name: 'Forest', futureEdition: true };
const team = (number: number, name: string) => ({
  ...orbits,
  id: String(number),
  slug: 'IL-' + number,
  number,
  name,
  region: 'IL'
});
const first = team(orbits.number, orbits.name);
const tied = team(9102, 'רובוטיקה ומדעים בבית הספר האזורי');
const third = team(9103, 'Orbitals');
const waiting = team(9104, 'Circuits');
const future = team(9110, 'Nova');
const scores: ResultScore[] = [
  { stage: 'RANKING', team: waiting, robotGameRank: null, maxScore: null, scores: null },
  { stage: 'RANKING', team: third, robotGameRank: 3, maxScore: 0, scores: [0, null, null] },
  { stage: 'RANKING', team: first, robotGameRank: 1, maxScore: 345, scores: [345, 0, null] },
  { stage: 'RANKING', team: tied, robotGameRank: 1, maxScore: 345, scores: [0, 345, null] }
];
const awards: Award[] = [
  { id: 'silver', name: 'champions', type: 'TEAM', showPlaces: true, place: 2, winner: tied.id },
  { id: 'gold', name: 'champions', type: 'TEAM', showPlaces: true, place: 1, winner: first.id },
  {
    id: 'personal',
    name: 'volunteer-of-the-year',
    type: 'PERSONAL',
    showPlaces: false,
    place: 1,
    winner: 'Alex Chen'
  },
  {
    id: 'advance',
    name: 'advancement',
    type: 'TEAM',
    showPlaces: false,
    place: 1,
    winner: third.id
  }
];
const retry = fn();
function renderPanel(request: ResultRequest) {
  return (
    <ResultPanel
      {...request}
      scores={
        request.division.futureEdition
          ? [{ stage: 'PRACTICE', team: future, robotGameRank: 1, maxScore: 50, scores: [100, 0] }]
          : scores
      }
      awards={awards}
      onRetry={retry}
    />
  );
}

const meta = {
  title: 'Patterns/Event results',
  component: EventResults,
  parameters: { layout: 'padded' },
  args: {
    eventSlug: live.slug,
    divisions: [ocean],
    teams: [first, tied, third, waiting, future],
    published: false,
    completed: false,
    showAwards: false,
    selectedTeam: first.slug,
    linkComponent: StoryLink,
    renderPanel
  },
  argTypes: { linkComponent: { control: false }, renderPanel: { control: false } },
  render: args => (
    <Box sx={{ maxWidth: 770 }}>
      <EventResults {...args} />
    </Box>
  )
} satisfies Meta<typeof EventResults>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Standings: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).not.toHaveTextContent(ocean.name);
    const table = within(canvas.getByRole('table'));
    const rows = table.getAllByRole('row');
    await expect(rows).toHaveLength(5);
    for (const [index, rank] of ['1', '1', '3', '-'].entries()) {
      await expect(within(rows[index + 1]).getAllByRole('cell')[0]).toHaveTextContent(rank);
    }
    const selected = within(rows[1]);
    await expect(rows[1]).toHaveAttribute('id', 'result-IL-9101');
    await expect(rows[1]).toHaveAttribute('aria-current', 'true');
    const details = selected.getByRole('button', { name: /9101/ });
    await expect(details).toHaveAttribute('aria-expanded', 'false');
    details.focus();
    await userEvent.keyboard('{Enter}');
    await expect(details).toHaveAttribute('aria-expanded', 'true');
    const rounds = table.getAllByRole('definition');
    await expect(rounds).toHaveLength(3);
    await expect(rounds[0]).toHaveTextContent('345');
    await expect(rounds[1]).toHaveTextContent(/^0$/);
    await expect(rounds[2]).not.toHaveTextContent('0');
    await userEvent.click(details);
    await expect(details).toHaveAttribute('aria-expanded', 'false');
    await expect(within(rows[3]).getByRole('button')).toHaveTextContent('0');
    await expect(within(rows[4]).queryByRole('button')).toBeNull();
    await userEvent.click(selected.getByRole('link'));
    await expect(navigate).toHaveBeenCalledWith('/event/demo-live/team/IL-9101');
  }
};

export const AllDivisions: Story = {
  args: { divisions: [ocean, forest], selectedTeam: future.slug },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('table')).toHaveLength(2);
    const table = within(canvas.getByRole('table', { name: /Forest/ }));
    const practice = /אימון|practice|próbnych/i;
    await expect(table.getByRole('columnheader', { name: practice })).toBeVisible();
    await expect(canvas.getAllByRole('columnheader', { name: practice })).toHaveLength(1);
    await expect(table.getByRole('button')).toHaveTextContent('50.00');
    await expect(table.getByRole('link')).toHaveAttribute('href', '/event/demo-live/team/IL-9110');
  }
};

const colors = ['Red', 'Green', 'Blue', 'Yellow', 'Silver', 'Purple', 'Orange'];
const names = [
  'Owls',
  'Foxes',
  'Hawks',
  'Falcons',
  'Orcas',
  'Lynx',
  'Wolves',
  'Lions',
  'Dragons',
  'Bears',
  'Otters',
  'Tigers'
];
const roster = colors.flatMap((color, i) =>
  names.map((name, j) => team(9201 + i * names.length + j, color + ' ' + name))
);

export const FullEvent: Story = {
  args: {
    divisions: [ocean, forest],
    teams: roster,
    completed: true,
    published: true,
    selectedTeam: roster[83].slug,
    renderPanel: request => {
      const offset = request.division.id === ocean.id ? 0 : 42;
      const standings = roster.slice(offset, offset + 42).map((team, index) => {
        const maxScore = 420 - index * 5;
        return {
          stage: 'RANKING' as const,
          team,
          robotGameRank: index + 1,
          maxScore,
          scores: [
            maxScore - 5,
            maxScore,
            request.division.futureEdition ? maxScore + 5 : maxScore - 10
          ]
        };
      });
      const champions: Award = {
        id: 'first',
        name: 'champions',
        type: 'TEAM',
        place: 1,
        showPlaces: true,
        winner: standings[0].team.id
      };
      return <ResultPanel {...request} scores={standings} awards={[champions]} onRetry={retry} />;
    }
  },
  play: async ({ canvas, userEvent }) => {
    const boards = canvas.getAllByRole('table');
    await expect(boards).toHaveLength(2);
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(1);
    await expect(canvas.queryByRole('definition')).toBeNull();
    for (const board of boards) await expect(within(board).getAllByRole('link')).toHaveLength(42);
    await expect(canvas.getByRole('link', { name: /Forest/ })).toHaveAttribute(
      'href',
      '#scoreboard-forest'
    );
    const last = within(boards[1]).getByRole('row', { name: /9284/ });
    await expect(last).toHaveAttribute('aria-current', 'true');
    await expect(within(last).getByRole('link')).toHaveAttribute(
      'href',
      '/event/demo-live/team/IL-9284'
    );
    const button = within(last).getByRole('button');
    await userEvent.click(button);
    await expect(within(boards[1]).getAllByRole('definition')).toHaveLength(3);
    await userEvent.click(button);
    await expect(within(boards[1]).queryByRole('definition')).toBeNull();
  }
};

export const AwardsOnly: Story = {
  args: { completed: true, published: true, showAwards: true, divisionName: ocean.name },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent(ocean.name);
    await expect(canvas.queryByRole('table')).toBeNull();
    const winners = canvas.getAllByRole('definition');
    await expect(winners).toHaveLength(4);
    await expect(winners[0]).toHaveTextContent('#9103');
    await expect(winners[1]).toHaveTextContent('#9101');
    await expect(winners[2]).toHaveTextContent('#9102');
    await expect(winners[3]).toHaveTextContent('Alex Chen');
    await expect(within(winners[3]).queryByRole('link')).toBeNull();
  }
};

export const BeforePublication: Story = {
  args: { completed: true, showAwards: true, divisionName: ocean.name },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent(ocean.name);
    await expect(canvas.queryByText('Alex Chen')).toBeNull();
    await expect(canvas.getByRole('table')).toBeVisible();
  }
};

export const BeforeFirstScore: Story = {
  args: {
    renderPanel: request => <ResultPanel {...request} scores={[scores[0]]} onRetry={retry} />
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toBeVisible();
    await expect(canvas.queryByRole('table')).toBeNull();
  }
};

export const Loading: Story = {
  args: { renderPanel: request => <ResultPanel {...request} onRetry={retry} /> }
};

export const Retry: Story = {
  args: { renderPanel: request => <ResultPanel {...request} error onRetry={retry} /> },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.click(canvas.getByRole('button'));
    await expect(retry).toHaveBeenCalled();
  }
};

export const LastKnownScores: Story = {
  args: {
    renderPanel: request => <ResultPanel {...request} error scores={scores} onRetry={retry} />
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(canvas.getByRole('table')).toBeVisible();
  }
};
