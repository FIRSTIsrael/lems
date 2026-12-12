'use client';

import React from 'react';
import useSWR from 'swr';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Box, FormControl, InputLabel, MenuItem, Select, Stack } from '@mui/material';
import { Flag } from '@lems/shared';
import { DirectoryTitle } from '../../../../ui/directory-title';
import { PageHeading } from '../../../../ui/page-heading';
import { TeamSearchInput } from './team-search-input';

export const TeamsPageHeader: React.FC = () => {
  const t = useTranslations('pages.teams');
  const router = useRouter();
  const searchParams = useSearchParams();
  const labelId = React.useId();
  const region = searchParams.get('region') || '';
  const search = searchParams.get('search') || '';

  const { data: regions = [] } = useSWR<string[]>('/portal/teams/regions', {
    fallbackData: []
  });

  const handleRegionChange = (newRegion: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newRegion) {
      params.set('region', newRegion);
    } else {
      params.delete('region');
    }
    params.set('page', '1');
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const handleSearchChange = (searchValue: string) => {
    const params = new URLSearchParams(window.location.search);
    if (searchValue) {
      params.set('search', searchValue);
    } else {
      params.delete('search');
    }
    params.set('page', '1');
    window.history.replaceState(null, '', `?${params.toString()}`);
  };

  const handleClearSearch = () => handleSearchChange('');

  return (
    <PageHeading title={<DirectoryTitle page="teams" />}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <TeamSearchInput
            initialValue={search}
            placeholder={t('search.placeholder')}
            onSearchChange={handleSearchChange}
            onClear={handleClearSearch}
          />
        </Box>

        <FormControl size="small" sx={{ width: { xs: '100%', sm: 224 }, flexShrink: 0 }}>
          <InputLabel id={labelId} shrink>
            {t('region.label')}
          </InputLabel>
          <Select
            labelId={labelId}
            displayEmpty
            value={region}
            label={t('region.label')}
            onChange={e => handleRegionChange(e.target.value)}
            renderValue={value => (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {value ? (
                  <>
                    <Flag region={value} size={20} />
                    {value}
                  </>
                ) : (
                  t('region.all')
                )}
              </Box>
            )}
          >
            <MenuItem value="">{t('region.all')}</MenuItem>
            {regions?.map(r => (
              <MenuItem key={r} value={r}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Flag region={r} size={20} />
                  {r}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>
    </PageHeading>
  );
};
