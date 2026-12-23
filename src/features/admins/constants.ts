import type { AdminStatus, StatusMap } from '@/types';

export const ADMIN_STATUS: StatusMap<AdminStatus> = { active: ['Aktivan', 'success'], blocked: ['Blokiran', 'error'] };
