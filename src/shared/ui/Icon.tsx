import { Box, type SxProps, type Theme } from '@mui/material';
import icons from '@/shared/icons/icons.gen';

type Props = { i: string; size?: number; sx?: SxProps<Theme> };
/** Iconify ikonica iz generisanog skupa (scripts/icons.mjs) */
export const Icon = ({ i, size = 20, sx }: Props) => <Box component="svg" aria-hidden viewBox="0 0 24 24" sx={{ width: size, height: size, flexShrink: 0, display: 'block', ...(sx as object) }} dangerouslySetInnerHTML={{ __html: icons[i] }} />;
