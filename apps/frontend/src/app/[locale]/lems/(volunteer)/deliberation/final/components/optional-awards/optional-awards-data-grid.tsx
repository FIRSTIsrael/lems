'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import {
  useTheme,
  Tooltip,
  Box,
  alpha,
  IconButton,
  Popover,
  Stack,
  Typography,
  Chip
} from '@mui/material';
import { Stars, Add } from '@mui/icons-material';
import { purple } from '@mui/material/colors';
import { Award } from '@lems/shared';
import { useAwardTranslations } from '@lems/localization';
import { useEdition } from '../../../../hooks/use-edition';
import { useFinalDeliberation } from '../../final-deliberation-context';
import type { EnrichedTeam } from '../../types';
import {
  CompareSelectionBar,
  CompareTeamButton,
  useTeamCompare
} from '../../../components/team-compare';

const FIELD_COLUMN_WIDTH = 60;

export function OptionalAwardsDataGrid() {
  const theme = useTheme();
  const t = useTranslations('pages.deliberations.final.optional-awards');
  const {
    teams,
    eligibleTeams,
    deliberation,
    awards,
    updateAward,
    awardCounts,
    manualOptionalAwards
  } = useFinalDeliberation();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [selectedTeamForAward, setSelectedTeamForAward] = useState<string | null>(null);
  const edition = useEdition();

  const { getName } = useAwardTranslations(edition);

  const { selectedTeams, toggleTeam, clearSelection, startCompare, dialog } = useTeamCompare(teams);
  const compareIds = useMemo(() => new Set(selectedTeams.map(team => team.id)), [selectedTeams]);

  // Get teams eligible for optional awards
  const optionalAwardsEligibleTeamIds = useMemo<Set<string>>(
    () => new Set(eligibleTeams['optional-awards']),
    [eligibleTeams]
  );

  // Get teams that have been selected for any optional award
  const selectedTeamIds = useMemo<Set<string>>(() => {
    const set = new Set<string>();
    manualOptionalAwards.forEach(award => {
      const awardArray = awards[award] as string[];
      if (!awardArray) return;
      awardArray.forEach(teamId => set.add(teamId));
    });
    return set;
  }, [awards, manualOptionalAwards]);

  const handleOpenPopover = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, teamId: string) => {
      setAnchorEl(event.currentTarget);
      setSelectedTeamForAward(teamId);
    },
    []
  );

  const handleClosePopover = useCallback(() => {
    setAnchorEl(null);
    setSelectedTeamForAward(null);
  }, []);

  const handleAddToAward = useCallback(
    async (award: Award) => {
      if (!selectedTeamForAward) return;

      const currentAwards = (awards[award] ?? []) as string[];
      if (!currentAwards.includes(selectedTeamForAward)) {
        const updated = [...currentAwards, selectedTeamForAward];
        await updateAward(award, updated);
      }
      handleClosePopover();
    },
    [awards, updateAward, selectedTeamForAward, handleClosePopover]
  );

  const filteredTeams = useMemo(() => {
    return teams
      .filter(team => optionalAwardsEligibleTeamIds.has(team.id) || selectedTeamIds.has(team.id))
      .sort((a, b) => {
        // Sort by core-values score descending
        return b.scores['core-values'] - a.scores['core-values'];
      });
  }, [teams, optionalAwardsEligibleTeamIds, selectedTeamIds]);

  const columns: GridColDef<EnrichedTeam>[] = useMemo(
    () => [
      {
        field: 'compare',
        headerName: '',
        width: 50,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'center',
        renderCell: params => (
          <CompareTeamButton
            team={params.row}
            selectedTeams={selectedTeams}
            onToggle={toggleTeam}
          />
        )
      },
      {
        field: 'room',
        headerName: t('table-room'),
        width: 80,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => params.row.room?.name || '-'
      },
      {
        field: 'teamDisplay',
        headerName: t('table-team'),
        width: 110,
        filterable: false,
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          const isManual = deliberation.optionalAwardsManualEligibility.includes(team.id);

          return (
            <Tooltip title={team.name}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, overflow: 'hidden' }}>
                <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {team.number}
                </Box>
                {isManual && (
                  <Tooltip title={t('manual-team-indicator')}>
                    <Stars fontSize="small" sx={{ color: purple[400] }} />
                  </Tooltip>
                )}
              </Box>
            </Tooltip>
          );
        }
      },
      {
        field: 'coreValuesScore',
        headerName: t('table-core-values'),
        width: 100,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => params.row.scores['core-values'].toFixed(1)
      },
      {
        field: 'totalRank',
        headerName: t('table-rank'),
        width: 100,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.ranks.total || 0,
        renderCell: params => params.row.ranks.total
      },
      ...Object.keys(teams[0]?.rubricsFields?.['core-values']).map(
        label =>
          ({
            field: label,
            headerName: label,
            width: FIELD_COLUMN_WIDTH,
            filterable: false,
            headerAlign: 'center' as const,
            align: 'center' as const,

            renderCell: params => {
              const value = params.row.rubricsFields['core-values'][label];
              const notes = params.row.rubricsFieldNotes['core-values'][label];
              const hasExceedsNote = value === 4 && notes;

              if (value === null) return '-';

              return hasExceedsNote ? (
                <Tooltip title={notes} arrow placement="top">
                  <Box sx={{ cursor: 'help' }}>{value}</Box>
                </Tooltip>
              ) : (
                value
              );
            }
          }) as GridColDef<EnrichedTeam>
      ),

      // GP score columns (only shown for core-values category)
      ...Object.keys(teams[0]?.gpScores ?? {})
        .sort((a, b) => {
          const roundA = parseInt(a.split('-')[1], 10);
          const roundB = parseInt(b.split('-')[1], 10);
          return roundA - roundB;
        })
        .map(
          gpKey =>
            ({
              field: gpKey,
              headerName: gpKey,
              width: FIELD_COLUMN_WIDTH,
              filterable: false,
              headerAlign: 'center' as const,
              align: 'center' as const,

              renderCell: params => {
                const value = params.row.gpScores[gpKey];
                return value !== null ? value : '-';
              }
            }) as GridColDef<EnrichedTeam>
        ),
      {
        field: 'nominations',
        headerName: t('table-nominations'),
        width: 200,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          const nominatedAwards = Object.entries(team.awardNominations)
            .filter(([, isNominated]) => isNominated)
            .map(([award]) => award);

          if (nominatedAwards.length === 0) {
            return (
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                -
              </Typography>
            );
          }

          return (
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                py: 0.5
              }}
            >
              {nominatedAwards.map(award => (
                <Chip
                  key={award}
                  label={getName(award)}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}
                />
              ))}
            </Box>
          );
        }
      },
      {
        field: 'actions',
        headerName: t('table-actions'),
        width: 80,
        sortable: false,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          const isManualTeam = deliberation.optionalAwardsManualEligibility.includes(team.id);
          const nominatedAwards = Object.keys(team.awardNominations).filter(
            award => team.awardNominations[award as keyof typeof team.awardNominations]
          );

          const canAddToAward = nominatedAwards.length > 0 || isManualTeam;

          if (!canAddToAward) {
            return null;
          }

          return (
            <IconButton
              size="small"
              disabled={deliberation.status !== 'in-progress'}
              onClick={e => handleOpenPopover(e, team.id)}
              sx={{ color: 'primary.main' }}
            >
              <Add sx={{ fontSize: '1.2rem' }} />
            </IconButton>
          );
        }
      }
    ],
    [t, deliberation, handleOpenPopover, teams, getName, selectedTeams, toggleTeam]
  );

  const open = Boolean(anchorEl);
  const popoverId = open ? 'award-selection-popover' : undefined;

  // Get all available awards that can be assigned
  const availableAwards: Award[] = useMemo(
    () => manualOptionalAwards.filter(award => (awardCounts[award] ?? 0) > 0),
    [awardCounts, manualOptionalAwards]
  );

  return (
    <>
      <DataGrid
        rows={filteredTeams}
        getRowId={row => row.id}
        columns={columns}
        density="compact"
        getRowHeight={() => 'auto'}
        disableRowSelectionOnClick
        hideFooterSelectedRowCount
        hideFooter
        sx={{
          width: '100%',
          height: '100%',
          '& .MuiDataGrid-cell': {
            display: 'flex',
            alignItems: 'center'
          },
          '& .MuiDataGrid-cell--textCenter': {
            justifyContent: 'center'
          },
          '& .MuiDataGrid-row': {
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.05)
            },
            '&.selected-award-row': {
              backgroundColor: alpha(purple[400], 0.1),
              '&:hover': {
                backgroundColor: alpha(purple[400], 0.15)
              }
            },
            '&.compare-selected-row': {
              backgroundColor: alpha(theme.palette.primary.main, 0.12)
            }
          }
        }}
        getRowClassName={params => {
          const team = params.row as EnrichedTeam;
          if (compareIds.has(team.id)) return 'compare-selected-row';
          return selectedTeamIds.has(team.id) ? 'selected-award-row' : '';
        }}
      />

      <Popover
        id={popoverId}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClosePopover}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Box sx={{ p: 1.5, minWidth: 250 }}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, fontSize: '0.875rem' }}>
            {t('select-award')}
          </Typography>
          <Stack spacing={0.5}>
            {availableAwards.map(award => {
              const awardTeams = awards[award] as string[];
              const maxCount = awardCounts[award] ?? 0;
              const isFull = awardTeams?.length >= maxCount;
              const isTeamAlreadyAdded = awardTeams?.includes(selectedTeamForAward || '');

              return (
                <Box key={award}>
                  <Box
                    onClick={() => !isFull && !isTeamAlreadyAdded && handleAddToAward(award)}
                    sx={{
                      p: '0.5rem 0.75rem',
                      borderRadius: 0.75,
                      cursor: isFull || isTeamAlreadyAdded ? 'not-allowed' : 'pointer',
                      opacity: isFull || isTeamAlreadyAdded ? 0.5 : 1,
                      transition: 'all 0.2s ease',
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                      border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                      '&:hover': {
                        bgcolor:
                          isFull || isTeamAlreadyAdded
                            ? undefined
                            : alpha(theme.palette.primary.main, 0.1),
                        borderColor:
                          isFull || isTeamAlreadyAdded ? undefined : theme.palette.primary.main
                      }
                    }}
                  >
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                      {getName(award)}
                    </Typography>
                  </Box>
                  {isTeamAlreadyAdded && (
                    <Typography
                      variant="caption"
                      sx={{ color: 'success.main', mt: 0.25, display: 'block' }}
                    >
                      {t('team-already-added')}
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Popover>

      <CompareSelectionBar
        selectedTeams={selectedTeams}
        onRemove={toggleTeam}
        onClear={clearSelection}
        onStart={startCompare}
      />

      {dialog}
    </>
  );
}
