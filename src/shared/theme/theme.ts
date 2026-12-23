import { createTheme, alpha } from '@mui/material/styles';

// Paleta, radijusi i senke prate Minimals temu, pa se komponente mogu preneti bez izmena stila.
const grey = { 50: '#FCFDFD', 100: '#F9FAFB', 200: '#F4F6F8', 300: '#DFE3E8', 400: '#C4CDD5', 500: '#919EAB', 600: '#637381', 700: '#454F5B', 800: '#1C252E', 900: '#141A21' };
const colors = {
  primary: { lighter: '#C8FAD6', light: '#5BE49B', main: '#00A76F', dark: '#007867', darker: '#004B50', contrastText: '#fff' },
  secondary: { lighter: '#EFD6FF', light: '#C684FF', main: '#8E33FF', dark: '#5119B7', darker: '#27097A', contrastText: '#fff' },
  info: { lighter: '#CAFDF5', light: '#61F3F3', main: '#00B8D9', dark: '#006C9C', darker: '#003768', contrastText: '#fff' },
  success: { lighter: '#D3FCD2', light: '#77ED8B', main: '#22C55E', dark: '#118D57', darker: '#065E49', contrastText: '#fff' },
  warning: { lighter: '#FFF5CC', light: '#FFD666', main: '#FFAB00', dark: '#B76E00', darker: '#7A4100', contrastText: grey[800] },
  error: { lighter: '#FFE9D5', light: '#FFAC82', main: '#FF5630', dark: '#B71D18', darker: '#7A0916', contrastText: '#fff' },
};

export function makeTheme(mode: 'light' | 'dark') {
  const dark = mode === 'dark';
  const paper = dark ? grey[800] : '#fff';
  const line = alpha(grey[500], 0.2);
  const popShadow = `0 0 2px 0 ${alpha(dark ? '#000' : grey[500], 0.24)}, -20px 20px 40px -4px ${alpha(dark ? '#000' : grey[500], 0.24)}`;
  const t = createTheme({
    palette: {
      mode, ...colors, grey,
      text: dark ? { primary: '#fff', secondary: grey[500], disabled: grey[600] } : { primary: grey[800], secondary: grey[600], disabled: grey[500] },
      background: { default: dark ? grey[900] : '#fff', paper, neutral: dark ? '#28323D' : grey[200] },
      divider: line,
      action: { hover: alpha(grey[500], 0.08), selected: alpha(grey[500], 0.16), active: dark ? grey[500] : grey[600] },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: "'Public Sans', system-ui, sans-serif",
      h3: { fontFamily: "'Barlow', 'Public Sans', sans-serif", fontWeight: 800, fontSize: 32, lineHeight: 1.3 },
      h4: { fontWeight: 700, fontSize: 24, lineHeight: 1.4 },
      h5: { fontWeight: 700, fontSize: 20, lineHeight: 1.4 },
      h6: { fontWeight: 600, fontSize: 18, lineHeight: 1.5 },
      subtitle1: { fontWeight: 600, fontSize: 16, lineHeight: 1.5 },
      subtitle2: { fontWeight: 600, fontSize: 14, lineHeight: 1.57 },
      body1: { fontSize: 16 }, body2: { fontSize: 14, lineHeight: 1.57 },
      caption: { fontSize: 13, lineHeight: 1.5 },
      button: { fontWeight: 700, textTransform: 'none', fontSize: 14 },
    },
  });
  const inverse = { color: dark ? grey[800] : '#fff', backgroundColor: dark ? '#fff' : grey[800], '&:hover': { backgroundColor: dark ? grey[400] : grey[700] } };
  t.components = {
    MuiCssBaseline: { styleOverrides: { body: { overflowX: 'clip' }, a: { color: 'inherit' } } },
    MuiButtonBase: { defaultProps: { disableRipple: false } },
    MuiButton: {
      defaultProps: { disableElevation: true, color: 'inherit' },
      styleOverrides: {
        root: { borderRadius: 8, whiteSpace: 'nowrap', flexShrink: 0 }, sizeLarge: { height: 48, fontSize: 15, paddingInline: 16 }, sizeMedium: { height: 40, paddingInline: 14 }, sizeSmall: { height: 32, fontSize: 13, paddingInline: 10 },
      },
      variants: [
        { props: { variant: 'contained', color: 'inherit' }, style: inverse },
        { props: { variant: 'outlined', color: 'inherit' }, style: { borderColor: alpha(grey[500], 0.32) } },
        { props: { variant: 'soft' }, style: { backgroundColor: alpha(grey[500], 0.12), '&:hover': { backgroundColor: alpha(grey[500], 0.24) } } },
      ],
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 16, position: 'relative', backgroundImage: 'none', boxShadow: `0 0 2px 0 ${alpha(dark ? '#000' : grey[500], 0.2)}, 0 12px 24px -4px ${alpha(dark ? '#000' : grey[500], 0.12)}` } } },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 10, boxShadow: popShadow, marginTop: 4 }, list: { padding: 4 } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: 10, boxShadow: popShadow } } },
    MuiMenuItem: { styleOverrides: { root: { borderRadius: 6, fontSize: 14, gap: 12, minHeight: 38, paddingInline: 10, '& + &': { marginTop: 2 } } } },
    MuiAutocomplete: { styleOverrides: { paper: { borderRadius: 10, boxShadow: popShadow }, groupLabel: { fontWeight: 700, lineHeight: '36px' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16, boxShadow: `-40px 40px 80px -8px ${alpha('#000', 0.24)}` } } },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: 18, fontWeight: 600, padding: 24 } } },
    MuiDialogContent: { styleOverrides: { root: { padding: '0 24px' } } },
    MuiDialogActions: { styleOverrides: { root: { padding: 24, gap: 4 } } },
    MuiBackdrop: { styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: alpha(grey[800], 0.48) } } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px dashed ${line}`, fontSize: 14, padding: 16 },
        head: { backgroundColor: dark ? '#28323D' : grey[200], color: dark ? grey[500] : grey[600], fontWeight: 600, borderBottom: 0, whiteSpace: 'nowrap' },
      },
    },
    MuiTableRow: { styleOverrides: { root: { '&:last-of-type td': { borderBottomColor: 'transparent' } } } },
    MuiTablePagination: { styleOverrides: { root: { borderTop: `1px solid ${line}`, borderBottom: 0 }, toolbar: { minHeight: 64, flexWrap: 'wrap' } } },
    MuiOutlinedInput: { styleOverrides: { root: { '& .MuiOutlinedInput-notchedOutline': { borderColor: line }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: dark ? '#fff' : grey[800], borderWidth: 1.5 } } } },
    MuiInputLabel: { styleOverrides: { root: { '&.Mui-focused': { color: dark ? '#fff' : grey[800] }, '&.MuiInputLabel-shrink': { fontWeight: 600 } } } },
    MuiTabs: { styleOverrides: { indicator: { backgroundColor: dark ? '#fff' : grey[800] }, list: { gap: 32 } }, defaultProps: { variant: 'scrollable', scrollButtons: false, textColor: 'inherit' } },
    MuiTab: { styleOverrides: { root: { minWidth: 48, minHeight: 48, padding: '12px 0', fontWeight: 500, opacity: 1, color: dark ? grey[500] : grey[600], '&.Mui-selected': { color: dark ? '#fff' : grey[800], fontWeight: 600 } } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: grey[dark ? 700 : 800], fontSize: 13 } } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', border: 0, borderRadius: '6px !important', margin: '0 !important', height: 34, fontWeight: 600, paddingInline: 12 } } },
    MuiToggleButtonGroup: { styleOverrides: { root: { border: `1px solid ${line}`, padding: 3, gap: 2 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } } },
  };
  return t;
}
