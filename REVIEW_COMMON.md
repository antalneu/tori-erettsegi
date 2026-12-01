# Közös utasítás az ellenőrző ügynököknek

Projekt: /home/claude/tort – magyar, középszintű történelem érettségi tanulóoldal (egyfájlos SPA). Minden szöveg magyar.
- Felépítés: `src/app.js` (alkalmazás), `src/styles.css`, `src/index.html` (sablon), `src/data/*.json` (tartalom; séma: SCHEMA.md), `src/maps/*.svg`, `src/img/feladat/*.webp` (hivatalos feladatlap-kivágások), `pdf/` (hivatalos feladatlapok `_fl`, javítási útmutatók `_ut`, `kovetelmeny_2024.pdf`).
- Build: `python3 scripts/build.py` → `dist/site/index.html`. Ellenőrzés: `python3 scripts/validate.py` (adat), `python3 scripts/smoke.py [--shots]` (böngésző, 320/390/1280 px, világos/sötét; képek: work/shots/).
- Helyi kiszolgálás saját teszthez: `cd dist/site && python3 -m http.server 8765` (háttérben), Playwright Pythonból: `chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])`.
- Tényellenőrzés: en.wikipedia/britannica WebFetch-csel elérhető, a hu.wikipedia többnyire nem. A hivatalos anyagok (követelmény, útmutatók) mindennél erősebbek.

Szabályok:
1. Csak a rád bízott fájlokat módosítsd. Közös JSON-fájlt (fogalomtar, szemelyek, idovonal) csak célzott Python-szkripttel módosíts, amely betölt → az adott id-ket javítja → azonnal visszaír (ne tartsd nyitva, ne írd felül más módosításait).
2. Minden javítás legyen minimális és indokolt; tényjavításnál a forrást írd a megfelelő `forras`/`forrasok` mezőbe. Amit nem tudsz ellenőrizni és gyanús, inkább vedd ki/fogalmazd óvatosabban, mint hogy hibás maradjon.
3. Takarékosan dolgozz (a használati keret szűkös): mintavételezz okosan, a kereséseket párhuzamosítsd, ne olvasd be feleslegesen a teljes PDF-eket.
4. A végén futtasd: `python3 scripts/validate.py` (0 hiba kell) és ha kódot/CSS-t módosítottál, `python3 scripts/build.py && python3 scripts/smoke.py` (0 hiba kell).
5. Jelentés (magyarul, tömören): mit néztél meg (mintanagyság), mit találtál (súlyosság szerint), mit javítottál (fájl + id), mit NEM javítottál és miért.
