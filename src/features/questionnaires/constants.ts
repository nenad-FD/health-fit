import type { QuestionType, ResponseStatus, StatusMap } from '@/types';

// Vrste pitanja: [naziv, ikonica]
export const QTYPES: Record<QuestionType, [string, string]> = {
  short: ['Kratak odgovor', 'ph:text-aa-duotone'], long: ['Duži odgovor', 'ph:text-align-left-duotone'], number: ['Broj', 'ph:hash-duotone'],
  choice: ['Jedan izbor', 'ph:radio-button-duotone'], multi: ['Više izbora', 'ph:check-square-duotone'], scale: ['Skala od 1 do 5', 'ph:gauge-duotone'], section: ['Naslov odeljka', 'ph:text-h-duotone'],
};
export const RESP_STATUS: StatusMap<ResponseStatus> = { sent: ['Čeka odgovor', 'warning'], progress: ['Popunjava se', 'info'], done: ['Popunjen', 'success'] };
