import type { ReactNode } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

type Props = { open: boolean; title: string; children?: ReactNode; action?: string; onClose: () => void; onOk: () => void };
/** Dijalog za potvrdu (podrazumevano brisanje) */
export const Confirm = ({ open, title, children, action = 'Obriši', onClose, onOk }: Props) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent sx={{ color: 'text.secondary' }}>{children}</DialogContent>
    <DialogActions><Button variant="outlined" onClick={onClose}>Otkaži</Button><Button variant="contained" color="error" onClick={() => { onOk(); onClose(); }}>{action}</Button></DialogActions>
  </Dialog>
);
