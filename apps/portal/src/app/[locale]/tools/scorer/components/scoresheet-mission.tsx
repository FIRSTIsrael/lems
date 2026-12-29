'use client';

import Image from 'next/image';
import { Grid, Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useScoresheetMissionTranslations } from '@lems/localization';
import { MissionSchema } from '@lems/shared/scoresheet';
import NoEquipmentImage from '../../../../../../public/assets/scoresheet/no-equipment.svg';
import MissionClause from './mission-clause';
import { useMission } from './mission-context';

interface ScoresheetMissionProps {
  season: string;
  missionIndex: number;
  mission: MissionSchema;
  src: string;
}

const ScoresheetMission: React.FC<ScoresheetMissionProps> = ({
  season,
  missionIndex,
  mission,
  src
}) => {
  const t = useTranslations('practiceTools');
  const { mission: missionData, errors, updateClause } = useMission(missionIndex);
  const { title, description, remarks, getError } = useScoresheetMissionTranslations(
    season,
    mission.id
  );
  const titleId = `${mission.id}-title`;

  return (
    <Grid
      component="section"
      container
      columnSpacing={3}
      id={mission.id}
      aria-labelledby={titleId}
      tabIndex={-1}
      sx={{
        py: { xs: 2, sm: 3 },
        borderTop: '1px solid',
        borderColor: 'divider',
        scrollMarginBlockStart: 16,
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 }
      }}
    >
      <Grid container size={{ xs: 12, md: 8 }} rowSpacing={1.5} sx={{ alignContent: 'flex-start' }}>
        <Grid size={12}>
          <Typography
            component="h2"
            variant="h6"
            id={titleId}
            sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, fontWeight: 700 }}
          >
            <Typography
              component="bdi"
              dir="ltr"
              variant="inherit"
              sx={{ color: errors.length ? 'error.main' : 'primary.main' }}
            >
              {mission.id.toUpperCase()}
            </Typography>
            {title}
          </Typography>
        </Grid>
        {description && (
          <Grid size={12}>
            <Typography sx={{ fontWeight: 600 }}>{description}</Typography>
          </Grid>
        )}
        {mission.noEquipment && (
          <Grid size={12}>
            <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
              <Image src={NoEquipmentImage} width={28} height={28} alt="" />
              <Typography variant="body2" color="text.secondary">
                {t('equipment')}
              </Typography>
            </Stack>
          </Grid>
        )}
        {mission.clauses.map((clause, index) => (
          <MissionClause
            key={[season, mission.id, index].join('-')}
            season={season}
            missionId={mission.id}
            clauseIndex={index}
            clause={clause}
            value={missionData?.clauses[index]?.value ?? null}
            setValue={value => updateClause(index, value)}
          />
        ))}
        {remarks.map(remark => (
          <Grid key={remark} size={12}>
            <Typography variant="body2" color="text.secondary">
              {remark}
            </Typography>
          </Grid>
        ))}
        {errors.map(error => (
          <Grid key={error.id} size={12}>
            <Typography role="alert" color="error" sx={{ fontWeight: 700 }}>
              {getError(error.id)}
            </Typography>
          </Grid>
        ))}
      </Grid>
      <Grid
        size={{ md: 4 }}
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'relative',
          alignSelf: 'flex-start',
          aspectRatio: '1'
        }}
      >
        <Image src={src} fill sizes="260px" alt={title} style={{ objectFit: 'contain' }} />
      </Grid>
    </Grid>
  );
};

export default ScoresheetMission;
