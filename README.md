# Health & Fit: prototip

React 19, TypeScript (strict), MUI 7, MUI X (grafikon, datumi), TipTap 3, Vite.

    npm install
    npm run dev        # http://localhost:5173
    npm run typecheck  # provera tipova
    npm run build      # provera tipova + gotova verzija u dist/, za Vercel

Na Vercelu: Framework „Vite“, Build Command `npm run build`, Output `dist`.

Podaci se za sada čuvaju u pregledaču (localStorage), kroz `src/shared/store` i `src/app/data`.
Kad dođe bekend, menja se samo taj deo.

## Struktura

Kod je podeljen po featureima. Import `@/…` znači `src/…`.

    src/
      main.tsx              ulazna tačka
      app/                  App (tema, provideri), rute admina, layout (meni, zaglavlje, uloge),
                            data/ (početni podaci i migracija sačuvanih podataka)
      features/<feature>/   components/, hooks/, lib/ (logika bez React-a), constants.ts,
                            seed.ts (primer podaci), index.ts (javni API featurea)
      shared/               ui/ (komponente za više featurea), lib/ (format, tekst, datumi, fajlovi),
                            store/ (podaci i ruter), hooks/, theme/, config/ (prekidači modula)
      types/                tipovi koji se koriste na više mesta (Client, Checkup, MealPlan, Recipe…)

| Feature | Sadržaj |
| --- | --- |
| `clients`, `admins` | Klijenti i administratori |
| `checkups` | Pregledi: unos, prikaz, istorija, grafikon napretka |
| `care-plan` | Plan sa pregleda (programi, preparati) i lista preparata |
| `programs` | Programi i editor dokumenta (TipTap) |
| `nutrition` | Lista namirnica sa uređaja, uvoz izveštaja |
| `meal-plans` | Planovi ishrane: biblioteka, builder, dodela klijentu |
| `recipes` | Recepti: biblioteka, stranica recepta, prilagođavanje klijentu |
| `questionnaires` | Upitnici: builder, slanje, odgovori, popunjavanje |
| `portal` | Klijentski prostor |
| `goods` | Prirodni proizvodi (trenutno isključeno) |

Pravila: feature drugom featureu pristupa samo preko njegovog `index.ts` (osim `seed.ts`),
`shared` ne zavisi ni od `features` ni od `app`, a tipovi koji se koriste u više featurea idu u `src/types`.
`scripts/icons.mjs` pre pokretanja izdvaja korišćene ikonice u `src/shared/icons/icons.gen.ts`.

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

- Isključen je prekidačem `GOODS = false` u `src/shared/config/features.ts`.
- Kad je isključen, nema ga u meniju, rute `#proizvodi` i `#portal-dom` se ne otvaraju,
  a proizvodi se ne nude i ne prikazuju u planu sa pregleda.
- Podaci (katalog i proizvodi već dodati na preglede) ostaju sačuvani.
- Za ponovno uključivanje: stavite `GOODS = true`.
