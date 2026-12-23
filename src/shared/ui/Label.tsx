import type { ReactNode } from 'react';
import { Box, type SxProps } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { LabelColor } from '@/types';

type Props = { color?: LabelColor; children?: ReactNode; sx?: SxProps<Theme> };
export const Label = ({ color = 'default', children, sx }: Props) => (
  <Box component="span" sx={[(t) => {
    const dark = t.palette.mode === 'dark'; const c = color === 'default' ? undefined : t.palette[color];
    return { height: 24, px: 0.75, borderRadius: 0.75, display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', bgcolor: alpha(c?.main ?? t.palette.grey[500], 0.16), color: c ? (dark ? c.light : c.darker) : 'text.secondary' };
  }, ...(Array.isArray(sx) ? sx : [sx])]}>{children}</Box>
);
