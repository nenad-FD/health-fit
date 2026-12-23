import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

export const Info = ({ label, children }: { label: string; children?: ReactNode }) => <Box sx={{ minWidth: 0 }}><Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{label}</Typography><Typography variant="body2" component="div" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{children || '–'}</Typography></Box>;
