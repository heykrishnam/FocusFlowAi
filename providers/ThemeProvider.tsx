import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { MD3LightTheme, MD3DarkTheme, configureFonts } from 'react-native-paper';
import { Colors, Typography } from '../constants/theme';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  colors: typeof Colors.light;
  typography: typeof Typography;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const fontConfig = {
  fontFamily: 'System',
  ...Typography,
};

const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.light.primary,
    secondary: Colors.light.secondary,
    tertiary: Colors.light.accent,
    surface: Colors.light.surface,
    surfaceVariant: Colors.light.surfaceVariant,
    background: Colors.light.background,
    error: Colors.light.error,
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onSurface: Colors.light.onSurface,
    onBackground: Colors.light.onBackground,
    outline: Colors.light.outline,
    outlineVariant: Colors.light.outlineVariant,
  },
  fonts: configureFonts({ config: fontConfig }),
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.dark.primary,
    secondary: Colors.dark.secondary,
    tertiary: Colors.dark.accent,
    surface: Colors.dark.surface,
    surfaceVariant: Colors.dark.surfaceVariant,
    background: Colors.dark.background,
    error: Colors.dark.error,
    onPrimary: '#000000',
    onSecondary: '#000000',
    onSurface: Colors.dark.onSurface,
    onBackground: Colors.dark.onBackground,
    outline: Colors.dark.outline,
    outlineVariant: Colors.dark.outlineVariant,
  },
  fonts: configureFonts({ config: fontConfig }),
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors, typography: Typography }}>
      {children}
    </ThemeContext.Provider>
  );
};
