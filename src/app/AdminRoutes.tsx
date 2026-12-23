import { Button, Card } from '@mui/material';
import { roleOf, ROLES } from '@/app/layout/roles';
import { Admins } from '@/features/admins';
import { Products } from '@/features/care-plan';
import { CheckupForm, CheckupView } from '@/features/checkups';
import { ClientDetail, Clients } from '@/features/clients';
import { Goods } from '@/features/goods';
import { MealBuilder, MealPlans } from '@/features/meal-plans';
import { Import } from '@/features/nutrition';
import { Portal } from '@/features/portal';
import { Builder, Programs } from '@/features/programs';
import { FormBuilder, Forms, ResponseView } from '@/features/questionnaires';
import { RecipePage, Recipes } from '@/features/recipes';
import { GOODS } from '@/shared/config/features';
import { go } from '@/shared/store/router';
import { useStore } from '@/shared/store/store';
import { Empty } from '@/shared/ui';

export function Page({ route }: { route: string }) {
  const { db } = useStore(); const role = roleOf(route);
  if (role === 'super') return <Admins />;
  if (role === 'client') return <Portal route={route} />;
  if (route === 'klijenti') return <Clients />;
  if (route === 'programi') return <Programs />;
  if (route === 'ishrana') return <MealPlans />;
  if (route === 'recepti') return <Recipes />;
  if (route === 'upitnici') return <Forms />;
  if (GOODS && route === 'proizvodi') return <Goods />;
  if (route === 'preparati') return <Products />;
  const [kind, id, a, b] = route.split('-'); const client = db.clients.find((c) => c.id === id); const ck = (x: string) => db.checkups.find((k) => k.id === x && k.clientId === id);
  if (kind === 'program' && id) return <Builder key={id} id={id} />;
  if (kind === 'ishrana' && id) return <MealBuilder key={id} id={id} />;
  if (kind === 'recept' && id) return <RecipePage key={id} id={id} />;
  if (kind === 'upitnik' && id) return <FormBuilder key={id} id={id} />;
  if (kind === 'odgovori' && id) return <ResponseView id={id} />;
  if (client && kind === 'klijent') return <ClientDetail key={id} client={client} tab={['namirnice', 'ishrana', 'plan', 'upitnici', 'podaci'].includes(a) ? a : 'pregledi'} />;
  if (client && kind === 'uvoz') { const l = a === 'izmena' && db.foodLists.find((x) => x.id === b && x.clientId === id); return <Import key={route} client={client} list={l || undefined} checkup={ck(a)} />; }
  if (client && kind === 'pregled') { if (a === 'novi') return <CheckupForm key={route} client={client} />; if (a === 'izmena' && ck(b)) return <CheckupForm key={route} client={client} checkup={ck(b)} />; if (ck(a)) return <CheckupView client={client} checkup={ck(a)!} />; }
  return <Card><Empty title="Stranica nije pronađena" action={<Button variant="contained" onClick={() => go(ROLES.admin.home)}>Nazad na klijente</Button>} /></Card>;
}
