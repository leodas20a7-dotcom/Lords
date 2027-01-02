import { keyframes, style } from '@vanilla-extract/css';
import { vars } from './tokens.css';

/* ===== Keyframes ===== */
const heroEnter = keyframes({
  '0%': { opacity: 0, transform: 'translateY(26px)' },
  '100%': { opacity: 1, transform: 'translateY(0)' },
});

const floatSlow = keyframes({
  '0%, 100%': { transform: 'translateY(0px)' },
  '50%': { transform: 'translateY(-10px)' },
});

const auroraShift = keyframes({
  '0%, 100%': { transform: 'translate(0%, 0%) scale(1)' },
  '50%': { transform: 'translate(4%, -3%) scale(1.07)' },
});

const sheenSweep = keyframes({
  '0%': { transform: 'translateX(-140%) skewX(-22deg)' },
  '100%': { transform: 'translateX(260%) skewX(-22deg)' },
});

const orbitSpin = keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
});

const orbitSpinReverse = keyframes({
  from: { transform: 'rotate(360deg)' },
  to: { transform: 'rotate(0deg)' },
});

const pulseGlow = keyframes({
  '0%, 100%': { opacity: 0.4, transform: 'scale(0.95)' },
  '50%': { opacity: 0.85, transform: 'scale(1.05)' },
});

const bubblePop = keyframes({
  '0%': { opacity: 0, transform: 'translateY(10px) scale(0.97)' },
  '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
});

const drawSpark = keyframes({
  to: { strokeDashoffset: 0 },
});

/* ===== Layout ===== */
export const container = style({
  width: `min(100% - 48px, ${vars.space.container})`,
  marginInline: 'auto',
  '@media': {
    'screen and (max-width: 640px)': {
      width: 'min(100% - 32px, 100%)',
    },
  },
});

/* ===== Scroll-Aware Frosted Header ===== */
export const header = style({
  position: 'sticky',
  top: 0,
  zIndex: 50,
  height: '72px',
  display: 'flex',
  alignItems: 'center',
  color: '#ffffff',
  background: 'transparent',
  borderBottom: '1px solid transparent',
  transition:
    'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.28s ease, color 0.28s ease, border-color 0.28s ease',
  '@media': {
    'screen and (max-width: 860px)': {
      height: '64px',
      background: 'rgba(255, 255, 255, 0.92)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      color: '#111827',
      borderBottomColor: 'rgba(17, 24, 39, 0.06)',
    },
  },
});

export const headerHidden = style({
  transform: 'translateY(-100%)',
});

export const headerScrolled = style({
  background: 'rgba(12, 15, 22, 0.72)',
  backdropFilter: 'blur(32px)',
  WebkitBackdropFilter: 'blur(32px)',
  borderBottomColor: 'rgba(255, 255, 255, 0.12)',
  '@media': {
    'screen and (max-width: 860px)': {
      background: 'rgba(255, 255, 255, 0.95)',
      color: '#111827',
      borderBottomColor: 'rgba(17, 24, 39, 0.08)',
    },
  },
});

export const headerLight = style({
  background: 'rgba(255, 255, 255, 0.92)',
  backdropFilter: 'blur(28px)',
  WebkitBackdropFilter: 'blur(28px)',
  color: '#14171c',
  borderBottomColor: 'rgba(20, 23, 28, 0.08)',
});

export const headerInner = style({
  width: 'min(100% - 48px, 1280px)',
  marginInline: 'auto',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  '@media': {
    'screen and (max-width: 640px)': {
      width: 'min(100% - 32px, 100%)',
    },
  },
});

export const headerLeft = style({
  display: 'flex',
  alignItems: 'center',
  gap: '24px',
});

export const brand = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  fontFamily: vars.font.display,
  fontWeight: 800,
  fontSize: '1.22rem',
  letterSpacing: '-0.03em',
});

export const navLinks = style({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  '@media': {
    'screen and (max-width: 860px)': { display: 'none' },
  },
});

export const navTrigger = style({
  height: '36px',
  padding: '0 14px',
  border: 'none',
  borderRadius: vars.radius.pill,
  background: 'transparent',
  color: 'inherit',
  fontFamily: vars.font.display,
  fontSize: '0.92rem',
  fontWeight: 500,
  transition: 'background-color 0.2s ease',
  ':hover': { background: 'rgba(128, 128, 128, 0.18)' },
});

export const headerActions = style({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

export const mobileMenuBtn = style({
  display: 'none',
  width: '40px',
  height: '40px',
  borderRadius: vars.radius.pill,
  border: '1px solid rgba(17, 24, 39, 0.08)',
  background: '#ffffff',
  color: '#111827',
  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.12)',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  '@media': {
    'screen and (max-width: 860px)': { display: 'inline-flex' },
  },
});

export const mobileOverlay = style({
  position: 'fixed',
  inset: 0,
  zIndex: 70,
  background: 'rgba(10, 14, 24, 0.48)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '16px',
});

export const mobileSheet = style({
  position: 'relative',
  width: 'min(100%, 360px)',
  background: 'rgba(255, 255, 255, 0.96)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  color: '#111827',
  borderRadius: '28px',
  padding: '22px',
  boxShadow: '0 28px 64px rgba(0, 0, 0, 0.28)',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  animation: `${heroEnter} 0.22s cubic-bezier(0.22, 1, 0.36, 1) both`,
});

/* ===== Buttons ===== */
export const btnBase = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '44px',
  padding: '0 22px',
  borderRadius: vars.radius.pill,
  border: '1px solid transparent',
  fontFamily: vars.font.display,
  fontWeight: 600,
  fontSize: '0.94rem',
  whiteSpace: 'nowrap',
  transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, box-shadow 0.2s ease',
  ':hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 10px 26px rgba(0, 0, 0, 0.18)',
  },
});

export const btnDark = style([btnBase, { background: '#14171c', color: '#ffffff' }]);
export const btnLight = style([btnBase, { background: '#ffffff', color: '#111111' }]);
export const btnGlass = style([
  btnBase,
  {
    background: 'rgba(255, 255, 255, 0.16)',
    color: '#ffffff',
    borderColor: 'rgba(255, 255, 255, 0.36)',
    backdropFilter: 'blur(12px)',
  },
]);

/* ===== Scroll Reveal Utility ===== */
export const reveal = style({
  opacity: 0,
  transform: 'translateY(18px)',
  transition: 'opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
  '@media': {
    '(prefers-reduced-motion: reduce)': {
      opacity: 1,
      transform: 'none',
      transition: 'none',
    },
  },
});

export const revealVisible = style({
  opacity: 1,
  transform: 'translateY(0)',
});

/* ===== Hero ===== */
export const hero = style({
  position: 'relative',
  marginTop: '-72px',
  padding: '140px 0 88px',
  minHeight: '820px',
  display: 'flex',
  alignItems: 'center',
  color: '#ffffff',
  background: `linear-gradient(180deg, ${vars.color.skyTop} 0%, ${vars.color.skyBottom} 58%, #1e62a8 100%)`,
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 860px)': {
      marginTop: '10px',
      marginInline: '10px',
      borderRadius: '26px',
      minHeight: 'calc(100svh - 86px)',
      padding: '36px 18px 56px',
      boxShadow: '0 22px 48px rgba(15, 23, 42, 0.16)',
      alignItems: 'center',
    },
  },
});

export const heroDesktopWidget = style({
  '@media': {
    'screen and (max-width: 860px)': {
      display: 'none',
    },
  },
});

export const mobileScrollHint = style({
  display: 'none',
  '@media': {
    'screen and (max-width: 860px)': {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      position: 'absolute',
      bottom: '18px',
      left: '50%',
      transform: 'translateX(-50%)',
      fontSize: '0.76rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
      color: 'rgba(255, 255, 255, 0.88)',
      textDecoration: 'none',
      pointerEvents: 'auto',
    },
  },
});

export const mobileWidgetSection = style({
  display: 'none',
  '@media': {
    'screen and (max-width: 860px)': {
      display: 'block',
      scrollMarginTop: '76px',
      padding: '28px 16px',
      margin: '14px 10px 0',
      borderRadius: '24px',
      background: 'linear-gradient(160deg, #1d4ed8 0%, #1e62a8 58%, #0f294a 100%)',
      color: '#ffffff',
      textAlign: 'center',
      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.14)',
    },
  },
});

export const heroAurora = style({
  position: 'absolute',
  inset: '-20%',
  background:
    'radial-gradient(640px 440px at 78% 36%, rgba(255, 255, 255, 0.25), transparent 68%), radial-gradient(540px 400px at 20% 78%, rgba(22, 68, 148, 0.42), transparent 70%)',
  pointerEvents: 'none',
  animation: `${auroraShift} 12s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const heroGrid = style({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '1.15fr 0.85fr',
  alignItems: 'center',
  gap: '56px',
  '@media': {
    'screen and (max-width: 960px)': {
      gridTemplateColumns: '1fr',
      textAlign: 'center',
      gap: '40px',
    },
  },
});

export const heroStagger1 = style({ animation: `${heroEnter} 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.04s both` });
export const heroStagger2 = style({ animation: `${heroEnter} 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both` });
export const heroStagger3 = style({ animation: `${heroEnter} 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.26s both` });
export const heroStagger4 = style({ animation: `${heroEnter} 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.34s both` });

export const displayXl = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(2.35rem, 6.2vw, 5.4rem)',
  fontWeight: 700,
  lineHeight: 1.03,
  letterSpacing: '-0.032em',
  margin: '0 0 14px',
});

export const displayLg = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(1.75rem, 4.1vw, 3.4rem)',
  fontWeight: 700,
  lineHeight: 1.08,
  letterSpacing: '-0.025em',
  margin: '0 0 12px',
});

export const lead = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(0.96rem, 1.25vw, 1.12rem)',
  lineHeight: 1.5,
  maxWidth: '520px',
  margin: '0 0 24px',
  opacity: 0.92,
  '@media': {
    'screen and (max-width: 960px)': {
      marginInline: 'auto',
      marginBottom: '22px',
    },
  },
});

export const heroBadge = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 14px',
  borderRadius: vars.radius.pill,
  background: 'rgba(255, 255, 255, 0.18)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  fontSize: '0.78rem',
  fontWeight: 600,
  letterSpacing: '0.01em',
  marginBottom: '16px',
});

export const heroBtns = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px',
  position: 'relative',
  zIndex: 2,
  '@media': {
    'screen and (max-width: 960px)': {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '10px',
      width: '100%',
    },
  },
});

export const heroPrimaryBtn = style([
  btnDark,
  {
    '@media': {
      'screen and (max-width: 960px)': {
        width: '100%',
        height: '46px',
        padding: '0 12px',
        fontSize: '0.94rem',
      },
    },
  },
]);

export const heroSecondaryBtn = style([
  btnGlass,
  {
    display: 'none',
    background: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.55)',
    color: '#ffffff',
    '@media': {
      'screen and (max-width: 960px)': {
        display: 'inline-flex',
        width: '100%',
        height: '46px',
        padding: '0 12px',
        fontSize: '0.94rem',
      },
    },
  },
]);

export const headerCtaDesktop = style({
  '@media': {
    'screen and (max-width: 860px)': { display: 'none' },
  },
});

export const phoneFloat = style({
  animation: `${floatSlow} 6.2s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
    'screen and (max-width: 640px)': { animation: 'none' },
  },
});

export const phoneMock = style({
  position: 'relative',
  overflow: 'hidden',
  width: 'min(100%, 340px)',
  marginInline: 'auto',
  borderRadius: '36px',
  padding: '22px',
  background: 'rgba(255, 255, 255, 0.16)',
  backdropFilter: 'blur(28px)',
  WebkitBackdropFilter: 'blur(28px)',
  border: '1px solid rgba(255, 255, 255, 0.36)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 36px 80px rgba(0, 0, 0, 0.32)',
  textAlign: 'center',
  transition: 'transform 0.18s ease-out',
  willChange: 'transform',
});

export const phoneAmt = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(2rem, 5vw, 2.45rem)',
  fontWeight: 700,
  letterSpacing: '-0.03em',
  fontVariantNumeric: 'tabular-nums',
  margin: '8px 0 14px',
});

export const chipRow = style({
  display: 'inline-flex',
  gap: '6px',
  padding: '4px',
  borderRadius: vars.radius.pill,
  background: 'rgba(0, 0, 0, 0.2)',
  marginBottom: '20px',
});

export const chip = style({
  border: 'none',
  background: 'transparent',
  color: '#ffffff',
  padding: '5px 13px',
  borderRadius: vars.radius.pill,
  fontSize: '0.76rem',
  fontWeight: 600,
  transition: 'background-color 0.2s ease, color 0.2s ease',
});

export const chipActive = style([chip, { background: '#ffffff', color: '#111111' }]);

export const miniTxList = style({
  background: 'rgba(0, 0, 0, 0.24)',
  borderRadius: '18px',
  padding: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  textAlign: 'left',
  fontSize: '0.82rem',
});

export const miniTxRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

/* ===== Sections ===== */
export const sectionLight = style({
  padding: '108px 0',
  background: vars.color.bg,
  color: vars.color.fg,
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 640px)': { padding: '44px 0' },
  },
});

export const sectionAtmosphere = style({
  position: 'relative',
  padding: '108px 0',
  color: '#ffffff',
  background:
    'radial-gradient(900px 440px at 50% 0%, rgba(255, 168, 92, 0.28), transparent 65%), linear-gradient(180deg, #1b2a44 0%, #2a3048 45%, #161820 100%)',
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 640px)': { padding: '44px 0' },
  },
});

export const sectionElevated = style({
  position: 'relative',
  padding: '108px 0',
  background: 'radial-gradient(700px 360px at 50% 72%, rgba(55, 108, 213, 0.14), transparent 70%), linear-gradient(180deg, #16181d 0%, #0b0d10 100%)',
  color: '#ffffff',
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 640px)': { padding: '44px 0' },
  },
});

export const sectionDark = style({
  position: 'relative',
  padding: '108px 0',
  background: vars.color.black,
  color: '#ffffff',
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 640px)': { padding: '44px 0' },
  },
});

export const clipFrame = style({
  willChange: 'clip-path',
  '@media': {
    'screen and (max-width: 768px)': {
      clipPath: 'none !important',
    },
  },
});

export const centerHead = style({
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginBottom: '52px',
  '@media': {
    'screen and (max-width: 640px)': { marginBottom: '22px' },
  },
});

/* ===== Trio Parallax Cards ===== */
export const trioGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '22px',
  '@media': {
    'screen and (max-width: 900px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gap: '10px',
    },
  },
});

export const stepsGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '22px',
  '@media': {
    'screen and (max-width: 900px)': {
      gridTemplateColumns: '1fr',
      gap: '10px',
    },
  },
});

export const cardLight = style({
  background: vars.color.surfaceAlt,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  padding: '28px',
  willChange: 'transform',
  transition: 'box-shadow 0.25s ease',
  ':hover': { boxShadow: '0 22px 48px rgba(0, 0, 0, 0.09)' },
  '@media': {
    'screen and (max-width: 900px)': {
      transform: 'none !important',
      padding: '15px 14px',
      borderRadius: '18px',
    },
  },
});

export const cardFeatured = style([
  cardLight,
  {
    background: '#14171c',
    color: '#ffffff',
    borderColor: '#14171c',
  },
]);

export const desktopOnlyDesc = style({
  color: '#6b7280',
  fontSize: '0.84rem',
  lineHeight: 1.48,
  margin: '8px 0 0',
  '@media': {
    'screen and (max-width: 900px)': {
      display: 'none',
    },
  },
});

export const desktopOnlyDescDark = style({
  color: 'rgba(255, 255, 255, 0.72)',
  fontSize: '0.84rem',
  lineHeight: 1.48,
  margin: '8px 0 0',
  '@media': {
    'screen and (max-width: 900px)': {
      display: 'none',
    },
  },
});

/* ===== Pill Switcher ===== */
export const pillRow = style({
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'nowrap',
  gap: '8px',
  marginTop: '28px',
  marginBottom: '12px',
  '@media': {
    'screen and (max-width: 900px)': {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gap: '6px',
      marginTop: '8px',
      marginBottom: '20px',
      background: 'rgba(255, 255, 255, 0.08)',
      padding: '4px',
      borderRadius: vars.radius.pill,
    },
  },
});

export const switchPill = style({
  height: '40px',
  padding: '0 20px',
  borderRadius: vars.radius.pill,
  border: '1px solid rgba(255, 255, 255, 0.28)',
  background: 'rgba(255, 255, 255, 0.04)',
  color: '#ffffff',
  fontFamily: vars.font.display,
  fontSize: '0.88rem',
  fontWeight: 500,
  whiteSpace: 'nowrap',
  transition: 'background-color 0.22s ease, color 0.22s ease, transform 0.2s ease, border-color 0.22s ease',
  ':hover': {
    transform: 'translateY(-1px)',
    borderColor: '#ffffff',
  },
  '@media': {
    'screen and (max-width: 900px)': {
      height: '38px',
      padding: '0 8px',
      fontSize: '0.8rem',
      border: 'none',
      background: 'transparent',
    },
  },
});

export const switchPillActive = style([
  switchPill,
  {
    background: '#ffffff',
    color: '#000000',
    borderColor: '#ffffff',
    '@media': {
      'screen and (max-width: 900px)': {
        background: '#ffffff',
        color: '#000000',
      },
    },
  },
]);

/* ===== Realistic 3D Studio Card Deck ===== */
export const cardDeck = style({
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '300px',
  perspective: '1400px',
  margin: '16px auto 10px',
  maxWidth: '960px',
  '@media': {
    'screen and (max-width: 900px)': {
      height: 'auto',
      margin: '0 auto 24px',
      perspective: 'none',
    },
  },
});

export const deckCard = style({
  position: 'absolute',
  width: '360px',
  maxWidth: '100%',
  aspectRatio: '1.586 / 1',
  borderRadius: '20px',
  padding: '22px 24px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  color: '#ffffff',
  border: '1px solid rgba(255, 255, 255, 0.22)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -1px 0 rgba(0,0,0,0.45), 0 34px 70px rgba(0, 0, 0, 0.6)',
  overflow: 'hidden',
  cursor: 'pointer',
  transition:
    'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease, filter 0.4s ease, box-shadow 0.4s ease',
  '::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    width: '50%',
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.26), transparent)',
    transform: 'translateX(-140%) skewX(-22deg)',
    pointerEvents: 'none',
  },
  selectors: {
    '&:hover::after': {
      animation: `${sheenSweep} 0.9s ease forwards`,
    },
  },
  '@media': {
    'screen and (max-width: 900px)': {
      position: 'relative',
      width: 'min(100%, 340px)',
      transform: 'none !important',
      opacity: '1 !important',
      filter: 'none !important',
      zIndex: '1 !important',
      display: 'none',
    },
  },
});

export const deckPosLeft = style({
  zIndex: 1,
  opacity: 0.78,
  filter: 'brightness(0.84)',
  transform: 'translateX(-270px) translateY(16px) rotateY(18deg) rotateZ(-6deg) scale(0.9)',
});

export const deckPosCenter = style({
  zIndex: 4,
  opacity: 1,
  filter: 'brightness(1.04)',
  transform: 'translateX(0px) translateY(-10px) rotateY(0deg) rotateZ(0deg) scale(1.06)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.52), 0 42px 84px rgba(0, 0, 0, 0.72)',
  '@media': {
    'screen and (max-width: 900px)': {
      display: 'flex',
    },
  },
});

export const deckPosRight = style({
  zIndex: 1,
  opacity: 0.78,
  filter: 'brightness(0.84)',
  transform: 'translateX(270px) translateY(16px) rotateY(-18deg) rotateZ(6deg) scale(0.9)',
});

export const cardMetalTex = style({
  background:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px), linear-gradient(135deg, #4b5563 0%, #1f2937 46%, #0b0d10 100%)',
});

export const cardVirtualTex = style({
  background:
    'radial-gradient(280px 180px at 82% 20%, rgba(125, 211, 252, 0.42), transparent 65%), linear-gradient(135deg, #1d4ed8 0%, #0369a1 58%, #0c4a6e 100%)',
});

export const cardDisposableTex = style({
  background:
    'radial-gradient(260px 180px at 20% 20%, rgba(244, 114, 182, 0.45), transparent 65%), linear-gradient(135deg, #1e1b4b 0%, #9d174d 55%, #581c87 100%)',
});

export const cardTopRow = style({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: '0.96rem',
  letterSpacing: '-0.02em',
});

export const cardChipRow = style({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
});

export const cardBottomRow = style({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
});

export const cardMeta = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
});

export const cardTier = style({
  fontSize: '0.72rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  opacity: 0.72,
});

export const cardNumberText = style({
  fontFamily: vars.font.mono,
  fontSize: '0.98rem',
  letterSpacing: '0.1em',
});

/* ===== Nova AI Ambient Console ===== */
export const aiHalo = style({
  position: 'absolute',
  width: '420px',
  height: '420px',
  left: '50%',
  top: '56%',
  marginLeft: '-210px',
  marginTop: '-210px',
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(55, 108, 213, 0.4), transparent 68%)',
  pointerEvents: 'none',
  animation: `${pulseGlow} 5s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const aiBox = style({
  position: 'relative',
  width: 'min(100%, 380px)',
  marginInline: 'auto',
  borderRadius: '30px',
  padding: '22px',
  background: '#0d1016',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  boxShadow: '0 32px 80px rgba(0, 0, 0, 0.65)',
});

export const aiBubble = style({
  padding: '11px 14px',
  borderRadius: '16px',
  fontSize: '0.88rem',
  lineHeight: 1.45,
  animation: `${bubblePop} 0.3s cubic-bezier(0.22, 1, 0.36, 1) both`,
});

/* ===== Security Rotating Radar Shield ===== */
export const splitGrid = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  alignItems: 'center',
  gap: '64px',
  '@media': {
    'screen and (max-width: 900px)': {
      gridTemplateColumns: '1fr',
      textAlign: 'center',
      gap: '40px',
    },
  },
});

export const shieldStage = style({
  position: 'relative',
  width: 'min(100%, 320px)',
  aspectRatio: '1',
  marginInline: 'auto',
  display: 'grid',
  placeItems: 'center',
});

export const radarOuter = style({
  position: 'absolute',
  inset: 0,
  borderRadius: '50%',
  border: '1px dashed rgba(55, 108, 213, 0.36)',
  animation: `${orbitSpin} 24s linear infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const radarInner = style({
  position: 'absolute',
  inset: '40px',
  borderRadius: '50%',
  border: '1px dashed rgba(20, 23, 28, 0.2)',
  animation: `${orbitSpinReverse} 16s linear infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

export const shieldCore = style({
  position: 'relative',
  width: '148px',
  height: '148px',
  borderRadius: '36px',
  background: 'linear-gradient(145deg, #ffffff, #e9eef7)',
  border: '1px solid rgba(20, 23, 28, 0.1)',
  boxShadow: '0 28px 64px rgba(15, 23, 42, 0.14)',
  display: 'grid',
  placeItems: 'center',
  animation: `${floatSlow} 5.4s ease-in-out infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});

/* ===== Investing Ticker Cards ===== */
export const tickerGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: '18px',
  '@media': {
    'screen and (max-width: 900px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    'screen and (max-width: 480px)': { gridTemplateColumns: '1fr' },
  },
});

export const tickerCard = style({
  background: '#0d1016',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: vars.radius.card,
  padding: '20px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  transition: 'transform 0.25s ease, border-color 0.25s ease',
  ':hover': {
    transform: 'translateY(-6px)',
    borderColor: 'rgba(111, 160, 255, 0.5)',
  },
});

export const sparkPath = style({
  strokeDasharray: 180,
  strokeDashoffset: 180,
});

export const sparkPathVisible = style({
  animation: `${drawSpark} 1.3s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
});

/* ===== Footer ===== */
export const footer = style({
  background: vars.color.footerBg,
  color: '#ffffff',
  padding: '72px 0 44px',
});

export const planGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  gap: '14px',
  marginBottom: '48px',
  '@media': {
    'screen and (max-width: 960px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    'screen and (max-width: 480px)': { gridTemplateColumns: '1fr' },
  },
});

export const planCard = style({
  background: '#0b0b0d',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: vars.radius.card,
  padding: '20px',
  transition: 'transform 0.22s ease, border-color 0.22s ease',
  ':hover': {
    transform: 'translateY(-4px)',
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  '@media': {
    'screen and (max-width: 900px)': {
      padding: '14px',
      borderRadius: '16px',
    },
  },
});

export const techStrip = style({
  borderTop: '1px solid rgba(255, 255, 255, 0.14)',
  paddingTop: '24px',
  display: 'flex',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '12px',
  fontSize: '0.84rem',
  color: '#9ca3af',
});
