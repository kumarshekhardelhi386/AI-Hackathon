/**
 * src/theme/index.js
 *
 * Global MUI theme.
 *
 * Inspired by GitHub Copilot and ChatGPT:
 *   â€¢ Near-black backgrounds with a subtle warm-cool tint
 *   â€¢ Violet/indigo primary accent
 *   â€¢ Soft layered shadows (not hard borders)
 *   â€¢ Generous spacing, rounded corners, clean typography
 *   â€¢ All component overrides centralised here
 */

import { createTheme, alpha } from '@mui/material/styles';

// â”€â”€ Design tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ACCENT   = '#7C6DFA';   // primary violet
const SURFACE  = '#161622';   // card / paper background
const BG       = '#0D0D15';   // page background
const SIDEBAR  = '#0A0A12';   // sidebar background
const BORDER   = 'rgba(255,255,255,0.07)';

const theme = createTheme({
  // â”€â”€ Palette â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  palette: {
    mode: 'dark',
    primary: {
      main:         ACCENT,
      light:        '#9D91FF',
      dark:         '#5A4FCC',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main:         '#22D3EE',
      light:        '#67E8F9',
      dark:         '#0891B2',
      contrastText: '#000000',
    },
    background: {
      default: BG,
      paper:   SURFACE,
    },
    error:   { main: '#F87171' },
    warning: { main: '#FBBF24' },
    success: { main: '#34D399' },
    info:    { main: '#60A5FA' },
    text: {
      primary:   '#EDEDED',
      secondary: '#8B8BA7',
      disabled:  '#4A4A62',
    },
    divider: BORDER,
    action: {
      hover:           'rgba(255,255,255,0.05)',
      selected:        'rgba(124,109,250,0.12)',
      selectedOpacity: 0.12,
    },
  },

  // â”€â”€ Typography â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    fontWeightRegular: 400,
    fontWeightMedium:  500,
    fontWeightBold:    700,

    h1: { fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.2 },
    h2: { fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.25 },
    h3: { fontSize: '1.5rem',  fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.3 },
    h4: { fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.4 },
    h5: { fontSize: '1.125rem', fontWeight: 600, letterSpacing: '-0.005em', lineHeight: 1.45 },
    h6: { fontSize: '1rem',    fontWeight: 600, letterSpacing: '0', lineHeight: 1.5 },

    subtitle1: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.55 },
    subtitle2: { fontSize: '0.875rem',  fontWeight: 600, lineHeight: 1.5 },

    body1: { fontSize: '0.9375rem', lineHeight: 1.75 },
    body2: { fontSize: '0.875rem',  lineHeight: 1.7 },

    caption: { fontSize: '0.75rem', letterSpacing: '0.01em', lineHeight: 1.5 },
    overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em' },

    button: { fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none' },
  },

  // â”€â”€ Shape â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  shape: { borderRadius: 10 },

  // â”€â”€ Spacing â€” 4px base grid â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  spacing: 4,

  // â”€â”€ Shadows â€” soft layered (Copilot/ChatGPT feel) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  shadows: [
    'none',
    '0 1px 2px rgba(0,0,0,0.4)',
    '0 2px 4px rgba(0,0,0,0.35)',
    '0 4px 8px rgba(0,0,0,0.3)',
    '0 4px 16px rgba(0,0,0,0.28)',
    '0 8px 24px rgba(0,0,0,0.25)',
    '0 8px 32px rgba(0,0,0,0.22)',
    '0 12px 40px rgba(0,0,0,0.2)',
    '0 16px 48px rgba(0,0,0,0.18)',
    '0 20px 60px rgba(0,0,0,0.16)',
    '0 24px 64px rgba(0,0,0,0.15)',
    '0 1px 3px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.25)',
    '0 2px 6px rgba(0,0,0,0.35), 0 12px 32px rgba(0,0,0,0.22)',
    '0 4px 8px rgba(0,0,0,0.3), 0 16px 40px rgba(0,0,0,0.2)',
    '0 6px 12px rgba(0,0,0,0.28), 0 20px 48px rgba(0,0,0,0.18)',
    '0 8px 16px rgba(0,0,0,0.26), 0 24px 56px rgba(0,0,0,0.16)',
    '0 10px 20px rgba(0,0,0,0.24), 0 28px 64px rgba(0,0,0,0.14)',
    '0 12px 24px rgba(0,0,0,0.22)',
    '0 14px 28px rgba(0,0,0,0.20)',
    '0 16px 32px rgba(0,0,0,0.18)',
    '0 18px 36px rgba(0,0,0,0.16)',
    '0 20px 40px rgba(0,0,0,0.15)',
    '0 22px 44px rgba(0,0,0,0.14)',
    '0 24px 48px rgba(0,0,0,0.13)',
    '0 8px 32px rgba(124,109,250,0.25), 0 2px 8px rgba(0,0,0,0.3)',
  ],

  // â”€â”€ Component overrides â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  components: {

    // CssBaseline â€” global scrollbar + body styles
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          scrollbarWidth: 'thin',
          scrollbarColor: `rgba(255,255,255,0.12) transparent`,
        },
        '*::-webkit-scrollbar': { width: 6, height: 6 },
        '*::-webkit-scrollbar-track': { background: 'transparent' },
        '*::-webkit-scrollbar-thumb': {
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 8,
          '&:hover': { background: 'rgba(255,255,255,0.18)' },
        },
        '::selection': {
          background: alpha(ACCENT, 0.35),
          color: '#fff',
        },
        'body': {
          fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
          textRendering: 'optimizeLegibility',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
      },
    },

    // â”€â”€ Button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '7px 16px',
          fontSize: '0.875rem',
          fontWeight: 600,
          transition: 'all 0.18s ease',
          '&:active': { transform: 'scale(0.98)' },
        },
        sizeSmall:  { padding: '4px 12px', fontSize: '0.8rem', borderRadius: 7 },
        sizeLarge:  { padding: '11px 24px', fontSize: '0.9375rem', borderRadius: 10 },
        containedPrimary: {
          background: `linear-gradient(135deg, ${ACCENT} 0%, #5A4FCC 100%)`,
          boxShadow: `0 2px 12px ${alpha(ACCENT, 0.4)}`,
          '&:hover': {
            boxShadow: `0 4px 20px ${alpha(ACCENT, 0.55)}`,
            transform: 'translateY(-1px)',
          },
        },
        outlinedPrimary: {
          borderColor: alpha(ACCENT, 0.45),
          color: '#9D91FF',
          '&:hover': {
            borderColor: ACCENT,
            backgroundColor: alpha(ACCENT, 0.08),
            transform: 'translateY(-1px)',
          },
        },
        text: {
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
        },
      },
    },

    // â”€â”€ IconButton â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'background-color 0.15s, transform 0.15s',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.07)', transform: 'scale(1.05)' },
          '&:active': { transform: 'scale(0.95)' },
        },
      },
    },

    // â”€â”€ Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 14,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(255,255,255,0.04) inset',
          transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s',
          '&:hover': {
            borderColor: alpha(ACCENT, 0.3),
            boxShadow: `0 6px 24px rgba(0,0,0,0.35), 0 0 0 1px ${alpha(ACCENT, 0.15)} inset`,
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: '20px', '&:last-child': { paddingBottom: '20px' } },
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: { padding: '8px 16px 16px' },
      },
    },

    // â”€â”€ Paper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 14,
        },
        elevation1: { boxShadow: '0 2px 8px rgba(0,0,0,0.3)' },
        elevation2: { boxShadow: '0 4px 16px rgba(0,0,0,0.28)' },
        elevation4: { boxShadow: '0 8px 32px rgba(0,0,0,0.25)' },
      },
    },

    // â”€â”€ TextField â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 9,
            backgroundColor: 'rgba(255,255,255,0.04)',
            transition: 'background-color 0.15s',
            '& fieldset': {
              borderColor: 'rgba(255,255,255,0.1)',
              transition: 'border-color 0.15s',
            },
            '&:hover fieldset':   { borderColor: alpha(ACCENT, 0.45) },
            '&.Mui-focused':      { backgroundColor: 'rgba(255,255,255,0.05)' },
            '&.Mui-focused fieldset': {
              borderColor: ACCENT,
              borderWidth: 1.5,
              boxShadow: `0 0 0 3px ${alpha(ACCENT, 0.12)}`,
            },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: ACCENT },
        },
      },
    },

    // â”€â”€ Select â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiSelect: {
      styleOverrides: {
        root: { borderRadius: 9 },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1A1A28',
          border: `1px solid ${BORDER}`,
          borderRadius: 10,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 7,
          margin: '2px 6px',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
          '&.Mui-selected': {
            backgroundColor: alpha(ACCENT, 0.14),
            '&:hover': { backgroundColor: alpha(ACCENT, 0.2) },
          },
        },
      },
    },

    // â”€â”€ AppBar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: alpha(BG, 0.88),
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderBottom: `1px solid ${BORDER}`,
          boxShadow: 'none',
        },
      },
    },

    // â”€â”€ Drawer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: SIDEBAR,
          borderRight: `1px solid ${BORDER}`,
          backgroundImage: 'none',
        },
      },
    },

    // â”€â”€ List â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '1px 0',
          transition: 'background-color 0.15s, color 0.15s',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
          '&.Mui-selected': {
            backgroundColor: alpha(ACCENT, 0.13),
            '&:hover': { backgroundColor: alpha(ACCENT, 0.18) },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: { minWidth: 36, color: 'inherit' },
      },
    },

    // â”€â”€ Chip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 7,
          fontWeight: 500,
          fontSize: '0.75rem',
          height: 26,
          transition: 'background-color 0.15s, box-shadow 0.15s',
        },
        sizeSmall: { height: 22, fontSize: '0.7rem', borderRadius: 6 },
      },
    },

    // â”€â”€ Avatar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiAvatar: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },

    // â”€â”€ Tooltip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: {
          backgroundColor: '#23233A',
          border: `1px solid ${BORDER}`,
          borderRadius: 8,
          fontSize: '0.75rem',
          fontWeight: 500,
          padding: '6px 10px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        },
        arrow: { color: '#23233A' },
      },
    },

    // â”€â”€ Divider â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: BORDER },
      },
    },

    // â”€â”€ Alert â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          border: '1px solid',
          fontSize: '0.875rem',
        },
        standardError:   { borderColor: alpha('#F87171', 0.3), backgroundColor: alpha('#F87171', 0.08) },
        standardSuccess: { borderColor: alpha('#34D399', 0.3), backgroundColor: alpha('#34D399', 0.08) },
        standardWarning: { borderColor: alpha('#FBBF24', 0.3), backgroundColor: alpha('#FBBF24', 0.08) },
        standardInfo:    { borderColor: alpha('#60A5FA', 0.3), backgroundColor: alpha('#60A5FA', 0.08) },
      },
    },

    // â”€â”€ Skeleton â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiSkeleton: {
      defaultProps: { animation: 'wave' },
      styleOverrides: {
        root: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6 },
        rectangular: { borderRadius: 8 },
      },
    },

    // â”€â”€ Table â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontWeight: 600,
            fontSize: '0.8rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#6B6B85',
            borderBottom: `1px solid ${BORDER}`,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${BORDER}`,
          padding: '12px 16px',
          fontSize: '0.875rem',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 0.12s',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.03)' },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },

    // â”€â”€ Dialog â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#13131E',
          border: `1px solid ${BORDER}`,
          borderRadius: 16,
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { fontSize: '1rem', fontWeight: 700, padding: '20px 24px 16px' },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: { padding: '0 24px 20px' },
      },
    },

    // â”€â”€ LinearProgress â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: alpha(ACCENT, 0.15),
          height: 3,
        },
        bar: { borderRadius: 4, backgroundColor: ACCENT },
      },
    },

    // â”€â”€ Slider â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiSlider: {
      styleOverrides: {
        rail:  { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 4 },
        track: { borderRadius: 4 },
        thumb: {
          width: 16, height: 16,
          boxShadow: `0 0 0 3px ${alpha(ACCENT, 0.25)}`,
          '&:hover, &.Mui-focusVisible': {
            boxShadow: `0 0 0 6px ${alpha(ACCENT, 0.2)}`,
          },
        },
        markLabel: { fontSize: '0.7rem', color: '#6B6B85' },
      },
    },

    // â”€â”€ Snackbar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiSnackbar: {
      defaultProps: { anchorOrigin: { vertical: 'bottom', horizontal: 'center' } },
    },

    // â”€â”€ Tabs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          minHeight: 44,
          '&.Mui-selected': { fontWeight: 700 },
        },
      },
    },
  },
});

export default theme;
