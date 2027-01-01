import { z } from 'zod';
import { PortalSeasonResponseSchema } from './seasons';
import { PortalDivisionResponseSchema } from './divisions';

export const PortalTodayEventSchema = z.object({
  slug: z.string(),
  name: z.string(),
  location: z.string()
});

export const PortalTeamResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  number: z.number(),
  logoUrl: z.url().nullable(),
  affiliation: z.string(),
  city: z.string(),
  coordinates: z.string().nullable(),
  region: z.string(),
  slug: z.string(),
  todayEvents: z.array(PortalTodayEventSchema).optional()
});

export const PortalTeamSummaryResponseSchema = z.object({
  ...PortalTeamResponseSchema.shape,
  lastCompetedSeason: PortalSeasonResponseSchema.nullable()
});

export type Team = z.infer<typeof PortalTeamResponseSchema>;

export type TeamSummary = z.infer<typeof PortalTeamSummaryResponseSchema>;

export const PortalTeamsResponseSchema = z.array(PortalTeamResponseSchema);

export const PortalTeamSummariesResponseSchema = z.array(PortalTeamSummaryResponseSchema);

export const PortalTeamEventResultSchema = z.object({
  eventName: z.string(),
  eventSlug: z.string(),
  eventDate: z.string(),
  endDate: z.string(),
  timezone: z.string(),
  location: z.string(),
  official: z.boolean(),
  divisionName: z.string().nullable(),
  hasTeamSchedule: z.boolean(),
  completed: z.boolean(),
  published: z.boolean(),
  results: z
    .object({
      awards: z.array(
        z.object({
          name: z.string(),
          place: z.number().nullable()
        })
      ),
      matches: z.array(
        z.object({
          number: z.number(),
          score: z.number()
        })
      ),
      robotGameRank: z.number().nullable(),
      futureEdition: z.boolean()
    })
    .nullable()
});

export type TeamEventResult = z.infer<typeof PortalTeamEventResultSchema>;

export const PortalTeamEventResultsSchema = z.array(PortalTeamEventResultSchema);

export const TeamActivityStatusSchema = z.enum(['not-started', 'in-progress', 'completed']);

export const TeamRobotGameMatchSchema = z.object({
  id: z.string(),
  round: z.number(),
  number: z.number(),
  stage: z.string(),
  status: TeamActivityStatusSchema,
  scheduledTime: z.coerce.date(),
  table: z.object({
    id: z.string(),
    name: z.string()
  }),
  tablePartner: z
    .object({
      number: z.number(),
      name: z.string(),
      slug: z.string()
    })
    .nullable()
    .optional()
});

export type TeamRobotGameMatch = z.infer<typeof TeamRobotGameMatchSchema>;

export const AgendaEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  startTime: z.coerce.date(),
  duration: z.number(),
  divisionId: z.string(),
  location: z.string().nullable(),
  visibility: z.enum(['public', 'field', 'judging', 'teams'])
});

export type AgendaEvent = z.infer<typeof AgendaEventSchema>;

export const TeamJudgingSessionSchema = z.object({
  id: z.string(),
  status: TeamActivityStatusSchema,
  scheduledTime: z.coerce.date(),
  room: z.object({
    id: z.string(),
    name: z.string()
  })
});

export type TeamJudgingSession = z.infer<typeof TeamJudgingSessionSchema>;

export const TeamRobotPerformanceSchema = z.object({
  stage: z.enum(['PRACTICE', 'RANKING']).nullable(),
  scores: z.array(z.number().nullable()),
  highestScore: z.number().nullable(),
  robotGameRank: z.number().nullable()
});

export type TeamRobotPerformance = z.infer<typeof TeamRobotPerformanceSchema>;

export const PortalTeamAtEventDataSchema = z.object({
  team: PortalTeamResponseSchema,
  event: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    seasonSlug: z.string(),
    timezone: z.string(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    completed: z.boolean(),
    published: z.boolean(),
    divisionCount: z.number()
  }),
  division: PortalDivisionResponseSchema
});

export type TeamAtEventData = z.infer<typeof PortalTeamAtEventDataSchema>;
