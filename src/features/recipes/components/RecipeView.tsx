import { Alert, Box, Dialog, DialogContent, DialogTitle, IconButton, Stack, Typography } from '@mui/material';
import { Icon } from '@/shared/ui';
import { RecipeMeta } from './RecipeMeta';
import { RecipeTile } from './RecipeTile';
import type { PlanRecipe } from '@/types';

export function RecipeView({ r, onClose }: { r: PlanRecipe | null; onClose: () => void }) {
  return <Dialog open={!!r} onClose={onClose} fullWidth maxWidth="sm">{r && <>
    <DialogTitle component="div" sx={{ display: 'flex', gap: 2, alignItems: 'center', pr: 1.5 }}>{!r.img && <RecipeTile r={r} s={44} />}<Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="h5" component="h2">{r.name || 'Recept bez naziva'}</Typography><RecipeMeta r={r} sx={{ mt: 0.5 }} /></Box><IconButton aria-label="Zatvori" onClick={onClose} sx={{ alignSelf: 'flex-start' }}><Icon i="solar:close-circle-bold" /></IconButton></DialogTitle>
    <DialogContent>{r.img && <Box component="img" src={r.img} alt="" sx={{ width: 1, height: 240, objectFit: 'cover', borderRadius: 2, mb: 3, display: 'block' }} />}{r.note && <Alert severity="info" icon={<Icon i="ph:info-duotone" size={22} />} sx={{ mb: 3, borderRadius: 1.5 }}>{r.note}</Alert>}
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>Sastojci</Typography>
      <Box component="ul" sx={{ m: 0, mt: 1, mb: 3, p: 0, listStyle: 'none', display: 'grid', gap: 1 }}>{r.ingredients.map((x, i) => <Stack key={i} component="li" direction="row" sx={{ gap: 1.25, alignItems: 'flex-start' }}><Icon i="solar:check-circle-bold" size={18} sx={{ color: 'primary.main', mt: '2px' }} /><Typography variant="body2">{x}</Typography></Stack>)}</Box>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>Priprema</Typography>
      <Stack component="ol" sx={{ m: 0, mt: 1, p: 0, listStyle: 'none', gap: 2, counterReset: 'k' }}>{r.steps.split('\n').filter((x) => x.trim()).map((x, i) => <Stack key={i} component="li" direction="row" sx={{ gap: 1.5 }}><Box sx={{ width: 26, height: 26, borderRadius: 26, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: 'text.primary', color: 'background.paper', fontSize: 13, fontWeight: 700 }}>{i + 1}</Box><Typography variant="body2" sx={{ pt: '3px' }}>{x}</Typography></Stack>)}</Stack>
    </DialogContent></>}
  </Dialog>;
}
