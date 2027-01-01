// Keep brand accents distinct from the darker, accessible semantic text colors.
export const colors = {
  blue: '#0066B3',
  darkBlue: '#004D88',
  ink: '#121212',
  homeIntro: '#DFEFF9',
  surface: '#F5F5F5',
  action: '#000000',
  muted: '#505050',
  divider: '#D3D3D3',
  canvas: '#FFFFFF',
  hover: '#F3F8FC',
  selected: '#E4F2FC',
  stripe: '#EDF4F9',
  best: '#FFE08A',
  error: '#AB212A'
} as const;

export const radius = 2;
export const controlHeight = 44;

export const pageWidth = 1120;

export const headerHeight = { xs: 64, md: 76 } as const;

// The viewport below the sticky header.
export const contentHeight = {
  xs: `calc(100dvh - ${headerHeight.xs}px)`,
  md: `calc(100dvh - ${headerHeight.md}px)`
} as const;
