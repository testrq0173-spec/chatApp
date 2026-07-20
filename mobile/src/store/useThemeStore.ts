import { create } from 'zustand';
import { lightTheme, darkTheme, Theme, ThemeMode } from '../config/theme';
import { appStorage } from '../database/storage';

interface ThemeState {
  mode: ThemeMode;
  theme: Theme;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const getInitialMode = (): ThemeMode => {
  const saved = appStorage.getItem('theme_mode');
  return (saved === 'dark' || saved === 'light') ? saved : 'dark';
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: getInitialMode(),
  theme: getInitialMode() === 'dark' ? darkTheme : lightTheme,
  setThemeMode: (mode: ThemeMode) => {
    appStorage.setItem('theme_mode', mode);
    set({ mode, theme: mode === 'dark' ? darkTheme : lightTheme });
  },
  toggleTheme: () => {
    const nextMode: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    get().setThemeMode(nextMode);
  },
}));
