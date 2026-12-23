import { useState } from 'react';
import { IconButton, Menu, MenuItem } from '@mui/material';
import { Icon } from './Icon';

/** Stavka menija: [naziv, ikonica, akcija, opasna?]; false se preskače */
export type MenuAction = [string, string, () => void, boolean?];
type Props = { items: (MenuAction | false | null | undefined)[]; label?: string };
/** Meni sa tri tačke za red u tabeli ili karticu */
export const RowMenu = ({ items, label = 'Opcije' }: Props) => {
  const [a, setA] = useState<HTMLElement | null>(null);
  return (<>
    <IconButton aria-label={label} onClick={(e) => { e.stopPropagation(); setA(e.currentTarget); }}><Icon i="solar:menu-dots-bold" sx={{ transform: 'rotate(90deg)' }} /></IconButton>
    <Menu open={!!a} anchorEl={a} onClose={() => setA(null)} onClick={(e) => e.stopPropagation()} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { minWidth: 160 } } }}>
      {items.filter((x): x is MenuAction => !!x).map(([t, i, fn, danger]) => <MenuItem key={t} onClick={() => { setA(null); fn(); }} sx={danger ? { color: 'error.main', borderTop: 0 } : undefined}><Icon i={i} />{t}</MenuItem>)}
    </Menu>
  </>);
};
export const menuIcons = { view: 'solar:eye-bold', edit: 'solar:pen-bold', del: 'solar:trash-bin-trash-bold', copy: 'solar:copy-bold' };
