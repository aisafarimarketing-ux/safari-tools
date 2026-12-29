import { createTheme } from '@mui/material';

// Safari Tools look (2026-12-05): ink outlines, hard offset shadows, yellow actions. Light only, no green.
// Same values as the CSS tokens in src/components/index.css (contrast computed there).
export const C = {
  rice: '#efebe2', // ground
  paper: '#fffdf8', // surface
  paperSoft: '#f8f5ee', // side
  paperDeep: '#e4ddd0',
  ink: '#2b2a27',
  inkSoft: '#4a463f',
  ash: '#635e55',
  line: '#2b2a27',
  gold: '#f1c94a',
  goldBright: '#fadd7c',
  sun: '#b53700',
  sunDeep: '#b53700',
  white: '#fffdf8'
};

export const FONT_BODY = '"Albert Sans", system-ui, sans-serif';
export const FONT_DISPLAY = '"Archivo", "Albert Sans", sans-serif';
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const tactile = {
  border: `2px solid ${C.ink}`,
  borderRadius: 6,
  boxShadow: `2px 2px 0 ${C.ink}`,
  transition: `transform 90ms ${EASE}, box-shadow 90ms ${EASE}, background-color 90ms ${EASE}`,
  '&:hover': { boxShadow: `3px 3px 0 ${C.ink}`, transform: 'translate(-1px, -1px)' },
  '&:active': { boxShadow: 'none', transform: 'translate(2px, 2px)' },
  '&.Mui-disabled': { boxShadow: 'none', opacity: 0.5, borderColor: C.ink }
};

export const lightTheme = createTheme({
  typography: {
    fontFamily: FONT_BODY,
    fontSize: 15,
    caption: { fontSize: 14 },
    button: { textTransform: 'none', fontWeight: 700 },
    h1: { fontFamily: FONT_DISPLAY, fontWeight: 900 },
    h2: { fontFamily: FONT_DISPLAY, fontWeight: 800 },
    h3: { fontFamily: FONT_DISPLAY, fontWeight: 800 },
    h4: { fontFamily: FONT_DISPLAY, fontWeight: 800 },
    h5: { fontFamily: FONT_DISPLAY, fontWeight: 800 },
    h6: { fontFamily: FONT_DISPLAY, fontWeight: 800 }
  },
  zIndex: { snackbar: 100000 },
  shape: { borderRadius: 6 },
  palette: {
    mode: 'light',
    primary: { main: C.ink, light: C.inkSoft, dark: '#111111', contrastText: C.paper },
    secondary: { main: C.goldBright, contrastText: C.ink },
    success: { main: C.goldBright, contrastText: C.ink },
    text: { primary: C.ink, secondary: C.inkSoft },
    divider: C.ink,
    background: {
      default: C.rice,
      paper: C.paper,
      hover: C.paperSoft,
      lightSecondary: C.paper,
      darkSecondary: C.paperDeep
    }
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: { fontWeight: 700, minHeight: 40 },
        contained: { ...tactile, color: C.ink, backgroundColor: C.goldBright, '&:hover': { ...tactile['&:hover'], backgroundColor: C.gold } },
        outlined: { ...tactile, color: C.ink, backgroundColor: C.paper, '&:hover': { ...tactile['&:hover'], backgroundColor: C.paper, borderWidth: 2 } },
        text: { color: C.ink, '&:hover': { backgroundColor: '#2b2a270e' } }
      }
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: { styleOverrides: { root: { border: `2px solid ${C.ink}`, boxShadow: `4px 4px 0 ${C.ink}` } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: C.paper,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: C.ink, borderWidth: 1.5 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: C.ink },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: C.ink, borderWidth: 2, boxShadow: `2px 2px 0 ${C.ink}` }
        }
      }
    },
    MuiInputLabel: { styleOverrides: { root: { color: C.inkSoft, '&.Mui-focused': { color: C.ink } } } },
    MuiCheckbox: { styleOverrides: { root: { color: C.ink } } },
    MuiRadio: { styleOverrides: { root: { color: C.ink } } }
  }
});
