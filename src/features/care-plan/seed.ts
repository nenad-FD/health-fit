import type { Product } from '@/types';

const R = (id: string, name: string, type: string, when: string[], note = ''): Product => ({ id, name, type, use: 'Prema uputstvu na pakovanju', when, length: '', note });
export const products: Product[] = [R('r1', 'Limphosan', 'Preparat', ['Pre jela']), R('r2', 'Čaj broj 6', 'Čaj', ['Ujutru', 'Uveče']), R('r3', 'Magnezijum citrat', 'Suplement', ['Pred spavanje']), R('r4', 'Vitamin D3', 'Suplement', ['Uz jelo']), R('r5', 'Čaj od koprive', 'Čaj', ['Pre podne'])];
