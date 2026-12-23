import { Card, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export const Intro = ({ r, children }: { r: { name: string; desc: string }; children?: ReactNode }) => <Card sx={(t) => ({ p: { xs: 2.5, sm: 4 }, mb: 3, borderTop: '6px solid', borderTopColor: t.palette.primary.main })}><Typography variant="h4" component="h1">{r.name || 'Upitnik'}</Typography>{r.desc && <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1, whiteSpace: 'pre-wrap' }}>{r.desc}</Typography>}{children}</Card>;
