import type { ClientStatus, StatusMap } from '@/types';

export const GOALS = ['Mršavljenje', 'Dobijanje mase', 'Održavanje', 'Zdravstveni razlozi', 'Sportska ishrana'];
export const CLIENT_STATUS: StatusMap<ClientStatus> = { active: ['Aktivan', 'success'], paused: ['Na pauzi', 'warning'], done: ['Završen', 'default'] };
