/* eslint-disable @typescript-eslint/no-explicit-any */

import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // The match preview screen no longer exists, and the API rejects unknown screens.
  await sql`
    UPDATE divisions
    SET state = jsonb_set(state::jsonb, '{audienceDisplay,activeDisplay}', '"scoreboard"')
    WHERE state::jsonb #>> '{audienceDisplay,activeDisplay}' = 'match_preview'
  `.execute(db);

  // The scoreboard is no longer configurable.
  await sql`
    UPDATE divisions
    SET state = state::jsonb
      #- '{audienceDisplay,settings,scoreboard}'
      #- '{audienceDisplay,settings,match_preview}'
    WHERE state::jsonb #> '{audienceDisplay,settings,scoreboard}' IS NOT NULL
      OR state::jsonb #> '{audienceDisplay,settings,match_preview}' IS NOT NULL
  `.execute(db);
}

export async function down(): Promise<void> {
  // The previous screen and settings are not kept, so there is nothing to restore.
}
