import { keyframes, style } from '@vanilla-extract/css';
import { vars } from './tokens.css';

const auroraDrift = keyframes({
  '0%, 100%': { transform: 'translate(0%, 0%) scale(1)' },
  '50%': { transform: 'translate(4%, -4%) scale(1.08)' },
});

const floatCard = keyframes({
  '0%, 100%': { transform: 'translateY(0px) rotate(-3deg)' },
  '50%': { transform: 'translateY(-10px) rotate(-1deg)' },
});

const fadeIn = keyframes({
  '0%': { opacity: 0, transform: 'translateY(14px)' },
  '100%': { opacity: 1, transform: 'translateY(0)' },
});

export const page = style({
  position: 'relative',
  minHeight: '100vh',
  width: '100%',
  display: 'grid',
  placeItems: 'center',
  padding: '28px 20px',
  background: 'linear-gradient(145deg, #0b1220 0%, #163a6b 48%, #256fb3 100%)',
  overflow: 'hidden',
});

export const aurora = style({
  position: 'absolute',
  inset: '-18%',
  background:
    'radial-gradient(620px 420px at 16% 24%, rgba(76, 138, 204, 0.45), transparent 68%), radial-gradient(520px 380px at 84% 78%, rgba(26, 192, 151, 0.22), transparent 68%), radial-gradient(400px 300px at 78% 18%, rgba(255, 255, 255, 0.14), transparent 70%)',
  pointerEvents: 'none',
  animation: `${auroraDrift} 14s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const gridBg = style({
  position: 'absolute',
  inset: 0,
  backgroundImage:
    'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
  backgroundSize: '44px 44px',
  pointerEvents: 'none',
  maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 82%)',
});

export const shell = style({
  position: 'relative',
  zIndex: 2,
  width: 'min(100%, 980px)',
  display: 'grid',
  gridTemplateColumns: '1.08fr 0.92fr',
  gap: '28px',
  alignItems: 'center',
  animation: `${fadeIn} 0.45s cubic-bezier(0.22, 1, 0.36, 1) both`,
  '@media': {
    'screen and (max-width: 880px)': {
      gridTemplateColumns: '1fr',
      maxWidth: '440px',
    },
  },
});

/* Left Brand Showcase Panel */
export const showcase = style({
  color: '#ffffff',
  padding: '12px 8px',
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  '@media': {
    'screen and (max-width: 880px)': {
      display: 'none',
    },
  },
});

export const brandRow = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  fontFamily: vars.font.display,
  fontWeight: 800,
  fontSize: '1.35rem',
  letterSpacing: '-0.03em',
  color: '#ffffff',
  width: 'fit-content',
});

export const heroTitle = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
  fontWeight: 700,
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
  margin: 0,
});

export const heroSub = style({
  fontSize: '1.02rem',
  lineHeight: 1.55,
  color: 'rgba(255, 255, 255, 0.84)',
  margin: 0,
  maxWidth: '420px',
});

export const previewCard = style({
  width: '320px',
  aspectRatio: '1.586 / 1',
  borderRadius: '20px',
  padding: '20px 22px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  color: '#ffffff',
  background:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 3px), linear-gradient(135deg, #334155 0%, #0f172a 55%, #020617 100%)',
  border: '1px solid rgba(255, 255, 255, 0.25)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.42), 0 30px 64px rgba(0, 0, 0, 0.45)',
  animation: `${floatCard} 6s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const perks = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontSize: '0.9rem',
  color: 'rgba(255, 255, 255, 0.88)',
});

export const perkItem = style({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
});

/* Right Auth Card */
export const card = style({
  background: 'rgba(255, 255, 255, 0.96)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  borderRadius: '26px',
  padding: '30px',
  border: '1px solid rgba(255, 255, 255, 0.65)',
  boxShadow: '0 32px 72px rgba(0, 0, 0, 0.34)',
  '@media': {
    'screen and (max-width: 480px)': {
      padding: '24px 20px',
    },
  },
});

export const mobileBrand = style({
  display: 'none',
  alignItems: 'center',
  gap: '8px',
  fontFamily: vars.font.display,
  fontWeight: 800,
  fontSize: '1.2rem',
  color: '#14171c',
  marginBottom: '16px',
  '@media': {
    'screen and (max-width: 880px)': { display: 'inline-flex' },
  },
});

export const segmented = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  background: '#eef1f6',
  borderRadius: vars.radius.pill,
  padding: '4px',
  marginBottom: '22px',
});

export const segBtn = style({
  border: 'none',
  height: '38px',
  borderRadius: vars.radius.pill,
  background: 'transparent',
  color: '#4b5563',
  fontFamily: vars.font.display,
  fontSize: '0.9rem',
  fontWeight: 600,
  transition: 'background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease',
});

export const segBtnActive = style([
  segBtn,
  {
    background: '#14171c',
    color: '#ffffff',
    boxShadow: '0 4px 12px rgba(20, 23, 28, 0.2)',
  },
]);

export const formTitle = style({
  fontFamily: vars.font.display,
  fontSize: '1.55rem',
  fontWeight: 700,
  letterSpacing: '-0.025em',
  margin: '0 0 4px',
  color: '#14171c',
});

export const formSub = style({
  fontSize: '0.88rem',
  color: '#5f6672',
  margin: '0 0 18px',
  lineHeight: 1.45,
});

export const errorBox = style({
  padding: '10px 12px',
  borderRadius: '12px',
  background: 'rgba(198, 40, 40, 0.1)',
  color: '#b91c1c',
  fontSize: '0.84rem',
  fontWeight: 600,
  marginBottom: '14px',
});

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '13px',
});

export const label = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '0.83rem',
  fontWeight: 600,
  color: '#1f2937',
});

export const inputWrap = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
});

export const input = style({
  width: '100%',
  height: '44px',
  borderRadius: '12px',
  border: '1px solid rgba(20, 23, 28, 0.14)',
  padding: '0 14px',
  fontSize: '0.93rem',
  background: '#f8fafc',
  color: '#14171c',
  transition: 'border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease',
  ':focus': {
    outline: 'none',
    background: '#ffffff',
    borderColor: '#376cd5',
    boxShadow: '0 0 0 3px rgba(55, 108, 213, 0.16)',
  },
});

export const eyeBtn = style({
  position: 'absolute',
  right: '10px',
  border: 'none',
  background: 'transparent',
  color: '#64748b',
  fontSize: '0.78rem',
  fontWeight: 600,
  padding: '4px 6px',
  borderRadius: '6px',
  ':hover': { color: '#14171c' },
});

export const submitBtn = style({
  height: '46px',
  marginTop: '6px',
  border: 'none',
  borderRadius: vars.radius.pill,
  background: '#14171c',
  color: '#ffffff',
  fontFamily: vars.font.display,
  fontSize: '0.95rem',
  fontWeight: 600,
  transition: 'transform 0.18s ease, background-color 0.2s ease, box-shadow 0.2s ease',
  ':hover': {
    background: '#000000',
    transform: 'translateY(-1px)',
    boxShadow: '0 10px 24px rgba(0, 0, 0, 0.2)',
  },
  ':disabled': {
    opacity: 0.65,
    cursor: 'not-allowed',
  },
});

export const footNote = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '8px',
  marginTop: '18px',
  paddingTop: '14px',
  borderTop: '1px solid rgba(20, 23, 28, 0.08)',
  fontSize: '0.8rem',
  color: '#64748b',
});

export const backLink = style({
  color: '#376cd5',
  fontWeight: 600,
  ':hover': { textDecoration: 'underline' },
});
