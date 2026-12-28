'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Autocomplete, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';
import { JudgingCategory } from '@lems/types/judging';
import { MAX_COMPARE_TEAMS, useTeamCompareContext } from './team-compare';

interface CompareTeamsPickerProps {
  teams: { id: string; number: string; name: string; slug: string }[];
  category?: JudgingCategory;
}

export function CompareTeamsPicker({ teams, category }: CompareTeamsPickerProps) {
  const t = useTranslations('pages.deliberations.compare');
  const { selectedTeams, selectTeams } = useTeamCompareContext();
  const [search, setSearch] = useState('');

  const selectedIds = new Set(selectedTeams.map(team => team.id));
  const isFull = selectedTeams.length >= MAX_COMPARE_TEAMS;
  const options = teams.filter(team => !selectedIds.has(team.id));

  const handleOpenComparePage = () => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (selectedTeams.length > 0) {
      params.set('teams', selectedTeams.map(team => team.slug).join(','));
    }

    const queryString = params.toString();
    window.open(`/lems/deliberation/compare${queryString ? `?${queryString}` : ''}`, '_blank');
  };

  return (
    <Stack
      component={Paper}
      spacing={2}
      sx={{
        p: 2.5,
        flex: 1,
        border: theme => `1px solid ${theme.palette.divider}`,
        borderRadius: 1.5
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          fontWeight: 700,
          fontSize: '0.95rem',
          color: 'text.primary',
          letterSpacing: '0.5px'
        }}
      >
        {t('title')}
      </Typography>
      <Autocomplete
        options={options}
        value={null}
        inputValue={search}
        onInputChange={(_, value, reason) => reason !== 'reset' && setSearch(value)}
        disabled={isFull}
        getOptionLabel={team => `${team.number} - ${team.name}`}
        onChange={(_, team) => {
          if (team) selectTeams([team]);
          setSearch('');
        }}
        renderInput={params => (
          <TextField
            {...params}
            label={isFull ? t('max-reached', { max: MAX_COMPARE_TEAMS }) : t('search')}
            size="small"
            variant="outlined"
            slotProps={{
              ...params.slotProps,

              input: {
                ...params.slotProps.input,
                sx: {
                  fontSize: '0.875rem'
                }
              }
            }}
          />
        )}
        size="small"
        fullWidth
        noOptionsText={t('no-data-available')}
      />
      <Stack spacing={0.5}>
        <Button
          variant="outlined"
          fullWidth
          startIcon={<OpenInNew />}
          onClick={handleOpenComparePage}
          sx={{ fontWeight: 600, textTransform: 'none' }}
        >
          {t('open-compare-page')}
        </Button>
        <Typography variant="caption" color="text.secondary">
          {t('opens-new-tab')}
        </Typography>
      </Stack>
    </Stack>
  );
}
