'use client';

import { useTranslations } from 'next-intl';
import { CalendarToday as CalendarIcon } from '@mui/icons-material';
import { EventSummary } from '@lems/types/api/portal';
import { DirectoryList } from '../../../../ui/directory-rows';
import { Feedback } from '../../../../ui/feedback';
import { EventFilter, visibleEvents } from '../event-filter';
import { EventListItem } from './event-list-item';

interface EventsListSectionProps {
  events: EventSummary[];
  hasSearch: boolean;
  filterTab: EventFilter;
}

export const EventsListSection: React.FC<EventsListSectionProps> = ({
  events,
  hasSearch,
  filterTab
}) => {
  const t = useTranslations('pages.events');

  const visible = visibleEvents(events, filterTab);

  if (!visible.length) {
    return (
      <Feedback
        kind="empty"
        icon={<CalendarIcon />}
        title={t('no-events.title')}
        message={hasSearch ? t('no-events.search-message') : t('no-events.filter-message')}
      />
    );
  }

  return (
    <DirectoryList>
      {visible.map(event => (
        <EventListItem key={event.id} event={event} />
      ))}
    </DirectoryList>
  );
};
