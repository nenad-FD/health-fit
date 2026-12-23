import { ago } from '@/shared/lib/date';
import type { Client, ClientStatus } from '@/types';

const C = (id: string, first: string, last: string, sex: Client['sex'], dob: string, height: number, goal: string, status: ClientStatus, programId: string, extra: Partial<Client> = {}): Client => ({ id, first, last, sex, dob, height, goal, status, programIds: programId ? [programId] : [], email: `${first}.${last}@example.com`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj'), phone: '060 555 ' + String(100 + +id.slice(1) * 37).padStart(4, '0'), allergies: [], conditions: '', note: '', createdAt: ago(160), ...extra });
export const clients: Client[] = [
  C('c1', 'Jelena', 'Marković', 'F', '1989-04-12', 168, 'Mršavljenje', 'active', 'p1', { allergies: ['Orašasti plodovi'], conditions: 'Hipotireoza, pod terapijom', note: 'Radi u smenama, obroke nosi na posao.', swapped: ['g4'] }),
  C('c2', 'Nikola', 'Petrović', 'M', '1992-09-30', 184, 'Dobijanje mase', 'active', 'p4'),
  C('c3', 'Milica', 'Jovanović', 'F', '1978-01-22', 163, 'Zdravstveni razlozi', 'active', 'p3', { conditions: 'Insulinska rezistencija' }),
  C('c4', 'Stefan', 'Ilić', 'M', '1985-06-05', 179, 'Mršavljenje', 'paused', 'p2', { allergies: ['Laktoza'] }),
  C('c5', 'Ana', 'Đorđević', 'F', '1996-11-17', 171, 'Sportska ishrana', 'active', 'p4'),
  C('c6', 'Dragan', 'Stojanović', 'M', '1970-03-08', 176, 'Zdravstveni razlozi', 'active', 'p3', { conditions: 'Povišen krvni pritisak' }),
  C('c7', 'Ivana', 'Nikolić', 'F', '1983-07-26', 166, 'Održavanje', 'done', 'p2'),
  C('c8', 'Marko', 'Pavlović', 'M', '1999-12-02', 181, 'Mršavljenje', 'active', 'p2'),
  C('c9', 'Tamara', 'Kostić', 'F', '1991-02-14', 170, 'Mršavljenje', 'active', '', { createdAt: ago(2) }),
];
