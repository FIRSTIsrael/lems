import { useTranslations } from 'next-intl';
import { Flag } from '@lems/shared/components/flag';
import type { CatalogEvent } from '../../../../lib/event-catalog';

export function EventInfo({
  event,
  country,
  showEdition = true
}: {
  event: CatalogEvent;
  country?: string;
  showEdition?: boolean;
}) {
  const t = useTranslations('pages.index.home');
  const labels = useTranslations('pages.index.events');
  const edition = useTranslations('shared.edition');
  return (
    <>
      {(event.location || country) && (
        <>
          {event.location && <bdi>{event.location}</bdi>}
          {event.location && country && ', '}
          {country && <bdi>{country}</bdi>}
          {event.region && (
            <>
              {' '}
              <Flag region={event.region} size={18} style={{ verticalAlign: 'middle' }} />
            </>
          )}
          {' · '}
        </>
      )}
      {t('teams', { count: event.teamsRegistered })}
      {!event.official && <> · {labels('unofficial-event')}</>}
      {showEdition && event.futureEdition && <> · {edition('future')}</>}
    </>
  );
}
