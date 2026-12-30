import { globalStyle } from '@vanilla-extract/css';
import { vars } from './tokens.css';

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
});

globalStyle('html', {
  scrollBehavior: 'smooth',
  fontFamily: vars.font.body,
  color: vars.color.fg,
  backgroundColor: vars.color.bg,
  overflowX: 'clip',
});

globalStyle('body', {
  margin: 0,
  WebkitFontSmoothing: 'antialiased',
  overflowX: 'clip',
});

globalStyle('a', {
  color: 'inherit',
  textDecoration: 'none',
});

globalStyle('button, input, select', {
  fontFamily: 'inherit',
});

globalStyle('button', {
  cursor: 'pointer',
});

globalStyle(':focus-visible', {
  outline: `2px solid ${vars.color.accentBright}`,
  outlineOffset: '2px',
});

globalStyle('code', {
  fontFamily: vars.font.mono,
  fontSize: '0.85em',
  background: 'rgba(20, 23, 28, 0.06)',
  padding: '2px 6px',
  borderRadius: '6px',
});
