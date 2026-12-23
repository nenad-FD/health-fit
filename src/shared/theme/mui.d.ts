// Proširenja MUI teme koja koristi aplikacija (Minimals paleta)
import '@mui/material/styles';
import '@mui/material/Button';

declare module '@mui/material/styles' {
  interface TypeBackground { neutral: string }
  interface PaletteColor { lighter: string; darker: string }
  interface SimplePaletteColorOptions { lighter?: string; darker?: string }
  interface Theme { customShadows?: { z16?: string } }
}
declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides { soft: true }
}
