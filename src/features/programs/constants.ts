import type { ProgramCategory, PublishStatus, StatusMap, Tone } from '@/types';

export const PROGRAM_STATUS: StatusMap<PublishStatus> = { published: ['Objavljen', 'success'], draft: ['Nacrt', 'default'] };
export const CATEGORIES: Record<ProgramCategory, Tone> = { 'Detoks': 'warning', 'Mršavljenje': 'primary', 'Dobijanje mase': 'secondary', 'Terapijska ishrana': 'info', 'Održavanje': 'success' };
export const ICON: Record<ProgramCategory, string> = { 'Detoks': 'solar:leaf-bold-duotone', 'Mršavljenje': 'solar:scale-bold-duotone', 'Dobijanje mase': 'solar:cup-star-bold-duotone', 'Terapijska ishrana': 'solar:heart-pulse-bold-duotone', 'Održavanje': 'solar:chef-hat-bold-duotone' };
