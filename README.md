# Health & Fit: prototip

React 19, MUI 7, MUI X (grafikon, datumi), TipTap 3, Vite.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # gotova verzija u dist/, za Vercel

Na Vercelu: Framework „Vite“, Build Command `npm run build`, Output `dist`.

Podaci se za sada čuvaju u pregledaču (localStorage), kroz `src/store.jsx` i `src/data.js`.
Kad dođe bekend, menja se samo taj deo.

| Fajl | Sadržaj |
| --- | --- |
| `src/theme.js` | Boje, fontovi i izgled komponenti |
| `src/layout.jsx` | Meni, zaglavlje, uloge |
| `src/people.jsx` | Klijenti i administratori |
| `src/client.jsx` | Profil klijenta, grafikon, pregledi |
| `src/checkup.jsx` | Unos i prikaz pregleda |
| `src/plan.jsx` | Plan sa kontrole, preparati |
| `src/programs.jsx`, `src/builder.jsx`, `src/doc.jsx` | Programi i editor |
| `src/nutrition.jsx`, `src/foods.js`, `src/files.js`, `src/pdf.js` | Namirnice sa uređaja, uvoz izveštaja |
| `src/meals.jsx`, `src/meals-data.js` | Planovi ishrane: biblioteka, builder, dodela klijentu |
| `src/recipes.jsx` | Recepti: biblioteka sa kategorijama i stranica recepta |
| `src/forms.jsx`, `src/forms-data.js` | Upitnici: builder, slanje, odgovori, popunjavanje kod klijenta |
| `src/goods.jsx`, `src/goods-data.js` | Prirodni proizvodi i „Moj dom“ (trenutno isključeno) |
| `src/features.js` | Prekidači za uključivanje i isključivanje modula |
| `scripts/icons.mjs` | Izdvaja korišćene ikonice pre pokretanja |

## Odluke

**Upitnici (decembar 2026).**
Admin pravi upitnike u builderu (kratak i duži odgovor, broj, jedan ili više izbora,
skala od 1 do 5, naslovi odeljaka) i šalje ih jednom ili više klijenata.

- Klijent dobija kopiju pitanja u trenutku slanja, pa izmene šablona ne menjaju već poslate upitnike.
- Klijent popunjava u svom prostoru („Upitnici“, i podsetnik na početnoj). Odgovori se čuvaju
  dok piše, a obavezna pitanja se proveravaju pri slanju.
- Statusi: čeka odgovor, popunjava se, popunjen. Admin vidi i delimične odgovore i može da vrati
  popunjen upitnik klijentu na dopunu.
- Primer „Upitnik za prvi pregled“ je upitnik nutricionistkinje; „godine, visina, težina“ su
  razdvojeni u tri brojčana pitanja, a krvna grupa je izbor.

**Planovi ishrane rade kao papirni plan (decembar 2026).**
Plan je tabela nedelje (obroci × dani) sa slobodnim tekstom, kao plan koji nutricionista
danas šalje u PDF-u, uz pravila „Svaki dan“ i recepte.

- Plan se pravi jednom u biblioteci (meni „Planovi ishrane“) i dodeljuje klijentima.
  Klijent dobija svoju kopiju, koja se može prilagoditi samo njemu, bez promene šablona.
- Recepti su zajednički za sve planove i imaju svoju stavku u meniju, sa kategorijama,
  pretragom, slikom i spiskom planova u kojima se koriste. Obrok koji pomene naziv recepta sam dobija link
  (prepoznaje i padeže, npr. „krema protiv anemije“), a link se može i ručno izabrati.
- Recept se može prilagoditi jednom klijentu (npr. maline umesto borovnica): u planu klijenta
  klik na recept → „Recept za klijenta“. Plan čuva samo izmenjena polja (naziv, sastojci, priprema,
  napomena), a original u biblioteci ostaje isti. Ostala polja i dalje prate biblioteku.
- Plan klijenta se proverava naspram njegove liste namirnica: negativne namirnice i alergije
  se prikazuju adminu kao upozorenje. Klijent upozorenja ne vidi.
- Stari jelovnik (namirnice sa uređaja po obroku i automatski predlog) je uklonjen.

**Prirodni proizvodi su isključeni za MVP (decembar 2026).**
Prva verzija izlazi bez modula „Prirodni proizvodi“ (admin katalog i klijentski „Moj dom“),
da bi MVP bio manji i brže stigao do korisnika. Modul će nam trebati kasnije, pa kod nije obrisan.

- Isključen je prekidačem `GOODS = false` u `src/features.js`.
- Kad je isključen, nema ga u meniju, rute `#proizvodi` i `#portal-dom` se ne otvaraju,
  a proizvodi se ne nude i ne prikazuju u planu sa pregleda.
- Podaci (katalog i proizvodi već dodati na preglede) ostaju sačuvani.
- Za ponovno uključivanje: stavite `GOODS = true`.
