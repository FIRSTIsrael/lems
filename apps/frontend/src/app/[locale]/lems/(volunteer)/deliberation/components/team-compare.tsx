'use client';

import { createContext, use, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  alpha,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Slide,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { CompareArrows } from '@mui/icons-material';
import { JudgingCategory } from '@lems/types/judging';
import { TeamComparisonDialog } from './team-comparison-dialog';

export const MAX_COMPARE_TEAMS = 6;

export interface CompareTeam {
  id: string;
  slug: string;
  number: string;
}

/**
 * Manages comparing teams from a deliberation table: building a selection of teams
 * and opening the comparison dialog for them, or comparing a group directly.
 */
export function useTeamCompare<T extends CompareTeam>(teams: T[], category?: JudgingCategory) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialogSlugs, setDialogSlugs] = useState<string[] | null>(null);

  const selectedTeams = useMemo(
    () =>
      selectedIds.map(id => teams.find(team => team.id === id)).filter((team): team is T => !!team),
    [teams, selectedIds]
  );

  const compareTeams = useCallback((slugs: string[]) => {
    if (slugs.length >= 2) setDialogSlugs(slugs.slice(0, MAX_COMPARE_TEAMS));
  }, []);

  const toggleTeam = useCallback((team: CompareTeam) => {
    setSelectedIds(ids =>
      ids.includes(team.id)
        ? ids.filter(id => id !== team.id)
        : ids.length < MAX_COMPARE_TEAMS
          ? [...ids, team.id]
          : ids
    );
  }, []);

  const selectTeams = useCallback((group: CompareTeam[]) => {
    setSelectedIds(ids =>
      [...ids, ...group.map(team => team.id).filter(id => !ids.includes(id))].slice(
        0,
        MAX_COMPARE_TEAMS
      )
    );
  }, []);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const startCompare = useCallback(() => {
    compareTeams(selectedTeams.map(team => team.slug));
    clearSelection();
  }, [compareTeams, clearSelection, selectedTeams]);

  const dialog = dialogSlugs && (
    <TeamComparisonDialog
      open
      onClose={() => setDialogSlugs(null)}
      teamSlugs={dialogSlugs}
      category={category}
    />
  );

  return {
    selectedTeams,
    toggleTeam,
    selectTeams,
    clearSelection,
    startCompare,
    compareTeams,
    dialog
  };
}

type TeamCompareContextValue = Omit<ReturnType<typeof useTeamCompare<CompareTeam>>, 'dialog'>;

const TeamCompareContext = createContext<TeamCompareContextValue | null>(null);

interface TeamCompareProviderProps {
  teams: CompareTeam[];
  category?: JudgingCategory;
  children: React.ReactNode;
}

/**
 * Shares a single comparison selection across a deliberation page, and renders
 * the selection bar and comparison dialog for it.
 */
export function TeamCompareProvider({ teams, category, children }: TeamCompareProviderProps) {
  const { dialog, ...value } = useTeamCompare(teams, category);

  return (
    <TeamCompareContext value={value}>
      {children}
      <CompareSelectionBar
        selectedTeams={value.selectedTeams}
        onRemove={value.toggleTeam}
        onClear={value.clearSelection}
        onStart={value.startCompare}
      />
      {dialog}
    </TeamCompareContext>
  );
}

export function useTeamCompareContext() {
  const context = use(TeamCompareContext);
  if (!context) throw new Error('useTeamCompareContext must be used within a TeamCompareProvider');
  return context;
}

interface CompareTeamButtonProps {
  team: CompareTeam;
  selectedTeams: CompareTeam[];
  onToggle: (team: CompareTeam) => void;
  /** Teams tied with this team. When set, the button is highlighted and adds the whole group. */
  tiedTeams?: CompareTeam[];
  onSelectGroup?: (teams: CompareTeam[]) => void;
}

export function CompareTeamButton({
  team,
  selectedTeams,
  onToggle,
  tiedTeams,
  onSelectGroup
}: CompareTeamButtonProps) {
  const t = useTranslations('pages.deliberations.team-compare');
  const isSelected = selectedTeams.some(selected => selected.id === team.id);
  const isFull = !isSelected && selectedTeams.length >= MAX_COMPARE_TEAMS;
  const tiedGroup = tiedTeams?.length && onSelectGroup ? tiedTeams : null;
  const isTied = !!tiedGroup;

  const title = isSelected
    ? t('remove-team')
    : isFull
      ? t('max-reached', { max: MAX_COMPARE_TEAMS })
      : tiedGroup
        ? t('tie-add', { teams: tiedGroup.map(other => `#${other.number}`).join(', ') })
        : t('add-team');

  const handleClick = () => {
    if (!isSelected && tiedGroup) onSelectGroup?.([team, ...tiedGroup]);
    else onToggle(team);
  };

  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          size="small"
          color={isSelected ? 'primary' : isTied ? 'warning' : 'default'}
          disabled={isFull}
          onClick={handleClick}
          sx={{
            width: 28,
            height: 28,
            ...(isSelected && {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark' }
            })
          }}
        >
          <CompareArrows fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
  );
}

interface CompareSelectionBarProps {
  selectedTeams: CompareTeam[];
  onRemove: (team: CompareTeam) => void;
  onClear: () => void;
  onStart: () => void;
}

export function CompareSelectionBar({
  selectedTeams,
  onRemove,
  onClear,
  onStart
}: CompareSelectionBarProps) {
  const t = useTranslations('pages.deliberations.team-compare');

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 32,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: theme => theme.zIndex.appBar
      }}
    >
      <Slide direction="up" in={selectedTeams.length > 0} mountOnEnter unmountOnExit>
        <Paper
          elevation={24}
          sx={theme => ({
            pointerEvents: 'auto',
            px: 3,
            py: 2,
            borderRadius: 3,
            maxWidth: 'calc(100vw - 48px)',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            border: `2px solid ${theme.palette.primary.dark}`,
            boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.5)}`
          })}
        >
          <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
            <CompareArrows sx={{ fontSize: 32 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
              {t('selected', { count: selectedTeams.length, max: MAX_COMPARE_TEAMS })}
            </Typography>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {selectedTeams.map(team => (
                <Chip
                  key={team.id}
                  label={`#${team.number}`}
                  onDelete={() => onRemove(team)}
                  sx={{
                    bgcolor: 'background.paper',
                    color: 'primary.main',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    '& .MuiChip-deleteIcon': {
                      color: 'primary.main',
                      '&:hover': { color: 'primary.dark' }
                    }
                  }}
                />
              ))}
            </Stack>
            {selectedTeams.length < 2 && (
              <Typography variant="body2" sx={{ whiteSpace: 'nowrap', opacity: 0.9 }}>
                {t('min-teams')}
              </Typography>
            )}
            <Button
              color="inherit"
              variant="outlined"
              onClick={onClear}
              sx={{ borderColor: alpha('#fff', 0.6), whiteSpace: 'nowrap' }}
            >
              {t('clear')}
            </Button>
            <Button
              size="large"
              variant="contained"
              startIcon={<CompareArrows />}
              disabled={selectedTeams.length < 2}
              onClick={onStart}
              sx={{
                whiteSpace: 'nowrap',
                fontWeight: 700,
                bgcolor: 'background.paper',
                color: 'primary.main',
                '&:hover': { bgcolor: 'grey.100' },
                '&.Mui-disabled': {
                  bgcolor: alpha('#fff', 0.3),
                  color: alpha('#fff', 0.7)
                }
              }}
            >
              {t('start')}
            </Button>
          </Stack>
        </Paper>
      </Slide>
    </Box>
  );
}

/**
 * Groups teams by rank and returns, for every team that shares its rank with others,
 * the list of other teams it is tied with. Teams with no rank (0) are ignored.
 */
export function getTiedTeams<T extends CompareTeam>(
  teams: T[],
  getRank: (team: T) => number
): Map<string, T[]> {
  const byRank = new Map<number, T[]>();
  teams.forEach(team => {
    const rank = getRank(team);
    if (!rank) return;
    byRank.set(rank, [...(byRank.get(rank) ?? []), team]);
  });

  const result = new Map<string, T[]>();
  byRank.forEach(group => {
    if (group.length < 2) return;
    group.forEach(team =>
      result.set(
        team.id,
        group.filter(other => other.id !== team.id)
      )
    );
  });
  return result;
}

interface TiedRankProps {
  team: CompareTeam;
  label: React.ReactNode;
  tiedTeams?: CompareTeam[];
  onCompare: (slugs: string[]) => void;
}

export function TiedRank({ team, label, tiedTeams, onCompare }: TiedRankProps) {
  const t = useTranslations('pages.deliberations.team-compare');

  if (!tiedTeams?.length) return <>{label}</>;

  return (
    <Tooltip title={t('tie', { teams: tiedTeams.map(other => `#${other.number}`).join(', ') })}>
      <Chip
        size="small"
        color="warning"
        variant="outlined"
        icon={<CompareArrows />}
        label={label}
        onClick={() => onCompare([team.slug, ...tiedTeams.map(other => other.slug)])}
        sx={{ fontWeight: 600 }}
      />
    </Tooltip>
  );
}
