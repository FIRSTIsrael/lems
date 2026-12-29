import { useTranslations } from 'next-intl';
import type { TeamEventResult } from '@lems/types/api/portal';

export function SeasonEventLocation({ event }: { event: TeamEventResult }) {
  const t = useTranslations();
  return (
    <>
      {event.location && <bdi>{event.location}</bdi>}
      {event.divisionName && (
        <>
          {event.location && ' · '}
          {t('eventPage.division')} <bdi>{event.divisionName}</bdi>
        </>
      )}
      {!event.official && (
        <>
          {(event.location || event.divisionName) && ' · '}
          {t('pages.index.events.unofficial-event')}
        </>
      )}
    </>
  );
}
