import { Box, ButtonBase, Card, Stack, Typography } from '@mui/material';
import { Icon, Label } from '@/shared/ui';
import { Pack } from './Pack';
import { Partner } from './Partner';
import type { ReactNode } from 'react';
import type { Good } from '@/types';

export function GoodCard({ g, onClick, menu, allergy, used }: { g: Good; onClick: () => void; menu?: ReactNode; allergy?: string; used?: boolean }) {
  return <Card sx={{ display: 'flex', flexDirection: 'column' }}><ButtonBase onClick={onClick} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', flexGrow: 1, justifyContent: 'flex-start' }}><Pack g={g} h={170} />
    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}><Typography variant="subtitle1" component="h3" sx={{ lineHeight: 1.35, pr: menu ? 3 : 0 }}>{g.name}</Typography><Typography variant="body2" sx={{ color: 'text.secondary' }}>{g.brand}</Typography>
      {g.replaces && <Stack direction="row" sx={{ gap: 0.75, mt: 1.5, alignItems: 'center', typography: 'body2' }}><Icon i="ph:arrows-left-right-duotone" size={18} sx={{ color: 'primary.main' }} />Umesto: {g.replaces.toLowerCase()}</Stack>}
      <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap', mt: 'auto', pt: 2 }}>{allergy && <Label color="error"><Icon i="solar:danger-triangle-bold" size={15} />Alergija</Label>}{used && <Label color="success"><Icon i="solar:check-circle-bold" size={15} />Koristim</Label>}{g.partner && <Partner />}{g.tags.slice(0, 2).map((x) => <Label key={x}>{x}</Label>)}</Stack></Box></ButtonBase>
    {menu && <Box sx={{ position: 'absolute', right: 6, top: 178 }}>{menu}</Box>}</Card>;
}
