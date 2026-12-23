import { Alert, Box, Stack, Typography } from '@mui/material';
import { Grid, Info, Label } from '@/shared/ui';
import { Partner, PARTNER_NOTE } from './Partner';
import type { Good } from '@/types';

export const Details = ({ g, allergy }: { g: Good; allergy?: string }) => <Stack sx={{ gap: 2.5 }}>
  {allergy && <Alert severity="error" sx={{ borderRadius: 1.5 }}>U sastavu ima nešto iz grupe na koju postoji alergija: {allergy.toLowerCase()}. Nemojte koristiti bez dogovora sa nutricionistom.</Alert>}
  {g.warn && <Alert severity="warning" sx={{ borderRadius: 1.5 }}>{g.warn}</Alert>}
  {g.desc && <Typography>{g.desc}</Typography>}
  <Grid min={200}><Info label="Umesto čega">{g.replaces}</Info><Info label="Gde se kupuje">{g.where}</Info></Grid><Info label="Sastav">{g.ingredients}</Info>
  {g.tags.length > 0 && <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>{g.tags.map((x) => <Label key={x}>{x}</Label>)}</Stack>}
  {g.partner && <Box><Partner /><Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>{PARTNER_NOTE}</Typography></Box>}</Stack>;
