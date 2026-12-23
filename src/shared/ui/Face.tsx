import { Avatar } from '@mui/material';
import type { Person } from '@/types';

const TONES = ['primary', 'secondary', 'info', 'warning', 'error', 'success'];
/** Avatar sa inicijalima; boja zavisi od imena */
export const Face = ({ p, size = 40 }: { p: Person; size?: number }) => {
  const tone = TONES[(p.first.charCodeAt(0) * 3 + p.last.charCodeAt(0)) % 6];
  return <Avatar sx={{ width: size, height: size, fontSize: size * 0.38, fontWeight: 700, bgcolor: `${tone}.lighter`, color: `${tone}.darker` }}>{p.first[0]}{p.last[0]}</Avatar>;
};
