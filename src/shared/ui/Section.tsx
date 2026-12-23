import type { ReactNode } from 'react';
import { Box, Card, Stack, Typography, type SxProps, type Theme } from '@mui/material';

type Props = { title: string; sub?: string; children?: ReactNode; sx?: SxProps<Theme>; action?: ReactNode };
/** Kartica sa naslovom, podnaslovom i akcijom desno */
export const Section = ({ title, sub, children, sx, action }: Props) => (
  <Card sx={sx}><Stack direction="row" sx={{ px: 3, pt: 3, gap: 2, justifyContent: 'space-between', alignItems: 'flex-start' }}><Box><Typography variant="h6" component="h2">{title}</Typography>{sub && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{sub}</Typography>}</Box>{action}</Stack><Box sx={{ p: 3 }}>{children}</Box></Card>
);
