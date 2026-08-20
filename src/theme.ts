export type ThemeName = 'light' | 'dark';

export interface Theme {
  name: ThemeName;
  background: string;
  foreground: string;
  mutedForeground: string;
  border: string;
}

// Values copied from vibes src/styles.css (:root and .dark)
export const THEMES: Record<ThemeName, Theme> = {
  light: {
    name: 'light',
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.141 0.005 285.823)',
    mutedForeground: 'oklch(0.552 0.016 285.938)',
    border: 'oklch(0.93 0.0035 286.32)',
  },
  dark: {
    name: 'dark',
    background: '#19191c',
    foreground: 'oklch(0.985 0 0)',
    mutedForeground: 'oklch(0.705 0.015 286.067)',
    border: 'oklch(0.252 0.005 286.32)',
  },
};

// From vibes src/lib/firewall/actions.ts
export const PASSED_COLOR = '#10b981';
export const LIMITED_COLOR = '#f59e0b';

export const FONT_FAMILY =
  "'Inter', 'Inter Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
