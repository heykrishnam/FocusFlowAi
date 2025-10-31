export const Colors = {
  light: {
    primary: '#5B6CFF', // Rich Indigo
    secondary: '#9B5CFF', // Vivid Purple
    accent: '#00C2FF', // Bright Cyan
    background: '#F9FBFF',
    surface: '#FFFFFF',
    surfaceVariant: '#F6F8FC',
    onBackground: '#0A0F1A',
    onSurface: '#0B1220',
    onSurfaceVariant: '#4B5563',
    outline: '#E5E7EB',
    outlineVariant: '#EEF2F7',
    error: '#E53935',
    success: '#10B981',
    warning: '#F59E0B',
    info: '#2F7BF7',
    // Task priority colors
    priorityLow: '#10B981',
    priorityMedium: '#F59E0B',
    priorityHigh: '#EF4444',
    priorityUrgent: '#DC2626',
    // Timer colors
    timerWork: '#FF4D4F',
    timerBreak: '#10B981',
    timerPause: '#FFB020',
    // AI colors
    aiPrimary: '#9B5CFF',
    aiSecondary: '#B58CFF',
    aiBackground: '#F1F4FF',
    // Additional colors
    text: '#0B1220',
    icon: '#475569',
  },
  dark: {
    primary: '#8EA0FF', // Vibrant Indigo
    secondary: '#C0A5FF', // Vibrant Purple
    accent: '#22D3EE', // Light Cyan
    background: '#0B1220',
    surface: '#141A29',
    surfaceVariant: '#1C2436',
    onBackground: '#F3F6FF',
    onSurface: '#EAF0FF',
    onSurfaceVariant: '#A7B0C0',
    outline: '#3A4357',
    outlineVariant: '#2A3244',
    error: '#FF6B6B',
    success: '#34D399',
    warning: '#FBBF24',
    info: '#7FB2FF',
    // Task priority colors
    priorityLow: '#34D399',
    priorityMedium: '#FBBF24',
    priorityHigh: '#F87171',
    priorityUrgent: '#FCA5A5',
    // Timer colors
    timerWork: '#FF6B6B',
    timerBreak: '#34D399',
    timerPause: '#FBBF24',
    // AI colors
    aiPrimary: '#C0A5FF',
    aiSecondary: '#D3BFFF',
    aiBackground: '#141A29',
    // Additional colors
    text: '#EAF0FF',
    icon: '#B8C2D6',
  },
};

export const Typography = {
  displayLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontSize: 28,
    fontWeight: '600' as const,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  displaySmall: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    letterSpacing: 0,
  },
  headlineLarge: {
    fontSize: 22,
    fontWeight: '600' as const,
    lineHeight: 28,
    letterSpacing: 0,
  },
  headlineMedium: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
    letterSpacing: 0,
  },
  headlineSmall: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    letterSpacing: 0,
  },
  titleLarge: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
    letterSpacing: 0,
  },
  titleMedium: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  titleSmall: {
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 22,
    letterSpacing: 0.15,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 18,
    letterSpacing: 0.25,
  },
  labelLarge: {
    fontSize: 14,
    fontWeight: '500' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  labelMedium: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontSize: 10,
    fontWeight: '500' as const,
    lineHeight: 14,
    letterSpacing: 0.5,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Animation = {
  fast: 150,
  normal: 300,
  slow: 500,
  spring: {
    damping: 15,
    stiffness: 150,
  },
};