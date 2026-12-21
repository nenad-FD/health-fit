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
| `src/nutrition.jsx`, `src/foods.js`, `src/files.js`, `src/pdf.js` | Namirnice, ishrana, uvoz izveštaja |
| `src/goods.jsx`, `src/goods-data.js` | Prirodni proizvodi i „Moj dom“ (trenutno isključeno) |
| `src/features.js` | Prekidači za uključivanje i isključivanje modula |
| `scripts/icons.mjs` | Izdvaja korišćene ikonice pre pokretanja |

## Odluke

**Prirodni proizvodi su isključeni za MVP (decembar 2026).**
Prva verzija izlazi bez modula „Prirodni proizvodi“ (admin katalog i klijentski „Moj dom“),
da bi MVP bio manji i brže stigao do korisnika. Modul će nam trebati kasnije, pa kod nije obrisan.

- Isključen je prekidačem `GOODS = false` u `src/features.js`.
- Kad je isključen, nema ga u meniju, rute `#proizvodi` i `#portal-dom` se ne otvaraju,
  a proizvodi se ne nude i ne prikazuju u planu sa pregleda.
- Podaci (katalog i proizvodi već dodati na preglede) ostaju sačuvani.
- Za ponovno uključivanje: stavite `GOODS = true`.
