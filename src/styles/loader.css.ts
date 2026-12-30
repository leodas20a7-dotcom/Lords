import { keyframes, style } from '@vanilla-extract/css';

const glowPulse = keyframes({
  '0%, 100%': { opacity: 0.45, transform: 'scale(0.95)' },
  '50%': { opacity: 0.9, transform: 'scale(1.08)' },
});

const popCenter = keyframes({
  '0%': { opacity: 0, transform: 'scale(0.62)' },
  '100%': { opacity: 1, transform: 'scale(1)' },
});

const flip3D = keyframes({
  '0%': { transform: 'perspective(900px) rotateY(0deg) scale(1)' },
  '50%': { transform: 'perspective(900px) rotateY(180deg) scale(1.08)' },
  '100%': { transform: 'perspective(900px) rotateY(360deg) scale(1)' },
});

export const backdrop = style({
  position: 'fixed',
  inset: 0,
  zIndex: 9999,
  display: 'grid',
  placeItems: 'center',
  background: '#0b1220',
  transition: 'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
  pointerEvents: 'all',
});

export const backdropFading = style({
  opacity: 0,
  pointerEvents: 'none',
});

export const glow = style({
  position: 'absolute',
  width: '280px',
  height: '280px',
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(56, 189, 248, 0.36), rgba(52, 211, 153, 0.16) 45%, transparent 72%)',
  pointerEvents: 'none',
  animation: `${glowPulse} 1.8s ease-in-out infinite`,
  transition: 'opacity 0.35s ease',
});

export const glowHidden = style({
  opacity: 0,
});

export const logoWrap = style({
  position: 'fixed',
  left: '50%',
  top: '50%',
  width: '128px',
  height: '128px',
  marginLeft: '-64px',
  marginTop: '-64px',
  borderRadius: '30px',
  overflow: 'hidden',
  boxShadow: '0 24px 70px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.14)',
  willChange: 'transform, border-radius',
  zIndex: 10000,
});

export const stageEnter = style({
  animation: `${popCenter} 0.5s cubic-bezier(0.22, 1, 0.36, 1) both`,
});

export const stageFlip = style({
  animation: `${flip3D} 0.72s cubic-bezier(0.4, 0, 0.2, 1) both`,
});

export const stageFly = style({
  transition:
    'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.72s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease',
  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)',
});

export const logoImg = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
});
