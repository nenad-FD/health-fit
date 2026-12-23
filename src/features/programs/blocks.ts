/** Red tabele obroka: [obrok, šta se jede, količina] */
export type MealRow = [string, string, string];
export type Block = { id: string; title: string; hint: string; icon: string; html: (n?: number) => string };
const A = '<p></p>';
const row = (c: string[], t = 'td') => `<tr>${c.map((x) => `<${t}><p>${x}</p></${t}>`).join('')}</tr>`;
export const table = (head: string[], rows: string[][]) => `<table><tbody>${row(head, 'th')}${rows.map((r) => row(r)).join('')}</tbody></table>`;
export const ul = (a: string[]) => `<ul>${a.map((x) => `<li><p>${x}</p></li>`).join('')}</ul>`;
export const ol = (a: string[]) => `<ol>${a.map((x) => `<li><p>${x}</p></li>`).join('')}</ol>`;
export const tasks = (a: string[]) => `<ul data-type="taskList">${a.map((x) => `<li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>${x}</p></div></li>`).join('')}</ul>`;
export const note = (tone: string, x: string) => `<div data-callout="${tone}"><p>${x}</p></div>`;
export const day = (n: number | undefined, r: MealRow[] = [['Doručak', '', ''], ['Užina', '', ''], ['Ručak', '', ''], ['Užina', '', ''], ['Večera', '', '']]) => `<h2>Dan ${n}</h2>` + table(['Obrok', 'Šta se jede', 'Količina'], r);
export const BLOCKS: Block[] = [
  { id: 'day', title: 'Dan u programu', hint: 'Tabela sa pet obroka', icon: 'solar:calendar-bold', html: (n) => day(n) + A },
  { id: 'recipe', title: 'Recept', hint: 'Sastojci i priprema', icon: 'solar:chef-hat-bold-duotone', html: () => '<h3>Naziv recepta</h3><p><strong>Sastojci</strong></p>' + ul(['Sastojak i količina', 'Sastojak i količina']) + '<p><strong>Priprema</strong></p>' + ol(['Prvi korak', 'Drugi korak']) + A },
  { id: 'foods', title: 'Dozvoljeno i izbegavati', hint: 'Dve liste namirnica', icon: 'solar:list-bold', html: () => table(['Dozvoljeno', 'Izbegavati'], [['', ''], ['', ''], ['', '']]) + A },
  { id: 'check', title: 'Dnevna lista navika', hint: 'Stavke za štikliranje', icon: 'solar:clipboard-list-bold-duotone', html: () => '<h3>Svakog dana</h3>' + tasks(['Popiti 2 litra vode', 'Šetnja 30 minuta', 'Sedam sati sna']) + A },
  { id: 'info', title: 'Napomena', hint: 'Istaknut savet', icon: 'solar:info-circle-bold', html: () => note('info', 'Upišite napomenu za klijenta.') + A },
  { id: 'warn', title: 'Upozorenje', hint: 'Alergije, lekovi, kada prekinuti', icon: 'solar:danger-triangle-bold', html: () => note('warning', 'Upišite upozorenje.') + A },
];
