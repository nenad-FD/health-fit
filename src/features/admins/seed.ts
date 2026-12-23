import { ago } from '@/shared/lib/date';
import type { Admin } from '@/types';

export const admins: Admin[] = [
  { id: 'a1', first: 'Maja', last: 'Savić', email: 'maja.savic@example.com', phone: '060 555 2010', title: 'Nutricionista', status: 'active', createdAt: ago(310), lastSeen: ago(0) },
  { id: 'a2', first: 'Vladimir', last: 'Tomić', email: 'vladimir.tomic@example.com', phone: '060 555 2034', title: 'Dijetetičar', status: 'active', count: 14, createdAt: ago(205), lastSeen: ago(1) },
  { id: 'a3', first: 'Sanja', last: 'Ristić', email: 'sanja.ristic@example.com', phone: '060 555 2058', title: 'Sportski nutricionista', status: 'active', count: 22, createdAt: ago(180), lastSeen: ago(4) },
  { id: 'a4', first: 'Petar', last: 'Lukić', email: 'petar.lukic@example.com', phone: '060 555 2071', title: 'Nutricionista', status: 'blocked', count: 3, createdAt: ago(96), lastSeen: ago(47) },
];
