'use client';

import Link from 'next/link';
import type { Team } from '@lems/types/api/portal';
import { TeamRow } from '../../../../ui/directory-rows';

export function TeamListItem({ team }: { team: Team }) {
  return <TeamRow team={team} linkComponent={Link} />;
}
