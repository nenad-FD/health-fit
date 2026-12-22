// Upitnici: šabloni (forms) i upitnici poslati klijentima sa odgovorima (responses)
import dayjs from 'dayjs';

// Vrste pitanja: [naziv, ikonica]
export const QTYPES = {
  short: ['Kratak odgovor', 'ph:text-aa-duotone'], long: ['Duži odgovor', 'ph:text-align-left-duotone'], number: ['Broj', 'ph:hash-duotone'],
  choice: ['Jedan izbor', 'ph:radio-button-duotone'], multi: ['Više izbora', 'ph:check-square-duotone'], scale: ['Skala od 1 do 5', 'ph:gauge-duotone'], section: ['Naslov odeljka', 'ph:text-h-duotone'],
};
export const RESP_STATUS = { sent: ['Čeka odgovor', 'warning'], progress: ['Popunjava se', 'info'], done: ['Popunjen', 'success'] };
export const newQuestion = (type, id) => ({ id, type, label: '', hint: '', required: false, ...(type === 'choice' || type === 'multi' ? { options: ['', ''] } : {}), ...(type === 'scale' ? { min: 'Veoma loše', max: 'Odlično' } : {}), ...(type === 'number' ? { unit: '' } : {}) });
export const asked = (qs) => qs.filter((q) => q.type !== 'section');
export const answered = (q, a) => { const v = a?.[q.id]; return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''; };
export const missing = (qs, a) => asked(qs).filter((q) => q.required && !answered(q, a));

const Q = (id, type, label, x = {}) => ({ ...newQuestion(type, id), label, ...x });
const S = (id, label, hint = '') => ({ id, type: 'section', label, hint });
const first = [
  S('s1', 'Osnovni podaci'),
  Q('q1', 'number', 'Godine', { unit: 'god', required: true }), Q('q2', 'number', 'Visina', { unit: 'cm', required: true }), Q('q3', 'number', 'Težina', { unit: 'kg', required: true }),
  Q('q4', 'choice', 'Koja ste krvna grupa?', { options: ['0+', '0−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'Ne znam'] }),
  S('s2', 'Zdravlje i kako se osećate'),
  Q('q5', 'long', 'Zdravstvene tegobe?', { required: true }), Q('q6', 'long', 'Kako biste Vi opisali vaše trenutno stanje?'), Q('q7', 'long', 'Kakva Vam je energija tokom dana?'), Q('q8', 'long', 'Kakav Vam je san?'),
  Q('q9', 'long', 'Koliko često idete u toalet i da li primećujete neke promene sa stolicom ili mokrenjem?'),
  Q('q10', 'long', 'Da li ste tokom života imali ozbiljnijih zdravstvenih tegoba ili operacija?'), Q('q11', 'long', 'Da li imate alergije?', { hint: 'Na šta, koliko dugo i u kom obliku se javljaju.' }),
  Q('q12', 'long', 'Da li imate bilo kakve promene na koži, kosi ili noktima?'), Q('q13', 'long', 'Da li pijete neke lekove ili suplemente?', { hint: 'Napišite naziv i dozu, ako je znate.' }),
  S('s3', 'Ishrana i dnevni ritam'),
  Q('q14', 'long', 'Opišite jedan Vaš dan: šta jedete, u koliko sati, i koje su Vam stalne obaveze tokom dana.', { required: true }),
  Q('q15', 'short', 'Kada ustajete i kada ležete?'), Q('q16', 'long', 'Namirnice koje Vam smetaju?'), Q('q17', 'long', 'Namirnice koje jako volite?'), Q('q18', 'long', 'Namirnice koje nikako ne volite?'),
  Q('q19', 'short', 'Koliko vode popijete u toku dana i kada?'), Q('q20', 'long', 'Da li pijete kafu ili alkohol?', { hint: 'Ako da: koliko, kakvu i kada.' }), Q('q21', 'short', 'Da li ste pušač?', { hint: 'Ako da: koliko dugo i koliko cigareta dnevno.' }),
  S('s4', 'Za kraj'),
  Q('q22', 'short', 'Da li po Vašem mišljenju imate višak ili manjak kilograma, i koliko?'), Q('q23', 'long', 'Da li imate dodatni komentar?'),
];
const control = [
  Q('c1', 'scale', 'Kako se osećate od prošle kontrole?', { required: true }), Q('c2', 'scale', 'Kakva Vam je energija tokom dana?', { min: 'Stalno umorni', max: 'Puno energije' }),
  Q('c3', 'scale', 'Koliko ste se pridržavali plana ishrane?', { min: 'Nimalo', max: 'Potpuno', required: true }), Q('c4', 'choice', 'Kako Vam je varenje?', { options: ['Uredno', 'Usporeno', 'Ubrzano', 'Promenljivo'] }),
  Q('c5', 'multi', 'Šta Vam je bilo najteže?', { options: ['Vreme za pripremu obroka', 'Večera do 19h', 'Glad između obroka', 'Želja za slatkim', 'Obroci van kuće', 'Ništa posebno'] }),
  Q('c6', 'long', 'Šta biste voleli da promenimo u planu?'),
];
const ago = (d) => dayjs().subtract(d, 'day').format('YYYY-MM-DD');
export const forms = [
  { id: 'f1', name: 'Upitnik za prvi pregled', desc: 'Molim Vas da odgovorite što detaljnije. Odgovori mi pomažu da plan prilagodim baš Vama.', questions: first, updatedAt: ago(40) },
  { id: 'f2', name: 'Kontrolni upitnik', desc: 'Kratak upitnik pred kontrolu, da vidimo kako ste se snašli sa planom.', questions: control, updatedAt: ago(12) },
];
const filledFirst = { q1: '37', q2: '168', q3: '74,2', q4: 'A+', q5: 'Hipotireoza, pod terapijom. Često sam nadut i umoran posle ručka.', q6: 'Uglavnom dobro, ali bez energije pred kraj smene.', q7: 'Ujutru dobra, posle 15h pada.', q8: 'Kada radim noćnu smenu spavam loše, inače oko 7 sati.', q9: 'Svaki dan, ponekad zatvor kada radim noćnu smenu.', q10: 'Operacija krajnika u detinjstvu.', q11: 'Orašasti plodovi: otok usana i svrab, od detinjstva.', q12: 'Kosa mi više opada poslednjih meseci.', q13: 'Euthyrox 75 mcg ujutru natašte, vitamin D zimi.', q14: 'Ustajem u 6h, kafa i sendvič na poslu oko 9h. Ručak u menzi oko 13h, kod kuće večera oko 20h. Radim u smenama, svake druge nedelje noćna.', q15: 'Ustajem u 6h, ležem oko 23h', q16: 'Pasulj i kupus me naduju.', q17: 'Riba, ovsena kaša, bobičasto voće.', q18: 'Iznutrice i plavi sir.', q19: 'Oko 1,5 l, najviše popodne.', q20: 'Dve kafe dnevno (espresso), alkohol retko.', q21: 'Ne', q22: 'Oko 8 kg viška.', q23: '' };
export const responses = [
  { id: 'o1', formId: 'f1', clientId: 'c1', name: forms[0].name, desc: forms[0].desc, questions: first, answers: filledFirst, status: 'done', sentAt: ago(82), doneAt: ago(80) },
  { id: 'o2', formId: 'f2', clientId: 'c1', name: forms[1].name, desc: forms[1].desc, questions: control, answers: {}, status: 'sent', sentAt: ago(1) },
  { id: 'o3', formId: 'f1', clientId: 'c3', name: forms[0].name, desc: forms[0].desc, questions: first, answers: { q1: '48', q2: '163' }, status: 'progress', sentAt: ago(3) },
];
