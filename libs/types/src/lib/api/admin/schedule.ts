import { z } from 'zod';

export const AdminJudgingSessionResponseSchema = z.object({
  id: z.string(),
  number: z.number(),
  teamId: z.string().nullable(),
  roomId: z.string(),
  divisionId: z.string(),
  scheduledTime: z.coerce.date()
});

export type JudgingSession = z.infer<typeof AdminJudgingSessionResponseSchema>;

export const AdminRoomResponseSchema = z.object({
  id: z.string(),
  name: z.string()
});

export type Room = z.infer<typeof AdminRoomResponseSchema>;

export const AdminMatchParticipantResponseSchema = z.object({
  id: z.string(),
  teamId: z.string().nullable(),
  tableId: z.string(),
  matchId: z.string()
});

export type MatchParticipant = z.infer<typeof AdminMatchParticipantResponseSchema>;

export const AdminMatchResponseSchema = z.object({
  id: z.string(),
  round: z.number(),
  number: z.number(),
  stage: z.string(),
  scheduledTime: z.coerce.date(),
  participants: z.array(AdminMatchParticipantResponseSchema)
});

export type Match = z.infer<typeof AdminMatchResponseSchema>;

export const AdminTeamScheduleResponseSchema = z.object({
  team: z.object({
    id: z.string(),
    number: z.number(),
    name: z.string(),
    affiliation: z.string().optional()
  }),
  judgingSession: AdminJudgingSessionResponseSchema.nullable(),
  matches: z.array(AdminMatchResponseSchema)
});

export type TeamSchedule = z.infer<typeof AdminTeamScheduleResponseSchema>;

export const AdminJudgingSessionsWithRoomsResponseSchema = z.object({
  sessions: z.array(AdminJudgingSessionResponseSchema),
  rooms: z.array(AdminRoomResponseSchema)
});

export type JudgingSessionsWithRooms = z.infer<typeof AdminJudgingSessionsWithRoomsResponseSchema>;

export const AdminScheduleSwapRequestSchema = z.object({
  teamId1: z.string(),
  teamId2: z.string()
});

export type ScheduleSwapRequest = z.infer<typeof AdminScheduleSwapRequestSchema>;

export const AdminReplaceTeamRequestSchema = z.object({
  outgoingTeamId: z.uuid(),
  incomingTeamId: z.uuid(),
  /** The incoming team's current division when swapping, null when it joins as a new team. */
  swapDivisionId: z.uuid().nullable()
});

export type ReplaceTeamRequest = z.infer<typeof AdminReplaceTeamRequestSchema>;

export const ReplaceTeamBlockerCodeSchema = z.enum([
  'same-team',
  'team-not-found',
  'not-registered',
  'already-in-event',
  'no-schedule',
  'event-completed',
  'not-assigned',
  'started-competing',
  'existing-records'
]);

export type ReplaceTeamBlockerCode = z.infer<typeof ReplaceTeamBlockerCodeSchema>;

export const AdminReplaceTeamBlockerSchema = z.object({
  code: ReplaceTeamBlockerCodeSchema,
  teamId: z.string().nullable()
});

export type ReplaceTeamBlocker = z.infer<typeof AdminReplaceTeamBlockerSchema>;

export const AdminReplaceTeamSlotsSchema = z.object({
  judgingSession: z.object({ scheduledTime: z.coerce.date(), roomName: z.string() }).nullable(),
  matchCount: z.number(),
  practiceSlotCount: z.number()
});

export type ReplaceTeamSlots = z.infer<typeof AdminReplaceTeamSlotsSchema>;

export const AdminReplaceTeamPreviewSchema = z.object({
  blockers: z.array(AdminReplaceTeamBlockerSchema),
  outgoing: AdminReplaceTeamSlotsSchema,
  /** Null when the incoming team joins as a new team, since it gives nothing up. */
  incoming: AdminReplaceTeamSlotsSchema.nullable()
});

export type ReplaceTeamPreview = z.infer<typeof AdminReplaceTeamPreviewSchema>;
