import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { Icon } from './Icon';

type Props = { icon?: string; title: string; text?: string; action?: ReactNode };
export const Empty = ({ icon = 'solar:clipboard-list-bold-duotone', title, text, action }: Props) => (
  <Stack sx={{ alignItems: 'center', textAlign: 'center', py: 8, px: 3, m: 3, borderRadius: 2, bgcolor: 'background.neutral' }}>
    <Icon i={icon} size={64} sx={{ color: 'text.disabled', mb: 2 }} /><Typography variant="h6">{title}</Typography>
    {text && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 380 }}>{text}</Typography>}
    {action && <Box sx={{ mt: 3 }}>{action}</Box>}
  </Stack>
);
