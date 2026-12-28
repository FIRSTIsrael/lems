'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTheme, alpha, IconButton, Tooltip, Box } from '@mui/material';
import { OpenInNew, Add, CheckCircleOutlined, Description } from '@mui/icons-material';
import { underscoresToHyphens } from '@lems/shared/utils';
import { JudgingCategory } from '@lems/database';
import { useCategoryDeliberation } from '../deliberation-context';
import type { EnrichedTeam } from '../types';
import {
  CompareSelectionBar,
  CompareTeamButton,
  getTiedTeams,
  TiedRank,
  useTeamCompare
} from '../../components/team-compare';

const FIELD_COLUMN_WIDTH = 60;

export function DeliberationTable() {
  const theme = useTheme();
  const t = useTranslations('pages.deliberations.category.table');
  const {
    teams,
    deliberation,
    suggestedTeam,
    picklistTeams,
    addToPicklist,
    picklistLimit,
    fieldDisplayLabels
  } = useCategoryDeliberation();

  const pickedTeamIds = useMemo(
    () => new Set((picklistTeams || []).map(t => t.id)),
    [picklistTeams]
  );
  const hypenatedCategory = underscoresToHyphens(
    deliberation?.category as string
  ) as JudgingCategory;

  const { selectedTeams, toggleTeam, clearSelection, startCompare, compareTeams, dialog } =
    useTeamCompare(teams || [], hypenatedCategory);
  const compareIds = useMemo(() => new Set(selectedTeams.map(team => team.id)), [selectedTeams]);
  const tiedTeams = useMemo(() => getTiedTeams(teams || [], team => team.rank), [teams]);

  const columns: GridColDef<EnrichedTeam>[] = useMemo(
    () => [
      {
        field: 'addToPicklist',
        headerName: '',
        width: 50,
        sortable: false,
        filterable: false,
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          const isPicked = pickedTeamIds.has(team.id);
          return isPicked ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%'
              }}
            >
              <CheckCircleOutlined fontSize="small" color="success" />
            </Box>
          ) : (
            <Tooltip title={t('add-to-picklist')}>
              <span>
                <IconButton
                  size="small"
                  disabled={deliberation?.status !== 'in-progress'}
                  onClick={() => addToPicklist(team.id)}
                  sx={{
                    bgcolor: theme.palette.success.light,
                    color: 'white',
                    width: 28,
                    height: 28,
                    '&:hover': {
                      bgcolor: theme.palette.success.main
                    },
                    '&:disabled': {
                      bgcolor: theme.palette.action.disabledBackground,
                      color: theme.palette.action.disabled
                    }
                  }}
                >
                  <Add fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          );
        }
      },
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
        field: 'rank',
        headerName: t('rank'),
        width: 100,
        filterable: false,
        valueGetter: (value, row) => row.rank || 0,
        renderCell: params => (
          <TiedRank
            team={params.row}
            label={params.row.rank || '-'}
            tiedTeams={tiedTeams.get(params.row.id)}
            onCompare={compareTeams}
          />
        )
      },
      {
        field: 'room',
        headerName: t('room'),
        width: 60,
        filterable: false,
        headerAlign: 'center',
        align: 'center',
        valueGetter: (value, row) => row.room?.name || '',
        renderCell: params => params.row.room?.name || '-'
      },
      {
        field: 'teamDisplay',
        headerName: t('team'),
        width: 100,
        filterable: false,
        valueGetter: (value, row) => parseInt(row.number, 10) || 0,
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          return (
            <Tooltip title={team.name}>
              <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {team.number}
              </Box>
            </Tooltip>
          );
        }
      },
      // Rubric field columns
      ...(fieldDisplayLabels || []).map(
        label =>
          ({
            field: label,
            headerName: label,
            width: FIELD_COLUMN_WIDTH,
            filterable: false,
            headerAlign: 'center' as const,
            align: 'center' as const,
            valueGetter: (value, row) => row.rubricFields[label] ?? 0,

            renderCell: params => {
              const value = params.row.rubricFields[label];
              const notes = params.row.rubricFieldNotes[label];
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
      ...(hypenatedCategory === 'core-values' && teams && teams.length > 0
        ? Object.keys(teams[0]?.gpScores ?? {})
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
                  valueGetter: (value, row) => row.gpScores[gpKey] ?? 3,

                  renderCell: params => {
                    const value = params.row.gpScores[gpKey];
                    return value ?? 3; // Default GP score is 3 if not set
                  }
                }) as GridColDef<EnrichedTeam>
            )
        : []),
      {
        field: 'totalScore',
        headerName: t('total'),
        width: 100,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        cellClassName: 'total-score-cell',
        valueGetter: (value, row) => row.scores[hypenatedCategory],
        renderCell: params => params.row.scores[hypenatedCategory].toFixed(2)
      },
      {
        field: 'normalizedScore',
        headerName: t('normalized'),
        width: 100,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.normalizedScores[hypenatedCategory],
        renderCell: params => params.row.normalizedScores[hypenatedCategory].toFixed(2)
      },
      {
        field: 'actions',
        headerName: t('actions'),
        width: 100,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => {
          const team = params.row as EnrichedTeam;
          const hasProfileDoc = !!team.profileDocumentUrl;

          return (
            <>
              <Tooltip title={t('view-rubric')}>
                <IconButton
                  href={`/lems/team/${team.slug}/rubric/${hypenatedCategory}`}
                  target="_blank"
                  size="small"
                  color="primary"
                >
                  <OpenInNew fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip
                title={hasProfileDoc ? t('view-profile-document') : t('no-profile-document')}
              >
                <span>
                  <IconButton
                    {...(hasProfileDoc && { href: team.profileDocumentUrl!, target: '_blank' })}
                    size="small"
                    color={hasProfileDoc ? 'primary' : 'default'}
                    disabled={!hasProfileDoc}
                    sx={{
                      ...(!hasProfileDoc && {
                        color: 'action.disabled',
                        cursor: 'not-allowed'
                      })
                    }}
                  >
                    <Description fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          );
        }
      }
    ],
    [
      t,
      theme,
      fieldDisplayLabels,
      hypenatedCategory,
      teams,
      pickedTeamIds,
      deliberation?.status,
      addToPicklist,
      tiedTeams,
      compareTeams,
      selectedTeams,
      toggleTeam
    ]
  );

  return (
    <>
      <DataGrid
        rows={teams || []}
        columns={columns}
        getRowId={row => row.id}
        pageSizeOptions={[50]}
        density="compact"
        initialState={{
          pagination: { paginationModel: { page: 0, pageSize: 50 } },
          sorting: { sortModel: [{ field: 'rank', sort: 'asc' }] }
        }}
        disableVirtualization={theme.direction === 'rtl'}
        getRowClassName={params => {
          const team = params.row as EnrichedTeam;
          if (compareIds.has(team.id)) return 'compare-selected-row';
          if (
            suggestedTeam?.id === team.id &&
            picklistTeams &&
            picklistTeams.length < picklistLimit
          ) {
            return 'suggested-team';
          }
          return '';
        }}
        disableRowSelectionOnClick
        sx={{
          width: '100%',
          height: '100%',
          '& .suggested-team': {
            backgroundColor: alpha(theme.palette.success.main, 0.15),
            '&:hover': {
              backgroundColor: alpha(theme.palette.success.main, 0.25)
            }
          },
          '& .compare-selected-row': {
            backgroundColor: alpha(theme.palette.primary.main, 0.12),
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.18)
            }
          },
          '& .total-score-cell': {
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            fontWeight: 600,
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.15)
            }
          },
          '& .MuiDataGrid-cell:focus': {
            outline: 'none'
          },
          '& .MuiDataGrid-row:hover': {
            cursor: 'default'
          }
        }}
      />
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
