import { InputAdornment } from '@mui/material';
import { Icon } from './Icon';

/** slotProps za TextField pretrage: ikonica lupe i aria-label */
export const searchSlot = (label: string) => ({ htmlInput: { 'aria-label': label }, input: { startAdornment: <InputAdornment position="start"><Icon i="ri:search-line" /></InputAdornment> } });
