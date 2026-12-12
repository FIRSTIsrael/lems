'use client';

import Link from 'next/link';
import { EditionBadge, Flag } from '@lems/shared';
import type { EventSummary } from '@lems/types/api/portal';
import { EventRow } from '../../../../ui/directory-rows';

export function EventListItem({ event }: { event: EventSummary }) {
  return (
    <EventRow
      event={event}
      linkComponent={Link}
      flag={<Flag region={event.region} size={18} />}
      editionBadge={<EditionBadge isFuture={event.futureEdition} />}
    />
  );
}
