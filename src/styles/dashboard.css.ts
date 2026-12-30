import { style } from '@vanilla-extract/css';
import { vars } from './tokens.css';

export const page = style({
  minHeight: '100vh',
  background: vars.color.surface,
  color: vars.color.fg,
  paddingBottom: '72px',
});

export const shell = style({
  maxWidth: vars.space.container,
  margin: '0 auto',
  padding: '0 24px',
});

export const topbar = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '12px',
  padding: '20px 0 14px',
});

export const group = style({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  flexWrap: 'wrap',
});

export const brand = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  fontFamily: vars.font.display,
  fontWeight: 800,
  fontSize: '1.2rem',
  letterSpacing: '-0.03em',
});

export const pillInfo = style({
  fontSize: '0.75rem',
  fontWeight: 600,
  padding: '5px 11px',
  borderRadius: vars.radius.pill,
  background: '#e8eefc',
  color: '#1d4ed8',
});

export const pillOk = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '7px',
  fontSize: '0.8rem',
  fontWeight: 600,
  padding: '6px 12px',
  borderRadius: vars.radius.pill,
  background: vars.color.successSoft,
  color: vars.color.success,
});

export const pillErr = style([
  pillOk,
  {
    background: vars.color.dangerSoft,
    color: vars.color.danger,
  },
]);

export const tabs = style({
  display: 'flex',
  gap: '8px',
  overflowX: 'auto',
  padding: '8px 0 20px',
  borderBottom: `1px solid ${vars.color.border}`,
  marginBottom: '28px',
});

export const tab = style({
  border: 'none',
  background: 'transparent',
  color: vars.color.muted,
  fontFamily: vars.font.display,
  fontWeight: 600,
  fontSize: '0.9rem',
  padding: '9px 18px',
  borderRadius: vars.radius.pill,
  whiteSpace: 'nowrap',
});

export const tabActive = style([
  tab,
  {
    background: '#14171c',
    color: '#ffffff',
  },
]);

export const panelHead = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
  gap: '14px',
  marginBottom: '24px',
});

export const h1 = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
  fontWeight: 700,
  letterSpacing: '-0.025em',
  margin: '0 0 6px',
});

export const h2 = style({
  fontFamily: vars.font.display,
  fontSize: '1.15rem',
  fontWeight: 700,
  margin: 0,
});

export const muted = style({
  color: vars.color.muted,
  margin: 0,
  lineHeight: 1.5,
  fontSize: '0.92rem',
});

export const btn = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '40px',
  padding: '0 18px',
  borderRadius: vars.radius.pill,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.bg,
  color: vars.color.fg,
  fontFamily: vars.font.display,
  fontSize: '0.86rem',
  fontWeight: 600,
});

export const btnPrimary = style([
  btn,
  {
    background: '#14171c',
    color: '#ffffff',
    borderColor: '#14171c',
  },
]);

export const btnDanger = style([
  btn,
  {
    background: vars.color.dangerSoft,
    color: vars.color.danger,
    borderColor: 'rgba(198, 40, 40, 0.25)',
  },
]);

export const btnSm = style({
  height: '34px',
  padding: '0 14px',
  fontSize: '0.8rem',
});

export const grid3 = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '18px',
  marginBottom: '22px',
  '@media': {
    'screen and (max-width: 960px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const grid2 = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '18px',
  '@media': {
    'screen and (max-width: 900px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const surfaceCard = style({
  background: vars.color.bg,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  padding: '22px',
  marginBottom: '20px',
});

export const walletPrimary = style({
  background: '#14171c',
  color: '#ffffff',
  borderRadius: vars.radius.card,
  padding: '22px',
});

export const walletCard = style({
  background: vars.color.bg,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  padding: '22px',
});

export const walletBalance = style({
  fontFamily: vars.font.display,
  fontSize: '2rem',
  fontWeight: 700,
  letterSpacing: '-0.03em',
  margin: '10px 0 6px',
});

export const cardVisual = style({
  aspectRatio: '1.586 / 1',
  borderRadius: '16px',
  padding: '18px',
  color: '#ffffff',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  marginBottom: '14px',
});

export const cardNum = style({
  fontFamily: vars.font.mono,
  fontSize: '1.02rem',
  letterSpacing: '0.08em',
});

export const txRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
  textAlign: 'left',
  border: 'none',
  background: 'transparent',
  padding: '13px 10px',
  borderBottom: `1px solid ${vars.color.border}`,
  borderRadius: '10px',
  ':hover': {
    background: '#f4f6f9',
  },
});

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  marginTop: '14px',
});

export const label = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '0.84rem',
  fontWeight: 600,
});

export const input = style({
  height: '42px',
  borderRadius: vars.radius.input,
  border: `1px solid ${vars.color.border}`,
  padding: '0 12px',
  fontSize: '0.92rem',
  background: '#fafafa',
});

export const tableWrap = style({
  overflowX: 'auto',
});

export const table = style({
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.84rem',
});

export const th = style({
  textAlign: 'left',
  padding: '10px 8px',
  borderBottom: `1px solid ${vars.color.border}`,
  color: vars.color.muted,
  fontSize: '0.78rem',
  whiteSpace: 'nowrap',
});

export const td = style({
  padding: '10px 8px',
  borderBottom: `1px solid ${vars.color.border}`,
  whiteSpace: 'nowrap',
});

export const dirCredit = style({
  display: 'inline-block',
  fontSize: '0.7rem',
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: vars.radius.pill,
  textTransform: 'uppercase',
  background: vars.color.successSoft,
  color: vars.color.success,
});

export const dirDebit = style([
  dirCredit,
  {
    background: vars.color.amberSoft,
    color: vars.color.amber,
  },
]);

export const toast = style({
  position: 'fixed',
  top: '18px',
  right: '24px',
  zIndex: 120,
  background: '#14171c',
  color: '#ffffff',
  padding: '12px 18px',
  borderRadius: '14px',
  fontSize: '0.88rem',
  fontWeight: 500,
  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.24)',
  pointerEvents: 'none',
});

export const toastErr = style([
  toast,
  {
    background: vars.color.danger,
  },
]);

export const modalOverlay = style({
  position: 'fixed',
  inset: 0,
  zIndex: 100,
  background: 'rgba(0, 0, 0, 0.55)',
  backdropFilter: 'blur(5px)',
  display: 'grid',
  placeItems: 'center',
  padding: '20px',
});

export const modalDialog = style({
  width: 'min(100%, 520px)',
  maxHeight: '88vh',
  overflowY: 'auto',
  background: vars.color.bg,
  borderRadius: vars.radius.popup,
  padding: '24px',
  boxShadow: '0 28px 70px rgba(0, 0, 0, 0.3)',
});

/* ===== Consumer Hero Balance Card ===== */
export const heroBalanceCard = style({
  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #1d4ed8 145%)',
  color: '#ffffff',
  borderRadius: '26px',
  padding: '28px',
  marginBottom: '22px',
  boxShadow: '0 22px 54px rgba(15, 23, 42, 0.18)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  gap: '24px',
});

export const heroAmt = style({
  fontFamily: vars.font.display,
  fontSize: 'clamp(2.2rem, 4.4vw, 3.1rem)',
  fontWeight: 700,
  letterSpacing: '-0.035em',
  margin: '6px 0 8px',
  fontVariantNumeric: 'tabular-nums',
});

export const quickRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
});

export const quickBtn = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '7px',
  height: '42px',
  padding: '0 18px',
  borderRadius: vars.radius.pill,
  border: '1px solid rgba(255,255,255,0.2)',
  background: 'rgba(255,255,255,0.12)',
  color: '#ffffff',
  fontFamily: vars.font.display,
  fontSize: '0.88rem',
  fontWeight: 600,
  backdropFilter: 'blur(12px)',
  transition: 'transform 0.16s ease, background-color 0.2s ease',
  ':hover': {
    transform: 'translateY(-1px)',
    background: 'rgba(255,255,255,0.22)',
  },
});

export const quickBtnPrimary = style([
  quickBtn,
  {
    background: '#ffffff',
    color: '#0f172a',
    borderColor: '#ffffff',
    ':hover': {
      background: '#eef2ff',
    },
  },
]);

export const copyRow = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px',
  background: '#f4f6f9',
  borderRadius: '14px',
  padding: '12px 14px',
  marginBottom: '10px',
  fontSize: '0.88rem',
});

export const miniCardRow = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '14px',
  '@media': {
    'screen and (max-width: 900px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const miniCardItem = style({
  border: `1px solid ${vars.color.border}`,
  borderRadius: '16px',
  padding: '14px 16px',
  background: '#fafafa',
  textAlign: 'left',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  transition: 'transform 0.15s ease, border-color 0.15s ease',
  ':hover': {
    transform: 'translateY(-2px)',
    borderColor: 'rgba(55,108,213,0.45)',
  },
});
