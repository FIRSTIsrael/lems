import { useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import OpenInNew from '@mui/icons-material/OpenInNew';
import type { EventDetailsDivision } from '@lems/types/api/portal';

export function EventPitMaps({
  divisions,
  showNames
}: {
  divisions: EventDetailsDivision[];
  showNames: boolean;
}) {
  const t = useTranslations('eventPage');

  return (
    <Stack component="section" sx={{ gap: 3 }}>
      <Typography variant="h2">{t('pitMap')}</Typography>
      {divisions.map(
        ({ id, name, pitMapUrl }) =>
          pitMapUrl && (
            <Box key={id}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 2, mb: 1 }}>
                {showNames && (
                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{ flex: 1, overflowWrap: 'anywhere' }}
                  >
                    <bdi>{name}</bdi>
                  </Typography>
                )}
                <Button
                  href={pitMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<OpenInNew />}
                >
                  {t('openPitMap')}
                </Button>
              </Stack>
              <Box
                component="img"
                src={pitMapUrl}
                alt={showNames ? `${t('pitMap')} - ${name}` : t('pitMap')}
                sx={{ display: 'block', maxWidth: '100%', height: 'auto', mx: 'auto' }}
              />
            </Box>
          )
      )}
    </Stack>
  );
}
