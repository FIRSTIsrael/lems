import { useLocale } from 'next-intl';
import type { CatalogEvent } from '../../../../lib/event-catalog';

export function EventDate({ event, compact = false }: { event: CatalogEvent; compact?: boolean }) {
  const locale = useLocale();
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  const format = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: compact ? undefined : 'numeric',
    timeZone: event.timezone
  });
  return <bdi>{format.formatRange(start, end)}</bdi>;
}
