import type { ReactNode } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';

type Props = { children?: ReactNode; min?: number; gap?: number; sx?: SxProps<Theme> };
/** Mreža kolona minimalne širine min (px) */
export const Grid = ({ children, min = 200, gap = 2.5, sx }: Props) => <Box sx={{ display: 'grid', gap, gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))`, ...(sx as object) }}>{children}</Box>;
