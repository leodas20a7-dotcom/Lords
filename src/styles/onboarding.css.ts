import { keyframes, style } from '@vanilla-extract/css';
import { vars } from './tokens.css';

const slideNext = keyframes({
  '0%': { opacity: 0, transform: 'translateX(36px)' },
  '100%': { opacity: 1, transform: 'translateX(0)' },
});

const slidePrev = keyframes({
  '0%': { opacity: 0, transform: 'translateX(-36px)' },
  '100%': { opacity: 1, transform: 'translateX(0)' },
});

const pulseRing = keyframes({
  '0%, 100%': { transform: 'scale(0.95)', opacity: 0.45 },
  '50%': { transform: 'scale(1.08)', opacity: 0.9 },
});

const popIn = keyframes({
  '0%': { opacity: 0, transform: 'scale(0.84)' },
  '70%': { transform: 'scale(1.04)' },
  '100%': { opacity: 1, transform: 'scale(1)' },
});

export const page = style({
  position: 'relative',
  minHeight: '100vh',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  background: 'linear-gradient(155deg, #0b1220 0%, #15345f 52%, #1d4e89 100%)',
  color: '#ffffff',
  overflowX: 'clip',
});

export const topbar = style({
  width: 'min(100% - 32px, 600px)',
  marginInline: 'auto',
  padding: '12px 0 6px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '12px',
});

export const brand = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  fontFamily: vars.font.display,
  fontWeight: 800,
  fontSize: '1.15rem',
  color: '#ffffff',
});

export const skipLink = style({
  fontSize: '0.84rem',
  fontWeight: 600,
  color: 'rgba(255,255,255,0.8)',
  padding: '6px 12px',
  borderRadius: vars.radius.pill,
  ':hover': { background: 'rgba(255,255,255,0.12)', color: '#ffffff' },
});

export const progressWrap = style({
  width: 'min(100% - 32px, 600px)',
  marginInline: 'auto',
  marginBottom: '8px',
});

export const progressMeta = style({
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'rgba(255,255,255,0.75)',
  marginBottom: '5px',
});

export const progressTrack = style({
  height: '5px',
  borderRadius: vars.radius.pill,
  background: 'rgba(255,255,255,0.16)',
  overflow: 'hidden',
});

export const progressFill = style({
  height: '100%',
  borderRadius: vars.radius.pill,
  background: 'linear-gradient(90deg, #6fa0ff, #7ef7d6)',
  transition: 'width 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
});

export const stage = style({
  flex: 1,
  display: 'grid',
  placeItems: 'center',
  padding: '4px 16px 18px',
});

export const card = style({
  width: 'min(100%, 500px)',
  background: 'rgba(255, 255, 255, 0.97)',
  color: '#14171c',
  borderRadius: '24px',
  padding: '22px 26px',
  boxShadow: '0 30px 70px rgba(0, 0, 0, 0.36)',
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 520px)': { padding: '20px 18px', borderRadius: '22px' },
  },
});

export const stepForward = style({
  animation: `${slideNext} 0.32s cubic-bezier(0.22, 1, 0.36, 1) both`,
  '@media': { '(prefers-reduced-motion: reduce)': { animation: 'none' } },
});

export const stepBack = style({
  animation: `${slidePrev} 0.32s cubic-bezier(0.22, 1, 0.36, 1) both`,
  '@media': { '(prefers-reduced-motion: reduce)': { animation: 'none' } },
});

export const eyebrow = style({
  display: 'inline-block',
  fontSize: '0.72rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  color: '#376cd5',
  marginBottom: '8px',
});

export const question = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(1.5rem, 3vw, 2rem)',
  fontWeight: 700,
  letterSpacing: '-0.025em',
  lineHeight: 1.15,
  margin: '0 0 8px',
});

export const hint = style({
  fontSize: '0.9rem',
  color: '#5f6672',
  lineHeight: 1.45,
  margin: '0 0 22px',
});

export const bigInput = style({
  width: '100%',
  height: '52px',
  borderRadius: '14px',
  border: '1.5px solid rgba(20,23,28,0.16)',
  padding: '0 16px',
  fontSize: '1.08rem',
  fontWeight: 600,
  background: '#f8fafc',
  color: '#14171c',
  transition: 'border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease',
  ':focus': {
    outline: 'none',
    background: '#ffffff',
    borderColor: '#376cd5',
    boxShadow: '0 0 0 4px rgba(55,108,213,0.15)',
  },
});

export const otpRow = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(6, 1fr)',
  gap: '8px',
  marginTop: '14px',
});

export const otpBox = style({
  width: '100%',
  height: '50px',
  borderRadius: '12px',
  border: '1.5px solid rgba(20,23,28,0.16)',
  textAlign: 'center',
  fontSize: '1.2rem',
  fontWeight: 700,
  background: '#f8fafc',
  color: '#14171c',
  ':focus': {
    outline: 'none',
    borderColor: '#376cd5',
    background: '#ffffff',
    boxShadow: '0 0 0 3px rgba(55,108,213,0.15)',
  },
});

export const chipGrid = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
  marginTop: '10px',
});

export const chip = style({
  height: '42px',
  padding: '0 18px',
  borderRadius: vars.radius.pill,
  border: '1.5px solid rgba(20,23,28,0.14)',
  background: '#f8fafc',
  color: '#1f2937',
  fontFamily: vars.font.display,
  fontSize: '0.88rem',
  fontWeight: 600,
  transition: 'all 0.18s ease',
  ':hover': { borderColor: '#376cd5' },
});

export const chipActive = style([
  chip,
  {
    background: '#14171c',
    borderColor: '#14171c',
    color: '#ffffff',
  },
]);

export const selfieStage = style({
  position: 'relative',
  width: '176px',
  height: '176px',
  margin: '10px auto 22px',
  display: 'grid',
  placeItems: 'center',
});

export const selfieRing = style({
  position: 'absolute',
  inset: 0,
  borderRadius: '50%',
  border: '3px solid rgba(55,108,213,0.4)',
  animation: `${pulseRing} 2.2s ease-in-out infinite`,
  '@media': { '(prefers-reduced-motion: reduce)': { animation: 'none' } },
});

export const selfieCircle = style({
  width: '138px',
  height: '138px',
  borderRadius: '50%',
  background: 'linear-gradient(145deg, #eef2ff, #e0e7ff)',
  display: 'grid',
  placeItems: 'center',
  color: '#376cd5',
});

export const selfieDone = style([
  selfieCircle,
  {
    background: 'rgba(0, 135, 95, 0.14)',
    color: '#00875f',
    animation: `${popIn} 0.35s cubic-bezier(0.22, 1, 0.36, 1) both`,
  },
]);

export const errorText = style({
  color: '#b91c1c',
  background: 'rgba(198,40,40,0.08)',
  padding: '9px 12px',
  borderRadius: '10px',
  fontSize: '0.84rem',
  fontWeight: 600,
  marginTop: '14px',
});

export const actions = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '12px',
  marginTop: '26px',
});

export const btnBack = style({
  height: '46px',
  padding: '0 20px',
  borderRadius: vars.radius.pill,
  border: '1px solid rgba(20,23,28,0.14)',
  background: '#ffffff',
  color: '#1f2937',
  fontFamily: vars.font.display,
  fontWeight: 600,
  fontSize: '0.92rem',
});

export const btnNext = style({
  flex: 1,
  height: '46px',
  padding: '0 24px',
  borderRadius: vars.radius.pill,
  border: 'none',
  background: '#14171c',
  color: '#ffffff',
  fontFamily: vars.font.display,
  fontWeight: 600,
  fontSize: '0.94rem',
  transition: 'transform 0.18s ease, background-color 0.2s ease',
  ':hover': { background: '#000000', transform: 'translateY(-1px)' },
});

export const safeNote = style({
  marginTop: '18px',
  fontSize: '0.76rem',
  color: '#64748b',
  textAlign: 'center',
});

export const summaryGrid = style({
  background: '#f8fafc',
  borderRadius: '14px',
  padding: '12px 14px',
  display: 'grid',
  gap: '6px',
  fontSize: '0.84rem',
  margin: '12px 0 16px',
});

export const summaryRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});
