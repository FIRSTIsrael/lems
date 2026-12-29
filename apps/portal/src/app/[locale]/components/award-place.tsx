import { Box } from '@mui/material';
import EmojiEvents from '@mui/icons-material/EmojiEvents';
import { useTranslations } from 'next-intl';

const trophies = ['award.first', 'award.second', 'award.third'];

export function AwardPlace({ place }: { place: number }) {
  const t = useTranslations('pages.team-in-event.awards');
  const label = t('place', { place });
  const color = trophies[place - 1];
  if (!color) return <span>{label}</span>;

  return (
    <Box
      component="span"
      role="img"
      aria-label={label}
      title={label}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        verticalAlign: 'middle',
        gap: 0.25,
        fontWeight: 600,
        lineHeight: 1,
        flexShrink: 0
      }}
    >
      <EmojiEvents
        sx={theme => ({
          fontSize: '1.35em',
          color,
          stroke: theme.palette.text.secondary,
          strokeWidth: 0.5
        })}
      />
      {place}
    </Box>
  );
}
