export const DISPLAY_FONT = 'var(--font-heebo), var(--font-roboto), sans-serif';

export const DISPLAY_ASSETS = '/assets/audience-display';

/** The designs are in the Display P3 colour space, where the same hex value is more vivid. */
export const p3 = (hex: string): string => {
  const channels = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255);
  return `color(display-p3 ${channels.map(channel => channel.toFixed(4)).join(' ')})`;
};

export const DISPLAY_COLORS = {
  text: p3('#184632'),
  heading: p3('#0b4f3a'),
  light: p3('#a8cf72'),
  dark: p3('#237841'),
  pale: p3('#b7d9b7'),
  grass: p3('#6eb62c'),
  // Plain sRGB, video mixers key on this exact value
  chroma: '#ff00ff'
} as const;

export const SKY_GRADIENT =
  `linear-gradient(-10.38deg, #fff -15.09%, ${p3('#eff9fc')} -2.64%, ${p3('#c6ebf6')} 21.37%, ` +
  `${p3('#85d4ec')} 54.27%, ${p3('#68cae8')} 68.5%)`;
