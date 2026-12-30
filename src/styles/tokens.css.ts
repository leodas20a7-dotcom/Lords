import { createGlobalTheme } from '@vanilla-extract/css';

/**
 * Zero-runtime Vanilla Extract design tokens mirroring the architecture
 * reverse-engineered from revolut.com (--rui-* / --website-* pattern).
 */
export const vars = createGlobalTheme(':root', {
  font: {
    display: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  color: {
    bg: '#ffffff',
    surface: '#f5f6f8',
    surfaceAlt: '#f7f7f7',
    fg: '#14171c',
    muted: '#5f6672',
    border: 'rgba(20, 23, 28, 0.1)',
    black: '#000000',
    elevatedDark: '#111111',
    footerBg: '#1f1f1f',
    skyTop: '#4c8acc',
    skyBottom: '#3991d8',
    accent: '#376cd5',
    accentBright: '#6fa0ff',
    success: '#00875f',
    successSoft: 'rgba(0, 135, 95, 0.12)',
    danger: '#c62828',
    dangerSoft: 'rgba(198, 40, 40, 0.1)',
    amber: '#b45309',
    amberSoft: 'rgba(180, 83, 9, 0.12)',
  },
  radius: {
    pill: '9999px',
    card: '20px',
    widget: '16px',
    input: '12px',
    popup: '24px',
  },
  space: {
    container: '1160px',
  },
});
