import express, { Request, Response } from 'express';
import db from '../../lib/database';
import { makePortalTeamList, normalizeTeamSearch } from './teams/util';

const router = express.Router({ mergeParams: true });

interface SearchQuery {
  q?: string;
  type?: 'teams' | 'events' | 'all';
  status?: 'active' | 'upcoming' | 'past' | 'all';
  limit?: string;
  region?: string;
}

router.get('/', async (req: Request<object, object, object, SearchQuery>, res: Response) => {
  const { q, type = 'all', status = 'all', limit = '50' } = req.query;
  const region =
    typeof req.query.region === 'string' ? req.query.region.trim().toUpperCase() : undefined;

  const searchTerm = typeof q === 'string' ? normalizeTeamSearch(q).toLowerCase() : '';
  if (searchTerm.length < 2) {
    res.status(400).json({ error: 'Search query must be at least 2 characters long' });
    return;
  }

  const resultLimit = Math.max(1, Math.min(Number.parseInt(limit) || 50, 100));
  const groupLimit = type === 'all' ? Math.ceil(resultLimit / 2) : resultLimit;
  const results = [];

  try {
    if (type === 'all' || type === 'teams') {
      const matchingTeams = await db.teams.search(searchTerm, { limit: groupLimit, region });

      const teams = await makePortalTeamList(matchingTeams);
      const processedTeams = teams.map(team => ({
        type: 'team' as const,
        id: `team-${team.id}`,
        slug: team.slug,
        title: `${team.name} #${team.number}`,
        location: [team.city, team.affiliation].filter(Boolean).join(', '),
        description: team.affiliation || '',
        logoUrl: team.logoUrl,
        todayEvents: team.todayEvents,
        region: team.region
      }));

      results.push(...processedTeams);
    }

    if ((type === 'all' || type === 'events') && results.length < resultLimit) {
      const eventLimit = Math.min(groupLimit, resultLimit - results.length);
      const matchingEvents = await db.events.searchVisible(searchTerm, status, eventLimit, region);
      const processedEvents = matchingEvents.map(event => ({
        type: 'event' as const,
        id: `event-${event.id}`,
        slug: event.slug,
        title: event.name,
        location: event.location || '',
        description: `Event • ${event.status}`,
        region: event.region
      }));

      results.push(...processedEvents);
    }

    res.status(200).json({ results, total: results.length });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error during search' });
  }
});

export default router;
