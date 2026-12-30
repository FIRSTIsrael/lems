import express from 'express';
import dayjs from 'dayjs';
import { UpdateableEvent } from '@lems/database';
import { CoordinatesSchema } from '@lems/types/api/coordinates';
import db from '../../../lib/database';
import { attachEvent } from '../middleware/attach-event';
import { requirePermission } from '../middleware/require-permission';
import { AdminEventRequest, AdminRequest } from '../../../types/express';
import { asHandler } from '../../../types/express-handlers';
import { makeAdminEventResponse, makeAdminEventSummaryResponse } from './util';
import eventUsersRouter from './users';
import eventTeamsRouter from './teams';
import eventDivisionsRouter from './divisions';
import eventSettingsRouter from './settings';
import eventIntegrationsRouter from './integrations';

const router = express.Router({ mergeParams: true });

router.get(
  '/',
  asHandler<AdminEventRequest>(async (req, res) => {
    const events = await db.events.getAll();
    res.json(events.map(event => makeAdminEventResponse(event)));
  })
);

router.get(
  '/me',
  asHandler<AdminRequest>(async (req, res) => {
    const excludeCompleted = req.query.completed === 'false';
    const events = await db.admins.byId(req.userId).getEvents({ excludeCompleted });
    res.json(events.map(event => makeAdminEventResponse(event)));
  })
);

router.get('/slug/:slug', async (req, res) => {
  const event = await db.events.bySlug(req.params.slug).get();

  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  res.json(makeAdminEventResponse(event));
});

router.get('/season/:seasonId', async (req, res) => {
  const events = await db.events.bySeason(req.params.seasonId).getAll();
  res.json(events);
});

router.get('/season/:seasonId/summary', async (req, res) => {
  const events = await db.events.bySeason(req.params.seasonId).getAllSummaries();
  res.json(events.map(event => makeAdminEventSummaryResponse(event)));
});

router.post(
  '/',
  requirePermission('MANAGE_EVENTS'),
  asHandler<AdminRequest>(async (req, res) => {
    try {
      const { name, slug, date, location, region, timezone, divisions } = req.body;

      if (!name || !slug || !date || !location || !region || !timezone) {
        res
          .status(400)
          .json({ error: 'Name, slug, date, location, region, and timezone are required' });
        return;
      }

      if (typeof region !== 'string' || region.length !== 2 || !/^[A-Z]{2}$/.test(region)) {
        res
          .status(400)
          .json({ error: 'Region must be a 2-letter ISO 3166-1 alpha-2 country code' });
        return;
      }

      if (typeof timezone !== 'string' || !timezone.trim()) {
        res.status(400).json({ error: 'Timezone must be a valid IANA timezone string' });
        return;
      }

      if (!Array.isArray(divisions) || divisions.length === 0) {
        res.status(400).json({ error: 'At least one division is required' });
        return;
      }

      if (
        divisions.some(
          division =>
            division.futureEdition !== undefined && typeof division.futureEdition !== 'boolean'
        )
      ) {
        res.status(400).json({ error: 'futureEdition must be a boolean' });
        return;
      }

      if (divisions.length > 1) {
        for (const division of divisions) {
          if (!division.name || !division.color) {
            res.status(400).json({ error: 'Each division must have a name and color' });
            return;
          }
        }
      }

      const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
      if (!slugPattern.test(slug)) {
        res
          .status(400)
          .json({ error: 'Invalid slug format. Use lowercase letters, numbers, and dashes only' });
        return;
      }

      const existingEvent = await db.events.bySlug(slug).get();
      if (existingEvent) {
        res.status(409).json({ error: 'Event with this slug already exists' });
        return;
      }

      const currentSeason = await db.seasons.getCurrent();
      if (!currentSeason) {
        res
          .status(400)
          .json({ error: 'No current season found. A season must be active to create an event.' });
        return;
      }

      // Convert the selected date from 8:00 AM to 23:59 in the event's timezone to UTC range
      // Example: April 4 8:00 AM - 23:59 in Europe/Warsaw (UTC+2) becomes April 4 06:00 UTC to April 4 21:59 UTC
      let startDate: Date;
      let endDate: Date;

      try {
        startDate = dayjs.tz(date, 'YYYY-MM-DD', timezone).hour(8).minute(0).second(0).toDate();
        endDate = dayjs.tz(date, 'YYYY-MM-DD', timezone).endOf('day').toDate();
      } catch {
        res.status(400).json({ error: 'Invalid date format or timezone' });
        return;
      }

      const eventResult = await db.events.create({
        name,
        slug,
        start_date: startDate,
        end_date: endDate,
        location,
        region,
        timezone,
        season_id: currentSeason.id
      });

      if (!eventResult) {
        res.status(500).json({ error: 'Failed to create event' });
        return;
      }

      await db.events.byId(eventResult.id).addAdmin(req.userId);

      const divisionsResult = await db.divisions.createMany(
        divisions.map(division => ({
          name: division.name,
          color: division.color,
          event_id: eventResult.id,
          future_edition: division.futureEdition === true
        }))
      );

      if (!divisionsResult || divisionsResult.length === 0) {
        res.status(500).json({ error: 'Failed to create divisions' });
        return;
      }

      res.status(201).json({ timezone });
    } catch (error) {
      console.error('Error creating event:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  })
);

router.use('/:eventId', attachEvent());

router.use('/:eventId/divisions', eventDivisionsRouter);
router.use('/:eventId/teams', eventTeamsRouter);
router.use('/:eventId/users', eventUsersRouter);
router.use('/:eventId/settings', eventSettingsRouter);
router.use('/:eventId/integrations', eventIntegrationsRouter);

router.get(
  '/:eventId',
  asHandler<AdminEventRequest>(async (req, res) => {
    const event = await db.events.byId(req.eventId).get();
    if (!event) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    res.json(makeAdminEventResponse(event));
  })
);

router.put(
  '/:eventId',
  requirePermission('MANAGE_EVENTS'),
  asHandler<AdminRequest>(async (req, res) => {
    try {
      const { eventId } = req.params;
      const { name, date, location, region, coordinates } = req.body;

      if (!eventId || typeof eventId !== 'string') {
        res.status(400).json({ error: 'EVENT_ID_REQUIRED' });
        return;
      }

      const existingEvent = await db.events.byId(eventId).get();
      if (!existingEvent) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const updateData: Partial<UpdateableEvent> = {};

      if (name !== undefined) {
        if (!name.trim()) {
          res.status(400).json({ error: 'Name cannot be empty' });
          return;
        }
        updateData.name = name;
      }

      if (date !== undefined) {
        const eventDate = new Date(date);
        if (isNaN(eventDate.getTime())) {
          res.status(400).json({ error: 'Invalid date format' });
          return;
        }
        updateData.start_date = eventDate;
        updateData.end_date = eventDate; // For now, using same date for start and end
      }

      if (location !== undefined) {
        if (!location.trim()) {
          res.status(400).json({ error: 'Location cannot be empty' });
          return;
        }
        updateData.location = location;
      }

      if (region !== undefined) {
        if (typeof region !== 'string' || region.length !== 2 || !/^[A-Z]{2}$/.test(region)) {
          res
            .status(400)
            .json({ error: 'Region must be a 2-letter ISO 3166-1 alpha-2 country code' });
          return;
        }
        updateData.region = region;
      }

      if (coordinates !== undefined) {
        const parsed = CoordinatesSchema.nullable().safeParse(coordinates);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid coordinates' });
          return;
        }
        updateData.latitude = parsed.data?.latitude ?? null;
        updateData.longitude = parsed.data?.longitude ?? null;
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const updatedEvent = await db.events.byId(eventId).update(updateData);

      if (!updatedEvent) {
        res.status(500).json({ error: 'Failed to update event' });
        return;
      }

      res.status(200).end();
    } catch (error) {
      console.error('Error updating event:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  })
);

export default router;
