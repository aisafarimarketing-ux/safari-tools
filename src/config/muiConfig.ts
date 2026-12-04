import { createTheme } from '@mui/material';

// Safari Tech Lab tokens (safari-hq src/lib/public/tokens.ts). Light only, no green.
// Contrast (computed, scripts/contrast.mjs): ink on rice 17.2:1 · inkSoft on rice 11.7:1 ·
// ash on rice 4.7:1 · white on sunDeep 6.0:1 · sunDeep on rice 5.5:1 · ink on gold 6.4:1.
export const C = {
  rice: '#fcf4e6',
  paper: '#f8e9d2',
  paperSoft: '#f2dec1',
  paperDeep: '#e3c5a0',
  ink: '#191001',
  inkSoft: '#3f3017',
  ash: '#7b6c54',
  line: '#bca481',
  gold: '#cc8800',
  goldBright: '#e7a300',
  sun: '#e55900',
  sunDeep: '#b53700',
  white: '#ffffff'
};

export const FONT_BODY = '"Albert Sans", system-ui, sans-serif';
export const FONT_DISPLAY = '"Alumni Sans", "Albert Sans", sans-serif';

export const lightTheme = createTheme({
  typography: {
    fontFamily: FONT_BODY,
    fontSize: 15,
    button: { textTransform: 'none', fontWeight: 600 },
    h1: { fontFamily: FONT_DISPLAY, fontWeight: 700 },
    h2: { fontFamily: FONT_DISPLAY, fontWeight: 700 },
    h3: { fontFamily: FONT_DISPLAY, fontWeight: 700 },
    h4: { fontFamily: FONT_DISPLAY, fontWeight: 700 },
    h5: { fontFamily: FONT_DISPLAY, fontWeight: 700 }
  },
  zIndex: { snackbar: 100000 },
  shape: { borderRadius: 10 },
  palette: {
    mode: 'light',
    primary: { main: C.sunDeep, light: C.sun, dark: '#8f2b00', contrastText: C.white },
    secondary: { main: C.gold, contrastText: C.ink },
    success: { main: C.gold, contrastText: C.ink },
    text: { primary: C.ink, secondary: C.inkSoft },
    divider: C.line,
    background: {
      default: C.rice,
      paper: C.white,
      hover: C.paper,
      lightSecondary: C.paper,
      darkSecondary: C.paperDeep
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        contained: { color: C.white, backgroundColor: C.sunDeep, boxShadow: 'none' }
      }
    }
  }
});
