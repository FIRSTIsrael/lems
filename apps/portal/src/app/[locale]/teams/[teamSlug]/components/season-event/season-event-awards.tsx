import { Stack, Typography } from '@mui/material';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import { useLocale, useTranslations } from 'next-intl';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { AwardPlace } from '../../../../components/award-place';
import type { SeasonResult } from '../../team-season';

export function SeasonEventAwards({ results }: { results: NonNullable<SeasonResult['results']> }) {
  const { getName } = useAwardTranslations(getEdition(results));
  const profile = useTranslations('profile');
  const locale = useLocale();
  return (
    <Stack sx={{ gap: 0.5, mt: 1.25 }}>
      {results.awards.map(award => (
        <Stack
          direction="row"
          key={`${award.name}-${award.place}`}
          sx={{ gap: 1, alignItems: 'center' }}
        >
          {award.place != null ? (
            <AwardPlace place={award.place} />
          ) : (
            <EmojiEventsOutlined aria-hidden sx={{ fontSize: 21, color: 'primary.dark' }} />
          )}
          <Typography sx={{ fontWeight: 500 }}>
            {award.name === 'advancement' || (locale === 'en' && award.name === 'judges-award')
              ? getName(award.name)
              : profile('award', { name: getName(award.name) })}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}
