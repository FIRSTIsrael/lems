'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import useSWR from 'swr';
import { Season } from '@lems/types/api/portal';
import { DEFAULT_SCORESHEET_SEASON, SCORESHEET_SEASONS } from '@lems/shared/scoresheet';
import { SeasonField } from '../../../components/season-field';
import { useToolSeason } from '../hooks/use-tool-scoresheet';

export const SeasonSelect: React.FC = () => {
  const t = useTranslations('pages.tools.scorer');
  const season = useToolSeason();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: seasons = [] } = useSWR<Season[]>('/portal/seasons');

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === DEFAULT_SCORESHEET_SEASON) params.delete('season');
    else params.set('season', value);
    // Edition only applies to the current season's scoresheet
    if (value !== DEFAULT_SCORESHEET_SEASON) params.delete('edition');
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <SeasonField
      label={t('season')}
      value={season}
      onChange={handleChange}
      seasons={SCORESHEET_SEASONS.map(slug => ({
        slug,
        name: seasons.find(s => s.slug === slug)?.name ?? slug.toUpperCase()
      }))}
    />
  );
};
