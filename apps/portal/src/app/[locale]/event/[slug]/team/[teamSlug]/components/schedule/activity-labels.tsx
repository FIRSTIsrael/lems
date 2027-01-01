import { useTranslations } from 'next-intl';
import type { Activity } from '../../../../../../../../lib/team-day-plan';
import { placeLabel } from '../../../../../../../../lib/place-label';
import { MatchName } from './match-name';
import { entryLocation } from './team-activity';

export function ActivityName({ entry }: { entry: Activity }) {
  const t = useTranslations('teamDay');
  switch (entry.kind) {
    case 'match':
      return (
        <>
          <MatchName match={entry.match} /> · {t('round', { round: entry.match.round })}
        </>
      );
    case 'judging':
      return t('judging');
    case 'practice':
      return t('practiceTable');
    case 'agenda':
      return <bdi>{entry.title}</bdi>;
  }
}

export function ActivityLocation({ entry }: { entry: Activity }) {
  const t = useTranslations('teamDay');
  if (entry.kind === 'agenda') return <bdi>{entry.location}</bdi>;
  const location = entryLocation(entry);
  return (
    <bdi dir="auto">
      {entry.kind === 'practice'
        ? location
        : placeLabel(t(entry.kind === 'judging' ? 'room' : 'table'), location)}
    </bdi>
  );
}
