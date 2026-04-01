import React, { createContext, useContext, useState, useEffect } from 'react';

// Only 3 manual modes as requested: light, dark, system
type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  themeMode: 'light',
  setThemeMode: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('theme_mode_v2') as ThemeMode) || 'system';
  });

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('theme_mode_v2', mode);
  };

  useEffect(() => {
    const updateTheme = () => {
      // Apply classes to body - only light and dark now
      document.body.classList.remove(
        'theme-sunrise', 'theme-afternoon', 'theme-sunset', 'theme-night', 'theme-light', 'theme-dark'
      );
      
      if (themeMode === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.body.classList.add(isDark ? 'theme-dark' : 'theme-light');
      } else {
        document.body.classList.add(`theme-${themeMode}`);
      }
    };

    updateTheme();
    
    // Watch for system preference changes if in system mode
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => { if (themeMode === 'system') updateTheme(); };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [themeMode]);

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
