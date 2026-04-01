import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon, Laptop } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const { themeMode, setThemeMode } = useTheme();

  const modes: { id: 'light' | 'dark' | 'system'; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'Light', icon: <Sun size={18} /> },
    { id: 'dark', label: 'Dark', icon: <Moon size={18} /> },
    { id: 'system', label: 'System', icon: <Laptop size={18} /> },
  ];

  return (
    <div className="theme-toggle-container" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      background: 'var(--surface)',
      padding: '0.2rem',
      borderRadius: 'var(--radius-full)',
      border: '1px solid var(--surface-border)',
      boxShadow: 'var(--shadow-sm)',
      transition: 'all 0.3s ease'
    }}>
      {modes.map(mode => (
        <button
          key={mode.id}
          onClick={() => setThemeMode(mode.id)}
          title={mode.label}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '34px',
            height: '34px',
            background: themeMode === mode.id ? 'var(--primary)' : 'transparent',
            color: themeMode === mode.id ? 'white' : 'var(--text-muted)',
            border: 'none',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}
        >
          {mode.icon}
        </button>
      ))}
    </div>
  );
};
