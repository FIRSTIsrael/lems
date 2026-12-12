'use client';

import React from 'react';
import useSWR from 'swr';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Season } from '@lems/types/api/portal';
import { SeasonField } from '../../../../ui/season-field';
import { DirectoryTitle } from '../../../../ui/directory-title';
import { PageHeading } from '../../../../ui/page-heading';

interface EventsPageHeaderProps {
  currentSeason?: Season;
}

export const EventsPageHeader: React.FC<EventsPageHeaderProps> = ({
  currentSeason
}: EventsPageHeaderProps) => {
  const t = useTranslations('pages.events');
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: seasons = [] } = useSWR<Season[]>('/portal/seasons');

  const handleSeasonChange = (seasonSlug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('season', seasonSlug);
    router.push(`?${params.toString()}`);
  };

  return (
    <PageHeading
      title={<DirectoryTitle page="events" />}
      actions={
        seasons.length > 0 && (
          <SeasonField
            seasons={seasons}
            label={t('select-season')}
            value={currentSeason?.slug ?? ''}
            onChange={handleSeasonChange}
          />
        )
      }
    />
  );
};
