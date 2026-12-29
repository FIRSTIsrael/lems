import { useTranslations } from 'next-intl';
import { IconButton, Stack } from '@mui/material';
import Close from '@mui/icons-material/Close';
import { HomeLink } from '../home-link';
import { teamHref, type RecentTeam, type TodayEvent } from '../../../../lib/links';
import { controlHeight } from '../../../../lib/tokens';

interface RecentTeamLinkProps {
  team: RecentTeam;
  event: Pick<TodayEvent, 'slug'>;
  onForget: () => void;
}

export function RecentTeamLink({ team, event, onForget }: RecentTeamLinkProps) {
  const t = useTranslations('pages.index.home');
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 0.5 }}>
      <HomeLink href={teamHref(team.teamSlug, event)}>
        <span>
          {t.rich('back', {
            number: chunks => <bdi dir="ltr">#{chunks}</bdi>,
            numberValue: String(team.number)
          })}
        </span>
      </HomeLink>
      <IconButton
        aria-label={t('forget')}
        onClick={onForget}
        sx={{ width: controlHeight, height: controlHeight, color: 'inherit' }}
      >
        <Close fontSize="small" />
      </IconButton>
    </Stack>
  );
}
