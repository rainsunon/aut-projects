import { useEffect } from 'react';
import { useThemeStore } from '../../store/useThemeStore';

export const ThemeWatcher = () => {
  const darkMode = useThemeStore((state) => state.darkMode);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return null;
};