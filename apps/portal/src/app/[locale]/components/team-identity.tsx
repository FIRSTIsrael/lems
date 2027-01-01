'use client';

import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';

const defaultLogo = '/assets/default-avatar.svg';
const logoSizes = { small: 26, medium: 36, large: 48, profile: 80 };

export interface TeamIdentityProps {
  team: { name: string; number: number; logoUrl?: string | null };
  size?: keyof typeof logoSizes;
  region?: string;
  flag?: ReactNode;
  secondary?: ReactNode;
  highlight?: (text: string) => ReactNode;
}

export function TeamNumber({
  number,
  highlight
}: {
  number: number;
  highlight?: TeamIdentityProps['highlight'];
}) {
  const text = `#${number}`;
  return (
    <Box
      component="bdi"
      dir="ltr"
      sx={{ color: 'primary.main', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
    >
      {highlight ? highlight(text) : text}
    </Box>
  );
}

export function TeamLogo({
  url,
  size,
  loading = 'lazy',
  sx
}: {
  url?: string | null;
  size: number;
  loading?: 'eager' | 'lazy';
  sx?: SystemStyleObject<Theme>;
}) {
  return (
    <Box
      component="img"
      alt=""
      width={size}
      height={size}
      src={url?.trim() || defaultLogo}
      loading={loading}
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute('src') !== defaultLogo) currentTarget.src = defaultLogo;
      }}
      sx={{ objectFit: 'contain', flexShrink: 0, ...sx }}
    />
  );
}

export function TeamIdentity({
  team,
  size = 'medium',
  region,
  flag,
  secondary,
  highlight
}: TeamIdentityProps) {
  const dimension = logoSizes[size];
  const profile = size === 'profile';
  const heading = profile || size === 'large';
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        verticalAlign: 'middle',
        gap: profile ? { xs: 1.5, sm: 2.5 } : size === 'small' ? 0.75 : 1.25,
        minWidth: 0,
        maxWidth: '100%',
        overflowWrap: 'anywhere'
      }}
    >
      <TeamLogo
        url={team.logoUrl}
        size={dimension}
        loading={profile ? 'eager' : 'lazy'}
        sx={
          profile
            ? { width: { xs: 56, sm: dimension }, height: 'auto', aspectRatio: '1' }
            : undefined
        }
      />
      <Box component="span" sx={{ minWidth: 0 }}>
        <Box
          component="span"
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            columnGap: 0.75,
            fontWeight: heading ? 'inherit' : 700,
            fontSize: size === 'small' ? '0.875rem' : 'inherit'
          }}
        >
          <bdi dir="ltr">
            {region && <>{region} </>}
            <TeamNumber number={team.number} highlight={highlight} />
          </bdi>{' '}
          <bdi>{highlight ? highlight(team.name) : team.name}</bdi>
          {flag}
        </Box>
        {secondary && (
          <Typography
            component="span"
            variant={profile ? 'body1' : 'body2'}
            color="text.secondary"
            sx={profile ? { display: 'block', mt: 0.5 } : undefined}
          >
            {secondary}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
