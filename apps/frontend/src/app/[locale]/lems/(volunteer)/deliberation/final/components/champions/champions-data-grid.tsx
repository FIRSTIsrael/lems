'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTheme, Tooltip, Box, alpha } from '@mui/material';
import { useJudgingCategoryTranslations } from '@lems/localization';
import { useFinalDeliberation } from '../../final-deliberation-context';
import type { EnrichedTeam } from '../../types';
import { useEdition } from '../../../../hooks/use-edition';
import { getTiedTeams, TiedRank, useTeamCompare } from '../../../components/team-compare';

export function ChampionsDataGrid() {
  const theme = useTheme();
  const t = useTranslations('pages.deliberations.final.champions');
  const edition = useEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const { teams, eligibleTeams, awards } = useFinalDeliberation();
  const { compareTeams, dialog } = useTeamCompare(teams);

  // Filter and sort teams: eligible for champions, sorted by total rank ascending
  const filteredTeams = useMemo(() => {
    const championsTeamIds = new Set(eligibleTeams['champions']);
    return teams
      .filter(team => championsTeamIds.has(team.id))
      .sort((a, b) => a.ranks.total - b.ranks.total);
  }, [teams, eligibleTeams]);

  const tiedTeams = useMemo(
    () => getTiedTeams(filteredTeams, team => team.ranks.total),
    [filteredTeams]
  );

  // Get selected champion team IDs for highlighting
  const selectedChampionIds = useMemo(
    () => new Set(Object.values(awards.champions)),
    [awards.champions]
  );

  const columns: GridColDef<EnrichedTeam>[] = useMemo(
    () => [
      {
        field: 'teamDisplay',
        headerName: t('table-team'),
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
      {
        field: 'innovationProjectRank',
        headerName: t('table-category-rank', { category: getCategory('innovation-project') }),
        width: 140,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.ranks['innovation-project'] || 0,
        renderCell: params => params.row.ranks['innovation-project']
      },
      {
        field: 'robotDesignRank',
        headerName: t('table-category-rank', { category: getCategory('robot-design') }),
        width: 140,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.ranks['robot-design'] || 0,
        renderCell: params => params.row.ranks['robot-design']
      },
      {
        field: 'coreValuesRank',
        headerName: t('table-category-rank', { category: getCategory('core-values') }),
        width: 140,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.ranks['core-values'] || 0,
        renderCell: params => params.row.ranks['core-values']
      },
      {
        field: 'robotGameRank',
        headerName: t('table-robot-game-rank'),
        width: 140,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        valueGetter: (value, row) => row.ranks['robot-game'] || 0,
        renderCell: params => params.row.ranks['robot-game']
      },
      {
        field: 'totalRank',
        headerName: t('table-rank'),
        width: 100,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        cellClassName: 'total-rank-cell',
        valueGetter: (value, row) => row.ranks.total || 0,
        renderCell: params => (
          <TiedRank
            team={params.row}
            label={params.row.ranks.total}
            tiedTeams={tiedTeams.get(params.row.id)}
            onCompare={compareTeams}
          />
        )
      }
    ],
    [t, getCategory, tiedTeams, compareTeams]
  );

  return (
    <>
      <DataGrid
        rows={filteredTeams}
        columns={columns}
        getRowId={row => row.id}
        density="compact"
        disableRowSelectionOnClick
        hideFooterSelectedRowCount
        hideFooter
        getRowClassName={params => {
          const team = params.row as EnrichedTeam;
          return selectedChampionIds.has(team.id) ? 'selected-champion' : '';
        }}
        sx={{
          width: '100%',
          height: '100%',
          '& .selected-champion': {
            backgroundColor: alpha(theme.palette.success.main, 0.15),
            '&:hover': {
              backgroundColor: alpha(theme.palette.success.main, 0.25)
            }
          },
          '& .total-rank-cell': {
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
      {dialog}
    </>
  );
}
