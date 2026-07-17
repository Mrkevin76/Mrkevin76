export const COLORS = {
  // Brand
  primary: '#dc2626',       // Rapid Red
  primaryDark: '#b91c1c',
  primaryLight: '#fef2f2',
  primaryMid: '#fca5a5',

  // Status
  pass: '#16a34a',
  passLight: '#f0fdf4',
  passMid: '#86efac',
  fail: '#dc2626',
  failLight: '#fef2f2',
  failMid: '#fca5a5',
  na: '#6b7280',
  naLight: '#f9fafb',
  naMid: '#d1d5db',

  // Neutral
  white: '#ffffff',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',

  // Dark mode surfaces
  dark900: '#0f172a',
  dark800: '#1e293b',
  dark700: '#334155',
  dark600: '#475569',
};

export const FONTS = {
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  extrabold: { fontWeight: '800' },
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
};
