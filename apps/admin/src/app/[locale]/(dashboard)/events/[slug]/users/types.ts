import { Role } from '@lems/types/roles';

export * from '@lems/types/roles';

// TODO: Move this type to the context
export interface VolunteerSlot {
  id: string;
  role: Role;
  divisions: string[];
  identifier?: string | null;
}
