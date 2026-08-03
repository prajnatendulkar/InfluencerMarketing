export const THEME_TOKENS = {
  fonts: {
    primary: 'Inter, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
};

export const getChartColors = (theme = 'dark') => {
  const isLight = theme === 'light';
  return {
    grid: isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.08)',
    text: isLight ? '#64748b' : '#908fa0',
    tooltipBg: isLight ? '#ffffff' : '#171f33',
    tooltipBorder: isLight ? '#cbd5e1' : '#464554',
    tooltipText: isLight ? '#0f172a' : '#dae2fd',
    primary: isLight ? '#4f46e5' : '#c0c1ff',
    secondary: isLight ? '#0284c7' : '#4cd7f6',
    tertiary: isLight ? '#10b981' : '#4edea3',
    error: isLight ? '#e11d48' : '#ffb4ab',
    palette: isLight
      ? ['#4f46e5', '#0284c7', '#10b981', '#f59e0b', '#ec4899']
      : ['#c0c1ff', '#4cd7f6', '#4edea3', '#ffb4ab', '#e1e0ff'],
  };
};
