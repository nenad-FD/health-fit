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
| `src/goods.jsx`, `src/goods-data.js` | Prirodni proizvodi i „Moj dom“ |
| `scripts/icons.mjs` | Izdvaja korišćene ikonice pre pokretanja |
