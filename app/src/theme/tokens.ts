export const colors = {
  bg: '#0A0A0F',
  bgElevated: '#12121A',
  card: 'rgba(26,26,36,0.78)',
  cardSolid: '#1A1A24',
  primary: '#6D5DF6',
  primaryLight: '#8B5CF6',
  cyan: '#22D3EE',
  text: '#F5F7FA',
  muted: '#A1A1B5',
  dim: '#6B6B7B',
  green: '#22C55E',
  amber: '#F59E0B',
  red: '#EF4444',
  border: 'rgba(139,92,246,0.24)',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const typography = {
  hero: { fontSize: 32, fontWeight: '700' as const, lineHeight: 42, color: colors.text },
  heading: { fontSize: 22, fontWeight: '700' as const, color: colors.text },
  subheading: { fontSize: 17, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.muted },
  small: { fontSize: 12, fontWeight: '400' as const, color: colors.dim },
  mono: { fontSize: 11, fontWeight: '400' as const, color: colors.muted },
};

export const glow = (color: string) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.45,
  shadowRadius: 18,
  elevation: 12,
});
