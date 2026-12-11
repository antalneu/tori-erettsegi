/* Történelem középszintű érettségi – tanulóoldal (vanilla JS, hash-útválasztás) */
(function () {
'use strict';

/* ============ Adatok ============ */
/* A lap egy kis „core” adatot kap beágyazva (app-data); a többi rész külön fájlban van, és az ERS.data tölti be,
   amikor egy nézetnek kell (tanulás: indításkor; feladatmegoldások, szóbeli tételek, térképek: első használatkor).
   Az egyfájlos, internet nélküli változatban minden darab a lapba van ágyazva, ugyanígy töltődik. */
function fatal(msg) {
  const m = document.getElementById('main');
  m.removeAttribute('aria-busy');
  m.innerHTML = '<h1>Hiba</h1><p>' + msg + '</p><p><button type="button" class="btn" onclick="location.reload()">Újratöltés</button></p>';
}
let D0;
try {
  D0 = JSON.parse(document.getElementById('app-data').textContent);
} catch (e) {
  fatal('Az oldal adatai nem tölthetők be. Frissítsd az oldalt.');
  return;
}
if (!window.ERS || !ERS.data) { fatal('Az oldal közös modulja (ERS) hiányzik. Frissítsd az oldalt.'); return; }
/* Darab beolvasztása: a feladat- és tételobjektumok ugyanazok maradnak (T, TASKS, MAPS ezekre mutat), csak kiegészülnek. */
function mergeChunk(name, obj) {
  if (name === 'tanulas') Object.assign(D0, obj);
  else if (name === 'feladatok') D0.feladatok.forEach(t => { if (obj[t.id]) Object.assign(t, obj[t.id]); });
  else if (name === 'szobeli') (D0.szobeli.tetelek || []).forEach(t => { if (obj[t.id]) Object.assign(t, obj[t.id]); });
  else if (name.startsWith('map-')) { const m = (D0.terkepek || []).find(x => x.id === name.slice(4)); if (m) m.svg_tartalom = obj; }
}
ERS.data.init(mergeChunk);
document.getElementById('main').setAttribute('aria-busy', 'true');
ERS.data.need(['tanulas']).then(() => boot(D0), (e) => {
  fatal(location.protocol === 'file:' ? 'A tananyag külön fájlban van, ami fájlként megnyitva nem tölthető be. Használd az egyfájlos, internet nélküli változatot (tori-erettsegi-offline.html).'
    : 'A tananyag nem töltődött be (' + esc(e && e.message || 'hálózati hiba') + '). Ellenőrizd az internetkapcsolatot, majd töltsd újra az oldalt.');
});

/* Darab-igény a nézetekben: ha egy nézetnek még be nem töltött rész kell, NeedData kivétel → a render() betölti, majd újrarajzol. */
function NeedData(names) { this.names = names; }
function requireData(names) {
  const miss = names.filter(n => !ERS.data.has(n));
  if (miss.length) throw new NeedData(miss);
}
const mapChunks = (ids) => ids.filter(id => id).map(id => 'map-' + id);

function boot(D) {
document.getElementById('main').removeAttribute('aria-busy');
const IMGS = window.__IMGS || null;           // offline változat: beágyazott képek
const imgSrc = (s) => (IMGS && IMGS[s]) || s;
const LESSONS = D.leckek;                     // tömb, sorrend szerint
const dict = (arr) => Object.assign(Object.create(null), Object.fromEntries(arr));   // nincs prototípus: #/…/constructor nem találat
const L = dict(LESSONS.map(l => [l.id, l]));
const TK = dict(D.tematika.temakorok.map(t => [t.id, t]));
const TASKS = D.feladatok.slice().sort((a, b) => b.rend - a.rend || a.sorszam - b.sorszam);   // hivatalos feladatok (index + megoldás), a legújabb feladatsor elöl
const T = dict(TASKS.map(t => [t.id, t]));
const SETS = D.feladatsorok.slice().sort((a, b) => b.rend - a.rend);   // 2026 ősz → 2020 tavasz
const OLD_SET = (s) => parseInt(s.sor, 10) < 24;   // 2023-ig: a korábbi követelményre készült (kidolgozott megoldás itt is van)
// A 2020–2023-as sorokból kivettük azokat a feladatokat, amelyek témája 2024 óta nem középszintű követelmény (scripts/kihagyott-feladatok.json).
// Próbaérettséginek csak a teljes (16 feladatos) sor jó, különben nem jön ki a 100 pont és sérülhet az esszéválasztás szabálya.
const FULL_SET = (s) => TASKS.filter(t => t.sor === s.sor).length === 16;
const PROBA_SETS = SETS.filter(FULL_SET);
const KIHAGYOTT_N = SETS.length * 16 - TASKS.length;
const MAPS = dict((D.terkepek || []).map(m => [m.id, m]));
const STEP_NAMES = ['Áttekintés', 'Fogalmak', 'Módszer', 'Kidolgozott példák', 'Gyakori hibák', 'Összefoglalás', 'Önellenőrzés'];
const STEP_SLUGS = ['attekintes', 'fogalmak', 'modszer', 'peldak', 'hibak', 'osszefoglalas', 'onellenorzes'];
const TEMA_NEV = { politika: 'Politika, állam', gazdasag: 'Gazdaság', tarsadalom: 'Társadalom, életmód', 'vallas-kultura': 'Vallás, kultúra', haboru: 'Háború', nemzetkozi: 'Nemzetközi kapcsolatok' };
const TIPUS_NEV = { forras: 'Forráselemzés', terkep: 'Térkép', tablazat: 'Táblázat, diagram', kep: 'Képelemzés', rovid: 'Rövid válasz', komplex: 'Komplex forráselemzés', kifejtos: 'Kifejtős', 'kifejtos-rovid': 'Rövid esszé', 'kifejtos-hosszu': 'Hosszú esszé' };

/* ============ Segédfüggvények ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[‐-―]/g, '-');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>').replace(/==(.+?)==/g, '<mark class="hl hl-km">$1</mark>');
function md(s) {
  if (!s) return '';
  if (Array.isArray(s)) s = s.join('\n\n');
  return String(s).split(/\n\s*\n/).map(block => {
    const lines = block.split('\n');
    if (lines.every(l => /^\s*[-•]\s+/.test(l))) return '<ul>' + lines.map(l => '<li>' + inline(l.replace(/^\s*[-•]\s+/, '')) + '</li>').join('') + '</ul>';
    if (lines.every(l => /^\s*\d+[.)]\s+/.test(l))) return '<ol>' + lines.map(l => '<li>' + inline(l.replace(/^\s*\d+[.)]\s+/, '')) + '</li>').join('') + '</ol>';
    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  }).join('');
}
const list = (arr, cls = '') => arr && arr.length ? `<ul class="${cls}">${arr.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : '';
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((b - a) / 86400000);
const fmtDate = (d) => d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });
/* Ikonok: egységes, vonalas SVG-készlet (24×24, 1.6 vonalvastagság). Az EMO() a régi emoji-kódokat ikonra fordítja. */
var SVGP = {
  home: '<path d="M3.5 10.2 12 3.5l8.5 6.7"/><path d="M5.5 8.8V20.5h13V8.8"/><path d="M10 20.5v-5.5h4v5.5"/>',
  book: '<path d="M2.5 5h6A3.5 3.5 0 0 1 12 8.5v12a2.8 2.8 0 0 0-2.8-2.8H2.5z"/><path d="M21.5 5h-6A3.5 3.5 0 0 0 12 8.5v12a2.8 2.8 0 0 1 2.8-2.8h6.7z"/>',
  pencil: '<path d="M16.2 4.3a2.2 2.2 0 0 1 3.1 3.1L8 18.7l-4.2 1.1L4.9 15.6z"/><path d="m14.5 6 3.1 3.1"/>',
  exam: '<path d="M14 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9z"/><path d="M14 3.5V9h5.5"/><path d="M8.5 13h7M8.5 16.5h4.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  person: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  glossary: '<path d="M5 18.5V5.5A2.5 2.5 0 0 1 7.5 3H19v14H7.5A2.5 2.5 0 0 0 5 19.5 2.5 2.5 0 0 0 7.5 22H19v-5"/><path d="M9 7.5h6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chart: '<path d="M3.5 3.5v17h17"/><path d="m7.5 14.5 3.5-3.5 3 3 5.5-5.5"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.6 2.6 4.9-5.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  type: '<path d="M4.5 7V5h15v2M9 19.5h6M12 5v14.5"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2 2M9.5 2.5h5"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z"/>',
  auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 8.5h16M4 15.5h16"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5z"/>',
  printer: '<path d="M7 8.5V3.5h10v5"/><rect x="3.5" y="8.5" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  alert: '<path d="M10.3 4.3 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
  bookmark: '<path d="M6.5 3.5h11v17L12 16.8l-5.5 3.7z"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.3.8 2.4h6c0-1.1.2-1.8.8-2.4A6 6 0 0 0 12 3z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  quote: '<path d="M6.5 7.5h4v4c0 3-1.4 4.8-4 5.5M14 7.5h4v4c0 3-1.4 4.8-4 5.5"/>',
  map: '<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
  file: '<path d="M14 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9z"/><path d="M14 3.5V9h5.5"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.9 12.1 8.6-8.6M16.5 6.5l2.5 2.5M14 9l2 2"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.4M12 16.8h.01"/>',
  layers: '<path d="m12 3.5 8.5 4.7-8.5 4.7-8.5-4.7z"/><path d="m3.5 12.5 8.5 4.7 8.5-4.7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  tick: '<path d="m5.5 12.5 4.2 4.2 8.8-9.4"/>',
  cross: '<path d="M7 7l10 10M17 7 7 17"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 18 5-5 3.5 3.5 2.5-2.5 4 4"/>'
};
function SV(name, cls) { return SVGP[name] ? '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + SVGP[name] + '</svg>' : ''; }
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function announce(msg) { const a = $('#live'); a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 30); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const lessonLink = (id, step) => L[id] ? `<a href="#/tananyag/${id}${step ? '/' + step : ''}">${esc(L[id].cim)}</a>` : '';
const tkName = (id) => TK[id] ? `${TK[id].sorszam}. ${TK[id].cim}` : '';

/* ============ Tárolás (localStorage, egységes előtag) ============ */
const PREFIX = 'tortkozep.v1.';
const KEYS = ['lessons', 'quick', 'tasks', 'official', 'leitner', 'diag', 'plan', 'settings', 'evszam', 'checklists', 'quiz', 'essays', 'proba', 'oral', 'szim', 'rate'];
let storageOK = true;
try { const k = PREFIX + '__test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (e) { storageOK = false; }
const mem = {};
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const VALID = {
  lessons: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && (v.steps == null || (Array.isArray(v.steps) && v.steps.every(x => Number.isInteger(x) && x >= 0 && x <= 6) && new Set(v.steps).size === v.steps.length)) && (v.last == null || typeof v.last === 'number') && (v.ch == null || (Array.isArray(v.ch) && v.ch.length <= 30 && v.ch.every(x => typeof x === 'string' && /^[a-z]{2,20}$/.test(x))))),
  quick: (o) => isObj(o) && Object.values(o).every(v => v === 'ok' || v === 'bad'),
  tasks: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && (v.answer == null || typeof v.answer === 'string')),
  official: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && (v.status == null || v.status === 'ok' || v.status === 'bad') && (v.score == null || (typeof v.score === 'number' && isFinite(v.score)))),
  leitner: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && Number.isInteger(v.box) && v.box >= 1 && v.box <= 5 && typeof v.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.due)),
  diag: (o) => isObj(o) && Object.values(o).every(v => Array.isArray(v) && v.every(x => typeof x === 'string')),
  plan: (o) => isObj(o) && (o.start == null || (typeof o.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.start))),
  settings: (o) => isObj(o) && (o.theme == null || ['auto', 'light', 'dark'].includes(o.theme))
    && (o.dailyMin == null || (typeof o.dailyMin === 'number' && isFinite(o.dailyMin) && o.dailyMin >= 5 && o.dailyMin <= 600))
    && (o.weekGoal == null || (Number.isInteger(o.weekGoal) && o.weekGoal >= 1 && o.weekGoal <= 7))
    && (o.weakTk == null || typeof o.weakTk === 'string') && (o.onboarded == null || typeof o.onboarded === 'boolean')
    && (o.days == null || (Array.isArray(o.days) && o.days.length <= 400 && o.days.every(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))))
    && (o.today == null || (isObj(o.today) && typeof o.today.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.today.date) && Number.isInteger(o.today.idx) && o.today.idx >= 0 && (o.today.done == null || typeof o.today.done === 'boolean')
      && Array.isArray(o.today.items) && o.today.items.length <= 10 && o.today.items.every(i => isObj(i) && typeof i.href === 'string' && i.href.startsWith('#/') && typeof i.label === 'string'))),
  evszam: (o) => isObj(o) && Object.values(o).every(v => typeof v === 'number' && isFinite(v)),
  essays: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && (v.text == null || typeof v.text === 'string') && (v.total == null || (typeof v.total === 'number' && isFinite(v.total))) && (v.scores == null || (isObj(v.scores) && Object.values(v.scores).every(x => Number.isInteger(x) && x >= 0)))),
  proba: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && (v.start == null || (typeof v.start === 'number' && isFinite(v.start))) && (v.result == null || (typeof v.result === 'number' && isFinite(v.result)))
    && (v.finished == null || (typeof v.finished === 'number' && isFinite(v.finished))) && (v.choice == null || (Array.isArray(v.choice) && v.choice.length === 2 && v.choice.every(Number.isInteger)))
    && (v.scores == null || (isObj(v.scores) && Object.values(v.scores).every(x => typeof x === 'number' && isFinite(x))))),
  oral: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && Number.isInteger(v.best) && Number.isInteger(v.max)),
  szim: (o) => { const num = (x) => typeof x === 'number' && isFinite(x), tid = (x) => typeof x === 'string' && /^[a-z]\d{1,2}$/.test(x);
    return isObj(o) && (o.pool == null || ['mind', 'egyetemes', 'magyar'].includes(o.pool)) && (o.len == null || o.len === 10 || o.len === 30)
      && (o.hist == null || (Array.isArray(o.hist) && o.hist.length <= 100 && o.hist.every(h => isObj(h) && tid(h.id) && num(h.ts) && Number.isInteger(h.max) && h.max >= 0 && h.max <= 20 && Number.isInteger(h.pont) && h.pont >= 0 && h.pont <= h.max && (h.ans == null || (num(h.ans) && h.ans >= 0)))))
      && (o.cur == null || (isObj(o.cur) && tid(o.cur.id) && ['prep', 'answer', 'eval'].includes(o.cur.phase) && num(o.cur.ps) && Number.isInteger(o.cur.pl) && o.cur.pl >= 1 && o.cur.pl <= 60
        && (o.cur.map == null || (typeof o.cur.map === 'string' && /^[a-z0-9-]{1,60}$/.test(o.cur.map))) && (o.cur.as == null || num(o.cur.as)) && (o.cur.ae == null || num(o.cur.ae))
        && (o.cur.notes == null || (typeof o.cur.notes === 'string' && o.cur.notes.length <= 20000)) && (o.cur.chk == null || (Array.isArray(o.cur.chk) && o.cur.chk.length <= 20 && o.cur.chk.every(x => Number.isInteger(x) && x >= 0 && x < 20))))); },
  quiz: (o) => isObj(o) && Object.values(o).every(v => v === 'ok' || v === 'bad'),
  rate: (o) => isObj(o) && Object.values(o).every(v => isObj(v) && ['ok', 'mid', 'no'].includes(v.v) && typeof v.ts === 'number' && isFinite(v.ts)),
  checklists: (o) => isObj(o) && Object.values(o).every(v => Array.isArray(v) && v.every(x => Number.isInteger(x))),
};
let storageWarned = [];
function load(key) {
  if (!storageOK) return mem[key] || {};
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return {};
    const v = JSON.parse(raw);
    if (!VALID[key](v)) throw new Error('forma');
    return v;
  } catch (e) {
    storageWarned.push(key);
    try { localStorage.setItem(PREFIX + key + '.hibas', localStorage.getItem(PREFIX + key) || ''); localStorage.removeItem(PREFIX + key); } catch (_) {}
    return {};
  }
}
const ACTIVITY = ['lessons', 'quick', 'tasks', 'official', 'leitner', 'quiz', 'evszam', 'essays', 'proba', 'oral', 'szim', 'rate'];
function save(key, val) {
  S[key] = val;
  if (ACTIVITY.includes(key) && S.settings) { const d = isoDay(today()); const days = Array.isArray(S.settings.days) ? S.settings.days : []; if (!days.includes(d)) { S.settings = Object.assign({}, S.settings, { days: days.concat(d).slice(-120) }); try { if (storageOK) localStorage.setItem(PREFIX + 'settings', JSON.stringify(S.settings)); } catch (e) {} } }
  if (!storageOK) { mem[key] = val; return; }
  try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); ERS.touch('t'); }
  catch (e) { storageOK = false; mem[key] = val; showStorageBanner(); }
}
const S = {}; KEYS.forEach(k => { S[k] = load(k); });
/* régi „leckeid:index” kulcsok → stabil „leckeid#id” kulcsok (egyszeri migráció) */
function migrateKeys() {
  let changed = false;
  ['quick', 'tasks'].forEach(key => {
    const src = S[key]; const out = {};
    Object.entries(src).forEach(([k, v]) => {
      const m = k.match(/^([a-z0-9-]+):(\d+)$/);
      if (m) { const l = LESSONS.find(x => x.id === m[1]); const arr = l && (l.onellenorzes || {})[key === 'quick' ? 'gyors' : 'feladatok']; const item = arr && arr[+m[2]]; if (item && item.id) { out[`${m[1]}#${item.id}`] = v; changed = true; return; } }
      out[k] = v;
    });
    if (changed) save(key, out);
  });
}
migrateKeys();
function showStorageBanner() {
  const b = $('#banner');
  if (!storageOK) { b.hidden = false; b.innerHTML = 'A böngésző nem engedi a mentést (pl. privát mód vagy tiltott sütik). A haladásod csak ennek a lapnak a bezárásáig marad meg – a <a href="#/haladas">Haladás</a> oldalon kódként elmentheted.'; }
  else if (storageWarned.length) { b.hidden = false; b.innerHTML = 'A tárolt haladás egy része hibás volt, ezért alaphelyzetbe állt (' + esc(storageWarned.join(', ')) + '). <button class="btn small" id="banner-x">Rendben</button>'; $('#banner-x').onclick = () => { b.hidden = true; storageWarned = []; }; }
  else b.hidden = true;
}

/* ============ Téma ============ */
const THEME_KEY = 'erettsegi:theme';   // a két tantárgy és a közös kezdőoldal közös témabeállítása
function applyTheme() {
  const t = S.settings.theme || 'auto';
  try { if (storageOK) localStorage.setItem(THEME_KEY, t); } catch (e) {}
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  const btn = $('#theme-btn');
  if (btn) { const lab = { auto: 'Téma: rendszer szerint', light: 'Téma: világos', dark: 'Téma: sötét' }[t]; btn.setAttribute('aria-label', lab + ' (váltás)'); btn.title = lab; btn.innerHTML = SV(t === 'dark' ? 'moon' : t === 'light' ? 'sun' : 'auto'); }
}

/* ============ Haladás-segédek ============ */
function lessonState(id) { return S.lessons[id] || { steps: [] }; }
function markStep(id, i) {
  const st = Object.assign({ steps: [] }, S.lessons[id]);
  if (!st.steps.includes(i)) st.steps = st.steps.concat(i).sort((a, b) => a - b);
  st.last = Date.now();
  save('lessons', Object.assign({}, S.lessons, { [id]: st }));
}
const lessonDone = (id) => lessonState(id).steps.length >= 7;
const lessonStarted = (id) => { const st = lessonState(id); return st.steps.length > 0 || (Array.isArray(st.ch) && st.ch.length > 0); };
const lessonPct = (id) => pct(lessonState(id).steps.length, 7);
function tasksForLesson(id) { return TASKS.filter(t => t.lecke === id || (t.leckek || []).includes(id)); }
function tasksForTk(tk) { return TASKS.filter(t => t.temakor === tk); }
function taskStats(ts) { const o = { ok: 0, bad: 0, uj: 0 }; ts.forEach(t => { const k = officialStatus(t.id); o[k] = (o[k] || 0) + 1; }); return o; }
/* a legutóbb nézett témakör (csak kényelmi funkció: ha a tároló nem érhető el, egyszerűen nincs) */
const LAST_TK = 'tortkozep.v1.utolsoTema';
function lastTk() { try { const v = localStorage.getItem(LAST_TK); return v && TK[v] ? v : ''; } catch (e) { return ''; } }
function rememberTk(v) { try { if (TK[v]) localStorage.setItem(LAST_TK, v); } catch (e) { /* nem baj */ } }
const shortIdo = (t) => t.idoszak.split(' ')[0] + ' ' + (/május/.test(t.idoszak) ? 'máj.' : 'okt.');
function officialStatus(id) { return (S.official[id] || {}).status || 'uj'; }

/* ============ Útválasztó ============ */
const routes = Object.assign(Object.create(null), {
  felmeres: viewFelmeres,
  proba: viewProba,
  '': viewHome, tananyag: viewTananyag, gyakorlas: viewGyakorlas, erettsegi: viewErettsegi, szobeli: viewSzobeli,
  idovonal: viewIdovonal, fogalomtar: viewFogalomtar, szemelyek: viewSzemelyek, terkepek: viewTerkepek,
  haladas: viewHaladas, vizsga: viewVizsga, terv: viewTerv, kereses: viewKereses, kovetelmeny: viewKovetelmeny,
});
function parseHash() {
  // oldalon belüli horgony (pl. #main) nem útvonal: kezdőlap
  let h = location.hash && !location.hash.startsWith('#/') ? '' : location.hash.replace(/^#\/?/, '');
  let q = '';
  const hi = h.indexOf('#'); if (hi >= 0) h = h.slice(0, hi);   // #/tananyag#tk-t5: oldalon belüli horgony
  const qi = h.indexOf('?'); if (qi >= 0) { q = h.slice(qi + 1); h = h.slice(0, qi); }
  let parts;
  try { parts = h.split('/').filter(Boolean).map(decodeURIComponent); } catch (e) { parts = ['__hibas']; }
  return { parts, query: new URLSearchParams(q) };
}
let firstRender = true, refocus = '', lastRouteKey = null, KSESSION = false;
function render() {
  KSESSION = false;
  const { parts, query } = parseHash();
  const name = parts[0] || '';
  const view = routes[name];
  const main = $('#main');
  window.scrollTo(0, 0);
  if (LESSON_IO) { try { LESSON_IO.disconnect(); } catch (e) {} LESSON_IO = null; }
  document.body.classList.remove('lesson-mode');
  const routeKey = parts.join('/'); if (routeKey !== lastRouteKey) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); lastRouteKey = routeKey; }
  try {
    if (!view) throw new NotFound();
    view(main, parts.slice(1), query);
  } catch (e) {
    if (e instanceof NeedData) loadThenRender(main, e.names);
    else {
      const nf = e instanceof NotFound;
      if (!nf) console.error(e);
      main.innerHTML = `<h1>${nf ? 'Ez az oldal nem található' : 'Hiba történt az oldal megjelenítésekor'}</h1><p class="lead">${nf ? `A cím (${esc(location.hash || '#/')}) hibás vagy elavult.` : 'Az adatok egy része hiányos lehet. Próbáld újra, vagy lépj egy másik oldalra.'}</p>
      <div class="row"><a class="btn primary" href="#/">Kezdőlap</a><a class="btn" href="#/tananyag">Tananyag</a><a class="btn" href="#/kereses">Keresés</a></div>`;
      document.title = 'Nem található – Töri érettségi';
    }
  }
  const top = '#/' + name, top2 = '#/' + parts.slice(0, 2).join('/');
  // az oldalsávban a kétszintű cím (pl. Ismétlés: #/gyakorlas/kartyak) pontosabb, mint a szakasz
  const has2 = top2 !== top && $$('#side-nav a').some(a => a.getAttribute('href') === top2);
  $$('.nav-list a').forEach(a => { const h = a.getAttribute('href'); (has2 ? h === top2 : (h === top || (name === '' && h === '#/'))) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('.topnav a').forEach(a => a.getAttribute('href') === top || (name === '' && a.getAttribute('href') === '#/') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('.tabbar a').forEach(a => { const h = a.getAttribute('href'); (h === top || (name === '' && h === '#/')) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const tm = $('#tab-more'); if (tm) { if (['', 'tananyag', 'gyakorlas', 'erettsegi'].includes(name)) tm.removeAttribute('aria-current'); else tm.setAttribute('aria-current', 'page'); }
  try { todayBar(main); } catch (e) { console.error(e); }
  closeDrawer();
  // fókusz: szűrőváltásnál ugyanaz a mező, különben (az első betöltést kivéve) a tartalom, ha a nézet nem tett fókuszt a saját mezőjére
  const rf = refocus && $(refocus); refocus = '';
  const ae = document.activeElement;
  if (rf) rf.focus({ preventScroll: true });
  else if (!firstRender && !(ae && ae !== main && main.contains(ae))) main.focus({ preventScroll: true });
  firstRender = false;
  // táblázatok: keskeny kijelzőn soronként kártyává alakulnak (nincs vízszintes görgetés)
  $$('.table-wrap:not(.nostack)', main).forEach(w => { const ths = $$('thead th', w).map(th => th.textContent.trim()); if (ths.length >= 3 || w.scrollWidth > w.clientWidth + 1) { w.classList.add('stack'); if (ths.length) $$('tbody tr', w).forEach(tr => [...tr.children].forEach((td, i) => { if (ths[i] && !td.hasAttribute('data-label')) td.setAttribute('data-label', ths[i]); })); } });
  const h1 = $('h1', main); if (h1) announce(h1.textContent);
  setupReveal(main);
}
function NotFound() {}
/* Betöltés közben: jelzés (aria-busy), majd ugyanarra a címre újrarajzolás; hálózati hibánál üzenet és „Újra” gomb. */
function loadThenRender(main, names) {
  const at = location.hash;
  main.setAttribute('aria-busy', 'true');
  main.innerHTML = '<div class="ers-loading" role="status"><span class="ers-spin" aria-hidden="true"></span> Betöltés…</div>';
  ERS.data.need(names).then(() => { main.removeAttribute('aria-busy'); if (location.hash === at) render(); }, (err) => {
    main.removeAttribute('aria-busy');
    if (location.hash !== at) return;
    main.innerHTML = `<h1>Ez a rész most nem tölthető be</h1><p class="lead">${navigator.onLine === false ? 'Nincs internetkapcsolat, és ez a rész még nincs elmentve a böngészőben.' : 'A szükséges adatfájl nem érkezett meg (' + esc(err && err.message || 'hálózati hiba') + ').'} A már megnyitott részek internet nélkül is működnek.</p>
      <div class="row"><button type="button" class="btn primary" id="need-retry">Újra</button><a class="btn" href="#/">Kezdőlap</a></div>`;
    $('#need-retry').addEventListener('click', () => render());
    $('#need-retry').focus();
  });
}
let REVEAL_IO = null;
function setupReveal(main) {
  if (REVEAL_IO) { try { REVEAL_IO.disconnect(); } catch (e) {} REVEAL_IO = null; }
  const els = $$('.rv', main); if (!els.length) return;
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const vh = window.innerHeight || 800;
  els.forEach(e => { if (e.getBoundingClientRect().top < vh * 0.92) e.classList.add('in'); else e.classList.add('wait'); });
  REVEAL_IO = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); en.target.classList.toggle('wait', false); REVEAL_IO.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => { if (!e.classList.contains('in')) REVEAL_IO.observe(e); });
}
const setTitle = (t) => { document.title = t + ' – Töri érettségi (közép)'; };

/* ============ v3: napi terv, elsajátítás, idő ============ */
function examDate() { return parseDay(D.vizsga.irasbeli.datum); }
const ERA = (tkId) => 'var(--era-' + ((TK[tkId] || {}).sorszam || 1) + ')';
const QUIZ = Object.create(null);  // leckeid -> kérdések
LESSONS.forEach(l => { QUIZ[l.id] = Array.isArray(l.miniquiz) ? l.miniquiz : []; });
const qkey = (lid, qid) => `${lid}#${qid}`;
const wordsOf = (x) => { const s = typeof x === 'string' ? x : JSON.stringify(x || ''); return s.split(/\s+/).length; };
function stepMinutes(l, i) {
  const parts = [[l.attekintes, l.jellemzes, l.reszletek, l.miert, l.kovetkezmenyek, l.osszefuggesek], [l.fogalmak, l.szemelyek, l.evszamok], [l.modszer], [l.peldak], [l.hibak], [l.osszefoglalas]];
  if (i === 6) { const o = l.onellenorzes || {}; return Math.max(5, Math.round((o.gyors || []).length * 0.7 + (o.feladatok || []).length * 3)); }
  const q = QUIZ[l.id].filter(x => x.lepes === i).length;
  return Math.max(2, Math.round(wordsOf(parts[i]) / 110 + q * 0.8));
}
const lessonMinutesLeft = (l) => { const s = lessonState(l.id).steps; let m = 0; for (let i = 0; i < 7; i++) if (!s.includes(i)) m += stepMinutes(l, i); return m; };
function lessonMastery(l) {
  const s = lessonState(l.id).steps.length / 7;
  const qs = QUIZ[l.id]; const qOk = qs.filter(q => S.quiz[qkey(l.id, q.id)] === 'ok').length;
  const g = ((l.onellenorzes || {}).gyors || []); const gOk = g.filter(x => S.quick[qkey(l.id, x.id)] === 'ok').length;
  const off = tasksForLesson(l.id).filter(t => officialStatus(t.id) !== 'uj'); const offOk = off.filter(t => officialStatus(t.id) === 'ok').length;
  const parts = [[s, 0.35]];
  if (qs.length) parts.push([qOk / qs.length, 0.25]);
  if (g.length) parts.push([gOk / g.length, 0.2]);
  if (off.length) parts.push([offOk / off.length, 0.2]);
  const w = parts.reduce((a, p) => a + p[1], 0);
  return parts.reduce((a, p) => a + p[0] * p[1], 0) / w;
}
const tkMastery = (tkId) => { const ls = LESSONS.filter(l => l.temakor === tkId); return ls.length ? ls.reduce((a, l) => a + lessonMastery(l), 0) / ls.length : 0; };
function masteryLabel(m, started) { if (!started && m < 0.02) return ['Még nem kezdted', '']; if (m < 0.4) return ['Kezdő', 'warn']; if (m < 0.75) return ['Halad', 'teal']; return ['Biztos', 'ok']; }
const setsForLesson = (id) => new Set(tasksForLesson(id).map(t => t.sor)).size;   // hány feladatsorban volt feladat a leckéből
const frequent = (l) => setsForLesson(l.id) >= Math.ceil(SETS.length / 2);
function nextLessonStep() {
  const started = LESSONS.filter(l => lessonStarted(l.id) && !lessonDone(l.id)).sort((a, b) => (lessonState(b.id).last || 0) - (lessonState(a.id).last || 0));
  let l = started[0];
  if (!l) { const weak = S.settings.weakTk; l = (weak && LESSONS.find(x => x.temakor === weak && !lessonDone(x.id))) || LESSONS.find(x => !lessonDone(x.id)); }
  if (!l) return null;
  const s = lessonState(l.id).steps; let step = 0; for (let i = 0; i < 7; i++) if (!s.includes(i)) { step = i; break; }
  return { l, step };
}
function studyDays() { return Array.isArray(S.settings.days) ? S.settings.days.filter(d => typeof d === 'string') : []; }
function streak() {
  const set = new Set(studyDays()); let n = 0; const d = today();
  if (!set.has(isoDay(d))) d.setDate(d.getDate() - 1);
  while (set.has(isoDay(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function buildToday() {
  const min = S.settings.dailyMin || 30;
  const items = [];
  const nx = nextLessonStep();
  if (nx) {
    let budget = Math.round(min * 0.6), steps = [];
    const st = lessonState(nx.l.id).steps;
    for (let i = nx.step; i < 7 && (steps.length === 0 || budget > 0); i++) { if (st.includes(i)) continue; steps.push(i); budget -= stepMinutes(nx.l, i); }
    items.push({ t: 'lecke', href: `#/tananyag/${nx.l.id}/${STEP_SLUGS[steps[0]]}`, label: `Lecke: ${nx.l.cim}`, sub: steps.map(i => STEP_NAMES[i]).join(', '), perc: steps.reduce((a, i) => a + stepMinutes(nx.l, i), 0), lecke: nx.l.id, steps });
  }
  const due = dueCards().length;
  const nCards = due ? Math.min(due, 20) : 10;
  items.push({ t: 'kartya', href: due ? '#/gyakorlas/kartyak?ma=1' : `#/gyakorlas/kartyak?ma=1${nx ? '&lecke=' + nx.l.id : ''}`, label: due ? `${nCards} esedékes ismétlőkártya` : '10 új kártya', sub: 'fogalmak, személyek, évszámok', perc: Math.max(3, Math.round(nCards * 0.4)) });
  let task = nx && tasksForLesson(nx.l.id).find(t => officialStatus(t.id) === 'uj' && t.resz === 'I');
  if (!task && nx) task = TASKS.find(t => t.temakor === nx.l.temakor && officialStatus(t.id) === 'uj' && t.resz === 'I');
  if (!task) task = TASKS.find(t => officialStatus(t.id) === 'bad') || TASKS.find(t => officialStatus(t.id) === 'uj');
  if (task) items.push({ t: 'feladat', href: `#/erettsegi/${task.id}`, label: `Hivatalos feladat: ${task.idoszak}, ${task.sorszam}.`, sub: task.cim || '', perc: task.resz === 'I' ? 6 : 25 });
  return items;
}
function startToday(items) { save('settings', Object.assign({}, S.settings, { today: { date: isoDay(today()), idx: 0, items: items.map(i => ({ t: i.t, href: i.href, label: i.label })) } })); location.hash = items[0].href; }
function todayState() { const t = S.settings.today; return t && t.date === isoDay(today()) && Array.isArray(t.items) && t.items.length ? t : null; }
function todayBar(main) {
  const t = todayState(); if (!t || t.done) return;
  const cur = t.items[t.idx]; if (!cur) return;
  const here = location.hash.split('?')[0];
  const pre = cur.href.split('?')[0].split('/').slice(0, 3).join('/');
  if (here !== pre && !here.startsWith(pre + '/')) return;
  const last = t.idx >= t.items.length - 1;
  const bar = document.createElement('div'); bar.className = 'today-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Mai terv');
  bar.innerHTML = `<span class="small"><b>Mai terv ${t.idx + 1}/${t.items.length}</b> · ${esc(cur.label)}</span><button class="btn small primary" id="today-next">${last ? 'Mai terv kész ✓' : 'Mai terv: következő →'}</button>`;
  main.prepend(bar);
  $('#today-next').onclick = () => {
    if (last) { save('settings', Object.assign({}, S.settings, { today: Object.assign({}, t, { done: true }) })); toast('Szép munka, a mai terv kész!'); location.hash = '#/'; }
    else { save('settings', Object.assign({}, S.settings, { today: Object.assign({}, t, { idx: t.idx + 1 }) })); location.hash = t.items[t.idx + 1].href; }
  };
}

/* ============ Ma (kezdőlap) ============ */
function greet() { const hr = new Date().getHours(); return hr >= 5 && hr < 10 ? 'Jó reggelt' : hr >= 10 && hr < 18 ? 'Szép napot' : hr >= 18 && hr < 23 ? 'Jó estét' : 'Szia'; }
const tkYears = (tkId) => { const yrs = (D.idovonal || []).filter(e => e.temakor === tkId && e.kulcs).map(e => e.ev); return yrs.length ? fmtY(Math.min(...yrs)) + '–' + fmtY(Math.max(...yrs)) : ''; };
/* Közös oldal (a tantárgyak egy címen): a build window.__SITE__-ot ad át (home, subjects); önállóan a másik tantárgy külön linken van */
const SITE = (window.__SITE__ && typeof window.__SITE__ === 'object') ? window.__SITE__ : null;
const SIBLING = { url: SITE && SITE.sibling ? SITE.sibling : 'https://claude.ai/artifact/S4AbdkHpxUq9HyJiTwNy1j', title: 'Irodalom', attrs: SITE ? '' : ' target="_blank" rel="noopener"' };
// a tantárgyváltó elemei: a közös oldalon mindhárom tantárgy (window.__SITE__.subjects), önállóan csak az irodalom és a történelem
const SUBJ_ALL = SITE && Array.isArray(SITE.subjects) && SITE.subjects.length ? SITE.subjects.filter(x => x && x.k && (x.k === 't' || x.href)) : [{ k: 'm', short: 'Irodalom', title: 'Magyar nyelv és irodalom', href: SIBLING.url }, { k: 't', short: 'Történelem' }];
if (SITE) {
  $$('a[data-sib]').forEach(a => { a.setAttribute('href', SIBLING.url); a.removeAttribute('target'); a.removeAttribute('rel'); a.innerHTML = a.innerHTML.replace(' ↗', ''); });
  // a magyaron kívüli további tantárgyak (matek) a „Másik tantárgy” sor és a lábléc linkje után
  $$('a[data-sib]').forEach(a => {
    let prev = a;
    SUBJ_ALL.filter(x => x.k !== 'm' && x.k !== 't').forEach(x => {
      const c = a.cloneNode(true); c.removeAttribute('data-sib'); c.setAttribute('data-subj', x.k); c.setAttribute('href', x.href);
      const t = c.querySelector('.dr-xt'); if (t) t.textContent = x.title; else c.textContent = x.title;
      prev.after(c); prev = c;
    });
  });
  if (SITE.home) {
    const b = $('.topbar .brand'); if (b) { b.setAttribute('href', SITE.home); b.setAttribute('aria-label', 'érettségi – minden tantárgy'); }
    $$('[data-home]').forEach(el => { el.hidden = false; el.setAttribute('href', SITE.home); });
  }
}
function eraStats(tk) { const ls = LESSONS.filter(l => l.temakor === tk.id); const d = ls.filter(l => lessonDone(l.id)).length; const m = tkMastery(tk.id); const started = ls.some(l => lessonStarted(l.id)); return { ls, d, m, started, lab: masteryLabel(m, started) }; }
const SD_CLASS = { m: 'sd alt', t: 'sd', e: 'sd e' };
const subjectSwitch = () => `<nav class="switch" aria-label="Tantárgy">${SUBJ_ALL.map(x => x.k === 't' ? `<span aria-current="page"><i class="sd" aria-hidden="true"></i>Történelem</span>` : `<a href="${esc(x.href)}"${SIBLING.attrs}><i class="${SD_CLASS[x.k] || 'sd'}" aria-hidden="true"></i>${esc(x.short || x.title)}</a>`).join('')}</nav>`;
/* hol tart a diák egy leckében: az első még végig nem olvasott fejezet (régi mentésnél a lépés) */
function lxNextT(l) { const C = lxChaptersT(l), ch = lessonState(l.id).ch || [], n = C.filter(c => ch.includes(c.id)).length; return { C, ch, n, next: C.find(c => !ch.includes(c.id)) || null }; }
function lessonHrefT(l) { const x = lxNextT(l), st = lessonState(l.id).steps; return `#/tananyag/${l.id}` + (x.n && x.next ? '/' + x.next.id : (!x.n && st.length && !lessonDone(l.id) ? '/' + STEP_SLUGS[[0, 1, 2, 3, 4, 5, 6].find(i => !st.includes(i)) ?? 0] : '')); }
const stepDots = (id) => { const x = lxNextT(L[id]); return `<span class="sr-only">${x.n} / ${x.C.length} fejezet kész</span><ol class="dots" aria-hidden="true">${x.C.map(c => `<li class="${x.n && x.next && c.id === x.next.id ? 'cur' : x.ch.includes(c.id) ? 'on' : ''}" title="${esc(c.t)}"></li>`).join('')}</ol>`; };
const stageCard = (nx, label) => { const x = lxNextT(nx.l), href = lessonHrefT(nx.l); return `<div class="stage-card"><span class="label">${esc(label)}</span><a class="stage-t" href="${href}">${esc(nx.l.cim)}</a><p class="stage-m">${esc(tkName(nx.l.temakor))} · ${x.n ? `${x.n}/${x.C.length} fejezet kész · következik: ${esc(x.next ? x.next.t : 'Lecke kész')}` : `${x.C.length} fejezet`} · kb. ${lessonMinutesLeft(nx.l)} perc</p><div class="stage-f">${stepDots(nx.l.id)}<a class="btn primary" href="${href}">${lessonState(nx.l.id).steps.length || x.n ? 'Folytatás' : 'Megnyitás'}</a></div></div>`; };
const row = (href, k, t, sub, m) => `<li><a class="row" href="${esc(href)}"><span class="row-k">${k}</span><span class="row-t">${t}${sub ? `<small>${sub}</small>` : ''}</span><span class="row-m">${m || ''}<span class="row-a" aria-hidden="true">→</span></span></a></li>`;
function viewHome(main) {
  setTitle('Kezdőlap');
  const left = Math.max(0, daysBetween(today(), examDate()));
  const items = buildToday(); const tot = items.reduce((a, i) => a + i.perc, 0);
  const t = todayState(); const nx = nextLessonStep();
  const days = new Set(studyDays()); const wk = []; const d0 = today(); const dow = (d0.getDay() + 6) % 7; d0.setDate(d0.getDate() - dow);
  for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); wk.push({ d, on: days.has(isoDay(d)) }); }
  const wkDone = wk.filter(x => x.on).length; const goal = S.settings.weekGoal || 5;
  const done = LESSONS.filter(l => lessonDone(l.id)).length, due = dueCards().length;
  const eras = D.tematika.temakorok.map(tk => Object.assign({ tk }, eraStats(tk)));
  const upcoming = LESSONS.filter(l => !lessonDone(l.id) && (!nx || l.id !== nx.l.id)).slice(0, 4);
  const kinds = { lecke: 'Lecke', kartya: 'Ismétlés', feladat: 'Hivatalos feladat' };
  const QL = [['#/felmeres', 'Témakör-felmérés', '10 kérdés: hol tartasz egy korszakban'], ['#/gyakorlas/esszeiro', 'Esszéíró', 'Szószámlálóval, időre'], ['#/proba', 'Próbaérettségi', 'Teljes feladatsor, 180 perc'], ['#/szobeli', 'Szóbeli', (((D.szobeli || {}).tetelek || []).length) + ' kidolgozott tétel, 15 perces gyakorló'], ['#/idovonal', 'Idővonal', (D.idovonal || []).length + ' esemény időrendben'], ['#/terkepek', 'Térképek', (D.terkepek || []).length + ' saját rajzolású térkép'], ['#/fogalomtar', 'Fogalomtár', 'Fogalmak magyarázattal'], ['#/szemelyek', 'Személyek', 'Ki kicsoda a tananyagban']];
  main.innerHTML = `
  <header class="intro">${subjectSwitch()}<span class="label">Középszintű érettségi</span><h1>Történelem</h1>
    <p class="intro-s">${greet()}. Még ${left} nap az írásbeliig. ${t && t.done ? 'A mai tervet teljesítetted.' : `Mára kb. ${tot} perc tanulást terveztünk.`}</p>
    <div class="row"><button class="btn primary" id="ma-start">${t && !t.done && t.idx > 0 ? 'Folytatom a mai tervet' : 'Kezdés'}</button><a class="btn" href="#/tananyag">Tananyag</a></div></header>
  ${nx ? `<section class="stage wide" aria-label="${lessonStarted(nx.l.id) ? 'Folytasd, ahol abbahagytad' : 'Következő lecke'}">${stageCard(nx, lessonStarted(nx.l.id) ? 'Folytasd' : 'Következő lecke')}</section>
  <p class="stage-cap">Az írásbeli: ${esc(D.vizsga.irasbeli.cimke)}.</p>` : ''}
  <section class="split wide rv today-card" aria-labelledby="ma-cim"><div class="split-l"><h2 id="ma-cim">Mai terv</h2><p>Kb. ${tot} perc: egy leckerész, ismétlőkártyák és egy hivatalos feladat. A „Kezdés” végigvezet a három lépésen.</p></div>
    <div class="split-r">${t && t.done ? '<p class="notice ok">A mai tervet teljesítetted. Ha van még kedved, folytathatod a leckét vagy ismételhetsz.</p>' : ''}<ol class="rows plan-list">${items.map((i, n) => { const dn = t && (t.done || n < t.idx); return `<li class="${dn ? 'done' : ''}"><a class="row" href="${esc(i.href)}"><span class="row-k">${kinds[i.t] || ''}</span><span class="row-t">${esc(i.label.replace(/^(Lecke|Hivatalos feladat): /, ''))}<small>${esc(i.sub)}</small></span><span class="row-m">${i.perc} perc${dn ? '<span class="sr-only">; kész</span>' : ''}<span class="row-a" aria-hidden="true">→</span></span></a></li>`; }).join('')}</ol></div></section>
  <section class="split band wide rv" aria-labelledby="ov-h"><div class="split-l"><h2 id="ov-h">Haladás</h2><p>Elsajátítás korszakonként: a végigolvasott leckerészekből, a visszakérdezésekből és a hivatalos feladatokból számolva.</p><a class="btn" href="#/haladas">Részletek</a></div>
    <div class="split-r"><dl class="spec"><div><dt>Kész lecke</dt><dd>${done} <small>/ ${LESSONS.length}</small></dd><dd class="progress" aria-hidden="true"><span style="width:${pct(done, LESSONS.length)}%"></span></dd></div>
    <div><dt>Napos sorozat</dt><dd>${streak()} <small>nap</small></dd><dd aria-hidden="true"></dd></div><div><dt>Heti cél</dt><dd>${wkDone} <small>/ ${goal} tanulónap</small></dd><dd class="week-dots" aria-hidden="true">${wk.map(x => `<span class="${x.on ? 'on' : ''}">${'HKSCPSV'[(x.d.getDay() + 6) % 7]}</span>`).join('')}</dd></div>
    <div><dt>Esedékes kártya</dt><dd>${due}</dd><dd aria-hidden="true"></dd></div></dl></div></section>
  <section class="split wide rv" aria-labelledby="tk-h"><div class="split-l"><h2 id="tk-h">Korszakok</h2><p>${LESSONS.length} lecke hét korszakban, a követelmény minden pontjához.</p><a class="btn" href="#/tananyag">Minden lecke</a></div>
    <div class="split-r"><ol class="rows">${eras.map(e => row(`#/tananyag/tema/${e.tk.id}`, esc(tkYears(e.tk.id)), esc(e.tk.cim), `${e.d}/${e.ls.length} kész · ${e.lab[0]}`, `${Math.round(e.m * 100)}%`)).join('')}</ol></div></section>
  ${upcoming.length ? `<section class="split wide rv" aria-labelledby="up-h"><div class="split-l"><h2 id="up-h">Soron következő</h2><p>Az ajánlott sorrend szerinti következő leckék.</p></div><div class="split-r"><ol class="rows">${upcoming.map(l => row(`#/tananyag/${l.id}`, `kb. ${lessonMinutesLeft(l)} perc`, esc(l.cim), esc(tkName(l.temakor)), '')).join('')}</ol></div></section>` : ''}
  <section class="split wide rv" aria-labelledby="ql-h"><div class="split-l"><h2 id="ql-h">Gyűjtemény</h2><p>Gyakorlás, vizsgaszimuláció és háttéranyagok.</p></div><div class="split-r"><ol class="rows">${QL.map(([h, tt, sub], i) => row(h, String(i + 1).padStart(2, '0'), tt, esc(sub), '')).join('')}</ol></div></section>
  <section class="split wide rv" aria-labelledby="fq-h"><div class="split-l"><h2 id="fq-h">Gyakori kérdések</h2></div><div class="split-r faq">
    <details class="box"><summary>Hogyan működik a Mai terv?</summary><div class="inner">Minden nap kapsz egy kb. ${S.settings.dailyMin || 30} perces tervet: egy leckerészt, ismétlőkártyákat és egy hivatalos feladatot. A „Kezdés” gomb végigvezet; minden oldal tetején ott a következő lépés. A napi időkeretet a <a href="#/terv">Tanulási terv</a> oldalon módosíthatod.</div></details>
    <details class="box"><summary>Hogyan épül fel egy lecke?</summary><div class="inner">Egy lecke egy oldal, három szakaszban: megértés (idővonal, okok és következmények, ábrák, térkép, szereplők, fogalmak), alkalmazás (módszer, kidolgozott példák, gyakori hibák) és ismétlés (összefoglalás, felidézés, önellenőrzés). A fejezetek végén 1–2 visszakérdezés van, a fejezettérképen pipa jelzi, mit olvastál végig. Amit nem tudtál, azt később újra megkérdezzük.</div></details>
    <details class="box"><summary>Hol tárolódik a haladásom?</summary><div class="inner">Csak ebben a böngészőben. A <a href="#/haladas">Haladás</a> oldalon kóddal mentheted és visszatöltheted.</div></details>
    <details class="box"><summary>Honnan valók a hivatalos feladatok?</summary><div class="inner">Az Oktatási Hivatal 2020 és 2026 közötti ${SETS.length} középszintű írásbeli feladatsora, eredeti feladatlapokkal és javítási útmutatókkal, leckékhez rendelve. Minden feladathoz saját megfogalmazású, a hivatalos útmutatón alapuló megoldás tartozik.${KIHAGYOTT_N ? ` A 2020–2023-as sorokból ${KIHAGYOTT_N} feladatot kivettünk, mert a témája 2024 óta nem középszintű követelmény.` : ''}</div></details></div></section>`;
  $('#ma-start').onclick = () => { if (t && !t.done && t.idx > 0) location.hash = t.items[t.idx].href; else startToday(items); };
}

/* ============ Tananyag ============ */
function lessonItem(l, withTasks) { const left = lessonMinutesLeft(l); const n = lessonState(l.id).steps.length; const x = lxNextT(l); const dn = lessonDone(l.id); return `<li><a class="lesson-item ${dn ? 'done' : ''}" href="${lessonHrefT(l)}">
      <span class="num" aria-hidden="true">${dn ? SV('tick') : String(l.sorrend).padStart(2, '0')}</span>
      <span class="li-b"><b>${esc(l.cim)}</b>${frequent(l) ? ' <span class="chip acc">Gyakran jön</span>' : ''}${withTasks && tasksForLesson(l.id).length ? ` <span class="chip">${tasksForLesson(l.id).length} érettségi feladat</span>` : ''}<span class="small muted li-d">${esc(l.rovid || '')}</span></span>
      <span class="li-s"><span class="small muted">${dn ? 'Kész' : x.n ? `${x.n}/${x.C.length} fejezet · kb. ${left} perc` : n ? `${n}/7 rész · kb. ${left} perc` : `kb. ${left} perc`}</span><span class="progress" aria-label="${lessonPct(l.id)}% kész"><span style="width:${lessonPct(l.id)}%"></span></span></span></a></li>`; }
function viewTananyag(main, parts) {
  if (parts[0] === 'tema') return viewTema(main, parts[1]);
  if (parts[0]) return viewLesson(main, parts[0], parts[1]);
  setTitle('Tananyag');
  const nx = nextLessonStep();
  const done = LESSONS.filter(l => lessonDone(l.id)).length;
  main.innerHTML = `<header class="masthead"><p class="kicker"><span>Tananyag</span><span>${LESSONS.length} lecke</span><span>${done} kész</span></p><h1>Tananyag</h1>
  <p class="lead">Hét korszak, ${LESSONS.length} lecke. Minden lecke egy oldal, fejezetekre bontva: megértés, alkalmazás, ismétlés.</p></header>
  ${nx ? `<section class="stage wide" aria-label="Következő ajánlott lecke">${stageCard(nx, 'Következő ajánlott lecke')}</section>` : ''}
  ${D.tematika.temakorok.map(tk => {
    const e = eraStats(tk);
    return `<section aria-labelledby="tk-${tk.id}" class="era-sec chapter wide rv"><div class="ch-head"><span class="ch-n">${esc(tkYears(tk.id) || '0' + tk.sorszam)}</span><h2 id="tk-${tk.id}" tabindex="-1">${esc(tk.cim)}</h2><p class="kicker">${e.d}/${e.ls.length} lecke kész · ${Math.round(e.m * 100)}% elsajátítva · <span class="chip ${e.lab[1]}">${e.lab[0]}</span></p><a class="ch-link" href="#/tananyag/tema/${tk.id}">A témakör oldala: ${tasksForTk(tk.id).length} érettségi feladat, esszék, kártyák →</a><span class="progress" aria-hidden="true"><span style="width:${Math.round(e.m * 100)}%"></span></span></div>
    <ol class="lessons">${e.ls.map(l => lessonItem(l)).join('')}</ol></section>`;
  }).join('')}
  <section class="split wide rv" aria-labelledby="kv-h"><div class="split-l"><h2 id="kv-h">Követelmények</h2><p>A hivatalos követelmény minden pontja és a leckék lefedettsége.</p></div><div class="split-r"><ol class="rows">${row('#/kovetelmeny', '01', 'Követelménytábla', 'Melyik pontot melyik lecke tanítja', '')}${row('#/idovonal', '02', 'Idővonal', 'Az események időrendben, korszak és téma szerint', '')}${row('#/terkepek', '03', 'Térképek', 'Saját rajzolású térképek magyarázattal', '')}</ol></div></section>`;
  const anchor = (location.hash.split('#')[2] || ''); if (anchor) { const el = document.getElementById(anchor); if (el) setTimeout(() => { el.scrollIntoView(); el.focus({ preventScroll: true }); }, 0); }
}
/* Téma-hub: egy témakör minden anyaga egy helyen (leckék, hivatalos feladatok leckénként, esszék, kártyák) */
function viewTema(main, tkId) {
  const tk = tkId && TK[tkId]; if (!tk) throw new NotFound();
  setTitle(tk.cim); rememberTk(tk.id);
  const e = eraStats(tk), ts = tasksForTk(tk.id), es = ts.filter(t => t.resz === 'II'), st = taskStats(ts), cards = allCards().filter(c => c.temakor === tk.id).length;
  const byL = e.ls.map(l => [l, ts.filter(t => t.lecke === l.id)]).filter(x => x[1].length);
  const rest = ts.filter(t => !t.lecke || !L[t.lecke] || L[t.lecke].temakor !== tk.id);
  const kind = (t) => t.resz === 'II' ? (t.pont === 33 ? 'hosszú esszé' : 'rövid esszé') : 'feladat';
  const trow = (t) => row(`#/erettsegi/${t.id}`, esc(shortIdo(t)), `${t.sorszam}. ${kind(t)}: ${esc(t.cim || '')}`, OLD_SET(t) ? '2023-ig érvényes követelmény' : '', statusChip(t.id));
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/">Kezdőlap</a> › <a href="#/tananyag#tk-${tk.id}">Tananyag</a></nav>
  <header class="masthead"><p class="kicker"><span>${tk.sorszam}. korszak</span>${tkYears(tk.id) ? `<span>${esc(tkYears(tk.id))}</span>` : ''}<span>${e.ls.length} lecke</span><span>${ts.length} érettségi feladat</span></p><h1>${esc(tk.cim)}</h1>
  <p class="lead">Minden egy helyen ebből a témakörből: a leckék, a 2020–2026 közötti ${ts.length} hivatalos érettségi feladat leckénként, az esszék és az ismétlőkártyák.</p></header>
  <div class="row tema-go"><a class="btn primary" href="#/erettsegi?temakor=${tk.id}&csop=tema">Mind a ${ts.length} érettségi feladat</a>${es.length ? `<a class="btn" href="#/gyakorlas/esszeiro?temakor=${tk.id}">Esszék (${es.length})</a>` : ''}<a class="btn" href="#/gyakorlas/kartyak?temakor=${tk.id}">Kártyák (${cards})</a><a class="btn ghost" href="#/felmeres/${tk.id}">Témakör-felmérés</a></div>
  <p class="small muted">Hivatalos feladatok: ${st.ok} sikerült · ${st.bad} nem sikerült · ${st.uj} még nem próbáltad. Leckék: ${e.d}/${e.ls.length} kész.</p>
  <section class="chapter wide" aria-labelledby="tema-l"><div class="ch-head"><h2 id="tema-l">Leckék</h2></div><ol class="lessons">${e.ls.map(l => lessonItem(l, true)).join('')}</ol></section>
  <section aria-labelledby="tema-f"><h2 id="tema-f">Érettségi feladatok leckénként</h2>
  ${byL.map(([l, lt]) => `<h3 class="tema-h">${lessonLink(l.id)} <span class="chip">${lt.length} feladat</span></h3><ul class="rows">${lt.map(trow).join('')}</ul>`).join('')}
  ${rest.length ? `<h3 class="tema-h">2024-től nem középszintű követelmény <span class="chip">${rest.length} feladat</span></h3><ul class="rows">${rest.map(trow).join('')}</ul>` : ''}
  ${ts.length ? '' : '<p class="muted">Ebből a témakörből nem volt feladat 2020 és 2026 között.</p>'}</section>`;
}
function fmtY(y) { return y < 0 ? `Kr. e. ${-y}` : String(y); }
/* tengelyfelirat vízszintes helye: a jel fölött középen, de az ábra szélén belül marad (11 px-es monospace betű ~6,6 px/karakter) */
function lxLblX(x, lab, W0) { const w = String(lab).length * 6.6; return Math.min(Math.max(x, w / 2 + 1), W0 - w / 2 - 1); }

/* ============ Lecke: közös tanulási rendszer (LX) ============
   Egy lecke = egy oldal, három szakaszban: Megértés → Alkalmazás → Ismétlés (ugyanaz a váz, mint az irodalom oldalon).
   Történelemben a megértés: idővonal → a korszak röviden → okok és következmények → ábrák → térkép → összefüggések → szereplők → fogalmak.
   A mentett 7 lépés (0–6) nem változik: a 0–5. lépés akkor teljesül, ha a hozzá tartozó utolsó fejezet végére értél,
   a 6. (és vele az egész lecke) a „Lecke kész” gombbal. A fejezetenkénti haladás: S.lessons[id].ch. */
const LX_ROMAN = ['I.', 'II.', 'III.'];
const pad2 = (n) => String(n).padStart(2, '0');
const LX_ABRA = { szerkezet: 'intézmények és szerkezet', piramis: 'társadalmi szerkezet', folyamat: 'folyamat', osszevetes: 'összevetés', adat: 'adatok' };
const lessonMaps = (l) => (D.terkepek || []).filter(m => (m.leckek || []).includes(l.id));
function lxChaptersT(l) {
  const C = [], ab0 = (l.abrak || []).filter(a => (a.lepes || 1) === 1), maps = lessonMaps(l), o = l.onellenorzes || {};
  C.push({ id: 'attekintes', ph: 0, step: 0, t: 'Bevezetés', sub: l.bevezeto ? 'Miről szól, és mit kell biztosan tudnod belőle?' : 'Mit tanulsz meg, és hol kérik számon az érettségin?' });
  if ((l.evszamok || []).length) C.push({ id: 'idovonal', ph: 0, step: 0, t: 'Idővonal', sub: 'Mikor történt, milyen sorrendben, mennyi idő telt el közben?' });
  /* a Sárgakönyv-alapú részletek (l.reszletek) a korszak-fejezet alcímes folytatásai: egy összefüggő olvasmány */
  if (l.jellemzes) C.push((l.reszletek || []).length ? { id: 'korszak', ph: 0, step: 0, t: 'A korszak részletesen', sub: 'Előbb a lényeg, aztán alcímenként a részletek, amelyekkel a válaszod pontos és teljes lesz.' } : { id: 'korszak', ph: 0, step: 0, t: 'A korszak röviden', sub: 'Mi történt, és mi benne a lényeg?' });
  if ((l.miert || []).length || (l.kovetkezmenyek || []).length) C.push({ id: 'okok', ph: 0, step: 0, t: 'Okok és következmények', sub: 'Mi miért történt, és mi lett belőle hosszabb távon?' });
  if (ab0.length) { const k = [...new Set(ab0.map(a => LX_ABRA[a.tipus]).filter(Boolean))]; C.push({ id: 'abrak', ph: 0, step: 0, t: 'Ábrákon', sub: (k.length ? k.join(', ').replace(/^./, c => c.toUpperCase()) : 'Vázlatábrák') + ': az összefüggések egy rajzon.' }); }
  if (maps.length || (l.atlasz || []).length) C.push({ id: 'terkep', ph: 0, step: 0, t: maps.length ? 'Térképen' : 'Az atlaszban', sub: maps.length ? 'Hol történt? A térben való tájékozódás az érettségin is pontot ér.' : 'Hol nézd meg az atlaszban? Az érettségin is használhatod.' });
  if (l.osszefuggesek && (l.osszefuggesek.magyar || l.osszefuggesek.egyetemes)) C.push({ id: 'osszefuggesek', ph: 0, step: 0, t: 'Magyar és egyetemes összefüggések', sub: 'Hogyan kapcsolódik egymáshoz a magyar és a világtörténelem?' });
  if ((l.szemelyek || []).length) C.push({ id: 'szereplok', ph: 0, step: 1, t: 'Szereplők', sub: 'A fontos személyek: ki volt, mikor élt, mit tett.' });
  C.push({ id: 'fogalmak', ph: 0, step: 1, t: 'Fogalmak', sub: 'A szakkifejezések pontos jelentése. A kifejtős feladatban is pontot érnek.' });
  C.push({ id: 'modszer', ph: 1, step: 2, t: 'Módszer', sub: 'Így oldd meg az ehhez a témához tipikus feladattípust.' });
  C.push({ id: 'peldak', ph: 1, step: 3, t: 'Kidolgozott példák', sub: 'Gondold végig magad, aztán nézd meg a megoldást lépésről lépésre.' });
  C.push({ id: 'hibak', ph: 1, step: 4, t: 'Gyakori hibák', sub: 'Amin a legtöbben pontot veszítenek, és a helyes változat.' });
  /* nincs külön Összefoglalás: a lényeg a Bevezetésben van, az ismétlés a Felidézés (lásd LENYEG-PROMPT) */
  if ((o.gyors || []).length) C.push({ id: 'felidezes', ph: 2, step: 5, t: 'Felidézés', sub: 'Aktív ismétlés: mondd ki a választ, és csak utána fordítsd meg a kártyát.' });
  C.push({ id: 'onellenorzes', ph: 2, step: 6, t: 'Önellenőrzés', sub: 'Saját és hivatalos érettségi feladatok ehhez a leckéhez.' });
  return C;
}
const LX_PH = [['Megértés', 'Idővonal, a korszak részletesen, okok és következmények, ábrák, térkép, szereplők, fogalmak'], ['Alkalmazás', 'Módszer, kidolgozott példák, tipikus hibák'], ['Ismétlés', 'Felidézés, önellenőrzés']];
/* arányos idősáv (ugyanaz az elem, mint az irodalom oldalon) */
function lxAxis(pts, y0, y1, label, caption) {
  pts = pts.filter(p => p.y != null && p.y >= y0 && p.y <= y1).sort((a, b) => a.y - b.y);
  if (pts.length < 2 || !(y1 > y0)) return '';
  const svg = (W0, gap, cls) => {
    const pad = 28, x = (y) => pad + (W0 - 2 * pad) * (y - y0) / (y1 - y0), marks = [], dots = [];
    const cand = pts.map(p => ({ x: x(p.y), y: p.y, key: p.key }));
    const take = (c) => { if (!marks.some(m => m.y === c.y || Math.abs(m.x - c.x) < gap)) marks.push(c); };
    [cand[0], cand[cand.length - 1]].forEach(c => { if (!marks.some(m => m.y === c.y)) marks.push(c); });
    cand.filter(c => c.key).forEach(take); cand.filter(c => !c.key).forEach(take);
    marks.sort((p, q) => p.x - q.x);
    cand.forEach(c => { const d = dots.find(z => z.y === c.y); if (!d) dots.push(Object.assign({}, c)); else if (c.key) d.key = true; });
    let s = `<svg class="${cls}" viewBox="0 0 ${W0} 84" role="img" aria-label="${esc(label)}"><line class="ax" x1="${pad}" y1="42" x2="${W0 - pad}" y2="42"/>`;
    dots.forEach(d => { if (!marks.some(m => m.y === d.y)) s += `<circle class="dot sm${d.key ? ' key' : ''}" cx="${d.x.toFixed(1)}" cy="42" r="3"/>`; });
    marks.forEach((m, i) => { const up = i % 2 === 0, mx = m.x.toFixed(1), mk = m.key || dots.some(d => d.y === m.y && d.key); s += `<g><line class="tk" x1="${mx}" y1="${up ? 27 : 42}" x2="${mx}" y2="${up ? 42 : 57}"/><circle class="dot${mk ? ' key' : ''}" cx="${mx}" cy="42" r="4.5"/><text x="${lxLblX(m.x, fmtY(m.y), W0).toFixed(1)}" y="${up ? 19 : 72}" text-anchor="middle">${fmtY(m.y)}</text></g>`; });
    return s + '</svg>';
  };
  return `<figure class="lx-axis">${svg(640, 40, 'ax-d')}${svg(340, 50, 'ax-m')}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
}
function lxEraT(l) {
  const tks = [...D.tematika.temakorok].sort((a, b) => a.sorszam - b.sorszam), cur = tks.findIndex(t => t.id === l.temakor);
  if (cur < 0) return '';
  return `<span class="lx-lbl">Hol tartunk a korszakok sorában?</span><ol class="lx-era fit" style="--n:${tks.length}" aria-label="A ${tks.length} korszak időrendben; ez a lecke: ${esc(tks[cur].cim)}">${tks.map((t, i) => `<li${i === cur ? ' class="on" aria-current="true"' : Math.abs(i - cur) > 1 ? ' class="far"' : ''}><b>${pad2(t.sorszam)}</b>${esc(t.cim)}${tkYears(t.id) ? `<br><span style="font-size:.6875rem">${esc(tkYears(t.id))}</span>` : ''}</li>`).join('')}</ol><p class="lx-era-n">${tks.length} korszakból a kiemelt és a szomszédai.</p>`;
}
function lxYearT(s) {
  const m = String(s).match(/(Kr\.\s?e\.\s?)?(\d{1,4})(\.\s?(?:sz|század))?/); if (!m) return null;
  let y = +m[2]; if (m[3]) y = m[1] ? y * 100 : (y - 1) * 100; return m[1] ? -y : y;
}
function lxTimeline(l) {
  const key = new Set((D.idovonal || []).filter(e => e.lecke === l.id && e.kulcs).map(e => e.ev));
  const ev = (l.evszamok || []).map((e, i) => ({ y: lxYearT(e.ev), e, i })).sort((a, b) => (a.y ?? 1e9) - (b.y ?? 1e9) || a.i - b.i);
  const ys = ev.filter(x => x.y != null).map(x => x.y);
  const y0 = ys.length ? Math.min(...ys) : 0, y1 = ys.length ? Math.max(...ys) : 0;
  return lxEraT(l) + lxAxis(ev.map(x => ({ y: x.y, key: key.has(x.y) })), y0, y1, `A lecke évszámai ${fmtY(y0)} és ${fmtY(y1)} között`, 'Arányos idősáv: a pontok távolsága az eltelt időt mutatja. A kiemelt pont kulcsévszám.')
    + `<ol class="lx-tl">${ev.map(x => `<li${key.has(x.y) ? ' class="key"' : ''}><span class="lx-tl-y">${esc(x.e.ev)}</span><div class="lx-tl-t">${inline(x.e.esemeny)}</div></li>`).join('')}</ol>
    <p class="lx-note"><a href="#/idovonal?temakor=${l.temakor}">A korszak teljes idővonala →</a> · <a href="#/gyakorlas/evszam">Évszám-gyakorló →</a></p>`;
}
/* konkrét bevezető: miről szól a lecke (kiemelt kulcsmondattal), és mit kell biztosan tudni belőle */
/* a bevezető kulcselemének helye a teljes listában (név egyezés vagy előtag) */
const keyIdx = (arr, name) => { const b = norm(name); return (arr || []).findIndex(f => { const a = norm(f.nev); return a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ') || a.startsWith(b + ',') || b.startsWith(a + ','); }); };
const keySet = (arr, keys) => new Set((keys || []).map(k => keyIdx(arr, k.nev)).filter(i => i >= 0));
const keyFirst = (arr, keys) => { const ks = keySet(arr, keys); return (arr || []).map((x, i) => ({ x, i, k: ks.has(i) })).sort((a, b) => (b.k - a.k) || (a.i - b.i)); };
function bevHTML(l) {
  const b = l.bevezeto, a = l.attekintes || {}, lx = lessonLexika(l), pre = (a.elofeltetelek || []).filter(x => L[x]);
  const li = (k, t) => `<li><b class="bv-k">${esc(k)}</b> <span class="bv-t">${inline(t)}</span></li>`;
  const card = (cls, ic, title, items) => items.length ? `<section class="bv-card bv-${cls}" aria-label="${title}"><h4 class="bv-ch">${SV(ic)}${title}</h4><ul class="bv-list">${items.join('')}</ul></section>` : '';
  return `<div class="bv">
    <div class="bv-lead prose hlx">${md(b.szoveg)}</div>
    <h3 class="bv-h">Ezt kell tudni</h3>
    <div class="bv-grid">
      ${card('ev', 'cal', 'Évszámok', (b.evszamok || []).map(x => li(x.ev, x.mi)))}
      ${card('nv', 'person', 'Személyek', (b.szemelyek || []).map(x => { const i = keyIdx(l.szemelyek, x.nev); return i < 0 ? li(x.nev, x.ki) : `<li class="bv-ref"><a href="#/tananyag/${l.id}/szereplok#sz-${i}">${esc(x.nev)}</a></li>`; }))}
      ${card('fo', 'glossary', 'Fogalmak', (b.fogalmak || []).map(x => { const i = keyIdx(l.fogalmak, x.nev); return i < 0 ? li(x.nev, x.mi) : `<li class="bv-ref"><a href="#/tananyag/${l.id}/fogalmak#fo-${i}">${esc(x.nev)}</a></li>`; }))}
    </div>
    ${(b.helyszinek || []).length ? `<p class="bv-hely"><b>${SV('map')}Helyszínek</b> ${b.helyszinek.map(h => `<span class="chip">${esc(h)}</span>`).join(' ')}</p>` : ''}
    ${a.erettsegi ? `<div class="bv-er"><span class="lx-lbl nb">${SV('exam')} Így kérdezik az érettségin</span><div class="prose">${md(a.erettsegi)}</div></div>` : ''}
    ${pre.length ? `<h3>Előtte érdemes átnézni</h3><ul class="rows">${pre.map(x => row(`#/tananyag/${x}`, pad2(L[x].sorrend), esc(L[x].cim), esc(tkName(L[x].temakor)), lessonDone(x) ? 'kész' : '')).join('')}</ul>` : ''}
    ${Object.keys(lx).length ? `<details class="box bv-kt"><summary>A kerettanterv követelményei, amelyek ebben a leckében előfordulnak</summary><div class="inner">${Object.entries(lx).map(([lab, arr]) => `<p class="small" style="margin:.4em 0"><b>${lab}:</b> ${arr.map(x => `<span class="chip">${esc(x)}</span>`).join(' ')}</p>`).join('')}</div></details>` : ''}
    <p class="lx-note"><a href="#/tananyag/${l.id}/onellenorzes" data-scroll="sec-onellenorzes">Tudom már: ugrás az önellenőrzésre →</a></p>
  </div>`;
}
/* ok-okozati áttekintés: rövid címkék a teljes mondatokból (az első tagmondat vagy szóhatáron vágva, kiegyensúlyozott zárójelekkel) */
const cxShort = (t, n = 80) => {
  t = String(t || '').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
  const bal = s => (s.split('(').length === s.split(')').length) && (s.split('„').length === s.split('”').length);
  const re = /; |: | – | — |\. /g; let m;
  while ((m = re.exec(t))) {
    const i = m.index, h = t.slice(0, i); if (i < 18) continue; if (i > n) break;
    if (m[0] === '. ' && (!/[a-záéíóöőúüű]{3}$/.test(h) || /(?:^|\s)(?:pl|kb|stb|ill|kr|sz|ún)$/i.test(h))) continue;
    if (!bal(h)) continue;
    return { s: h, cut: false };
  }
  const t2 = t.replace(/\.$/, '');
  if (t2.length <= n) return { s: t2, cut: false };
  let best = -1, comma = -1;
  for (let i = Math.min(n, t2.length); i > n * 0.45; i--) {
    if (t2[i] !== ' ') continue; const h = t2.slice(0, i).replace(/[,;:(–\s]+$/, '');
    if (!bal(h)) continue; if (best < 0) best = i; if (comma < 0 && /,$/.test(t2.slice(0, i))) comma = i;
  }
  let k = comma > n * 0.6 ? comma : best; if (k < 0) { const o = t2.lastIndexOf(' (', n); k = o >= 15 ? o : t2.lastIndexOf(' ', n); }
  let c = t2.slice(0, k); for (let j = 0; j < 3; j++) c = c.replace(/[,;:(–\s]+$/, '').replace(/\s(?:a|az|és|is|s|hogy|de|mert|egy|the)$/i, '');
  return { s: c.replace(/[,;:(–\s]+$/, ''), cut: true };
};
const CX_AR = '<svg viewBox="0 0 44 16" width="44" height="16" focusable="false"><path d="M2 8h36M32 3l6 5-6 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function lxCause(l) {
  const ok = l.miert || [], kv = l.kovetkezmenyek || [];
  if (!ok.length || !kv.length) return '';
  const cim = (L[l.id] || {}).cim || l.cim || 'a lecke eseményei', id = 'cx-' + l.id;
  const item = (t, mark) => { const r = cxShort(t); return `<li><span class="lx-cx-n" aria-hidden="true">${mark}</span><span>${esc(r.s)}${r.cut ? '<span aria-hidden="true">…</span>' : ''}</span></li>`; };
  return `<figure class="lx-cx hlx" aria-labelledby="${id}">
    <figcaption id="${id}" class="lx-cx-cap hl-skip"><span class="lx-lbl nb">Áttekintés egy pillantással</span><span>${ok.length} ok vezetett ide: <b>${esc(cim)}</b>; ebből ${kv.length} hosszabb távú következmény lett. A rövidített sorok teljes szövegét lent, a részletes láncban olvasod.</span></figcaption>
    <div class="lx-cx-g">
      <div class="lx-cx-col lx-cx-ok"><p class="lx-cx-h" id="${id}-o">Okok</p><ol aria-labelledby="${id}-o">${ok.map((x, i) => item(x.ok, i + 1)).join('')}</ol></div>
      <div class="lx-cx-ar" aria-hidden="true">${CX_AR}</div>
      <div class="lx-cx-mid hl-skip"><span class="lx-cx-k">A lecke eseménye</span><b>${esc(cim)}</b></div>
      <div class="lx-cx-ar" aria-hidden="true">${CX_AR}</div>
      <div class="lx-cx-col lx-cx-kv"><p class="lx-cx-h" id="${id}-k">Következmények</p><ul aria-labelledby="${id}-k">${kv.map(x => item(x, '→')).join('')}</ul></div>
    </div></figure>`;
}
function lxBodyT(l, c) {
  const a = l.attekintes || {}, o = l.onellenorzes || {};
  switch (c.id) {
    case 'attekintes': {
      if (l.bevezeto) return bevHTML(l);
      const quick = (l.osszefoglalas || []).slice(0, 4), lx = lessonLexika(l), pre = (a.elofeltetelek || []).filter(x => L[x]);
      return `<div class="lx-intro">${quick.length ? `<div class="lx-box tint hlx"><span class="lx-lbl nb">${SV('timer')} Röviden, egy perc alatt</span>${list(quick)}<a href="#/tananyag/${l.id}/onellenorzes" data-scroll="sec-onellenorzes">Tudom már: ugrás az önellenőrzésre →</a></div>` : ''}
        <div class="lx-box line prose"><h3>Mit tanulsz meg?</h3>${md(a.cel)}<h3>Hol jön elő az érettségin?</h3>${md(a.erettsegi)}</div></div>
        ${pre.length ? `<h3>Előtte érdemes átnézni</h3><ul class="rows">${pre.map(x => row(`#/tananyag/${x}`, pad2(L[x].sorrend), esc(L[x].cim), esc(tkName(L[x].temakor)), lessonDone(x) ? 'kész' : '')).join('')}</ul>` : ''}
        ${Object.keys(lx).length ? `<details class="box must" open><summary>Az érettségin ezt kell tudni</summary><div class="inner">${Object.entries(lx).map(([lab, arr]) => `<p class="small" style="margin:.4em 0"><b>${lab}:</b> ${arr.map(x => `<span class="chip">${esc(x)}</span>`).join(' ')}</p>`).join('')}<p class="small muted">A kerettanterv szerint középszinten számon kérhető elemek, amelyek ebben a leckében szerepelnek.</p></div></details>` : ''}`;
    }
    case 'idovonal': return lxTimeline(l);
    case 'korszak': {
      /* a lényeg (jellemzés) és a tanári tipp látszik; a kiegészítő részletek „Bővebben” blokkban, összecsukva */
      const rs = l.reszletek || [], tipp = rs.filter(g => g.tipus === 'tipp'), more = rs.filter(g => g.tipus !== 'tipp');
      const ul = (g) => `<ul class="lx-long">${(g.pontok || []).map(x => `<li>${inline(x)}</li>`).join('')}</ul>`;
      return `<div class="prose lx-ledewrap hlx">${md(l.jellemzes)}</div>` +
        (tipp.length ? `<div class="lx-det hlx">${tipp.map(g => `<section class="lx-det-g lx-det-tipp"><h3>${esc(g.cim)}</h3>${ul(g)}</section>`).join('')}</div>` : '') +
        (more.length ? `<div class="hlx">${more.map(g => ERS.more(g.cim, ul(g))).join('')}</div>` : '');
    }
    case 'okok':
      return `${lxCause(l)}${(l.miert || []).length ? `<ol class="lx-flow hlx" aria-label="Ok-okozati lánc">${l.miert.map((x, i) => `<li><div class="lx-c"><span class="lx-lbl">${i + 1}. ok</span>${inline(x.ok)}</div><div class="lx-ar" aria-hidden="true"></div><div class="lx-e"><span class="lx-lbl">Következmény</span>${inline(x.okozat)}</div></li>`).join('')}</ol>` : ''}
        ${(l.kovetkezmenyek || []).length ? `<h3>Hosszabb távú következmények</h3><ul class="lx-long hlx">${l.kovetkezmenyek.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : ''}`;
    case 'abrak': return abrakHTML(l, 0);
    case 'terkep': {
      const maps = lessonMaps(l);
      return `${maps.map(m => mapFigureHTML(m, true)).join('')}${(l.atlasz || []).length ? `<div class="lx-box"><span class="lx-lbl">Az atlaszban (az érettségin is használhatod)</span><ul>${l.atlasz.map(x => `<li><b>${esc(x.oldal)}</b> – ${esc(x.cim)}</li>`).join('')}</ul></div>` : ''}${maps.length ? `<p class="lx-note"><a href="#/terkepek">Az összes térkép →</a></p>` : ''}`;
    }
    case 'osszefuggesek': return `<div class="lx-cmp hlx"><div><span class="lx-lbl">Magyar történelem</span><div class="prose">${md(l.osszefuggesek.magyar)}</div></div><div><span class="lx-lbl">Egyetemes történelem</span><div class="prose">${md(l.osszefuggesek.egyetemes)}</div></div></div>`;
    case 'szereplok': return `<ul class="lx-people hlx">${keyFirst(l.szemelyek, (l.bevezeto || {}).szemelyek).map(({ x: p, i, k }) => `<li id="sz-${i}" tabindex="-1"${k ? ' class="key"' : ''}><span class="lx-pn">${esc(p.nev)}${k ? '<span class="kulcs">kulcs</span>' : ''}${p.evek ? `<small>${esc(p.evek)}</small>` : ''}</span><div class="lx-pr">${inline(p.szerep)}</div></li>`).join('')}</ul><p class="lx-note"><a href="#/szemelyek?temakor=${l.temakor}">A korszak összes személye →</a></p>`;
    case 'fogalmak': return `<dl class="lx-defs hlx">${keyFirst(l.fogalmak, (l.bevezeto || {}).fogalmak).map(({ x: f, i, k }) => `<div id="fo-${i}" tabindex="-1"${k ? ' class="key"' : ''}><dt>${esc(f.nev)}${k ? '<span class="kulcs">kulcs</span>' : ''}</dt><dd>${inline(f.def)}</dd></div>`).join('')}</dl><p class="lx-note"><a href="#/gyakorlas/kartyak?lecke=${l.id}">Ismételd kártyákkal a lecke fogalmait →</a></p>`;
    case 'modszer': {
      const m = l.modszer || {}, gy = (D.gyakorlas && D.gyakorlas.tipusok || []).find(t => t.id === m.tipus);
      return `<span class="chip acc">${esc(TIPUS_NEV[m.tipus] || m.tipus || '')}</span><h3 style="margin-top:12px">${esc(m.cim || '')}</h3><ol class="lx-steps">${(m.lepesek || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol>${m.tipp ? `<div class="notice tip"><b class="nb">${SV('bulb')}Tipp</b>${inline(m.tipp)}</div>` : ''}${gy ? `<p class="lx-note"><a href="#/gyakorlas/${gy.id}">Gyakorold külön is: ${esc(gy.cim)} →</a></p>` : ''}`;
    }
    case 'peldak': return stepPeldak(l);
    case 'hibak': return stepHibak(l);
    case 'osszefoglalas': return `<ol class="lx-take hlx">${(l.osszefoglalas || []).map(x => `<li><span>${inline(x)}</span></li>`).join('')}</ol>`;
    case 'felidezes':
      return `<div class="lx-recall">${(o.gyors || []).map((q, i) => { const k = qkey(l.id, q.id || ('g' + (i + 1))); const v = S.quick[k]; return `<div class="lx-rc flip" data-q="${esc(k)}"><span class="lx-lbl">${i + 1}. kérdés</span><div class="lx-rc-f">${inline(q.k)}</div>
        <div class="lx-rc-b ans" hidden>${md(q.v)}<div class="lx-rc-a" style="margin-top:10px"><button class="btn small ok" data-quick="ok">Tudtam</button><button class="btn small bad" data-quick="bad">Nem tudtam</button></div></div>
        <div class="lx-rc-a"><button class="btn small" data-flip aria-expanded="false">Válasz megmutatása</button>${v ? `<span class="chip ${v}">${v === 'ok' ? 'tudtam' : 'nem tudtam'}</span>` : ''}</div></div>`; }).join('')}</div>
        <p class="lx-note">Előbb mondd ki fejben a választ, csak utána fordítsd meg. A jelölésed a Haladás oldalon és a lecke elsajátításában is számít.</p>`;
    case 'onellenorzes': return stepFeladatok(l);
  }
  return '';
}
function viewLesson(main, id, stepSlug) {
  const l = L[id]; if (!l) throw new NotFound();
  requireData(mapChunks(lessonMaps(l).map(m => m.id)));   /* a lecke térképei (SVG) külön fájlban */
  if (stepSlug === 'reszletek') stepSlug = 'korszak'; /* a régi „Részletesebben” fejezet a korszak-fejezetbe olvadt */
  const C = lxChaptersT(l), ids = C.map(c => c.id);
  if (stepSlug && !ids.includes(stepSlug)) throw new NotFound();
  setTitle(l.cim);
  const tk = TK[l.temakor], st = lessonState(id), seen = Array.isArray(st.ch) ? st.ch : [], lastOf = {};
  C.forEach(c => { lastOf[c.step] = c.id; });
  const nSeen = C.filter(c => seen.includes(c.id)).length, left = lessonMinutesLeft(l), idx = LESSONS.indexOf(l), next = LESSONS[idx + 1];
  const offN = tasksForLesson(id), essN = offN.filter(t => t.resz === 'II').length, tkN = tasksForTk(l.temakor).length;
  let h = `<div class="lx wide" data-lid="${esc(id)}"><header class="lx-head">
  <nav class="crumbs" aria-label="Morzsamenü"><a href="#/">Kezdőlap</a> › <a href="#/tananyag">Tananyag</a> › <a href="#/tananyag/tema/${l.temakor}">${esc(tk ? tk.sorszam + '. ' + tk.cim : '')}</a></nav>
  <p class="kicker"><span>${esc(tk ? tk.sorszam + '. korszak' : '')}</span><span>${esc(tkYears(l.temakor))}</span><span>${l.sorrend}. lecke</span></p>
  <h1 class="lesson-h1">${esc(l.cim)}</h1>${l.bevezeto ? `<p class="standfirst bv-lenyeg">${inline(l.bevezeto.lenyeg)}</p>` : l.rovid ? `<p class="standfirst">${esc(l.rovid)}</p>` : ''}
  <div class="lx-meta"><span class="lx-mi lm-time">${SV('clock')}${left ? `kb. ${left} perc van hátra` : 'A lecke kész'}</span><span class="lx-mi">${C.length} fejezet</span>${setsForLesson(l.id) ? `<span class="lx-mi">${setsForLesson(l.id)}/${SETS.length} érettségin volt belőle feladat</span>` : ''}${frequent(l) ? '<span class="chip acc">Gyakran jön az érettségin</span>' : ''}</div>
  <div class="lx-go" role="group" aria-label="Gyakorold ezt a leckét">${offN.length ? `<a class="btn small primary" href="#/tananyag/${id}/onellenorzes" data-scroll="erettsegi-feladatok">${SV('target')}${offN.length} érettségi feladat${essN ? ` · ebből ${essN} esszé` : ''}</a>` : '<span class="small muted">Ehhez a leckéhez 2020 óta nem volt érettségi feladat.</span>'}<a class="btn small" href="#/tananyag/tema/${l.temakor}">A témakör összes feladata (${tkN})</a><a class="btn small ghost" href="#/gyakorlas/kartyak?lecke=${id}">Kártyák</a></div>
  <div class="lx-prog"><div class="lx-bar" aria-hidden="true"><span style="width:${pct(nSeen, C.length)}%"></span></div><span class="lx-pl"><b data-lxn>${nSeen}</b>/${C.length} fejezet kész</span></div></header>
  <nav class="lx-map" aria-label="A lecke fejezetei"><button type="button" class="lx-mt" aria-expanded="false" aria-controls="lx-ml"><span class="lx-mt-n" data-curn>01</span><span class="lx-mt-t" data-curt>${esc(C[0].t)}</span><span class="lx-mt-c">Fejezetek</span></button><div class="lx-ml" id="lx-ml">`;
  LX_PH.forEach((p, pi) => {
    const cs = C.filter(c => c.ph === pi); if (!cs.length) return;
    h += `<div class="lx-ph"><p class="lx-phl"><span>${LX_ROMAN[pi]}</span>${esc(p[0])}</p><ol>${cs.map(c => `<li><a href="#/tananyag/${id}/${c.id}" data-scroll="sec-${c.id}" data-sec="${c.id}"${seen.includes(c.id) ? ' class="seen"' : ''}><span class="lx-n">${pad2(ids.indexOf(c.id) + 1)}</span><span class="lx-t">${esc(c.t)}</span><span class="lx-ck" aria-hidden="true">${SV('tick')}</span>${seen.includes(c.id) ? '<span class="sr-only"> (kész)</span>' : ''}</a></li>`).join('')}</ol></div>`;
  });
  h += `<div class="lx-ph"><p class="lx-phl"><span>É</span>Érettségi</p><ol><li><a href="#/tananyag/${id}/onellenorzes" data-scroll="erettsegi-feladatok"><span class="lx-n">→</span><span class="lx-t">Érettségi feladatok (${offN.length})</span></a></li></ol></div>`;
  h += `</div></nav><div class="lx-main">${hlBarHTML(HL_LAB)}`;
  LX_PH.forEach((p, pi) => {
    const cs = C.filter(c => c.ph === pi); if (!cs.length) return;
    h += `<div class="lx-phase" id="ph-${pi + 1}"><span class="lx-phn">${LX_ROMAN[pi]}</span><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`;
    cs.forEach(c => {
      const n = ids.indexOf(c.id); let inner = lxBodyT(l, c);
      if (lastOf[c.step] === c.id) {
        if (c.step > 0) inner += abrakHTML(l, c.step);
        const qs = QUIZ[id].filter(q => q.lepes === c.step);
        if (qs.length) inner += `<section class="quiz-sec" aria-labelledby="qz-h${c.step}"><h3 id="qz-h${c.step}">Ellenőrizd magad <span class="chip">${qs.length} kérdés</span><span class="sr-only"> – ${esc(c.t)}</span></h3>${qs.map(q => quizHTML(l, q)).join('')}</section>`;
      }
      h += `<section class="lxc" id="sec-${c.id}" data-sec="${c.id}" data-step="${c.step}" tabindex="-1" aria-labelledby="h-${c.id}"><header class="lxc-h"><span class="lxc-n" aria-hidden="true">${pad2(n + 1)}</span><h2 id="h-${c.id}">${esc(c.t)}</h2><p class="lxc-sub">${esc(c.sub)}</p></header>${inner}<span class="lxc-end" aria-hidden="true"></span></section>`;
    });
  });
  const done = lessonDone(id);
  h += `<section class="lx-end" aria-labelledby="end-h"><h2 id="end-h">Végeztél a leckével?</h2><p id="end-p">${done ? 'Ezt a leckét már késznek jelölted. Az ismétléshez használd a kártyákat és a hivatalos feladatokat.' : 'Ha végigolvastad és megoldottad a feladatokat, jelöld késznek: így számít a haladásodba és a napi tervbe.'}</p>
    <div class="row">${done ? '<span class="chip ok">Kész</span>' : '<button class="btn primary" id="lesson-done">Lecke kész</button>'}</div>${next ? `<ul class="rows lx-next">${row(`#/tananyag/${next.id}`, 'Következő', esc(next.cim), esc(tkName(next.temakor)), '').replace('<a class="row"', '<a class="row" id="next-lesson"')}</ul>` : ''}
    <div class="row"><a class="btn ghost" href="#/gyakorlas/kartyak?lecke=${id}">Kártyák a leckéből</a>${tasksForLesson(id).length ? `<a class="btn ghost" href="#/erettsegi?lecke=${id}">Érettségi feladatok ehhez (${tasksForLesson(id).length})</a>` : ''}</div></section></div></div>`;
  main.innerHTML = h;
  const ld = $('#lesson-done', main);
  if (ld) ld.onclick = () => {
    const s0 = Object.assign({ steps: [] }, S.lessons[id]); s0.steps = [0, 1, 2, 3, 4, 5, 6]; s0.last = Date.now();
    save('lessons', Object.assign({}, S.lessons, { [id]: s0 })); toast('Lecke kész!');
    ld.outerHTML = '<span class="chip ok">Kész</span>'; $('#end-p', main).textContent = 'Kész! Az ismétléshez használd a kártyákat és a hivatalos feladatokat.';
    const nx = $('#next-lesson', main); if (nx) nx.focus();
  };
  const map = $('.lx-map', main), mt = $('.lx-mt', main);
  const closeMap = () => { map.classList.toggle('open', false); mt.setAttribute('aria-expanded', 'false'); };
  mt.onclick = () => { const op = !map.classList.contains('open'); map.classList.toggle('open', op); mt.setAttribute('aria-expanded', String(op)); };
  $$('[data-scroll]', main).forEach(a => a.onclick = (e) => { e.preventDefault(); closeMap(); const tg = document.getElementById(a.dataset.scroll); if (tg) { tg.scrollIntoView(); const hh = /^H[23]$/.test(tg.tagName) ? tg : $('h2', tg); if (hh) { hh.setAttribute('tabindex', '-1'); hh.focus({ preventScroll: true }); } } });
  bindOnell(main, l); bindFlips(main); bindQuiz(main, l);
  hlPage(main, { names: (l.szemelyek || []).map(p => p.nev), terms: (l.fogalmak || []).map(f => f.nev), bold: 'fo' });
  $$('.lxc', main).forEach(s => { if (s.id !== 'sec-fogalmak') glossify(s); });
  fitMaps(main);
  const links = $$('.lx-ml a[data-sec]', main), curN = $('[data-curn]', main), curT = $('[data-curt]', main);
  const finish = (sid) => {
    const s0 = Object.assign({ steps: [] }, S.lessons[id]); const ch = Array.isArray(s0.ch) ? s0.ch.slice() : [];
    if (!ch.includes(sid)) ch.push(sid);
    const c = C[ids.indexOf(sid)]; if (c && c.step < 6 && lastOf[c.step] === sid && !s0.steps.includes(c.step)) s0.steps = s0.steps.concat(c.step).sort((x, y) => x - y);
    s0.ch = ch; s0.last = Date.now(); save('lessons', Object.assign({}, S.lessons, { [id]: s0 }));
    links.forEach(a => { if (a.dataset.sec === sid && !a.classList.contains('seen')) { a.classList.add('seen'); a.insertAdjacentHTML('beforeend', '<span class="sr-only"> (kész)</span>'); } });
    const nn = C.filter(x => ch.includes(x.id)).length; const b = $('.lx-bar>span', main), lb = $('[data-lxn]', main); if (b) b.style.width = pct(nn, C.length) + '%'; if (lb) lb.textContent = nn;
  };
  /* fejezetenkénti nézet (ERS.chapters): egyszerre egy fejezet, „Kész, következő” gombbal; cím nélkül az első még nem kész fejezet */
  const slugSec = stepSlug === 'osszefoglalas' && ids.includes('felidezes') ? 'felidezes' : stepSlug;
  ERS.chapters.mount($('.lx', main), { seen, start: slugSec || '', end: '.lx-end', onFinish: finish, href: (sid) => `#/tananyag/${id}/${sid}`, onShow: () => { lastRouteKey = parseHash().parts.join('/'); } });
  const anc = (location.hash.split('#')[2] || ''); const tgt = anc ? document.getElementById(anc) : slugSec ? document.getElementById('sec-' + slugSec) : null;
  if (tgt) { ERS.chapters.reveal(tgt); setTimeout(() => { tgt.scrollIntoView({ block: 'start' }); tgt.focus({ preventScroll: true }); }, 0); }
  if (!('IntersectionObserver' in window)) return;
  const setCur = (sid) => { links.forEach(a => a.dataset.sec === sid ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const i = ids.indexOf(sid); if (i >= 0) { curN.textContent = pad2(i + 1); curT.textContent = C[i].t; } };
  const io = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) setCur(en.target.id.slice(4)); }), { rootMargin: '-30% 0px -60% 0px' });
  const io2 = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { const s = en.target.closest('.lxc'); if (s) finish(s.dataset.sec); io2.unobserve(en.target); } }), { rootMargin: '-35% 0px -8% 0px' });
  $$('.lxc', main).forEach(s => { io.observe(s); const e = $('.lxc-end', s); if (e && !seen.includes(s.dataset.sec)) io2.observe(e); });
  LESSON_IO = { disconnect() { io.disconnect(); io2.disconnect(); } };
}
let LESSON_IO = null;

/* ---- a lecke eleje: 1 perc, idővonal-csík, kötelező minimum ---- */
function yearOf(s) { const m = String(s).match(/(Kr\.\s?e\.\s?)?(\d{1,4})/); return m ? (m[1] ? -+m[2] : +m[2]) : null; }
function lessonLexika(l) {
  const lx = ((D.tematika.lexika || {}).temakorok || {})[l.temakor] || {};
  const hay = norm(JSON.stringify([l.jellemzes, l.reszletek, l.miert, l.kovetkezmenyek, l.osszefuggesek, l.fogalmak, l.szemelyek, l.evszamok, l.osszefoglalas]));
  const key = (s) => norm(String(s).replace(/\(.*?\)/g, '').split(',')[0]).replace(/\s+/g, ' ').trim();
  const out = {};
  [['evszamok', 'Évszámok'], ['fogalmak', 'Fogalmak'], ['szemelyek', 'Személyek'], ['topografia', 'Helyszínek']].forEach(([k, lab]) => {
    const arr = (lx[k] || []).filter(x => { if (k === 'evszamok') { const m = String(x).match(/^((?:Kr\.\s?[eu]\.\s?)?\d{1,4}(?:[.–-]\s?\S+)?)/); const yk = m ? norm(m[1]).replace(/\s/g, '').replace(/[.]$/, '') : ''; return yk && norm(JSON.stringify(l.evszamok || [])).replace(/\s/g, '').includes(yk); } const kk = key(x); return kk.length > 2 && hay.includes(kk); });
    if (arr.length) out[lab] = arr;
  });
  return out;
}
/* ---- ok-okozati SVG folyamatábra ---- */
/* ---- térkép: mindig teljes szélességben, olvasható feliratokkal ---- */
function legendSym(j) {
  /* a minták a térkép jeleivel azonosak; "kiemel": a térkép egyetlen narancs eleme */
  const K = j.kiemel ? ' key' : '';
  const c = `--c:var(${esc(j.kiemel ? '--map-key' : (j.szin || '--map-text'))})`;
  const svg = (inner) => `<svg class="lg-sym" viewBox="0 0 28 14" aria-hidden="true" style="${c}">${inner}</svg>`;
  switch (j.jel) {
    case 'nyil': return svg(`<path d="M2,7H21" class="lg-l${K}"/><path d="M19,2.5L26,7L19,11.5Z" class="lg-f${K}"/>`);
    case 'vonal': return svg(`<path d="M2,7H26" class="lg-l w${K}"/>`);
    case 'szaggatott': return svg(`<path d="M2,7H26" class="lg-l w dash${K}"/>`);
    case 'hatar-regi': return svg(`<path d="M1,7H27" class="lg-l thin dash${K || ' dk'}"/>`);
    case 'hatar-uj': return svg(`<path d="M1,7H27" class="lg-l w${K || ' dk'}"/>`);
    case 'csata': return svg('<path d="M10,3L18,11M18,3L10,11" class="lg-x"/>');
    case 'csillag': return svg('<path transform="translate(14 7.4)" d="M0,-4.5L1.35,-1.43L4.5,-1.43L1.95,0.53L2.85,3.75L0,1.8L-2.85,3.75L-1.95,0.53L-4.5,-1.43L-1.35,-1.43Z" class="lg-star"/>');
    case 'kozpont': return svg('<circle cx="14" cy="7" r="3.6" class="lg-pt"/><circle cx="14" cy="7" r="1.4" class="lg-pti"/>');
    case 'sraff': return `<i class="tint sraff" style="${c}"></i>`;
    case 'terulet-f': return '<i class="tint f"></i>';
    case 'terulet-ex': return `<i class="tint ex" style="${c}"></i>`;
    default: { const m = /^--map-([a-e])$/.exec(j.szin || ''); return `<i class="tint" style="${c}${m ? `;--m:var(--map-mix-${m[1]})` : ''}"></i>`; }
  }
}
function mapFigureHTML(m, inLesson) {
  requireData(mapChunks([m.id]));
  return `<figure class="mapfig"><div class="map-figure" role="img" aria-label="${esc(m.alt || m.cim)}">${m.svg_tartalom || ''}</div>
  ${m.jelmagyarazat && m.jelmagyarazat.length ? `<figcaption class="legend">${inLesson ? `<b class="mf-t">${esc(m.cim)}</b>` : ''}${m.jelmagyarazat.map(j => `<span>${legendSym(j)}${esc(j.cimke)}</span>`).join('')}</figcaption>` : ''}
  ${inLesson ? `<p class="small"><a href="#/terkepek/${m.id}">A térkép magyarázata: mit figyelj meg? →</a></p>` : ''}</figure>`;
}
/* A térképek 800 egység szélesek; keskeny kijelzőn a feliratokat felnagyítjuk (min. ~10 px),
   majd az egymásra lógó feliratokat kis eltolással szétválasztjuk. Így görgetés nélkül, alapból minden olvasható. */
function fitMapLabels(svg) {
  const vb = svg.viewBox && svg.viewBox.baseVal; const w = svg.getBoundingClientRect().width;
  if (!vb || !vb.width || !w) return;
  const k = w / vb.width; if (Math.abs((svg._k || 0) - k) < 0.01) return; svg._k = k;
  const NS = 'http://www.w3.org/2000/svg';
  svg.querySelectorAll('.mnum').forEach(n => n.remove());
  const fig = svg.closest('.map-figure'); const oldList = fig && fig.nextElementSibling && fig.nextElementSibling.classList.contains('map-nums') ? fig.nextElementSibling : null; if (oldList) oldList.remove();
  const all = [...svg.querySelectorAll('text')];
  // a feliratok "glóriája" külön, kitöltés nélküli <text> a fő felirat előtt – együtt kezeljük őket
  const halo = new Map(); const texts = [];
  all.forEach((t, i) => { const n = all[i + 1]; if (t.getAttribute('fill') === 'none' && n && n.getAttribute('x') === t.getAttribute('x') && n.getAttribute('y') === t.getAttribute('y')) halo.set(n, t); else if (t.getAttribute('fill') !== 'none') texts.push(t); });
  const setAll = (t, attr, v) => { t.setAttribute(attr, v); const h = halo.get(t); if (h) h.setAttribute(attr, v); };
  all.forEach(t => { if (t._fs == null) { t._fs = parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize) || 12; t._tr = t.getAttribute('transform') || ''; t._sw = parseFloat(t.getAttribute('stroke-width')) || 0;
    t.querySelectorAll('tspan[dy]').forEach(ts => { const v = ts.getAttribute('dy'); const d = parseFloat(v); if (d && /^[-\d.]+$/.test(v)) ts.setAttribute('dy', (d / t._fs).toFixed(3) + 'em'); }); } t.style.display = ''; });
  const isCaps = (t) => t.textContent === t.textContent.toUpperCase() && /\p{Lu}{3}/u.test(t.textContent);
  texts.forEach(t => {
    const want = (t._fs >= 15 ? 10.5 : isCaps(t) ? 8.8 : 9.4) / k; const fs = Math.max(t._fs, want);
    setAll(t, 'font-size', fs.toFixed(1)); setAll(t, 'transform', t._tr);
    const h = halo.get(t); if (h && h._sw) h.setAttribute('stroke-width', Math.max(h._sw, 2.4 / k).toFixed(1));
  });
  /* jelek keskeny kijelzőn: képernyőn is kb. 5–8 px maradjanak; a saját feliratuk ugyanannyival kijjebb kerül */
  const sym = Math.max(1, 0.85 / k); const syms = [];
  svg.querySelectorAll('circle.m-pt,circle.m-pt-in').forEach(c => { if (c._r0 == null) c._r0 = +c.getAttribute('r') || 0; c.setAttribute('r', (c._r0 * sym).toFixed(2)); if (c.classList.contains('m-pt')) syms.push([+c.getAttribute('cx'), +c.getAttribute('cy'), c._r0, c.getAttribute('cx') + ',' + c.getAttribute('cy')]); });
  svg.querySelectorAll('.m-battle,.m-star').forEach(g => { if (g._t0 == null) g._t0 = (g.getAttribute('transform') || '').replace(/\s*scale\([^)]*\)/, ''); g.setAttribute('transform', sym > 1 ? `${g._t0} scale(${sym.toFixed(2)})` : g._t0); const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(g._t0); if (m) syms.push([+m[1], +m[2], 4.5, +m[1] + ',' + +m[2]]); });
  texts.forEach(t => {
    if (t._x0 == null) { t._x0 = +t.getAttribute('x'); t._y0 = +t.getAttribute('y'); t._tx = [...t.querySelectorAll(':scope > tspan[x]')].map(ts => +ts.getAttribute('x')); t._own = null;
      if (!/rotate/.test(t._tr)) { const an = t.getAttribute('text-anchor') || 'start', ay = t._y0 - t._fs * 0.35; let bd = 15;
        syms.forEach(([x, y, r, k0]) => { const d = Math.hypot(x - t._x0, y - ay); if (d < bd && (an === 'middle' ? Math.abs(x - t._x0) < 2 : an === 'end' ? x > t._x0 : x < t._x0)) { bd = d; t._own = [x, y, r, an, k0]; } }); } }
    let ox = 0, oy = 0; if (t._own) { const [x, y, r, an] = t._own, gr = r * (sym - 1); if (an === 'middle') oy = (t._y0 > y ? 1 : -1) * gr; else ox = (an === 'end' ? -1 : 1) * gr; }
    setAll(t, 'x', (t._x0 + ox).toFixed(1)); setAll(t, 'y', (t._y0 + oy).toFixed(1)); t.querySelectorAll(':scope > tspan[x]').forEach((ts, i) => ts.setAttribute('x', (t._tx[i] + ox).toFixed(1)));
  });
  if (k > 0.9) return;
  const box = (t) => { try { const b = t.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; } catch (e) { return null; } };
  /* minden elem négyszög (sarokpontokkal), így az elforgatott feliratok (folyók, tengerek, frontvonalak) ütközése is pontos; metszés: elválasztó tengelyek */
  const quad = (b) => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
  const rotQ = (q, tr) => { const m = /rotate\(([-\d.]+)(?:[ ,]+([-\d.]+)[ ,]+([-\d.]+))?\)/.exec(tr || ''); if (!m) return q; const a = +m[1] * Math.PI / 180, cx = +(m[2] || 0), cy = +(m[3] || 0), c = Math.cos(a), sn = Math.sin(a); return q.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * c]); };
  const hit = (P, Q) => { for (const R of [P, Q]) for (let i = 0; i < 4; i++) { const [x1, y1] = R[i], [x2, y2] = R[(i + 1) % 4], nx = y2 - y1, ny = x1 - x2; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, y] of P) { const v = x * nx + y * ny; if (v < a0) a0 = v; if (v > a1) a1 = v; } for (const [x, y] of Q) { const v = x * nx + y * ny; if (v < b0) b0 = v; if (v > b1) b1 = v; } if (a1 <= b0 || b1 <= a0) return false; } return true; };
  const tol = 1 / k, outside = (Q) => Q.some(([x, y]) => x < vb.x - tol || y < vb.y - tol || x > vb.x + vb.width + tol || y > vb.y + vb.height + tol);
  const pad = 1.5 / k;
  // pontjelek (város, főváros, csata, csillag) mint akadályok; a felirat a saját jelét nem kerüli
  const dots = [], dotKey = [];
  svg.querySelectorAll('circle.m-pt').forEach(c => { const r = +c.getAttribute('r') || 0; if (r && r < 12) { dots.push(quad({ x: +c.getAttribute('cx') - r, y: +c.getAttribute('cy') - r, w: 2 * r, h: 2 * r })); dotKey.push(c.getAttribute('cx') + ',' + c.getAttribute('cy')); } });
  syms.filter(d => d[2] === 4.5).forEach(([x, y]) => { const r = 4.5 * sym; dots.push(quad({ x: x - r, y: y - r, w: 2 * r, h: 2 * r })); dotKey.push(x + ',' + y); });
  // a területi (nagybetűs, dőlt, nagy) feliratok szinte a helyükön maradnak, hogy ne kerüljenek rossz ország fölé; a pontok nevei csak kicsit mozdulhatnak
  const isArea = (t) => t._fs >= 14 || /italic/.test(t.getAttribute('font-style') || '') || isCaps(t);
  const order = texts.map(t => ({ t, b: box(t), area: isArea(t), rot: /rotate/.test(t._tr), own: t._own ? t._own[4] : null })).filter(o => o.b).sort((a, b) => (b.area - a.area) || (b.b.w * b.b.h - a.b.w * a.b.h));
  const placed = []; const numbered = [];
  const tryPlace = (o, b) => {
    const h = b.h; const cand = [[0, 0]];
    if (!o.rot) {
      const ys = o.area ? [0.3, 0.55] : [0.45, 0.9]; const dxMax = o.area ? Math.min(0.12 * b.w, h) : Math.min(0.25 * b.w, 1.2 * h);
      ys.forEach(fy => [0, dxMax].forEach(dx => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sy]) => cand.push([sx * dx, sy * fy * h]))));
      cand.push([dxMax, 0], [-dxMax, 0]);
    }
    let best = null, bestScore = 1e9;
    for (const [dx, dy] of cand) {
      const nq = rotQ(quad({ x: b.x + dx - pad, y: b.y + dy - pad, w: b.w + 2 * pad, h: b.h + 2 * pad }), o.rot ? o.t._tr : '');
      const tq = rotQ(quad({ x: b.x + dx + 0.5, y: b.y + dy + 0.2 * b.h, w: b.w - 1, h: 0.6 * b.h }), o.rot ? o.t._tr : '');   // szűk (betűtest) doboz: a saját jelére nem csúszhat rá
      let sc = 0; placed.forEach(p => { if (hit(nq, p)) sc += 10; }); dots.forEach((d, i) => { if (hit(o.own === dotKey[i] ? tq : nq, d)) sc += o.area ? 4 : 10; });
      if (outside(nq)) sc += 10;   // a rajz széle levágná
      sc += (Math.abs(dx) + Math.abs(dy)) / (h * 4);
      if (sc < bestScore) { bestScore = sc; best = [dx, dy, nq]; }
    }
    return [best, bestScore];
  };
  order.forEach(o => {
    let [best, sc] = tryPlace(o, o.b);
    for (let n = 0; n < 2 && sc >= 10; n++) { // ütközik: kicsit kisebb betűvel, a helyén
      const fs = parseFloat(o.t.getAttribute('font-size')); const nfs = Math.max(fs * 0.9, 8 / k);
      if (nfs >= fs - 0.05) break;
      setAll(o.t, 'font-size', nfs.toFixed(1)); const nb = box(o.t); if (!nb) break; const r = tryPlace(o, nb); best = r[0]; sc = r[1];
    }
    // így sem fér el: a víz- és mellékfeliratok elmaradnak, a többi helyére szám kerül, a név a térkép alatti listába
    if (sc >= 10) { if (o.t.classList.contains('sea') || o.t.classList.contains('opt')) { o.t.style.display = 'none'; const hh = halo.get(o.t); if (hh) hh.style.display = 'none'; return; } numbered.push(o); return; }
    if (best && (best[0] || best[1])) setAll(o.t, 'transform', `${o.t._tr} translate(${best[0].toFixed(1)} ${best[1].toFixed(1)})`.trim());
    placed.push(best ? best[2] : rotQ(quad(o.b), o.rot ? o.t._tr : ''));
  });
  if (!numbered.length) return;
  const R = 8 / k; const items = []; const R0 = (d) => (d[1][0] - d[0][0]) / 2;   // a pont-négyszög fél szélessége = a kör sugara
  numbered.sort((a, b) => (a.b.y - b.b.y) || (a.b.x - b.b.x)).forEach((o, i) => {
    const t = o.t; const ln = [...t.querySelectorAll(':scope > tspan[x]')]; const name = (ln.length > 1 ? ln.map(x => x.textContent.replace(/-$/, '')).join(/-$/.test(ln[0].textContent) ? '' : ' ') : t.textContent).trim();
    t.style.display = 'none'; const h = halo.get(t); if (h) h.style.display = 'none';
    const anchor = t.getAttribute('text-anchor') || 'start'; const b = o.b;
    const near = dots.map(d => ({ d, dist: Math.hypot(d[0][0] + R0(d) - (anchor === 'end' ? b.x + b.w : anchor === 'middle' ? b.x + b.w / 2 : b.x), d[0][1] + R0(d) - (b.y + b.h * 0.6)) })).sort((p, q) => p.dist - q.dist)[0];
    /* a számjelölő helye: spirálisan egyre távolabb a ponttól / a felirat közepétől; a takarás mértéke sokba kerül, a távolság kevésbé */
    let pts, ax = 0, ay = 0, ar = 0;
    {
      const nearDot = !o.area && !o.rot && near && near.dist < 2.5 * b.h;
      const c0 = rotQ([[b.x + b.w / 2, b.y + b.h / 2]], o.rot ? t._tr : '')[0];   // elforgatott feliratnál a valódi (elforgatott) közép
      const bx = nearDot ? near.d[0][0] + R0(near.d) : c0[0], by = nearDot ? near.d[0][1] + R0(near.d) : c0[1], g0 = nearDot ? R0(near.d) + R + 1 / k : 0; ax = bx; ay = by; ar = nearDot ? R0(near.d) : 0;
      pts = g0 ? [] : [[bx, by, 0]];
      for (let r = 0; r <= 9; r++) { const rr = g0 + (g0 ? r : r + 1) * R * 0.9, n = Math.max(8, Math.round(2 * Math.PI * rr / (R * 1.1))); for (let i = 0; i < n; i++) { const an = i * 2 * Math.PI / n; pts.push([bx + rr * Math.cos(an), by + rr * Math.sin(an), rr - g0]); } }
    }
    const aabb = (Q) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of Q) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
    const ovA = (m, q) => Math.max(0, Math.min(m[2], q[2]) - Math.max(m[0], q[0])) * Math.max(0, Math.min(m[3], q[3]) - Math.max(m[1], q[1]));
    const search = (Rm) => { let bx = pts[0][0], by = pts[0][1], bs = 1e9;
      pts.forEach(([x, y, d]) => {
        const bq = quad({ x: x - Rm, y: y - Rm, w: 2 * Rm, h: 2 * Rm }), mb = [x - Rm, y - Rm, x + Rm, y + Rm]; let sc = Math.pow(d / R, 1.6) * 0.3;   // a jelölő maradjon a helye közelében
        placed.forEach(p => { if (hit(bq, p)) sc += 6 + 10 * ovA(mb, aabb(p)) / (4 * Rm * Rm); });
        dots.forEach(p => { if (hit(bq, p)) sc += 1.5; });
        if (outside(bq)) sc += 30;
        if (sc < bs) { bs = sc; bx = x; by = y; }
      }); return [bx, by, bs, Rm]; };
    let [cx, cy, bs, Rn] = search(R);
    if (bs >= 6) { const r2 = search(R * 0.78); if (r2[2] < bs) [cx, cy, bs, Rn] = r2; }   // zsúfolt helyen kisebb jelölő
    placed.push(quad({ x: cx - Rn, y: cy - Rn, w: 2 * Rn, h: 2 * Rn }));
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'mnum'); const dd = Math.hypot(cx - ax, cy - ay); g.dataset.d = (dd * k).toFixed(0);
    // ha a jelölő nem fért a helye mellé, vékony mutatóvonal köti oda (terület esetén egy kis ponttal a felirat helyén)
    let lead = ''; if (dd * k > 16) { const ux = (ax - cx) / dd, uy = (ay - cy) / dd, e = ar ? ar + 1 / k : 0;
      lead = `<line class="mnum-ln" x1="${(cx + ux * Rn).toFixed(1)}" y1="${(cy + uy * Rn).toFixed(1)}" x2="${(ax - ux * e).toFixed(1)}" y2="${(ay - uy * e).toFixed(1)}"/>${ar ? '' : `<circle class="mnum-pt" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="${(2 / k).toFixed(1)}"/>`}`; }
    g.innerHTML = lead + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Rn.toFixed(1)}"/><text x="${cx.toFixed(1)}" y="${(cy + Rn * 0.38).toFixed(1)}" font-size="${(Rn * 1.15).toFixed(1)}" text-anchor="middle">${i + 1}</text>`;
    svg.appendChild(g); items.push(`<li><span class="mn" aria-hidden="true">${i + 1}</span>${esc(name.replace(/\s+/g, ' '))}</li>`);
  });
  if (fig) fig.insertAdjacentHTML('afterend', `<ol class="map-nums" aria-label="A térképen számmal jelölt nevek">${items.join('')}</ol>`);
}
function fitMaps(root) {
  $$('.map-figure svg', root).forEach(s => { s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); if (!s.closest('.thumb')) fitMapLabels(s); });
}
let fitT = 0; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => fitMaps(document), 150); });

/* ---- saját vázlatábrák (szerkezet, piramis, folyamat, összevetés, adat) – mind HTML, mindig teljes szélességben ---- */
function abraBody(a) {
  const nl = (x) => `<b>${inline(x.nev)}</b>${x.leiras ? `<span>${inline(x.leiras)}</span>` : ''}`;
  if (a.tipus === 'szerkezet') {
    const arr = { le: '↓', fel: '↑', mindket: '↕' };
    return `<div class="ab-szerk">${a.szintek.map((sz, i) => `${i ? `<div class="ab-kot"><span aria-hidden="true">${arr[(a.kotok[i - 1] || {}).irany] || '↓'}</span> ${inline((a.kotok[i - 1] || {}).felirat || '')}</div>` : ''}<div class="ab-row">${sz.elemek.map(e => `<div class="ab-box${e.kiemel ? ' ab-hl' : ''}">${nl(e)}</div>`).join('')}</div>`).join('')}</div>`;
  }
  if (a.tipus === 'piramis') {
    const n = a.retegek.length;
    return `<ol class="ab-pir">${a.retegek.map((r, i) => `<li style="--w:${n > 1 ? 44 + 56 * i / (n - 1) : 100}%">${nl(r)}</li>`).join('')}</ol>`;
  }
  if (a.tipus === 'folyamat') return `<ol class="ab-fly">${a.lepesek.map((x, i) => `<li><span class="ab-n" aria-hidden="true">${i + 1}</span><div>${x.ev ? `<span class="ab-ev">${esc(x.ev)}</span>` : ''}${nl(x)}</div></li>`).join('')}</ol>`;
  if (a.tipus === 'osszevetes') {
    return `<div class="ab-ossz" style="--n:${a.oszlopok.length}"><div class="ab-oh"><span></span>${a.oszlopok.map(o => `<b>${inline(o)}</b>`).join('')}</div>${a.sorok.map(r => `<div class="ab-or"><b class="ab-sz">${inline(r.szempont)}</b>${r.ertekek.map((v, i) => `<div><span class="ab-ol">${inline(a.oszlopok[i])}:</span> ${inline(v)}</div>`).join('')}</div>`).join('')}</div>`;
  }
  if (a.tipus === 'adat') {
    const max = Math.max(...a.adatok.map(d => +d.ertek || 0)) || 1; const fmt = (v) => String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `<div class="ab-adat">${a.adatok.map(d => `<div class="ab-bar"><span class="ab-bl">${inline(d.nev)}</span><span class="ab-track"><span class="ab-fill" style="width:${Math.max(2, 100 * (+d.ertek) / max).toFixed(1)}%"></span><b>${fmt(d.ertek)} ${esc(a.egyseg || '')}</b></span></div>`).join('')}</div>`;
  }
  return '';
}
function abrakHTML(l, step) {
  const list = (l.abrak || []).filter(a => (a.lepes || 1) - 1 === step);
  if (!list.length) return '';
  return `<section class="abrak">${list.map(a => `<figure class="abra" id="abra-${esc(a.id)}" tabindex="-1"><figcaption><span class="ab-kind">${{ szerkezet: 'Szerkezeti ábra', piramis: 'Társadalmi szerkezet', folyamat: 'Folyamatábra', osszevetes: 'Összevetés', adat: 'Adatok' }[a.tipus] || 'Ábra'}</span><b>${inline(a.cim)}</b></figcaption>
    ${abraBody(a)}
    ${a.magyarazat ? `<p class="ab-mag">${inline(a.magyarazat)}</p>` : ''}
    ${a.kerdes ? `<details class="ab-q"><summary>Gondold végig</summary><p>${inline(a.kerdes)}</p></details>` : ''}
    <p class="ab-src">Saját vázlatábra${a.forras ? ` · a tények ellenőrizve: ${esc(a.forras)}` : ''}</p></figure>`).join('')}</section>`;
}
/* ---- fogalom- és rövidítés-magyarázat koppintásra ---- */
let GLOSS = null;
/* HL-BEGIN – Kiemelések (közös kód: töri + magyar). Évszám, név, fogalom, kulcsgondolat; a színek ki-be kapcsolhatók, az „Átfutás” a többi szöveget elhalványítja. */
var HL_MONX = '(?:jan|febr|márc|ápr|máj|jún|júl|aug|szept|okt|nov|dec)\\p{L}*';
var HL_MON = '(?:január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)';
var HL_PRE = '(?:Kr\\.\\s?[eu]\\.\\s?)';
var HL_RNG = '\\s?[–/-]\\s?';
var HL_YR = new RegExp('(^|[^\\p{L}\\p{N}])(' + [
  HL_PRE + '?\\d{1,2}(?:\\.?' + HL_RNG + '\\d{1,2})?\\.\\s(?:század|évezred)\\p{L}*',
  HL_PRE + '(?:kb\\.\\s)?\\d{1,4}(?:' + HL_RNG + HL_PRE + '?\\d{1,4})?(?:-\\p{L}+)?',
  '(?:1\\d{3}|20\\d{2})(?:' + HL_RNG + '(?:1\\d{3}|20\\d{2}|\\d{2})(?!\\p{N})){0,2}(?:\\.?\\s' + HL_MONX + '(?:\\s\\d{1,2}(?:\\.(?!\\p{N})|-\\p{L}+)?)?|-\\p{L}+)?',
  '[1-9]\\d{2}(?:' + HL_RNG + '(?:1\\d{3}|[1-9]\\d{2})){0,2}(?:\\.\\s' + HL_MONX + '(?:\\s\\d{1,2}\\.?)?|-\\p{L}+)?',
  HL_MON + '\\s\\d{1,2}(?:\\.(?!\\p{N})|-\\p{L}+)'
].join('|') + ')(?!\\p{N})', 'gu');
var HL_QTY = new RegExp('^\\s?(?:%|százalék|fő(?!\\p{L})|fős|főt|főnyi|ezer|ezr|ezres|ezren|ezret|millió|milliárd|km|kilométer|méter|kg|tonna|forint|Ft|pengő|korona|dollár|font(?!\\p{L})|katona|ember|lakos|tag|esküdt|hold|kh|négyzet|darab|db|oldal|sor(?!\\p{L})|perc|óra|pont|szavazat|képviselő|mandátum|szó|szav|lépés|karakter|halott|kivégzett|sebesült|résztvevő|aláírás|választópolgár|egyéni|listás|szúr|vers|tétel|áldozat|néző|cm|novell|levél|levél|ének|kötet|szonett)', 'u');
var HL_YSUF = new RegExp('-(?:ban|ben|ig|tól|től|ból|ből|as|es|ös|os|ra|re|ba|be|hoz|höz|ik|i|n|on|en|ön)\\p{L}*$', 'u');
var HL_Y3OK = new RegExp('^(?:\\*{0,2}\\)|:|\\s[–-]\\s|\\s→|,\\s\\p{L}|,\\s\\d{3,4}[),]|\\s(?:és|–)\\s\\d{3,4}|\\s(?:körül|után|előtt|táján|között|óta)(?!\\p{L})|\\s\\p{Lu})', 'u');
function hlYears(s) {
  var out = [], m; HL_YR.lastIndex = 0;
  while ((m = HL_YR.exec(s))) {
    var tok = m[2], st = m.index + m[1].length, en = st + tok.length, after = s.slice(en, en + 24), before = s.slice(Math.max(0, st - 4), st);
    if (/\d\s$/.test(before) || /^\s\d{3}(?!\d)/.test(after) || /^[.,]\d/.test(after)) continue;      // ezres tagolás: 9 603 634
    if (/^[\d\s–\/-]+$/.test(tok) && HL_QTY.test(after)) continue;                                   // mennyiség: 1000 fő, 250–300 ezer
    if (/^\d{1,2}$/.test(tok)) continue;
    if (/^[1-9]\d{2}(?:-\S+)?$/.test(tok)) {                                                          // háromjegyű szám csak évszám-környezetben
      var ok = /-/.test(tok) ? HL_YSUF.test(tok) : (HL_Y3OK.test(after) || /[†→]\s?$/.test(before));
      if (!ok || (/kb\.\s$/.test(before) && !/^(?:\)|\s(?:körül|táján))/.test(after))) continue;
    }
    out.push([st, en]);
  }
  return out;
}
var HL_GN = {}, HL_NOSOLO = {}, HL_TSTOP = {};
('István Lajos Ferenc József János Miklós Gyula Imre Sándor Károly Mihály Mátyás László Béla Géza András Endre Gábor Pál Péter Zsigmond Kálmán Dezső Ignác Lipót Tivadar Ilona Mária Erzsébet Katalin Ottó Miksa Antal Albert Attila Árpád Zoltán Tamás Jenő Ernő Győző Zsolt Ágnes Margit Magda Anna Éva Judit Lőrinc Bálint György Dániel Benedek Kelemen Farkas Menyhért Boldizsár Gergely Balázs Ádám Áron Viktor Frigyes Henrik Rudolf Vilmos Tibor Kristóf Mór Ferdinánd Márton Gáspár Bertalan Elek Lőrinc Ödön Aladár Andor Artúr Barnabás Csaba Dénes Domokos Ede Elemér Emil Ervin Géza Gusztáv Iván Jakab Kázmér Lénárd Lukács Márk Mózes Oszkár Pongrác Rezső Richárd Simon Szilárd Vince Zsuzsanna Klára Ilona Teréz Terézia Júlia Piroska Rozália Borbála Dorottya Gizella Hedvig Izabella Kinga Lili Sarolta Vilma Zita Emma Flóra Irén Jolán Krisztina Sára Valéria ' +
 'Kuno Döme Gordon Máté Amadé Ulászló Lázár Manfréd Gedeon Hanna Nándor Sebestyén Krisztina ' +
 'Matthew Gavrilo Joseph Hermann Ernst Claus Raoul Konrad Josip Lech Nicolae Alexander Borisz Slobodan Edvard Szaddám Mahátma Kliment Jean-Jacques Oliver Filippo Donato Sandro Antonio Edmund Alfred Julius Abraham Kemal Philippe Erwin Bernard Angelo Oskar Pontius Isaac Nikolausz Guillaume François Agatha Napóleon Teng Oszama William John George James Thomas Henry Richard Charles Robert Edgar Ernest Franz Fjodor Lev Gabriel Adam Woodrow Georges Werner Carl Karl Vasco Bartolomeu Amerigo Hernán Francisco Marco Klemens Otto Benito Adolf Winston Franklin Harry Dwight Nyikita Mihail Vlagyimir Joszif Lavrentyij Leonyid Ronald Margaret Helmut Jean Jacques Pierre Louis Maximilien Honoré Victor Gustave Émile Charles-Louis Friedrich Johann Wolfgang Heinrich Thomas Bertolt Samuel Arthur Anton Alekszandr Nyikolaj Lev Fjodor Ivan Dante Giovanni Francesco Niccolò Miguel Federico Pablo Gabriel Albert Paul Jorge Ernest Franz Rainer Eugène Henrik Molière Jules').split(' ').forEach(function (x) { if (x) HL_GN[x] = 1; });
('Nagy Kis Szent Fekete Fehér Szép Vak Kun Német Török Orosz Magyar Horváth Kovács Szabó Tóth Új Ifjabb Ifj. Id. Sir Lord von van de da di la le del der Tengerész Hódító Kegyes Bölcs Oroszlánszívű').split(' ').forEach(function (x) { if (x) HL_NOSOLO[x] = 1; });
('király királyság háború ország nemzet egyház város forradalom birodalom nemesség polgár paraszt munkás állam vallás kultúra gazdaság társadalom politika század évszázad évtized kereszténység mű művek vers költő író').split(' ').forEach(function (x) { HL_TSTOP[x] = 1; });
function hlEscR(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
var HL_UP = new RegExp('^\\p{Lu}', 'u');
var HL_TITLE = /\s+(?:lengyel\s+|német\s+|francia\s+|orosz\s+|római\s+|bizánci\s+)?(?:fejedelem|herceg|hercegnő|pápa|király|királyné|királynő|nádor|apostol|császár|császárné|cár|kancellár|érsek|püspök|vezér|szultán|bán|gróf|kalifa|próféta|tábornok|marsall)$/;
var HL_ORIG = /^(?:Kasztíliai|Loyolai|Luxemburgi|Rotterdami|Aragóniai|Savoyai|Anjou|Habsburg|Aquinói|Clairvaux-i|Assisi|Orániai|Árpád-házi|Szalézi|Canterburyi|Pádovai|Nursiai)$/;
var HL_ALIAS = { 'Bonaparte Napóleon': 'Napóleon', 'Mao Ce-tung': 'Mao', 'Publius Vergilius Maro': 'Vergilius', 'Quintus Horatius Flaccus': 'Horatius', 'Publius Ovidius Naso': 'Ovidius', 'Gaius Valerius Catullus': 'Catullus', 'Tinódi Lantos Sebestyén': 'Tinódi', 'Leonardo da Vinci': 'Leonardo', 'Oszama bin Laden': 'bin Laden', 'Teng Hsziao-ping': '' };
var HL_PART = /^(?:da|de|di|del|der|von|van|bin|la|le|ibn|y)$/;
function hlNameVariants(raw) {
  var out = [];
  function add(x) { if (x && x.length >= 3 && out.indexOf(x) < 0) out.push(x); }
  String(raw || '').replace(/[†*„”"]/g, ' ').split(/,|;|\s+és\s+/).forEach(function (n0) {
    var par = (n0.match(/\(([^)]*)\)/) || [])[1] || '', n = n0.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), titled = false;
    while (HL_TITLE.test(n)) { n = n.replace(HL_TITLE, ''); titled = true; }
    if (n.length < 3 || !HL_UP.test(n)) return;
    var tk = n.split(' ');
    if (tk.some(function (t) { return !HL_UP.test(t) && !HL_PART.test(t) && !/^[IVXL]+\.$/.test(t); })) return;   // szerepnév („Szökött jobbágy”), nem személy
    add(n);
    if (Object.prototype.hasOwnProperty.call(HL_ALIAS, n)) { add(HL_ALIAS[n]); return; }
    if (/^[IVXL]+\.$/.test(tk[0])) {                                   // uralkodó: IV. Béla → Béla; I. (Szent) István → Szent István
      var rest = tk.slice(1).join(' ');
      if (par && HL_UP.test(par)) { if (par.indexOf(' ') < 0) add(par + ' ' + rest); else add(par); }
      if (tk.length === 2) add(rest); else if (tk.length === 3) { add(rest); if (!HL_NOSOLO[tk[1]] && !HL_GN[tk[1]]) add(tk[1]); }
      return;
    }
    if (par && HL_UP.test(par) && (par.indexOf(' ') > 0 ? par.split(' ').length <= 3 : (!HL_NOSOLO[par] && par.length >= 4))) add(par);
    if (tk.length === 1) return;
    var cap = tk.filter(function (t) { return HL_UP.test(t) && !HL_NOSOLO[t]; }), f = cap[0], l = cap[cap.length - 1];
    if (titled && tk.length === 1) return;
    if (!f || f === l) { if (f && f.length >= 4 && !HL_GN[f]) add(f); return; }
    if (HL_ORIG.test(f)) { add(l); return; }
    if (HL_GN[l] && !HL_GN[f]) add(f); else if (HL_GN[f] && !HL_GN[l]) add(l);
  });
  return out;
}
function hlTermVariants(raw) {
  var out = [];
  String(raw || '').replace(/\*+/g, '').replace(/[()]/g, ',').split(/[,\/;]|\s[–-]\s/).forEach(function (t) {
    t = t.replace(/\s+/g, ' ').trim();
    if (t.length < 4 || t.length > 42 || HL_TSTOP[t.toLowerCase()] || out.indexOf(t) >= 0) return;
    out.push(t);
  });
  return out;
}
function hlPat(v) { return hlEscR(v).replace(/a$/, '[aá]').replace(/e$/, '[eé]'); }
/* ctx: { names: [nyers nevek], terms: [nyers fogalmak], titles: [művek címei] } → előkészített illesztők */
function hlPrep(ctx) {
  function group(list, variantsOf, flags, tail) {
    var items = [], seenV = {};
    (list || []).forEach(function (raw) { var key = String(raw); variantsOf(raw).forEach(function (v) { var k = flags.indexOf('i') >= 0 ? v.toLowerCase() : v; if (seenV[k]) return; seenV[k] = 1; items.push({ v: v, key: key, re: new RegExp('^' + hlPat(v) + '$', flags) }); }); });
    items.sort(function (a, b) { return b.v.length - a.v.length; });
    if (!items.length) return null;
    return { items: items, re: new RegExp('(^|[^\\p{L}\\p{N}])(' + items.map(function (x) { return hlPat(x.v); }).join('|') + ')(\\p{L}{0,' + tail + '})(?![\\p{L}\\p{N}])', 'g' + flags) };
  }
  var tt = {};
  (ctx.titles || []).forEach(function (t) { tt[String(t).toLowerCase().replace(/[.,!?…]+$/, '').trim()] = 1; });
  return { nv: group(ctx.names, hlNameVariants, 'u', 5), fo: group(ctx.terms, hlTermVariants, 'iu', 6), titles: tt, hasTitles: !!(ctx.titles && ctx.titles.length), bd: ctx.bold || 'km' };
}
function hlWhich(g, word) { for (var i = 0; i < g.items.length; i++) if (g.items[i].re.test(word)) return g.items[i].key; return null; }
function hlScan(g, s) { var out = [], m; if (!g) return out; g.re.lastIndex = 0; while ((m = g.re.exec(s))) { var st = m.index + m[1].length, k = hlWhich(g, m[2]); if (k) out.push([st, st + m[2].length + m[3].length, k]); } return out; }
/* félkövér rész besorolása: teljes évszám → ev; ha (zárójel nélkül) legalább 60%-a név/fogalom → nv/fo; különben ctx.bold (alapból kulcsgondolat) */
function hlClassify(el, P, seen) {
  var t = el.textContent.replace(/\s+/g, ' ').trim(), nx = el.nextSibling;
  var pv = el.previousSibling, atStart = !pv || (pv.nodeType === 3 && !pv.nodeValue.trim() && !pv.previousSibling);
  if (!t || /[:：]$/.test(t) || (nx && nx.nodeType === 3 && /^\s*:/.test(nx.nodeValue)) || (atStart && /[?]$/.test(t))) return null;   // címke („Bevezetés:”, „Kik maradtak ki?”)
  var y = hlYears(t), yc = 0; y.forEach(function (r) { yc += r[1] - r[0]; }); if (y.length && y[0][0] === 0 && yc >= t.length * 0.4) return yc >= t.length * 0.7 ? 'ev' : 'mix';   // „1335-ben Visegrádon”: csak a dátum
  var core = t.replace(/\s*\([^)]*\)\s*/g, ' ').trim() || t, cats = ['nv', 'fo'];
  for (var c = 0; c < 2; c++) {
    var hits = hlScan(P[cats[c]], core), cov = 0;
    hits.forEach(function (h) { cov += h[1] - h[0]; });
    if (hits.length && cov >= core.length * 0.6) { hits.forEach(function (h) { seen[cats[c]][h[2]] = 1; }); return cats[c]; }
  }
  return P.bd === 'auto' ? (/\s/.test(core) ? 'km' : 'fo') : P.bd;   // auto: egy szó = fogalom, szókapcsolat = kulcsgondolat
}
var HL_SKIP = 'a,button,h1,h2,h3,h4,h5,summary,code,svg,label,input,textarea,select,.hl,.hl-skip,.chip,.lx-lbl,.gl-pop,.okl,.badge,.obn,.lx-pn,dt,.lx-leads>li>b,.an-parts b,.lx-wm,.sr-only';
function hlApply(root, ctx) {
  if (!root) return;
  var P = hlPrep(ctx || {}), ev = [];
  var w = document.createTreeWalker(root, 5, { acceptNode: function (n) {          // 5 = elemek + szövegek
    if (n.nodeType === 3) return n.nodeValue.trim() ? 1 : 3;
    var tg = n.tagName;
    if (/^H[2-5]$/.test(tg) || n.classList.contains('hl-sec')) ev.push(['sec']);
    if (tg === 'STRONG' || tg === 'B') { if (!n.closest(HL_SKIP)) ev.push(['b', n]); return 2; }
    if (P.hasTitles && (tg === 'EM' || tg === 'I')) { if (!n.closest(HL_SKIP)) ev.push(['i', n]); return 2; }
    return n.matches(HL_SKIP) ? 2 : 3;
  } });
  while (w.nextNode()) if (w.currentNode.nodeType === 3) ev.push(['t', w.currentNode]);
  var seen = { nv: {}, fo: {} };
  ev.forEach(function (e) {
    if (e[0] === 'sec') { seen = { nv: {}, fo: seen.fo }; return; }
    if (e[0] === 'b') { var c = hlClassify(e[1], P, seen); if (c === 'mix') { var tw = document.createTreeWalker(e[1], 4), tn = []; while (tw.nextNode()) tn.push(tw.currentNode); tn.forEach(doText); } else if (c) e[1].classList.add('hl', 'hl-' + c); return; }
    if (e[0] === 'i') { var tt = e[1].textContent.toLowerCase().replace(/[.,!?…]+$/, '').trim(); if (P.titles[tt]) e[1].classList.add('hl', 'hl-nv'); return; }
    doText(e[1]);
  });
  function doText(node) {
    var s = node.nodeValue, R = [];
    hlYears(s).forEach(function (r) { R.push([r[0], r[1], 'ev']); });
    ['nv', 'fo'].forEach(function (c) { hlScan(P[c], s).forEach(function (h) { R.push([h[0], h[1], c, h[2]]); }); });
    if (!R.length) return;
    R.sort(function (a, b) { return a[0] - b[0] || (b[1] - b[0]) - (a[1] - a[0]); });
    var keep = [], end = -1;
    R.forEach(function (r) { if (r[0] < end) return; if (r[3] !== undefined) { if (seen[r[2]][r[3]]) return; seen[r[2]][r[3]] = 1; } keep.push(r); end = r[1]; });
    if (!keep.length) return;
    var fr = document.createDocumentFragment(), last = 0;
    keep.forEach(function (r) {
      if (r[0] > last) fr.appendChild(document.createTextNode(s.slice(last, r[0])));
      var sp = document.createElement('span'); sp.className = 'hl hl-' + r[2]; sp.textContent = s.slice(r[0], r[1]); fr.appendChild(sp); last = r[1];
    });
    if (last < s.length) fr.appendChild(document.createTextNode(s.slice(last)));
    node.parentNode.replaceChild(fr, node);
  }
}
var HL_CATS = ['ev', 'nv', 'fo', 'km'], HL_MEM = {};
function hlPrefs(key) { try { var v = JSON.parse(window.localStorage.getItem(key) || 'null'); if (v && typeof v === 'object' && Array.isArray(v.off)) return v; } catch (e) { if (HL_MEM[key]) return HL_MEM[key]; } return { off: [] }; }
function hlSave(key, p) { HL_MEM[key] = p; try { window.localStorage.setItem(key, JSON.stringify(p)); } catch (e) {} }
function hlRootSync(key) { var p = hlPrefs(key), r = document.documentElement; HL_CATS.forEach(function (c) { r.classList.toggle('hlo-' + c, p.off.indexOf(c) >= 0); }); return p; }
/* labels: { ev, nv, fo, km } feliratok; a sáv a kiemelt tartalom fölé kerül */
function hlBarHTML(labels) {
  return '<div class="hl-bar" role="group" aria-label="Kiemelések"><span class="hl-bl"><svg class="hl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 4.5 5 5-8.8 8.8-5.6.6.6-5.6z"/><path d="M4 21h7"/></svg>Kiemelések</span>' +
    '<button type="button" class="hl-t hl-sk" data-hl="skim" aria-pressed="false"><svg class="hl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>Átfutás</button><div class="hl-ts">' +
    HL_CATS.map(function (c) { return '<button type="button" class="hl-t" data-hl="' + c + '" aria-pressed="true"><i class="hl-sw hl-sw-' + c + '" aria-hidden="true"></i><span class="hl-tl">' + labels[c] + '</span><span class="hl-n"></span></button>'; }).join('') +
    '</div><p class="hl-hint">Kattints egy színre a ki- vagy bekapcsolásához. Az <b>Átfutás</b> elhalványítja a többi szöveget, így csak a kiemelt részek maradnak élesek.</p></div>';
}
/* minden megjelenítés után: számlálók, gombállapot; az átfutás oldalanként indul kikapcsolva */
function hlSync(main, key) {
  var p = hlRootSync(key); document.documentElement.classList.remove('hl-skim');
  Array.prototype.forEach.call(main.querySelectorAll('.hl-bar'), function (bar) {
    Array.prototype.forEach.call(bar.querySelectorAll('.hl-t'), function (b) {
      var c = b.getAttribute('data-hl');
      if (c === 'skim') { b.setAttribute('aria-pressed', 'false'); return; }
      var n = main.querySelectorAll('.hlx .hl-' + c).length;
      b.hidden = !n; b.querySelector('.hl-n').textContent = n; b.setAttribute('aria-pressed', String(p.off.indexOf(c) < 0));
    });
  });
}
function hlWire(key) {
  hlRootSync(key);
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.hl-t') : null; if (!b) return;
    var c = b.getAttribute('data-hl'), r = document.documentElement;
    if (c === 'skim') { var on = !r.classList.contains('hl-skim'); r.classList.toggle('hl-skim', on); Array.prototype.forEach.call(document.querySelectorAll('.hl-sk'), function (x) { x.setAttribute('aria-pressed', String(on)); }); return; }
    var p = hlPrefs(key), i = p.off.indexOf(c); if (i >= 0) p.off.splice(i, 1); else p.off.push(c);
    hlSave(key, p); hlRootSync(key);
    Array.prototype.forEach.call(document.querySelectorAll('.hl-t[data-hl="' + c + '"]'), function (x) { x.setAttribute('aria-pressed', String(i >= 0)); });
  });
}
/* HL-END */
/* GY-BEGIN – Gyengeségtérkép (közös kód: töri + magyar). Minden szóbeli tételhez jelek (önértékelés, felelet-gyakorlás, szimulátor, leckekvízek)
   súlyozott átlaga ad színt: zöld = megy, sárga = bizonytalan, piros = még nem, szürke = nincs adat. Csak leckekvíz alapján egy tétel legfeljebb sárga. */
var GY_LV = { ok: ['Megy', '✓'], mid: ['Bizonytalan', '~'], no: ['Még nem', '!'], none: ['Nincs adat', '·'] };
var GY_RV = { ok: 1, mid: 0.5, no: 0 };
var GY_DAY = 86400000, GY_OLD = 21, GY_N = 0;
function gyEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function gyAgo(ts, now) {
  if (!ts) return '';
  var d = Math.floor(((now || Date.now()) - ts) / GY_DAY);
  return d <= 0 ? 'ma' : d === 1 ? 'tegnap' : d < 7 ? d + ' napja' : d < 60 ? Math.floor(d / 7) + ' hete' : Math.floor(d / 30) + ' hónapja';
}
/* Önértékelés mint jel: { v: 'ok'|'mid'|'no', ts } → jel vagy null */
function gyRateSig(r) { return r && GY_RV.hasOwnProperty(r.v) ? { k: 'rate', v: GY_RV[r.v], w: 1, ts: r.ts || 0, txt: 'Önértékelés: ' + GY_LV[r.v][0].toLowerCase() } : null; }
/* sig: [{ k: 'rate'|'prac'|'sim'|'quiz', v: 0..1, w: súly, ts, txt }] → { lv, score, ts, stale, sig } */
function gyCombine(sig, now) {
  sig = (sig || []).filter(function (s) { return s && typeof s.v === 'number' && isFinite(s.v) && s.w > 0; });
  if (!sig.length) return { lv: 'none', score: -1, ts: 0, stale: false, sig: [] };
  var w = 0, a = 0, ts = 0, direct = false;
  sig.forEach(function (s) { var v = Math.max(0, Math.min(1, s.v)); w += s.w; a += v * s.w; if (s.ts > ts) ts = s.ts; if (s.k !== 'quiz') direct = true; });
  var sc = a / w, lv = sc >= 0.75 ? 'ok' : sc >= 0.45 ? 'mid' : 'no';
  if (!direct && lv === 'ok') lv = 'mid';
  return { lv: lv, score: sc, ts: ts, stale: ts > 0 && (now || Date.now()) - ts > GY_OLD * GY_DAY, sig: sig };
}
/* Sorrend az „Ezzel foglalkozz most” listához: piros → sárga → még nem gyakorolt → régen gyakorolt zöld */
function gyRank(r) { return r.lv === 'no' ? r.score : r.lv === 'mid' ? 1 + r.score : r.lv === 'none' ? 2 : r.stale ? 3 : -1; }
function gyCount(items) { var c = { ok: 0, mid: 0, no: 0, none: 0 }; items.forEach(function (it) { c[it.res.lv]++; }); return c; }
function gyTop(items, n) {
  return items.map(function (it, i) { return { it: it, r: gyRank(it.res), i: i }; }).filter(function (x) { return x.r >= 0; })
    .sort(function (a, b) { return a.r - b.r || a.i - b.i; }).slice(0, n).map(function (x) { return x.it; });
}
/* Rövid összegzés a közös kezdőoldalnak (localStorage, a tantárgy saját kulcsán) */
function gySummary(items) {
  var c = gyCount(items);
  return { v: 1, ts: Date.now(), n: items.length, ok: c.ok, mid: c.mid, no: c.no, none: c.none, top: gyTop(items, 3).map(function (it) { return { n: String(it.num), t: String(it.title).slice(0, 90), h: it.href, lv: it.res.lv }; }) };
}
function gySave(app, items) { try { localStorage.setItem('erettsegi:gy:' + app, JSON.stringify(gySummary(items))); } catch (e) {} }
var GY_CLOCK = '<svg class="gy-clk" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.6V8l2.3 1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
function gyWhy(r, now) {
  if (r.lv === 'none') return 'Még nem gyakoroltad, és nem is értékelted.';
  var t = r.sig.map(function (s) { return s.txt; }).join(' · ');
  return t + (r.ts ? ' · utoljára ' + gyAgo(r.ts, now) : '');
}
function gyBar(c, n) {
  return '<div class="gy-bar" aria-hidden="true">' + ['ok', 'mid', 'no', 'none'].map(function (k) { return c[k] ? '<span class="gy-' + k + '" style="flex-grow:' + c[k] + '"></span>' : ''; }).join('') + '</div>' +
    '<ul class="gy-leg" aria-label="Összesítés: ' + n + ' tétel">' + ['ok', 'mid', 'no', 'none'].map(function (k) { return '<li class="gy-' + k + '"><span class="gy-sw" aria-hidden="true">' + GY_LV[k][1] + '</span>' + GY_LV[k][0] + ' <b>' + c[k] + '</b></li>'; }).join('') + '</ul>';
}
function gyTile(it, cls) {
  var r = it.res, l = GY_LV[r.lv];
  return '<a class="gy-tile gy-' + r.lv + (r.stale ? ' gy-old' : '') + (cls ? ' ' + cls : '') + '" href="' + gyEsc(it.href) + '" title="' + gyEsc(it.title) + '" aria-label="' + gyEsc((it.aria || it.num + '. tétel') + ': ' + it.title + ' – ' + l[0].toLowerCase() + (r.stale ? ', régen gyakoroltad' : '')) + '">' +
    '<span class="gy-n">' + gyEsc(cls && it.mini ? it.mini : it.num) + '</span><span class="gy-s" aria-hidden="true">' + (r.stale ? GY_CLOCK : '') + l[1] + '</span>' + (cls ? '' : '<span class="gy-tt" aria-hidden="true">' + gyEsc(it.title) + '</span>') + '</a>';
}
/* groups: [{ label, items: [{ id, num, title, href, act: { href, label }, res, mini?: rövid jel a teendőlistában, aria?: a tétel megnevezése felolvasáshoz }] }]
   o: { compact: csak sáv + jelmagyarázat; more: link a részletekhez; how: magyarázó szöveg (HTML); hid: a címsor azonosítója } */
function gyMapHTML(groups, o) {
  o = o || {};
  var all = [], now = Date.now(), hid = o.hid || 'gy-h';
  groups.forEach(function (g) { all = all.concat(g.items); });
  var c = gyCount(all), h = '<section class="gy' + (o.compact ? ' gy-compact' : '') + '" aria-labelledby="' + hid + '"><div class="gy-head"><h2 id="' + hid + '">' + (o.title || 'Gyengeségtérkép') + '</h2>' +
    '<p class="gy-sub">' + (c.none === all.length ? 'Még nincs adat: értékeld a tételeket, vagy gyakorold őket, és a térkép kiszíneződik.' : c.ok + ' tétel megy a ' + all.length + '-ből' + (c.no ? ', ' + c.no + ' még nem' : '') + '.') + '</p></div>' + gyBar(c, all.length);
  if (o.compact) return h + (o.more ? '<p class="gy-more"><a href="' + gyEsc(o.more) + '">A teljes térkép és a teendők a Szóbeli oldalon →</a></p>' : '') + '</section>';
  groups.forEach(function (g) { if (g.items.length) h += (g.label ? '<h3 class="gy-gl">' + gyEsc(g.label) + '</h3>' : '') + '<div class="gy-map">' + g.items.map(function (it) { return gyTile(it); }).join('') + '</div>'; });
  var top = gyTop(all, 5);
  h += '<h3 class="gy-gl">Ezzel foglalkozz most</h3>';
  if (!top.length) h += '<p class="gy-done">Minden tétel zöld, és mindet nemrég gyakoroltad. Három hét után a régen gyakorolt tételek ide visszakerülnek.</p>';
  else {
    if (c.none === all.length) h += '<p class="gy-sub">Kezdd azzal, hogy minden tételnél bejelölöd, mennyire megy (a tétel oldalán a „Hogy megy ez a tétel?” soron). Ez tételenként egy kattintás, és máris látod, mire figyelj.</p>';
    h += '<ol class="gy-top">' + top.map(function (it) {
      return '<li>' + gyTile(it, 'gy-mini') + '<div class="gy-tx"><a class="gy-tl" href="' + gyEsc(it.href) + '">' + gyEsc(it.title) + '</a><span class="gy-why">' + gyEsc(gyWhy(it.res, now)) + '</span></div>' +
        (it.act ? '<a class="gy-act" href="' + gyEsc(it.act.href) + '">' + gyEsc(it.act.label) + '</a>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  if (o.how) h += '<details class="gy-how"><summary>Hogyan számolódik a szín?</summary><div>' + o.how + '</div></details>';
  return h + '</section>';
}
/* Önértékelő gombsor egy tételhez. id: a tétel kulcsa; r: { v, ts } vagy undefined */
function gyRateHTML(id, r, label) {
  var cur = r && r.v, lid = 'gy-rl-' + (++GY_N);
  return '<div class="gy-rate" data-gy-id="' + gyEsc(id) + '"><span class="gy-rl" id="' + lid + '">' + gyEsc(label || 'Hogy megy ez a tétel?') + '</span>' +
    '<div class="gy-rb" role="group" aria-labelledby="' + lid + '">' + ['ok', 'mid', 'no'].map(function (k) { return '<button type="button" class="gy-rbtn gy-' + k + '" data-gy-rate="' + k + '" aria-pressed="' + (cur === k) + '"><span class="gy-sw" aria-hidden="true">' + GY_LV[k][1] + '</span>' + GY_LV[k][0] + '</button>'; }).join('') + '</div>' +
    '<span class="gy-rt" role="status">' + (cur ? 'Utoljára ' + gyAgo(r.ts) + ' értékelted.' : 'A jelölésed a gyengeségtérképbe kerül.') + '</span></div>';
}
/* A gombsor működése: újrakattintás törli a jelölést; ugyanannak a tételnek minden gombsora az oldalon együtt frissül. cb(v | null) */
function gyRateBind(root, cb) {
  if (!root) return;
  [].forEach.call(root.querySelectorAll('.gy-rate'), function (box) {
    if (box.getAttribute('data-gy-on')) return; box.setAttribute('data-gy-on', '1');
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-gy-rate]') : null; if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true', v = on ? b.getAttribute('data-gy-rate') : null, id = box.getAttribute('data-gy-id');
      [].forEach.call(document.querySelectorAll('.gy-rate'), function (x) {
        if (x.getAttribute('data-gy-id') !== id) return;
        [].forEach.call(x.querySelectorAll('[data-gy-rate]'), function (y) { y.setAttribute('aria-pressed', String(!!v && y.getAttribute('data-gy-rate') === v)); });
        var st = x.querySelector('.gy-rt'); if (st) st.textContent = v ? 'Elmentve: ' + GY_LV[v][0].toLowerCase() + '. A gyengeségtérkép frissült.' : 'Jelölés törölve.';
      });
      cb(v);
    });
  });
}
/* GY-END */
const HL_KEY = PREFIX + 'hl', HL_LAB = { ev: 'Évszámok', nv: 'Személyek', fo: 'Fogalmak', km: 'Kulcsgondolatok' };
function hlPage(main, ctx) { $$('.hlx', main).forEach(x => hlApply(x, ctx)); hlSync(main, HL_KEY); }
hlWire(HL_KEY);
function glossData() {
  if (GLOSS) return GLOSS;
  const terms = [];
  const STOP = new Set(['király', 'királyság', 'háború', 'ország', 'nemzet', 'egyház', 'város', 'forradalom', 'birodalom', 'nemesség', 'polgár', 'paraszt', 'munkás', 'állam', 'szent', 'vallás', 'kultúra', 'gazdaság', 'társadalom', 'politika', 'század', 'évszázad', 'évtized', 'kereszténység']);
  (D.fogalomtar || []).forEach(f => { const n = f.nev.replace(/\s*\(.*?\)\s*/g, '').trim(); if (STOP.has(n.toLowerCase())) return; if ((n.includes(' ') ? n.length >= 5 : n.length >= 6) && n.length <= 40) terms.push({ t: n, d: f.def, href: `#/fogalomtar?q=${encodeURIComponent(f.nev)}` }); });
  Object.entries(((D.rovidites || {}).lista) || {}).forEach(([k, v]) => terms.push({ t: k, d: v, abbr: true }));
  terms.sort((a, b) => b.t.length - a.t.length);
  const escR = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(^|[^\\p{L}\\p{N}])(' + terms.map(x => escR(x.t)).join('|') + ')', 'giu');
  const byKey = Object.create(null); terms.forEach(x => { const k = x.abbr ? x.t : x.t.toLowerCase(); if (!byKey[k]) byKey[k] = x; });
  return (GLOSS = { re, byKey });
}
function glossify(root) {
  if (!root) return;
  const { re, byKey } = glossData(); const used = new Set(); let count = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { const p = n.parentElement; if (!p || p.closest('a,button,h1,h2,h3,h4,summary,.gl-pop,.chip,svg,.legend,textarea,.tl-strip,.notice.ok,.lx-box.tint,.lx-era,.lx-tl-y,.lx-lbl')) return NodeFilter.FILTER_REJECT; return n.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (count >= 30) break;
    const txt = n.nodeValue; re.lastIndex = 0; let m, last = 0; const frag = document.createDocumentFragment(); let changed = false;
    while ((m = re.exec(txt)) && count < 30) {
      const word = m[2]; const isAbbr = /^[A-ZÁÉÍÓÖŐÚÜŰ]{2,6}$/.test(word); const ent = isAbbr ? byKey[word] : byKey[word.toLowerCase()];
      if (!ent || used.has(ent.t)) continue;
      const tail = (txt.slice(m.index + m[0].length).match(/^[\p{L}]*/u) || [''])[0]; if (tail.length > 4 || (isAbbr && tail.length > 0 && !/^-/.test(tail))) continue;
      if (isAbbr && !ent.abbr) continue;
      used.add(ent.t); count++; changed = true;
      const start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(txt.slice(last, start)));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gl'; const tl = isAbbr ? '' : tail; b.textContent = word + tl; b.setAttribute('aria-expanded', 'false');
      b.dataset.d = ent.d; if (ent.href) b.dataset.h = ent.href;
      frag.appendChild(b); last = start + word.length + tl.length;
    }
    if (changed) { frag.appendChild(document.createTextNode(txt.slice(last))); n.parentNode.replaceChild(frag, n); }
  }
  $$('button.gl', root).forEach(b => b.addEventListener('keydown', (e) => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { b.click(); } }));
  $$('button.gl', root).forEach(b => b.onclick = () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    const nx = b.nextElementSibling; if (nx && nx.classList.contains('gl-pop')) nx.remove();
    b.setAttribute('aria-expanded', String(!open));
    if (!open) { const p = document.createElement('span'); p.className = 'gl-pop'; p.setAttribute('role', 'note'); p.innerHTML = `${inline(b.dataset.d)}${b.dataset.h ? ` <a href="${esc(b.dataset.h)}">Fogalomtár →</a>` : ''}`; b.after(p); }
  });
}
/* ---- mini-kérdések ---- */
function quizHTML(l, q) {
  const k = qkey(l.id, q.id); const st = S.quiz[k];
  let body = '';
  if (q.tipus === 'valaszt' || q.tipus === 'hianyzo') body = `<p class="qk">${inline(q.k).replace('___', '<span class="blank">_____</span>')}</p><div class="qopts">${q.opciok.map((o, i) => `<button class="opt" data-i="${i}">${inline(o)}</button>`).join('')}</div>`;
  else if (q.tipus === 'igazhamis') body = `<p class="qk"><span class="small muted">Igaz vagy hamis?</span><br>${inline(q.k)}</p><div class="qopts row"><button class="opt" data-i="1" style="width:auto;flex:1">Igaz</button><button class="opt" data-i="0" style="width:auto;flex:1">Hamis</button></div>`;
  else if (q.tipus === 'parosit') { const rights = shuffle(q.parok.map(p => p[1])); body = `<p class="qk">${inline(q.k)}</p>${q.parok.map((p, i) => `<label class="field pair">${inline(p[0])}<select data-p="${i}"><option value="">– válassz –</option>${rights.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>`).join('')}<button class="btn small primary" data-check>Ellenőrzés</button>`; }
  else if (q.tipus === 'sorrend') { const sh = shuffle(q.elemek.map((e, i) => i)); body = `<p class="qk">${inline(q.k)}</p><ol class="order" data-order="${sh.join(',')}">${sh.map(i => `<li data-i="${i}"><span>${inline(q.elemek[i].t)}</span><span class="ord-btns"><button class="btn small" data-up aria-label="Feljebb: ${esc(q.elemek[i].t.replace(/\*/g, ''))}">↑</button><button class="btn small" data-down aria-label="Lejjebb: ${esc(q.elemek[i].t.replace(/\*/g, ''))}">↓</button></span></li>`).join('')}</ol><button class="btn small primary" data-check>Ellenőrzés</button>`; }
  return `<div class="quiz card" data-qk="${esc(k)}" data-qid="${esc(q.id)}" data-lid="${esc(l.id)}">${st ? `<span class="chip ${st} qst">${st === 'ok' ? 'korábban: jó' : 'korábban: nem ment'}</span>` : ''}${body}
    <div class="row qfoot"><button class="btn small ghost" data-idk>Nem tudom, mutasd</button></div><div class="qres" aria-live="polite"></div></div>`;
}
function quizAnswerText(q) {
  if (q.tipus === 'valaszt' || q.tipus === 'hianyzo') return q.opciok[q.helyes];
  if (q.tipus === 'igazhamis') return q.helyes ? 'Igaz' : 'Hamis';
  if (q.tipus === 'parosit') return q.parok.map(p => `${p[0]} – ${p[1]}`).join('; ');
  if (q.tipus === 'sorrend') return q.elemek.map(e => `${e.ev}: ${e.t}`).join(' → ');
  return '';
}
function bindQuiz(root, l) {
  $$('.quiz', root).forEach(card => {
    const lid = card.dataset.lid || l.id; const q = QUIZ[lid].find(x => x.id === card.dataset.qid); const k = card.dataset.qk; const res = $('.qres', card);
    let done = false;
    const finish = (good, idk) => {
      if (done) return; done = true; card.classList.add('answered');
      save('quiz', Object.assign({}, S.quiz, { [k]: good ? 'ok' : 'bad' }));
      if (!good) srsSet('q:' + k, ERS.srs.next(null, 1, srsOpt()));
      res.innerHTML = `<div class="notice ${good ? 'ok' : 'bad'}"><b>${good ? '✓ Helyes!' : idk ? 'A helyes válasz:' : '✗ Nem egészen.'}</b> ${good ? '' : `<span>${inline(quizAnswerText(q))}</span><br>`}${inline(q.magyarazat || '')}${good ? '' : '<br><span class="small muted">Ez a kérdés bekerült az ismétlőkártyák közé – holnap újra előjön.</span>'}</div>`;
      $$('button', card).forEach(b => { if (!b.closest('.qres')) b.setAttribute('aria-disabled', 'true'); });   // nem disabled: a billentyűzetfókusz ne vesszen el
      $$('select', card).forEach(b => { b.setAttribute('aria-disabled', 'true'); b.addEventListener('mousedown', ev => ev.preventDefault()); });
    };
    $$('.qopts .opt', card).forEach(b => b.onclick = () => {
      if (done) return;
      const i = +b.dataset.i; const good = q.tipus === 'igazhamis' ? (i === 1) === !!q.helyes : i === q.helyes;
      $$('.qopts .opt', card).forEach(x => { const xi = +x.dataset.i; const right = q.tipus === 'igazhamis' ? (xi === 1) === !!q.helyes : xi === q.helyes; if (right) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      finish(good);
    });
    const ord = $('.order', card);
    if (ord) ord.addEventListener('click', (e) => { const b = e.target.closest('[data-up],[data-down]'); if (!b || done) return; const li = b.closest('li'); if (b.hasAttribute('data-up') && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling); else if (b.hasAttribute('data-down') && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li); b.focus(); const pos = $$('li', ord).indexOf(li) + 1; announce(`${(li.firstElementChild.textContent || '').slice(0, 60)}: ${pos}. helyen`); });
    const chk = $('[data-check]', card);
    if (chk) chk.onclick = () => {
      if (done) return;
      let good;
      if (q.tipus === 'parosit') { const sels = $$('select', card); if (sels.some(s => !s.value)) { res.innerHTML = '<p class="small">Minden sorhoz válassz párt!</p>'; return; } good = sels.every(s => s.value === q.parok[+s.dataset.p][1]); sels.forEach(s => s.classList.add(s.value === q.parok[+s.dataset.p][1] ? 'ok-sel' : 'bad-sel')); }
      else { const order = $$('.order li', card).map(li => +li.dataset.i); good = order.every((v, i) => v === i); }
      finish(good);
    };
    $('[data-idk]', card).onclick = () => finish(false, true);
    $$('select', card).forEach(sel => sel.addEventListener('keydown', ev => { if (done && ev.key !== 'Tab') ev.preventDefault(); }));
  });
}

function stepPeldak(l) {
  return `<div class="prose">${(l.peldak || []).map((p, i) => `<div class="card" style="margin:12px 0"><h3>${i + 1}. kidolgozott példa</h3>${md(p.feladat)}
  <details class="box"><summary>Megoldás lépésről lépésre</summary><div class="inner"><ol>${(p.lepesek || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol>${p.megoldas ? `<div class="notice ok"><b>Megoldás:</b> ${md(p.megoldas)}</div>` : ''}</div></details></div>`).join('')}</div>`;
}
function stepHibak(l) {
  return `<div class="prose">${(l.hibak || []).map(h => `<div class="card" style="margin:10px 0"><p><span class="chip bad">Hiba</span> ${inline(h.hiba)}</p><p><span class="chip ok">Helyesen</span> ${inline(h.helyesen)}</p></div>`).join('')}</div>`;
}
function stepFeladatok(l) {
  const o = l.onellenorzes || {};
  const off = tasksForLesson(l.id);
  return `<h3>Saját feladatok</h3><p class="small muted">Előbb próbáld meg, akár csak pár kulcsszóval. Ha elakadtál, kérj tippet.</p>
  ${(o.feladatok || []).map((f, i) => { const k = qkey(l.id, f.id || ('f' + (i + 1))); const ts = S.tasks[k] || {}; return `<div class="card" style="margin:12px 0" data-task="${esc(k)}">
    <div class="row"><span class="chip ${f.szint === 'erettsegi' ? 'acc' : f.szint === 'kozepes' ? 'teal' : ''}">${{ alap: 'Alap', kozepes: 'Közepes', erettsegi: 'Érettségi szint' }[f.szint] || esc(f.szint)}</span>${ts.solved ? '<span class="chip ok">megoldva</span>' : ''}</div>
    ${md(f.kerdes)}
    <label class="field">A válaszod<textarea data-answer placeholder="Írd ide a válaszodat…">${esc(ts.answer || '')}</textarea></label>
    <div class="row" style="margin-top:8px"><button class="btn small" data-hint>Tipp (${(f.tippek || []).length})</button><button class="btn small primary" data-solve>Megoldás megnézése</button></div>
    <div data-hints aria-live="polite"></div>
    <div data-sol hidden><div class="notice ok"><b>Megoldás:</b>${md(f.megoldas)}</div><div class="row"><span>Sikerült?</span><button class="btn small ok" data-self="ok">Igen</button><button class="btn small bad" data-self="bad">Nem egészen</button></div></div>
  </div>`; }).join('')}
  <h3 id="erettsegi-feladatok" tabindex="-1">Hivatalos érettségi feladatok ehhez a leckéhez</h3>${off.length ? `<p class="small muted">${SETS.length} feladatsorból ${setsForLesson(l.id)}-ban/-ben volt belőle feladat (2020–2026), a legújabb elöl.</p>` : ''}
  ${off.length ? `<ul class="rows">${off.map(t => row(`#/erettsegi/${t.id}`, esc(t.idoszak), `${t.sorszam}. feladat: ${esc(t.cim || '')}`, '', statusChip(t.id))).join('')}</ul>` : '<p class="muted">Ehhez a leckéhez a 2020–2026 közötti feladatsorokban nem volt feladat. A témakör többi feladatát itt találod: <a href="#/tananyag/tema/' + l.temakor + '">a témakör oldala</a>.</p>'}`;
}
function bindFlips(root) {
  $$('[data-flip]', root).forEach(b => b.onclick = () => { const fl = b.closest('.flip'), a = fl.querySelector('.ans'); a.hidden = !a.hidden; fl.classList.toggle('open', !a.hidden); b.setAttribute('aria-expanded', String(!a.hidden)); b.textContent = a.hidden ? 'Válasz megmutatása' : 'Válasz elrejtése'; });
}
function bindOnell(root, l) {
  $$('[data-quick]', root).forEach(b => b.onclick = () => { const k = b.closest('[data-q]').dataset.q; save('quick', Object.assign({}, S.quick, { [k]: b.dataset.quick })); toast('Rögzítve'); });
  $$('[data-task]', root).forEach(card => {
    const k = card.dataset.task; const fid = k.split('#').pop(); const f = l.onellenorzes.feladatok.find((x, i) => (x.id || ('f' + (i + 1))) === fid);
    const ta = $('[data-answer]', card), solve = $('[data-solve]', card), hints = $('[data-hints]', card);
    let shown = 0;
    const upd = (patch) => save('tasks', Object.assign({}, S.tasks, { [k]: Object.assign({}, S.tasks[k], patch) }));
    ta.oninput = () => {};
    ta.onchange = () => upd({ answer: ta.value });
    $('[data-hint]', card).onclick = (e) => {
      const tips = f.tippek || [];
      if (shown >= tips.length) { e.target.textContent = 'Nincs több tipp'; return; }
      hints.insertAdjacentHTML('beforeend', `<div class="notice tip">${shown + 1}. tipp: ${inline(tips[shown])}</div>`); shown++;
      upd({ hints: Math.max(shown, (S.tasks[k] || {}).hints || 0) });
      e.target.textContent = shown < tips.length ? `Következő tipp (${tips.length - shown})` : 'Nincs több tipp';
    };
    solve.onclick = () => { upd({ answer: ta.value, tries: ((S.tasks[k] || {}).tries || 0) + 1 }); const sol = $('[data-sol]', card); sol.hidden = false; solve.hidden = true; sol.tabIndex = -1; sol.focus(); };
    $$('[data-self]', card).forEach(b => b.onclick = () => { upd({ solved: b.dataset.self === 'ok' }); toast(b.dataset.self === 'ok' ? 'Szép munka!' : 'Nézd át még egyszer a leckét.'); });
  });
}

/* ============ Követelménytábla ============ */
function viewKovetelmeny(main, parts, query) {
  setTitle('Követelménytábla');
  const rows = [];
  D.tematika.temakorok.forEach(tk => tk.temak.forEach(t => {
    if (!t.kozepszint) return;
    const ls = LESSONS.filter(l => (l.kovetelmenyek || []).includes(t.id));
    const off = TASKS.filter(x => x.altema === t.id).length;
    rows.push({ tk, t, ls, off });
  }));
  const cov = rows.filter(r => r.ls.length).length, komp = D.tematika.kompetenciak || [];
  const q = query && query.get ? query : new URLSearchParams();
  const head = `<div class="table-wrap"><table><thead><tr><th scope="col">Pont</th><th scope="col">Középszintű követelmény</th><th scope="col">Lecke</th><th scope="col">Hiv. fel.</th></tr></thead><tbody>`;
  const tkRows = D.tematika.temakorok.map(tk => [tk, rows.filter(r => r.tk === tk)]).filter(([, rs]) => rs.length);
  main.innerHTML = `<h1>Követelménytábla</h1>
  <p class="lead">A részletes vizsgakövetelmény (B) Témakörök) minden középszintű pontja, a hozzá tartozó leckékkel és a hivatalos feladatok számával.</p>
  <div class="notice ${cov === rows.length ? 'ok' : 'warn'}">Lefedettség: <b>${cov}/${rows.length}</b> követelménypont van leckéhez rendelve.</div>
  <p class="small muted">Forrás: ${esc(D.tematika.forras)}</p>
  <div class="ers-flwrap" id="kvfl">${ERS.filter.formHTML({ id: 'kv', aria: 'Követelmények szűrése', label: 'Keresés a követelményekben', value: q.get('q') || '', groupLabel: 'Témakör', groupOptions: tkRows.map(([tk]) => [tk.id, tk.sorszam + '. ' + tk.cim]).concat(komp.length ? [['komp', 'Kompetenciák (A) rész)']] : []), groupValue: q.get('temakor') || '' })}
  ${tkRows.map(([tk, rs]) => ERS.filter.groupHTML(tk.sorszam + '. ' + tk.cim, head + rs.map(r => `<tr data-fq="${esc(ERS.util.norm([r.t.id, r.t.cim, r.t.kozepszint, ...r.ls.map(l => l.cim)].join(' ')))}" data-fg="${tk.id}"><td><b>${esc(r.t.id)}</b><br><span class="small muted">${esc(r.t.cim)}</span></td><td>${esc(r.t.kozepszint)}</td><td>${r.ls.length ? r.ls.map(l => lessonLink(l.id) + (lessonDone(l.id) ? ' ✓' : '')).join('<br>') : '<span class="chip bad">nincs</span>'}</td><td>${r.off ? `<a href="#/erettsegi?altema=${encodeURIComponent(r.t.id)}">${r.off}</a>` : '–'}</td></tr>`).join('') + '</tbody></table></div>')).join('')}
  ${komp.length ? ERS.filter.groupHTML('Kompetenciák (A) rész)', `<div class="table-wrap"><table><thead><tr><th scope="col">Pont</th><th scope="col">Kompetencia (középszint)</th></tr></thead><tbody>${komp.map(k => `<tr data-fq="${esc(ERS.util.norm(k.id + ' ' + k.cim + ' ' + k.kozepszint))}" data-fg="komp"><td><b>${esc(k.id)}</b><br><span class="small muted">${esc(k.cim)}</span></td><td>${esc(k.kozepszint)}</td></tr>`).join('')}</tbody></table></div>`) : ''}</div>
  <p>A feladattípusokat a <a href="#/gyakorlas">Gyakorlás</a> oldalon, a módszereket minden lecke Módszer fejezetében gyakorolhatod.</p>`;
  ERS.filter.mount($('#kvfl', main), { noun: 'sor (követelmény és kompetencia)', onChange: (qq, g) => { const qs = new URLSearchParams(Object.entries({ q: qq, temakor: g }).filter(([, x]) => x)); history.replaceState(null, '', '#/kovetelmeny' + (qs.toString() ? '?' + qs : '')); } });
}

/* ============ Hivatalos érettségi feladatok ============ */
/* Témakör → lecke szűrőpár. Ha van kiválasztott témakör, a lecke-listában csak annak leckéi vannak;
   „Mind” esetén a leckék témakörönként csoportosítva. cnt(l): opcionális darabszám a lecke neve mögé. */
function tkOptions(cur, cnt) {
  return '<option value="">Mind</option>' + D.tematika.temakorok.map(k => { const n = cnt ? cnt(k) : null; return `<option value="${k.id}"${k.id === cur ? ' selected' : ''}>${esc(k.sorszam + '. ' + k.cim)}${n != null ? ` (${n})` : ''}</option>`; }).join('');
}
function lessonOptions(tk, cur, cnt) {
  const opt = (l) => { const n = cnt ? cnt(l) : null; return `<option value="${l.id}"${l.id === cur ? ' selected' : n === 0 ? ' disabled' : ''}>${esc(l.cim)}${n != null ? ` (${n})` : ''}</option>`; };
  if (tk && TK[tk]) return `<option value="">Mind (a témakör összes leckéje)</option>` + LESSONS.filter(l => l.temakor === tk).map(opt).join('');
  return '<option value="">Mind</option>' + D.tematika.temakorok.map(k => `<optgroup label="${esc(k.sorszam + '. ' + k.cim)}">${LESSONS.filter(l => l.temakor === k.id).map(opt).join('')}</optgroup>`).join('');
}
/* Az „input” figyelő a selecten fut, így a form saját oninput/onchange kezelője már a frissített leckeértéket látja. */
function bindLessonFilter(form, cnt) {
  const tkS = form.elements.temakor, lS = form.elements.lecke;
  if (!tkS || !lS) return;
  const fill = (keep) => { lS.innerHTML = lessonOptions(tkS.value, keep, cnt); lS.value = keep; };
  tkS.addEventListener('input', () => fill(L[lS.value] && L[lS.value].temakor === tkS.value ? lS.value : ''));
  lS.addEventListener('input', () => { const l = L[lS.value]; if (l && tkS.value !== l.temakor) { tkS.value = l.temakor; fill(l.id); } });
}
function statusChip(id) { const s = officialStatus(id); return s === 'ok' ? '<span class="chip ok">sikerült</span>' : s === 'bad' ? '<span class="chip bad">nem sikerült</span>' : '<span class="chip">még nem csináltad</span>'; }
function viewErettsegi(main, parts, query) {
  requireData(['feladatok']);   /* megoldások, képek, keresőszöveg */
  if (parts[0]) return viewTask(main, parts[0]);
  setTitle('Hivatalos feladatok');
  const f = { csop: query.get('csop') || '', temakor: query.get('temakor') || '', lecke: query.get('lecke') || '', sor: query.get('sor') || '', resz: query.get('resz') || '', allapot: query.get('allapot') || '', pont: query.get('pont') || '', altema: query.get('altema') || '', q: query.get('q') || '' };
  const pontok = [...new Set(TASKS.map(t => t.pont).filter(Boolean))].sort((a, b) => a - b);
  if (f.lecke && L[f.lecke]) f.temakor = L[f.lecke].temakor;   // a lecke mindig a saját témakörével együtt (a lecke-lista így szűkül)
  if (!Object.values(f).some(Boolean) && !query.get('mind')) {
    // Szűrés nélkül: témaválasztó – a teljes lista egy gombnyira
    const lt = lastTk(), badN = TASKS.filter(t => officialStatus(t.id) === 'bad').length;
    main.innerHTML = `<h1>Hivatalos érettségi feladatok</h1>
    <p class="lead">A 2020 és 2026 közötti ${SETS.length} középszintű írásbeli ${TASKS.length} feladata, témakörökhöz és leckékhez rendelve. Válassz témát, vagy nyisd meg az összeset.</p>
    ${lt ? `<p><a class="btn" href="#/erettsegi?temakor=${lt}&csop=tema">Folytatás: ${esc(TK[lt].sorszam + '. ' + TK[lt].cim)}</a></p>` : ''}
    <h2>Melyik témát gyakorolnád?</h2>
    <div class="grid tk-grid">${D.tematika.temakorok.map(k => { const ts = tasksForTk(k.id), st = taskStats(ts), en = ts.filter(t => t.resz === 'II').length; return `<a class="cardlink" href="#/erettsegi?temakor=${k.id}&csop=tema"><div class="card"><div class="small muted">${k.sorszam}. korszak${tkYears(k.id) ? ' · ' + esc(tkYears(k.id)) : ''}</div><h3>${esc(k.cim)}</h3><div class="small">${ts.length} feladat · ebből ${en} esszé</div><span class="progress" aria-hidden="true"><span style="width:${pct(st.ok, ts.length)}%"></span></span><div class="small muted">${st.ok || st.bad ? `${st.ok} sikerült${st.bad ? ` · ${st.bad} nem sikerült` : ''}` : 'Még nem kezdted'}</div></div></a>`; }).join('')}</div>
    <h2>Más nézetek</h2>
    <ul class="rows">${row('#/erettsegi?mind=1', '01', 'Az összes feladat, részletes szűrővel', `${TASKS.length} feladat feladatsoronként; szűrés feladatsorra, részre, pontszámra, állapotra és szóra`, '')}${row('#/erettsegi?resz=II&csop=tema', '02', 'Csak az esszék', `${ESSAY_TASKS.length} kifejtendő feladat témakörönként`, '')}${badN ? row('#/erettsegi?allapot=bad', '03', 'Amit még gyakorolni kell', `${badN} feladat, amit „nem sikerült”-nek jelöltél`, '') : ''}</ul>
    <p class="small muted">A 2024–2026-os feladatokhoz saját megfogalmazású megoldás tartozik. A 2020–2023-as feladatoknál a gomb a hivatalos javítási útmutató megfelelő oldalára visz.</p>`;
    return;
  }
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/erettsegi">Témaválasztó</a></nav><h1>Hivatalos érettségi feladatok</h1>
  <p class="lead">A 2020 és 2026 közötti ${SETS.length} középszintű írásbeli ${TASKS.length} feladata, témakörökhöz és leckékhez rendelve. A feladatot az eredeti feladatlap képeként látod.</p>
  <p class="small muted">Minden feladathoz saját megfogalmazású megoldás tartozik, a hivatalos javítási útmutató alapján. A 2020–2023-as sorok szerkezete ugyanilyen (12 rövid feladat és két esszé), de a korábbi követelményre készültek, ezért ezeknél a 2024 előtti pontozást írjuk le.${KIHAGYOTT_N ? ` Ezekből a sorokból ${KIHAGYOTT_N} feladatot kivettünk, mert a témája 2024 óta nem középszintű követelmény (kikerült belőle, vagy csak emelt szinten kérik).` : ''}</p>
  <form class="filters" id="flt" role="search" aria-label="Feladatszűrők">
    <label class="field">Csoportosítás<select name="csop"><option value="">Feladatsor szerint</option><option value="tema">Téma (lecke) szerint</option></select></label>
    <label class="field">Témakör<select name="temakor">${tkOptions(f.temakor, k => TASKS.filter(t => t.temakor === k.id).length)}</select></label>
    <label class="field">Lecke<select name="lecke">${lessonOptions(f.temakor, f.lecke, l => tasksForLesson(l.id).length)}</select></label>
    <label class="field">Feladatsor<select name="sor"><option value="">Mind</option>${SETS.map(s => `<option value="${s.sor}">${esc(s.idoszak)}</option>`).join('')}</select></label>
    <label class="field">Rész<select name="resz"><option value="">Mind</option><option value="I">I. rövid választ igénylő</option><optgroup label="II. kifejtendő (esszék)"><option value="II">Minden esszé</option><option value="II-rovid">Rövid esszé (17 pont)</option><option value="II-hosszu">Hosszú esszé (33 pont)</option></optgroup></select></label>
    <label class="field">Állapot<select name="allapot"><option value="">Mind</option><option value="uj">Még nem csináltam</option><option value="bad">Nem sikerült</option><option value="ok">Sikerült</option></select></label>
    <label class="field">Pontszám<select name="pont"><option value="">Mind</option>${pontok.map(p => `<option value="${p}">${p} pont</option>`).join('')}</select></label>
    <label class="field" style="grid-column:1/-1">Szöveges keresés<input type="search" name="q" placeholder="pl. Mohács, jobbágy, térkép…" autocomplete="off"></label>
  </form>
  ${f.altema ? `<p class="notice">Szűrve a(z) <b>${esc(f.altema)}</b> követelménypontra. <a href="#/erettsegi">Szűrő törlése</a></p>` : ''}
  <div id="fchips" class="row chips-f" role="group" aria-label="Aktív szűrők"></div><p id="cnt" class="muted" aria-live="polite"></p><div id="tlist" class="stack"></div>`;
  const form = $('#flt');
  Object.entries(f).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
  bindLessonFilter(form, l => tasksForLesson(l.id).length);
  const draw = () => {
    const v = Object.fromEntries(new FormData(form)); const nq = norm(v.q);
    const res = TASKS.filter(t => (v.lecke ? t.lecke === v.lecke || (t.leckek || []).includes(v.lecke) : !v.temakor || t.temakor === v.temakor) && (!v.sor || t.sor === v.sor) && (!v.resz || (v.resz === 'II-rovid' ? t.resz === 'II' && t.pont !== 33 : v.resz === 'II-hosszu' ? t.resz === 'II' && t.pont === 33 : t.resz === v.resz))
      && (!v.allapot || officialStatus(t.id) === v.allapot) && (!v.pont || String(t.pont) === v.pont) && (!f.altema || t.altema === f.altema)
      && (!nq || norm([t.cim, t.kereso, L[t.lecke] && L[t.lecke].cim, t.idoszak].join(' ')).includes(nq)));
    $('#cnt').textContent = `${res.length} feladat` + (v.csop === 'tema' ? `, ${new Set(res.map(t => t.lecke || '-' + t.temakor)).size} témában` : `, ${new Set(res.map(t => t.sor)).size} feladatsorban`);
    const card = (t, sub) => `<a class="cardlink" href="#/erettsegi/${t.id}"><div class="card"><div class="row small"><b>${t.sorszam}. feladat</b><span class="chip">${t.resz}. rész</span>${t.pont ? `<span class="chip">${t.pont} p</span>` : ''}${statusChip(t.id)}</div>
      <div style="margin-top:4px">${esc(t.cim || '')}</div><div class="small muted">${sub}</div></div></a>`;
    const bySet = () => SETS.filter(s => res.some(t => t.sor === s.sor)).map(s => `<section><h2>${esc(s.idoszak)} <span class="chip">${s.kod}</span>${OLD_SET(s) ? ' <span class="chip">2023-ig érvényes követelmény</span>' : ''}</h2><div class="grid-2">${res.filter(t => t.sor === s.sor).map(t => card(t, esc(tkName(t.temakor)) + (t.lecke && L[t.lecke] ? ' · ' + esc(L[t.lecke].cim) : ''))).join('')}</div></section>`).join('');
    const sub2 = (t) => esc(t.idoszak) + (t.csak_besorolas ? ' · megoldás a hivatalos útmutatóban' : '');
    const byTopic = () => D.tematika.temakorok.filter(k => res.some(t => t.temakor === k.id)).map(k => {
      const inK = res.filter(t => t.temakor === k.id);
      const ls = LESSONS.filter(l => l.temakor === k.id && inK.some(t => t.lecke === l.id));
      const out = inK.filter(t => !t.lecke);
      return `<section><h2>${esc(k.sorszam + '. ' + k.cim)} <span class="chip">${inK.length} feladat</span></h2>${ls.map(l => { const lt = inK.filter(t => t.lecke === l.id); const ns = new Set(lt.map(t => t.sor)).size;
        return `<h3 class="tema-h">${lessonLink(l.id)} <span class="chip">${lt.length} feladat, ${ns} feladatsorban</span>${frequent(l) ? ' <span class="chip acc">Gyakran jön</span>' : ''}</h3><div class="grid-2">${lt.map(t => card(t, sub2(t))).join('')}</div>`; }).join('')}
        ${out.length ? `<h3 class="tema-h">2024-től nem középszintű követelmény <span class="chip">${out.length} feladat</span></h3><div class="grid-2">${out.map(t => card(t, sub2(t))).join('')}</div>` : ''}</section>`;
    }).join('');
    $('#tlist').innerHTML = res.length ? (v.csop === 'tema' ? byTopic() : bySet()) : '<p>Nincs a szűrőknek megfelelő feladat.</p>';
    const qs = new URLSearchParams(Object.entries(v).filter(([, x]) => x)); if (f.altema) qs.set('altema', f.altema);
    if (!qs.toString()) qs.set('mind', '1');   // szűrő nélkül is a listánál maradunk (a témaválasztó a sima #/erettsegi)
    history.replaceState(null, '', '#/erettsegi?' + qs);
    if (v.temakor) rememberTk(v.temakor);
    const lab = { temakor: (x) => tkName(x), lecke: (x) => L[x] ? L[x].cim : x, sor: (x) => (SETS.find(z => z.sor === x) || {}).idoszak || x, resz: (x) => ({ I: 'I. rész', II: 'Esszék', 'II-rovid': 'Rövid esszé', 'II-hosszu': 'Hosszú esszé' })[x] || x, allapot: (x) => ({ uj: 'Még nem csináltam', bad: 'Nem sikerült', ok: 'Sikerült' })[x] || x, pont: (x) => x + ' pont', q: (x) => '„' + x + '”' };
    const act = Object.keys(lab).filter(k => v[k]);
    $('#fchips').innerHTML = act.length ? act.map(k => `<button type="button" class="btn small" data-clr="${k}" aria-label="Szűrő törlése: ${esc(lab[k](v[k]))}">${esc(lab[k](v[k]))} <span aria-hidden="true">×</span></button>`).join('') + '<a class="btn small ghost" href="#/erettsegi">Mind törlése</a>' : '';
  };
  $('#fchips').onclick = (e) => { const b = e.target.closest('[data-clr]'); if (!b) return; const el = form.elements[b.dataset.clr]; if (!el) return; el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); const nb = $('#fchips [data-clr]'); (nb || form.elements.temakor).focus(); };
  form.oninput = draw; form.onsubmit = (e) => e.preventDefault(); draw();
}
function viewTask(main, id) {
  const t = T[id]; if (!t) throw new NotFound();
  setTitle(`${t.idoszak} ${t.sorszam}. feladat`);
  const o = S.official[id] || {};
  const sib = TASKS.filter(x => x.sor === t.sor); const i = sib.indexOf(t);
  const firstFl = (t.fl_oldalak || [])[0]; const firstUt = (t.ut_oldalak || [])[0];
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/erettsegi">Hivatalos feladatok</a> › <a href="#/erettsegi?sor=${t.sor}">${esc(t.idoszak)}</a></nav>
  <h1>${t.sorszam}. feladat – ${esc(t.cim || '')}</h1>
  <div class="row small"><span class="chip">${esc(t.kod)}</span><span class="chip">${t.resz}. rész</span>${t.pont ? `<span class="chip">${t.pont} pont</span>` : ''}${t.tipus ? `<span class="chip teal">${esc(TIPUS_NEV[t.tipus] || t.tipus)}</span>` : ''}${statusChip(id)}</div>
  <p class="small">${esc(tkName(t.temakor))}${t.lecke && L[t.lecke] ? ` · Lecke: ${lessonLink(t.lecke)}` : ''}${(t.leckek || []).filter(x => L[x]).map(x => ` · ${lessonLink(x)}`).join('')}${t.altema ? ` · követelménypont ${esc(t.altema)}` : ''}</p>
  ${t.megj ? `<div class="notice">${esc(t.megj)}</div>` : ''}
  <div class="row"><a class="btn" href="${esc(t.fl)}${firstFl ? '#page=' + firstFl : ''}" target="_blank" rel="noopener">${SV('file')}Feladatlap PDF${firstFl ? ` (${(t.fl_oldalak || []).join(', ')}. o.)` : ''}</a>
  <a class="btn" href="${esc(t.ut)}${firstUt ? '#page=' + firstUt : ''}" target="_blank" rel="noopener">${SV('check')}Javítási útmutató PDF${firstUt ? ` (${(t.ut_oldalak || []).join(', ')}. o.)` : ''}</a></div>
  <p class="small muted">Forrás: Oktatási Hivatal, középszintű történelem írásbeli érettségi feladatlap és javítási-értékelési útmutató (${esc(t.kod)}), eredeti formában. Koppints a képre a teljes mérethez.</p>
  <div class="task-imgs">${(t.kepek || []).map((k, j) => `<button type="button" data-zoom="${j}" aria-label="${t.sorszam}. feladat, ${j + 1}. kép (${k.oldal}. oldal) – nagyítás"><img src="${esc(imgSrc(k.src))}" width="${k.w}" height="${k.h}" loading="lazy" decoding="async" alt="Az eredeti feladatlap ${k.oldal}. oldalának részlete (${t.sorszam}. feladat)"></button>`).join('')}</div>
  ${taskLadder(t, { title: 'Megoldás lépcsőzetesen', lead: 'Először oldd meg a feladatot (papíron vagy fejben). Ha elakadsz, mindig csak a következő lépcsőt nyisd ki: feladatértelmezés → első támpont → részlépések → teljes megoldás.' })}
  ${t.resz === 'II' && (t.kifejtos || {}).szempontok ? `<details class="box" id="selfscore"><summary>Pontozd magad szempontonként</summary><div class="inner">${t.kifejtos.szempontok.map((c, i) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${esc(c.szempont)}</span><label class="small">Pont <select data-crit="${i}">${Array.from({ length: (+c.pont || 0) + 1 }, (_, p) => `<option>${p}</option>`).join('')}</select> / ${esc(c.pont)}</label></div>`).join('')}<p><b id="crit-sum"></b> · <a href="#/gyakorlas/esszeiro/${t.id}">Írd meg az esszét az Esszéíróban →</a> · <a href="#/gyakorlas/kifejtos">Hogyan épül fel? (T, K, F, E)</a></p></div></details>` : ''}
  <h2>Hogy sikerült?</h2>
  <div class="row"><button class="btn ok" data-st="ok" aria-pressed="${o.status === 'ok'}">✓ Sikerült</button><button class="btn bad" data-st="bad" aria-pressed="${o.status === 'bad'}">✗ Nem sikerült</button>
  ${t.pont ? `<label class="field" style="flex-direction:row;align-items:center;gap:8px">Elért pont:<input type="number" id="score" min="0" max="${t.pont}" step="0.5" value="${esc(o.score ?? '')}" style="width:90px"> / ${t.pont}</label>` : ''}</div>
  <div id="diagbox"></div>
  <div class="lesson-nav">${i > 0 ? `<a class="btn" href="#/erettsegi/${sib[i - 1].id}">← ${sib[i - 1].sorszam}. feladat</a>` : '<span></span>'}${i < sib.length - 1 ? `<a class="btn" href="#/erettsegi/${sib[i + 1].id}">${sib[i + 1].sorszam}. feladat →</a>` : ''}</div>`;
  $$('[data-zoom]', main).forEach(b => b.onclick = () => openViewer(t, +b.dataset.zoom));
  ERS.ladder.mount(main, { id: 'tori:' + id });
  const setSt = (patch) => save('official', Object.assign({}, S.official, { [id]: Object.assign({}, S.official[id], patch, { ts: Date.now() }) }));
  $$('[data-st]', main).forEach(b => b.onclick = () => {
    setSt({ status: b.dataset.st });
    $$('[data-st]', main).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    toast(b.dataset.st === 'ok' ? 'Rögzítve: sikerült' : 'Rögzítve: nem sikerült');
    if (b.dataset.st === 'bad') showDiag(id); else $('#diagbox').innerHTML = '';
  });
  $$('[data-rev]', main).forEach(b => b.onclick = () => { const c = $(`[data-revc="${b.dataset.rev}"]`, main); c.hidden = false; b.hidden = true; });
  const ra = $('[data-revall]', main); if (ra) ra.onclick = () => { $$('[data-revc]', main).forEach(c => c.hidden = false); $$('[data-rev]', main).forEach(b => b.hidden = true); };
  const cs = $$('[data-crit]', main);
  if (cs.length) { const prev = (S.official[id] || {}).crit || {}; cs.forEach(s => { if (prev[s.dataset.crit] != null) s.value = prev[s.dataset.crit]; }); const sumc = (persist) => { const c = {}; let tot = 0; cs.forEach(s => { c[s.dataset.crit] = +s.value; tot += +s.value; }); $('#crit-sum').textContent = `Összesen: ${tot} / ${t.pont} pont`; if (persist) { setSt({ crit: c, score: tot }); const inp = $('#score'); if (inp) inp.value = tot; } }; cs.forEach(s => s.onchange = () => sumc(true)); sumc(false); }
  const sc = $('#score'); if (sc) sc.onchange = () => { const v = parseFloat(sc.value); if (sc.value.trim() === '') setSt({ score: null }); else if (!isNaN(v) && v >= 0 && v <= t.pont) setSt({ score: v }); };
  if (o.status === 'bad') showDiag(id);
}
/* lépcsőzetes segítség egy hivatalos feladathoz – csak a meglévő adatból (típusútmutató, pontozás, tipp, megoldásrészek, vázlat) */
const TIPUS_GY = { forras: 'forras', komplex: 'forras', terkep: 'terkep', tablazat: 'tablazat', kep: 'kep', rovid: 'rovid', kifejtos: 'kifejtos', 'kifejtos-rovid': 'kifejtos', 'kifejtos-hosszu': 'kifejtos' };
function taskLadder(t, o = {}) {
  const gid = TIPUS_GY[t.tipus] || (t.resz === 'II' ? 'kifejtos' : '');
  const gy = ((D.gyakorlas && D.gyakorlas.tipusok) || []).find(x => x.id === gid);
  const parts = t.megoldas || [], k = t.kifejtos || {}, firstUt = (t.ut_oldalak || [])[0];
  const utLink = `<a href="${esc(t.ut)}${firstUt ? '#page=' + firstUt : ''}" target="_blank" rel="noopener">hivatalos javítási útmutató${(t.ut_oldalak || []).length ? ` (${t.ut_oldalak.join(', ')}. o.)` : ''}</a>`;
  const read = `<p><b>Mit kér a feladat?</b> ${esc(t.cim || '')}</p><ul>
    <li>${esc(t.resz)}. rész${t.pont ? `, <b>${esc(t.pont)} pont</b>` : ''}${parts.length > 1 ? `, ${parts.length} részfeladat: ${parts.map(m => `${esc(m.jel || '')} ${esc(m.pont ?? '')} p`).join(' · ')}` : ''}</li>
    ${gy ? `<li>Feladattípus: <b>${esc(gy.cim)}</b>. ${inline(gy.rovid || '')}</li>` : ''}
    ${(k.szempontok || []).length ? `<li>A javító szempontjai: ${k.szempontok.map(c => `${esc(c.szempont)}${c.pont != null ? ` (${esc(c.pont)} p)` : ''}`).join(' · ')}</li>` : ''}
    ${t.lecke && L[t.lecke] ? `<li>Ehhez a leckéhez tartozik: ${lessonLink(t.lecke)}</li>` : ''}</ul>
    ${gy && (gy.lepesek || []).length ? `<p><b>Így fogj hozzá:</b></p><ol>${gy.lepesek.slice(0, 4).map(x => `<li>${inline(x)}</li>`).join('')}</ol><p class="small"><a href="#/gyakorlas/${gy.id}">A feladattípus teljes útmutatója →</a></p>` : ''}`;
  let steps = [];
  if (parts.length) steps = parts.map((m, i) => ({ label: m.jel || `${i + 1}.`, html: `${inline(m.valasz)}${m.pont != null ? ` <span class="chip">${esc(m.pont)} p</span>` : ''}${m.miert_nem ? `<br><span class="small muted">Miért nem a többi? ${inline(m.miert_nem)}</span>` : ''}` }));
  else if ((k.vazlat || []).length) steps = k.vazlat.map((v, i) => ({ label: `${i + 1}. vázlatpont:`, html: inline(v) }));
  const me = t.resz === 'II' ? (D.mintaesszek || []).filter(e => (e.leckek || []).some(x => x === t.lecke || (t.leckek || []).includes(x))) : [];
  const full = t.csak_besorolas
    ? `<p>Ez a feladat a 2023-ig érvényes követelményre készült, ezért nincs hozzá saját kidolgozás. A megoldás és a pontozás a ${utLink} oldalán van${t.hivatalos_cim ? ` (ott a feladat neve: „${esc(t.hivatalos_cim)}”)` : ''}.</p>`
    : `${taskSolution(t, false)}${me.length ? `<p class="small">Saját mintaesszé hasonló témából (nem a hivatalos megoldás): ${me.map(e => `<a href="#/gyakorlas/mintaesszek/${e.id}">${esc(e.tema)}</a>`).join(' · ')}</p>` : ''}<p class="small muted">A ${utLink} alapján, saját szavakkal.</p>`;
  return ERS.ladder.html({ id: 'tori:' + t.id, title: o.title, lead: o.lead, read, hint: t.tipp ? `<p>${inline(t.tipp)}</p>` : '', steps, full, fullLabel: t.csak_besorolas ? 'Megoldás a hivatalos útmutatóban' : 'Teljes megoldás és pontozás' });
}
function taskSolution(t, stepwise) {
  let h = '';
  const cell = (m, i) => { const body = `${inline(m.valasz)}${m.miert_nem ? `<br><span class="small muted">Miért nem a többi? ${inline(m.miert_nem)}</span>` : ''}`; return stepwise ? `<button type="button" class="btn small" data-rev="${i}" aria-expanded="false">Mutasd</button><span class="rev" data-revc="${i}" hidden>${body}</span>` : body; };
  if (t.megoldas && t.megoldas.length) h += `${stepwise ? '<p class="small muted">Részenként nyisd ki: előbb gondold végig a saját válaszod! <button type="button" class="btn small" data-revall>Mindet mutasd</button></p>' : ''}<div class="table-wrap"><table><thead><tr><th scope="col">Rész</th><th scope="col">Megoldás</th><th scope="col">Pont</th></tr></thead><tbody>${t.megoldas.map((m, i) => `<tr><td><b>${esc(m.jel || '')}</b></td><td>${cell(m, i)}</td><td style="white-space:nowrap">${esc(m.pont ?? '')}</td></tr>`).join('')}</tbody></table></div>`;
  if (t.kifejtos) {
    const k = t.kifejtos;
    if (k.vazlat && k.vazlat.length) h += `<h3>Vázlat</h3>${list(k.vazlat)}`;
    if (k.atvaltas) h += `<div class="notice">ℹ️ <b>Pontátváltás:</b> ${inline(k.atvaltas)}${k.nyers_osszeg ? ` (nyers maximum: ${esc(k.nyers_osszeg)} pont)` : ''}</div>`;
    if (k.szempontok && k.szempontok.length) h += `<h3>Pontozási szempontok</h3><div class="notice small"><b>Jelmagyarázat:</b> T = tájékozódás térben és időben · K = szaknyelv (fogalmak) · F = források használata · E = az eseményeket alakító tényezők (ok, következmény, összefüggés) · Feladatmegértés: az F és E pontjaidból következik. Részletesen: <a href="#/gyakorlas/kifejtos">Esszé-útmutató</a>.</div>${k.szempontok.map(s => `<div class="card" style="margin:8px 0"><b>${esc(s.szempont)}</b>${s.pont != null ? ` <span class="chip">${esc(s.pont)} p</span>` : ''}${list(s.elemek)}</div>`).join('')}`;
  }
  if (!h && t.csak_besorolas) return `<p class="muted">Ehhez a 2023-ig érvényes követelményre készült feladathoz nincs saját kidolgozás: a megoldás és a pontozás a hivatalos javítási útmutató <a href="${esc(t.ut)}#page=${(t.ut_oldalak || [1])[0]}" target="_blank" rel="noopener">${(t.ut_oldalak || []).join(', ')}. oldalán</a> van.</p>`;
  return h || '<p class="muted">A megoldás feldolgozása folyamatban – addig nézd meg a javítási útmutatót.</p>';
}
function showDiag(id) {
  const opts = (D.gyakorlas && D.gyakorlas.diagnozis) || [];
  const cur = S.diag[id] || [];
  $('#diagbox').innerHTML = `<div class="card" style="margin-top:12px"><h3>Hol akadtál el?</h3><p class="small muted">Jelöld be (több is lehet) – a Gyakorlás › Hibadiagnózis oldal ez alapján ajánl.</p>
  <ul class="checklist">${opts.map(o => `<li><input type="checkbox" id="dg-${o.id}" value="${o.id}" ${cur.includes(o.id) ? 'checked' : ''}><label for="dg-${o.id}">${esc(o.cim)}</label></li>`).join('')}</ul></div>`;
  $$('#diagbox input').forEach(c => c.onchange = () => { save('diag', Object.assign({}, S.diag, { [id]: $$('#diagbox input:checked').map(x => x.value) })); });
}
function openViewer(t, j) {
  const dlg = $('#viewer'); let cur = j;
  const show = () => { const k = t.kepek[cur]; $('#v-title').textContent = `${t.sorszam}. feladat – ${cur + 1}/${t.kepek.length} (${k.oldal}. oldal)`; const im = $('#v-img'); im.src = imgSrc(k.src); im.alt = `Az eredeti feladatlap ${k.oldal}. oldalának részlete teljes méretben`; im.width = k.w; im.height = k.h; const ae = document.activeElement; $('#v-prev').disabled = cur === 0; $('#v-next').disabled = cur === t.kepek.length - 1; if (ae && ae.disabled && dlg.contains(ae)) { const o = ae.id === 'v-next' ? $('#v-prev') : $('#v-next'); (o.disabled ? $('#v-close') : o).focus(); } };
  $('#v-prev').onclick = () => { if (cur > 0) { cur--; show(); } };
  $('#v-next').onclick = () => { if (cur < t.kepek.length - 1) { cur++; show(); } };
  show(); dlg.showModal();
}

/* ============ Gyakorlás ============ */
function viewGyakorlas(main, parts, query) {
  const sub = parts[0];
  if (sub === 'kartyak') return viewKartyak(main, query);
  if (sub === 'evszam') return viewEvszam(main, query);
  if (sub === 'diagnozis') return viewDiagnozis(main);
  if (sub === 'mintaesszek') return viewMintaesszek(main, parts[1]);
  if (sub === 'esszeiro') return viewEsszeiro(main, parts[1], query);
  if (sub) return viewTipus(main, sub);
  setTitle('Gyakorlás');
  const tip = ((D.gyakorlas && D.gyakorlas.tipusok) || []).filter(t => t.id !== 'kifejtos');
  const card = (href, ic, title, sub, extra) => `<a class="cardlink" href="${href}"><div class="card"><h3>${SV(ic)}${esc(title)}</h3><div class="small muted">${sub}</div>${extra || ''}</div></a>`;
  main.innerHTML = `<h1>Gyakorlás</h1><p class="lead">Gyakorlóeszközök az írásbelire: esszéírás, feladattípusok, ismétlés és próbavizsga.</p>
  <a class="gy-off" href="#/erettsegi">${SV('exam')}<span><b>A hivatalos érettségi feladatsorok a Feladatok menüben vannak</b><small>${TASKS.length} feladat témakörönként és feladatsoronként, megoldással</small></span><span class="row-a" aria-hidden="true">→</span></a>
  <section class="gy-sec"><h2>Esszé <span class="gy-tag">II. rész · 50 pont</span></h2><p class="gy-sub">Hogyan építsd fel, mit pontoz a javító, és hol írhatod meg.</p><div class="grid">
    ${card('#/gyakorlas/kifejtos', 'check', 'Esszé-útmutató', 'Dolgozatfelépítés, a T, K, F, E szempont részletesen, tény + megállapítás, jelölt minta')}
    ${card('#/gyakorlas/esszeiro', 'pencil', 'Esszéíró mód', `Szószámláló, időzítő, önértékelés – a ${ESSAY_TASKS.length} hivatalos esszéfeladattal`)}
    ${card('#/gyakorlas/mintaesszek', 'file', 'Mintaesszék', `${(D.mintaesszek || []).length} kidolgozott esszé, a pontot érő részek színnel jelölve`)}
  </div></section>
  <section class="gy-sec"><h2>Feladattípusok <span class="gy-tag">I. rész · 50 pont</span></h2><p class="gy-sub">Típusonként: mit kérdeznek, hogyan oldd meg, kidolgozott példával.</p><div class="grid">${tip.map(t => card(`#/gyakorlas/${t.id}`, { forras: 'file', terkep: 'map', tablazat: 'chart', kep: 'image', rovid: 'type' }[t.id] || 'exam', t.cim, esc(t.rovid || ''))).join('')}</div></section>
  <section class="gy-sec"><h2>Ismétlés</h2><p class="gy-sub">Rövid, napi gyakorlás a tananyaghoz.</p><div class="grid">
    ${card('#/gyakorlas/kartyak', 'layers', 'Kártyaismétlés', `Fogalmak, személyek, évszámok – ${dueCards().length} esedékes`)}
    ${card('#/gyakorlas/evszam', 'cal', 'Évszám-gyakorló', 'Eseményhez évszám és fordítva')}
    ${card('#/gyakorlas/diagnozis', 'help', 'Hibadiagnózis', 'Hol akadtál el? Mit gyakorolj?')}
  </div></section>
  <section class="gy-sec"><h2>Próbavizsga</h2><p class="gy-sub">Mérd fel, hol tartasz.</p><div class="grid">
    ${card('#/felmeres', 'target', 'Témakör-felmérés', '10 vegyes kérdés egy témakörből')}
    ${card('#/proba', 'timer', 'Próbaérettségi', 'Teljes feladatsor 180 percben, pontozással')}
  </div></section>`;
}
function officialOfType(t) { return t.hivatalos_ids ? TASKS.filter(x => t.hivatalos_ids.includes(x.id)) : TASKS.filter(x => (t.hivatalos_tipus || [t.id]).includes(x.tipus)); }
function viewTipus(main, id) {
  const t = ((D.gyakorlas && D.gyakorlas.tipusok) || []).find(x => x.id === id); if (!t) throw new NotFound();
  setTitle(t.cim);
  const off = officialOfType(t);
  const k = id === 'kifejtos' ? D.gyakorlas.kifejtos : null;
  if (k && k.utmutato) return viewEsszeUtmutato(main, t, k);
  const ckey = 'esszé-checklist';
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>${esc(t.cim)}</h1>
  <div class="prose">${md(t.mikor)}
  <h2>Lépésről lépésre</h2><ol>${(t.lepesek || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol>
  ${t.pelda ? `<h2>Kidolgozott példa</h2><div class="card">${md(t.pelda.feladat)}<details class="box"><summary>Megoldás</summary><div class="inner">${md(t.pelda.megoldas)}</div></details></div>` : ''}
  ${t.hibak && t.hibak.length ? `<h2>Tipikus pontvesztések</h2>${list(t.hibak)}` : ''}</div>
  ${k ? essayWorkshop(k, ckey) : ''}
  ${t.gyakorlo && t.gyakorlo.length ? `<h2>Gyakorló feladatok</h2>${t.gyakorlo.map((g, i) => `<div class="card" style="margin:10px 0">${md(g.kerdes)}${(g.tippek || []).map((tp, j) => `<details class="box"><summary>${j + 1}. tipp</summary><div class="inner">${inline(tp)}</div></details>`).join('')}<details class="box"><summary>Megoldás</summary><div class="inner">${md(g.megoldas)}</div></details></div>`).join('')}` : ''}
  <h2>Hivatalos feladatok ebből a típusból (${off.length})</h2>
  ${off.length ? `<ul>${off.map(x => `<li><a href="#/erettsegi/${x.id}">${esc(x.idoszak)} · ${x.sorszam}. ${esc(x.cim || '')}</a> ${statusChip(x.id)}</li>`).join('')}</ul>` : '<p class="muted">Nincs besorolt hivatalos feladat.</p>'}`;
  if (k) $$('[data-ck]', main).forEach(c => c.onchange = () => { const cur = Object.assign({}, S.checklists); cur[ckey] = $$('[data-ck]:checked', main).map(x => +x.dataset.ck); save('checklists', cur); });
  const rb = $('#ck-reset', main); if (rb) rb.onclick = () => { const cur = Object.assign({}, S.checklists); delete cur[ckey]; save('checklists', cur); render(); };
}
function essayWorkshop(k, ckey) {
  const checked = S.checklists[ckey] || [];
  return `<h2>Esszéműhely</h2>
  ${k.szoterjedelem ? `<div class="notice">${md(k.szoterjedelem)}</div>` : ''}
  <h3>Szerkezeti sablon</h3><div class="table-wrap"><table><thead><tr><th scope="col">Rész</th><th scope="col">Mit írj bele?</th></tr></thead><tbody>${(k.sablon || []).map(s => `<tr><td><b>${esc(s.resz)}</b></td><td>${inline(s.mit)}</td></tr>`).join('')}</tbody></table></div>
  ${k.vazlat_minta ? `<h3>Vázlatminta: ${esc(k.vazlat_minta.tema)}</h3>${list(k.vazlat_minta.pontok)}` : ''}
  <h3>A javítókulcs szempontjai</h3><div class="table-wrap"><table><thead><tr><th scope="col">Szempont</th><th scope="col">Rövid</th><th scope="col">Hosszú</th><th scope="col">Mit néz a javító?</th></tr></thead><tbody>${(k.szempontok || []).map(s => `<tr><td><b>${esc(s.nev)}</b></td><td>${esc(s.pont_rovid ?? '')}</td><td>${esc(s.pont_hosszu ?? '')}</td><td>${inline(s.mit_jelent)}</td></tr>`).join('')}</tbody></table></div>
  ${k.pontvesztesek ? `<h3>Tipikus pontvesztések</h3>${list(k.pontvesztesek)}` : ''}
  <h3>Önértékelő checklist</h3><ul class="checklist">${(k.checklist || []).map((c, i) => `<li><input type="checkbox" id="ck${i}" data-ck="${i}" ${checked.includes(i) ? 'checked' : ''}><label for="ck${i}">${inline(c)}</label></li>`).join('')}</ul>
  <button class="btn small" id="ck-reset">Checklist ürítése (új esszéhez)</button>`;
}

/* ---- Leitner ---- */
/* közös ütemező (ERS.srs): 1, 3, 8, 21, 45 nap, a vizsga dátumához igazítva; a tárolás formátuma változatlan ({ box 1–5, due 'ÉÉÉÉ-HH-NN' }) */
const srsOpt = () => ({ today: isoDay(today()), exam: ERS.exams.t || D.vizsga.irasbeli.datum });
function srsSet(id, r) { save('leitner', Object.assign({}, S.leitner, { [id]: { box: r.box, due: r.dueDay } })); return r; }
const srsGrade = (id, g) => srsSet(id, ERS.srs.next(S.leitner[id] || null, g, srsOpt()));
function allCards() {
  const c = [];
  (D.fogalomtar || []).forEach(f => c.push({ id: 'f:' + f.id, tipus: 'fogalom', q: f.nev, a: f.def, temakor: f.temakor, leckek: f.leckek || [] }));
  (D.szemelyek || []).forEach(p => c.push({ id: 'p:' + p.id, tipus: 'szemely', q: p.nev, a: (p.evek ? p.evek + ' – ' : '') + p.szerep, temakor: p.temakor, leckek: p.leckek || [] }));
  (D.idovonal || []).filter(e => e.kulcs).forEach(e => c.push({ id: 'e:' + e.id, tipus: 'evszam', q: e.cim, a: e.cimke, temakor: e.temakor, leckek: e.lecke ? [e.lecke] : [] }));
  LESSONS.forEach(l => QUIZ[l.id].forEach(q => c.push({ id: 'q:' + qkey(l.id, q.id), tipus: 'kerdes', q: q.tipus === 'igazhamis' ? 'Igaz vagy hamis? ' + q.k : q.k.replace('___', '_____'), a: quizAnswerText(q) + (q.magyarazat ? ' – ' + q.magyarazat : ''), temakor: l.temakor, leckek: [l.id] })));
  return c;
}
function dueCards(filter) {
  const now = isoDay(today());
  return allCards().filter(c => (!filter || filter(c)) && S.leitner[c.id] && S.leitner[c.id].due <= now);
}
function viewKartyak(main, query) {
  setTitle('Ismétlés');
  const st = { tipus: query.get('tipus') || '', temakor: query.get('temakor') || '', lecke: query.get('lecke') || '' };
  if (st.lecke && L[st.lecke]) st.temakor = L[st.lecke].temakor;
  const flt = (c) => (!st.tipus || c.tipus === st.tipus) && (st.lecke ? c.leckek.includes(st.lecke) : !st.temakor || c.temakor === st.temakor);
  const cards = allCards().filter(flt);
  const boxes = [1, 2, 3, 4, 5].map(b => cards.filter(c => (S.leitner[c.id] || {}).box === b).length);
  const fresh = cards.filter(c => !S.leitner[c.id] && c.tipus !== 'kerdes');
  const due = dueCards(flt);
  const weakDeck = cards.filter(c => (S.leitner[c.id] || {}).box === 1);
  const tkById = Object.fromEntries(D.tematika.temakorok.map(t => [t.id, t])), tkByName = {};
  const ov = ERS.srs.overview(cards.filter(c => S.leitner[c.id]).map(c => { const t = tkById[c.temakor]; if (t) tkByName[t.cim] = t.id; return { due: S.leitner[c.id].due, box: S.leitner[c.id].box, topic: t ? t.cim : '' }; }), isoDay(today()));
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Ismétlés</h1>
  <p class="lead">Ismétlés dobozokkal (Leitner-módszer). ${esc(ERS.srs.scheduleText(srsOpt().exam, isoDay(today())))}</p>
  <form class="filters" id="kf"><label class="field">Típus<select name="tipus"><option value="">Mind</option><option value="fogalom">Fogalmak</option><option value="szemely">Személyek</option><option value="evszam">Évszámok</option></select></label>
  <label class="field">Témakör<select name="temakor">${tkOptions(st.temakor)}</select></label>
  <label class="field">Lecke<select name="lecke">${lessonOptions(st.temakor, st.lecke)}</select></label></form>
  <div class="leitner-boxes" aria-label="Dobozok">${boxes.map((n, i) => `<div><b>${n}</b>${i + 1}. doboz</div>`).join('')}</div>
  ${ERS.srs.panelHTML(ov, { weakHref: (t) => '#/gyakorlas/kartyak?temakor=' + encodeURIComponent(tkByName[t] || '') })}
  <p>${cards.length} kártya a szűrésben · <b>${due.length}</b> esedékes · ${fresh.length} új</p>
  <div class="row"><button class="btn primary" id="k-due" ${due.length ? '' : 'disabled'}>Esedékesek ismétlése (${Math.min(due.length, 20)})</button><button class="btn" id="k-weak" ${weakDeck.length ? '' : 'disabled'}>Nehéz kártyák (${Math.min(weakDeck.length, 20)})</button><button class="btn" id="k-new" ${fresh.length ? '' : 'disabled'}>Új kártyák (${Math.min(fresh.length, 10)})</button></div>
  <p id="k-st" class="small muted" role="status" aria-live="polite"></p>
  <div id="kbox" style="margin-top:16px"></div>`;
  const form = $('#kf'); Object.entries(st).forEach(([k, v]) => form.elements[k].value = v);
  bindLessonFilter(form);
  form.onchange = (e) => { refocus = '#kf [name="' + e.target.name + '"]'; const qs = new URLSearchParams(Object.entries(Object.fromEntries(new FormData(form))).filter(([, v]) => v)); location.hash = '#/gyakorlas/kartyak' + (qs.toString() ? '?' + qs : ''); };
  $('#k-due').onclick = () => session(shuffle(due).slice(0, 20));
  $('#k-weak').onclick = () => session(shuffle(weakDeck).slice(0, 20));
  $('#k-new').onclick = () => session(shuffle(fresh).slice(0, 10));
  function session(deck) {
    let i = 0, ok = 0; const box = $('#kbox'), n0 = deck.length, missed = new Set();
    KSESSION = true;
    const next = () => {
      if (i >= deck.length) { KSESSION = false; box.innerHTML = `<div class="card"><h2>Kész!</h2><p>${ok}/${n0} kártyát tudtál elsőre.${missed.size ? ` A többit a kör végén még egyszer átnézted; holnaptól újra sorra kerülnek.` : ''}</p><button class="btn" id="k-again">Vissza a kártyákhoz</button></div>`; $('#k-again').onclick = render; $('#k-again').focus(); return; }
      const c = deck[i];
      box.innerHTML = `<div class="card flashcard"><div class="small muted">${i + 1}/${deck.length} · ${{ fogalom: 'Fogalom', szemely: 'Személy', evszam: 'Mikor történt?', kerdes: 'Visszakérdezés' }[c.tipus]}</div><div class="q">${esc(c.q)}</div>
        <div id="k-a" hidden><hr><div>${inline(c.a)}</div></div>
        <div class="row" style="justify-content:center;margin-top:12px" id="k-btns"><button class="btn primary" id="k-show">Megfordítás</button></div></div>`;
      const sb = $('#k-show'); sb.focus();
      sb.onclick = () => { $('#k-a').hidden = false; $('#k-btns').innerHTML = '<button class="btn bad" id="k-no">Nem tudtam</button><button class="btn" id="k-mid">Bizonytalan</button><button class="btn ok" id="k-yes">Tudtam</button>'; $('#k-yes').focus();
        const grade = (g) => {
          const again = missed.has(c.id);
          /* a kör végi második próbálkozás nem lépteti a kártyát: holnap újra előjön */
          const r = again ? srsSet(c.id, ERS.srs.next(null, 1, srsOpt())) : srsGrade(c.id, g);
          if (g === 0 && !again) { missed.add(c.id); deck.push(c); }
          if (g === 2 && !again) ok++;
          $('#k-st').textContent = (g === 2 ? 'Tudtad' : g === 1 ? 'Bizonytalan voltál' : 'Nem tudtad') + ` – ${r.box}. doboz, ${g === 0 && !again ? 'a kör végén még egyszer előjön' : ERS.srs.describe(r.interval)}.`;
          i++; next();
        };
        $('#k-yes').onclick = () => grade(2); $('#k-mid').onclick = () => grade(1); $('#k-no').onclick = () => grade(0); };
    };
    next();
  }
}

/* ---- Évszám-gyakorló ---- */
function viewEvszam(main, query) {
  setTitle('Évszám-gyakorló');
  const tk = query.get('temakor') || '';
  const pool = (D.idovonal || []).filter(e => e.kulcs && (!tk || e.temakor === tk));
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Évszám-gyakorló</h1>
  <p class="lead">A kulcsévszámok (${pool.length} db a szűrésben). Válassz módot!</p>
  <form class="filters" id="ef"><label class="field">Témakör<select name="temakor"><option value="">Mind</option>${D.tematika.temakorok.map(t => `<option value="${t.id}">${esc(t.sorszam + '. ' + t.cim)}</option>`).join('')}</select></label></form>
  <div class="row"><button class="btn primary" id="m1">Eseményhez évszám</button><button class="btn" id="m2">Évszámhoz esemény</button></div>
  <p class="small muted">Statisztika: ${(S.evszam.ok || 0)} jó / ${(S.evszam.all || 0)} válasz összesen.</p>
  <div id="ebox" style="margin-top:12px"></div>`;
  $('#ef').elements.temakor.value = tk;
  $('#ef').onchange = (e) => { refocus = '#ef [name="temakor"]'; location.hash = '#/gyakorlas/evszam' + (e.target.value ? '?temakor=' + e.target.value : ''); };
  const stat = (good) => save('evszam', { ok: (S.evszam.ok || 0) + (good ? 1 : 0), all: (S.evszam.all || 0) + 1 });
  const yearNorm = (s) => norm(s).replace(/\s+/g, '').replace(/kr\.?e\.?/g, '-').replace(/kr\.?u\.?/g, '').replace(/[–—]/g, '-').replace(/\.$/, '');
  const ebox = $('#ebox');
  function q1() {
    if (pool.length < 4) { ebox.innerHTML = '<p>Ehhez legalább 4 évszám kell a szűrésben.</p>'; return; }
    const e = pool[Math.floor(Math.random() * pool.length)];
    ebox.innerHTML = `<div class="card"><p class="small muted">Mikor történt?</p><p style="font-family:var(--f-serif);font-size:1.2rem"><b>${esc(e.cim)}</b></p>
      <form id="yf" class="row"><label class="sr-only" for="yin">Évszám</label><input id="yin" type="text" inputmode="text" placeholder="pl. 1526 vagy Kr. e. 490" style="max-width:240px" autocomplete="off"><button class="btn primary">Ellenőrzés</button></form><div id="yres" aria-live="polite"></div></div>`;
    $('#yin').focus();
    $('#yf').onsubmit = (ev) => { ev.preventDefault(); const v = $('#yin').value; if (!v.trim()) return; const good = yearNorm(v) === yearNorm(e.cimke) || yearNorm(v) === String(e.ev);
      stat(good); $('#yres').innerHTML = `<div class="notice ${good ? 'ok' : 'bad'}">${good ? '✓ Helyes!' : '✗ Nem egészen.'} A helyes válasz: <b>${esc(e.cimke)}</b>${e.lecke && L[e.lecke] ? ` · ${lessonLink(e.lecke)}` : ''}</div><button class="btn" id="ynext">Következő</button>`; $('#ynext').onclick = q1; $('#ynext').focus(); };
  }
  function q2() {
    if (pool.length < 4) { ebox.innerHTML = '<p>Ehhez legalább 4 évszám kell a szűrésben.</p>'; return; }
    const e = pool[Math.floor(Math.random() * pool.length)];
    const opts = shuffle([e, ...shuffle(pool.filter(x => x.id !== e.id && x.cimke !== e.cimke)).slice(0, 3)]);
    ebox.innerHTML = `<div class="card"><p class="small muted">Mi történt ekkor?</p><p class="big-num">${esc(e.cimke)}</p><div id="opts">${opts.map(o => `<button class="opt" data-id="${o.id}">${esc(o.cim)}</button>`).join('')}</div><div id="yres" aria-live="polite"></div></div>`;
    $$('#opts .opt').forEach(b => b.onclick = () => { const good = b.dataset.id === e.id; stat(good); $$('#opts .opt').forEach(x => { x.disabled = true; if (x.dataset.id === e.id) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $('#yres').innerHTML = `<p>${good ? '✓ Helyes!' : '✗ Nem ez. A helyes válasz: <b>' + esc(e.cim) + '</b>.'}${e.lecke && L[e.lecke] ? ' ' + lessonLink(e.lecke) : ''}</p><button class="btn" id="ynext">Következő</button>`; $('#ynext').onclick = q2; $('#ynext').focus(); });
  }
  $('#m1').onclick = q1; $('#m2').onclick = q2;
}

/* ---- Hibadiagnózis ---- */
function viewDiagnozis(main) {
  setTitle('Hibadiagnózis');
  const opts = (D.gyakorlas && D.gyakorlas.diagnozis) || [];
  const counts = Object.fromEntries(opts.map(o => [o.id, 0]));
  Object.values(S.diag).forEach(a => a.forEach(x => { if (Object.prototype.hasOwnProperty.call(counts, x)) counts[x]++; }));
  const badTasks = TASKS.filter(t => officialStatus(t.id) === 'bad');
  const badLessons = {}; badTasks.forEach(t => { if (t.lecke) badLessons[t.lecke] = (badLessons[t.lecke] || 0) + 1; });
  const quickBad = {}; Object.entries(S.quick).forEach(([k, v]) => { if (v === 'bad') { const id = k.split(':')[0]; quickBad[id] = (quickBad[id] || 0) + 1; } });
  const weak = [...new Set([...Object.keys(badLessons), ...Object.keys(quickBad)])].filter(id => L[id]).sort((a, b) => ((badLessons[b] || 0) * 2 + (quickBad[b] || 0)) - ((badLessons[a] || 0) * 2 + (quickBad[a] || 0)));
  const sorted = opts.slice().sort((a, b) => counts[b.id] - counts[a.id]);
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Hibadiagnózis</h1>
  <p class="lead">Ha egy hivatalos feladatnál a „Nem sikerült” gombot nyomod, megkérdezzük, hol akadtál el. Itt látod az összesítést és a javaslatokat.</p>
  ${Object.values(counts).some(Boolean) ? sorted.filter(o => counts[o.id]).map(o => `<div class="card" style="margin:10px 0"><div class="row"><b>${esc(o.cim)}</b><span class="chip bad">${counts[o.id]}×</span></div>${md(o.tanacs)}${o.link ? `<p><a href="${esc(o.link)}">Ide érdemes menni →</a></p>` : ''}</div>`).join('') : '<p class="notice">Még nincs adat. Oldj meg néhány <a href="#/erettsegi">hivatalos feladatot</a>, és jelöld, ha nem sikerült.</p>'}
  <h2>Gyenge pontjaid leckék szerint</h2>
  ${weak.length ? `<ul>${weak.map(id => `<li>${lessonLink(id)} – ${badLessons[id] ? badLessons[id] + ' nem sikerült hivatalos feladat' : ''}${badLessons[id] && quickBad[id] ? ', ' : ''}${quickBad[id] ? quickBad[id] + ' nem tudott gyors kérdés' : ''}</li>`).join('')}</ul>` : '<p class="muted">Nincs még gyenge pont jelölve.</p>'}
  <h2>Minden lehetséges elakadás</h2>${opts.map(o => `<details class="box"><summary>${esc(o.cim)}</summary><div class="inner">${md(o.tanacs)}${o.link ? `<p><a href="${esc(o.link)}">Gyakorlás →</a></p>` : ''}</div></details>`).join('')}`;
}

/* ============ v3: esszéműhely, próbaérettségi, szóbeli gyakorló ============ */
const ESSAY_TASKS = TASKS.filter(t => t.resz === 'II');
const wc = (s) => (String(s).trim().match(/[\p{L}\p{N}]+(?:[-–][\p{L}\p{N}]+)*/gu) || []).length;
function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; }
let TIMER = null;
function stopTimer() { if (TIMER) { clearInterval(TIMER); TIMER = null; } }
window.addEventListener('hashchange', stopTimer);

/* ---- témakör-felmérés ---- */
function viewFelmeres(main, parts) {
  const tkId = parts[0];
  if (!tkId) {
    setTitle('Témakör-felmérés');
    main.innerHTML = `<h1>Témakör-felmérés</h1><p class="lead">Válassz témakört: 10 vegyes visszakérdezés a témakör leckéiből. Az eredmény beszámít az elsajátítási szintbe, a hibás kérdések pedig bekerülnek az ismétlőkártyák közé.</p>
    <div class="era-map">${D.tematika.temakorok.map(tk => { const m = tkMastery(tk.id); const started = LESSONS.some(l => l.temakor === tk.id && lessonStarted(l.id)); const [lab, cls] = masteryLabel(m, started); return `<a class="era-tile" href="#/felmeres/${tk.id}" style="--c:${ERA(tk.id)}"><span class="era-n">${tk.sorszam}</span><span><b>${esc(tk.cim)}</b><br><span class="chip ${cls}">${lab}</span></span></a>`; }).join('')}</div>`;
    return;
  }
  const tk = TK[tkId]; if (!tk) throw new NotFound();
  setTitle('Felmérés – ' + tk.cim);
  const pool = []; LESSONS.filter(l => l.temakor === tkId).forEach(l => QUIZ[l.id].forEach(q => pool.push({ l, q })));
  const pick = shuffle(pool).slice(0, 10);
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/felmeres">Témakör-felmérés</a></nav><h1>${esc(tk.sorszam + '. ' + tk.cim)} – felmérés</h1>
  <p class="lead">${pick.length} kérdés. Válaszolj mindegyikre; a végén látod az eredményt.</p>
  <div id="fm-list">${pick.map(x => quizHTML(x.l, x.q)).join('')}</div>
  <div id="fm-res" role="status"></div>`;
  LESSONS.filter(l => l.temakor === tkId).forEach(l => bindQuiz($('#fm-list', main), l));
  const check = () => { const answered = $$('#fm-list .qres', main).filter(r => r.textContent.trim()).length; if (answered < pick.length) return; const ok = $$('#fm-list .qres .notice.ok', main).length; const bad = pick.filter((x, i) => !$$('#fm-list .quiz', main)[i].querySelector('.notice.ok')).map(x => x.l); const uniq = [...new Set(bad)];
    $('#fm-res', main).innerHTML = `<div class="today-card"><span class="big-num">${ok}/${pick.length}</span> helyes válasz<br>${uniq.length ? `Nézd át: ${uniq.map(l => lessonLink(l.id)).join(', ')}` : 'Minden kérdés ment!'}<div class="row" style="margin-top:8px"><button class="btn primary" id="fm-again">Új felmérés</button><a class="btn" href="#/haladas">Haladás</a></div></div>`; };
  $('#fm-list', main).addEventListener('click', () => setTimeout(check, 30));
  $('#fm-res', main).addEventListener('click', (e) => { if (e.target.id === 'fm-again') render(); });
}

/* ---- mintaesszék ---- */
const ESSZE_SZIN = { T: 'Tájékozódás térben és időben', K: 'Kommunikáció, szaknyelv (fogalmak)', F: 'Források használata', E: 'Történelmi ismeretek és gondolkodás (tény + megállapítás)' };
function essaySegments(segs) { return (segs || []).map(s => s.k && ESSZE_SZIN[s.k] ? `<mark class="ess-${s.k}" title="${esc(ESSZE_SZIN[s.k])}"><span class="sr-only">[${s.k}] </span>${inline(s.t)}</mark>` : inline(s.t)).join(''); }
function essayLegend() { return `<p class="legend small">${Object.entries(ESSZE_SZIN).map(([k, v]) => `<span><mark class="ess-${k}">${k}</mark> ${esc(v)}</span>`).join('')}</p>`; }
/* ---- Esszé-útmutató: dolgozatfelépítés és pontozás T, K, F, E szerint (#/gyakorlas/kifejtos) ---- */
const ESS_K = ['T', 'K', 'F', 'E'];
const essMk = (s) => inline(s).replace(/\[([TKFE])\]([\s\S]*?)\[\/\1\]/g, (m, k, x) => `<mark class="ess-${k}" title="${esc(ESSZE_SZIN[k])}"><span class="sr-only">[${k}] </span>${x}</mark>`);
const essMkOn = () => S.settings.essMk !== false;
const essChip = (k) => k === 'FM' ? '<span class="ek ek-FM" title="Feladatmegértés">FM</span>' : `<span class="ek ek-${k}" title="${esc(ESSZE_SZIN[k])}">${k}</span>`;
const essMkBtn = () => { const on = essMkOn(); return `<button type="button" class="btn small ghost" data-essmk>${on ? 'Színek elrejtése' : 'Színek mutatása'}</button>`; };
function bindEssMk(main) {
  $$('[data-essmk]', main).forEach(b => b.onclick = () => {
    const on = !essMkOn(); save('settings', Object.assign({}, S.settings, { essMk: on }));
    $$('.ess-wrap', main).forEach(w => w.classList.toggle('mk-off', !on));
    $$('[data-essmk]', main).forEach(x => { x.textContent = on ? 'Színek elrejtése' : 'Színek mutatása'; });
  });
}
function bindScroll(main) { $$('[data-scroll]', main).forEach(a => a.onclick = (e) => { e.preventDefault(); const tg = document.getElementById(a.dataset.scroll); if (tg) { tg.scrollIntoView(); const hh = /^H[23]$/.test(tg.tagName) ? tg : $('h2, h3', tg); if (hh) { hh.setAttribute('tabindex', '-1'); hh.focus({ preventScroll: true }); } } }); }
const essLegendBig = (here) => `<ul class="ek-legend" aria-label="A négy pontozási szempont">${ESS_K.map(k => `<li><a href="${here}" data-scroll="esz-${k}"><span class="ek ek-${k}" aria-hidden="true">${k}</span><span><b class="sr-only">${k}: </b>${esc(ESSZE_SZIN[k])}</span></a></li>`).join('')}</ul>`;
function essPontok(U, len) {
  const a = [['FM', 2]].concat(U.szempontok.map(s => [s.k, s[len].pont])), tot = a.reduce((x, y) => x + y[1], 0), nm = len === 'rovid' ? 'Rövid' : 'Hosszú';
  return `<div class="ep-row"><p class="ep-lab"><b>${nm}</b> ${tot} pont</p><div class="ep-bar" role="img" aria-label="${nm} esszé, ${tot} pont: feladatmegértés 2, ${a.slice(1).map(x => x[0] + ' ' + x[1]).join(', ')}">${a.map(x => `<span class="ep-s ek-${x[0]}" style="flex:${x[1]}"><b>${x[0]}</b>${x[1]}</span>`).join('')}</div></div>`;
}
function essFelepites(fp) {
  const mid = (s) => { const m = String(s || '').match(/(\d+)\D+(\d+)/); return m ? (+m[1] + +m[2]) / 2 : 0; };
  const bar = (len) => `<div class="eb-row"><p class="eb-lab"><b>${len === 'rovid' ? 'Rövid' : 'Hosszú'}</b> ${len === 'rovid' ? '100–130' : '210–260'} szó</p><div class="eb-bar" aria-hidden="true">${fp.map((p, i) => mid(p[len]) ? `<span class="eb-s ek-${p.k[0]}" style="flex:${mid(p[len])}">${i + 1}</span>` : '').join('')}</div></div>`;
  return `<div class="eb-bars">${bar('rovid')}${bar('hosszu')}</div><p class="small muted">A sáv a részek arányát mutatja, a színe azt a szempontot, amelyiket az a rész leginkább hozza. A szószám tájékoztató.</p>
  <ol class="eb-parts">${fp.map((p, i) => `<li><div class="eb-h"><span class="eb-n ek-${p.k[0]}" aria-hidden="true">${i + 1}</span><strong>${esc(p.resz)}</strong><span class="eb-szo">${p.rovid ? `rövid: ${esc(p.rovid)} szó` : 'csak a hosszúban'} · hosszú: ${esc(p.hosszu)} szó</span></div>
    <p>${inline(p.mit)}</p><p class="eb-k small"><span class="muted">Pontot hoz:</span> ${p.k.map(essChip).join(' ')}</p><p class="eb-ex ess-wrap${essMkOn() ? '' : ' mk-off'}"><span class="eb-exl">Példa</span>${essMk(p.pelda)}</p></li>`).join('')}</ol>`;
}
function viewEsszeUtmutato(main, t, k) {
  const U = k.utmutato, here = '#/gyakorlas/kifejtos', on = essMkOn(), TM = U.teny, ckey = 'esszé-checklist', checked = S.checklists[ckey] || [];
  setTitle('Esszéírás: felépítés és pontozás');
  const me = D.mintaesszek || [], pick = (id, tp) => me.find(e => e.id === id) || me.find(e => e.tipus === tp);
  const meSel = [pick('me03', 'rovid'), pick('me11', 'hosszu')].filter(Boolean);
  const toc = [['eu-roviden', 'Röviden'], ['eu-felepites', 'Felépítés'], ['eu-szempontok', 'T · K · F · E'], ['eu-teny', 'Tény + megállapítás'], ['eu-pont', 'Pontszám'], ['eu-minta', 'Jelölt minta'], ['eu-lepesek', 'Lépések'], ['eu-ck', 'Ellenőrzőlista']];
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Esszéírás: felépítés és pontozás</h1>
  <p class="lead">${inline(U.lead)}</p>
  ${essLegendBig(here)}
  <nav class="eu-toc" aria-label="Az útmutató részei">${toc.map(x => `<a href="${here}" data-scroll="${x[0]}">${esc(x[1])}</a>`).join('')}</nav>

  <section class="eu-sec" id="eu-roviden"><h2>Rövid és hosszú esszé egy pillantásra</h2>
  <div class="table-wrap nostack"><table class="eu-cmp"><thead><tr><th scope="col"><span class="sr-only">Szempont</span></th><th scope="col">Rövid esszé</th><th scope="col">Hosszú esszé</th></tr></thead><tbody>${U.osszevetes.map(r => `<tr><th scope="row">${/^[TKFE] –/.test(r[0]) ? essChip(r[0][0]) + ' ' + esc(r[0].slice(4)) : esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
  <details class="box"><summary>Melyik kettőt választhatod? Mi van, ha túlírod?</summary><div class="inner prose">${md(t.mikor)}${k.szoterjedelem ? md(k.szoterjedelem) : ''}</div></details></section>

  <section class="eu-sec" id="eu-felepites"><h2>A dolgozat felépítése</h2>
  <p class="small muted">Példatéma végig: ${esc(U.pelda_tema)}</p>${essFelepites(U.felepites)}</section>

  <section class="eu-sec" id="eu-szempontok"><h2>Mit néz a javító? T, K, F, E részletesen</h2>
  <div class="notice warn eu-fm"><p class="nb">${essChip('FM')} Feladatmegértés · 2 pont</p><p>${inline(U.feladatmegertes)}</p></div>
  <div class="ek-cards">${U.szempontok.map(s => `<article class="card ek-card ek-c-${s.k}" id="esz-${s.k}">
    <div class="ek-head"><span class="ek ek-big ek-${s.k}" aria-hidden="true">${s.k}</span><div><h3><span class="sr-only">${s.k}: </span>${esc(s.nev)}</h3><p class="ek-pts"><span class="chip">Rövid: ${s.rovid.pont} pont</span><span class="chip">Hosszú: ${s.hosszu.pont} pont</span></p></div></div>
    <dl class="ek-dl"><dt>Rövid</dt><dd>${inline(s.rovid.bontas)}</dd><dt>Hosszú</dt><dd>${inline(s.hosszu.bontas)}</dd></dl>
    <h4>Mire ad pontot?</h4>${list(s.mit)}
    <div class="ek-ex"><p class="ek-ok"><span class="ek-lbl">Így kap pontot</span><span class="ess-wrap${on ? '' : ' mk-off'}">${essMk(s.jo)}</span></p><p class="ek-no"><span class="ek-lbl">Így nem</span>${inline(s.rossz)}</p></div>
    <p class="ek-tip small"><b>Tipp:</b> ${inline(s.tipp)}</p></article>`).join('')}</div></section>

  <section class="eu-sec" id="eu-teny"><h2>Tény + megállapítás: így ér egy elem 3 pontot</h2>
  <p>${inline(TM.bev)}</p>
  <div class="tm-formula" aria-hidden="true"><span class="tm-b tm-t"><b>Tény</b><small>1 pont</small></span><span class="tm-op">+</span><span class="tm-b tm-m"><b>Megállapítás</b><small>2 pont</small></span><span class="tm-op">=</span><span class="tm-b tm-e"><b>Egy elem</b><small>3 pont</small></span></div>
  <p class="sr-only">Tény 1 pont, plusz megállapítás 2 pont: egy elem 3 pont.</p>
  <p class="small muted">${inline(TM.forras)}</p>
  <ol class="tm-ladder ess-wrap${on ? '' : ' mk-off'}">${TM.letra.map(x => `<li class="tm-l tm-${x.pont}"><span class="tm-p"><b>${x.pont}</b> pont</span><div><strong>${esc(x.nev)}</strong><p>${essMk(x.pelda)}</p><p class="small muted">${esc(x.miert)}</p></div></li>`).join('')}</ol>
  <h3>Ötféle megállapítás</h3>
  <div class="table-wrap"><table class="eu-tm"><thead><tr><th scope="col">Fajta</th><th scope="col">Erre felel</th><th scope="col">Példa</th></tr></thead><tbody>${TM.fajtak.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
  <h3>Ezek a szavak jelzik a megállapítást</h3><p class="tm-words">${TM.jelzok.map(w => `<span class="chip">${esc(w)}</span>`).join(' ')}</p>
  <div class="notice small">${inline(TM.szinek)}</div></section>

  <section class="eu-sec" id="eu-pont"><h2>Így oszlik meg a pontszám</h2>
  <div class="ep-bars">${essPontok(U, 'rovid')}${essPontok(U, 'hosszu')}</div>
  <p class="small muted">FM = feladatmegértés (az F és E pontjaidból számolják). A két esszé együtt 50 pont, ez az írásbeli II. része.</p>
  <details class="box"><summary>A javítókulcs szempontjai táblázatban</summary><div class="inner"><div class="table-wrap"><table><thead><tr><th scope="col">Szempont</th><th scope="col">Rövid</th><th scope="col">Hosszú</th><th scope="col">Mit néz a javító?</th></tr></thead><tbody>${(k.szempontok || []).map(s => `<tr><td><b>${esc(s.nev)}</b></td><td>${esc(s.pont_rovid ?? '')}</td><td>${esc(s.pont_hosszu ?? '')}</td><td>${inline(s.mit_jelent)}</td></tr>`).join('')}</tbody></table></div></div></details></section>

  <section class="eu-sec" id="eu-minta"><h2>Jelölt mintaesszé</h2>
  <p class="small muted">Minden színes rész egy pontozási szempontot teljesít. Olvasd el először színek nélkül, és próbáld meg te megtalálni a T, K, F és E részeket.</p>
  <div class="row eu-mebar"><div class="row chips-f" role="group" aria-label="Melyik mintát mutassuk?" id="eu-me">${meSel.map((e, i) => `<button type="button" class="btn small" data-me="${e.id}" aria-pressed="${i === 0}">${e.tipus === 'rovid' ? 'Rövid minta' : 'Hosszú minta'}</button>`).join('')}</div>${essMkBtn()}</div>
  ${essayLegend()}<div id="eu-mebox"></div></section>

  ${k.vazlat_minta ? `<section class="eu-sec" id="eu-vazlat"><h2>Vázlatminta: ${esc(k.vazlat_minta.tema)}</h2><ul class="eu-vz">${k.vazlat_minta.pontok.map(p => { const m = /^\*\*([TKFE])(\d?)([^*]*)\*\*\s*/.exec(p); return `<li>${m ? `${essChip(m[1])} <b>${esc(m[1] + m[2] + m[3])}</b> ${inline(p.slice(m[0].length))}` : inline(p)}</li>`; }).join('')}</ul></section>` : ''}

  <section class="eu-sec" id="eu-lepesek"><h2>Lépésről lépésre a vizsgán</h2><ol class="eu-steps">${(t.lepesek || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol></section>
  ${k.pontvesztesek ? `<section class="eu-sec" id="eu-hibak"><h2>Tipikus pontvesztések</h2>${list(k.pontvesztesek, 'eu-err')}</section>` : ''}
  <section class="eu-sec" id="eu-ck"><h2>Ellenőrzőlista beadás előtt</h2><p class="small muted">A pipák ebben a böngészőben mentődnek.</p><ul class="checklist">${(k.checklist || []).map((c, i) => `<li><input type="checkbox" id="ck${i}" data-ck="${i}" ${checked.includes(i) ? 'checked' : ''}><label for="ck${i}">${inline(c)}</label></li>`).join('')}</ul>
  <button class="btn small" id="ck-reset">Pipák törlése (új esszéhez)</button></section>
  ${t.gyakorlo && t.gyakorlo.length ? `<section class="eu-sec" id="eu-gyak"><h2>Gyakorló feladatok</h2>${t.gyakorlo.map((g, i) => `<div class="card" style="margin:10px 0">${md(g.kerdes)}${(g.tippek || []).map((tp, j) => `<details class="box"><summary>${j + 1}. tipp</summary><div class="inner">${inline(tp)}</div></details>`).join('')}<details class="box"><summary>Megoldás</summary><div class="inner">${md(g.megoldas)}</div></details></div>`).join('')}</section>` : ''}
  <div class="card eu-cta"><h2>Próbáld ki</h2><p>Írj meg egy hivatalos esszéfeladatot szószámlálóval és időre, aztán pontozd magad ezekkel a szempontokkal.</p>
  <div class="row"><a class="btn primary" href="#/gyakorlas/esszeiro">${SV('pencil')}Esszéíró (${ESSAY_TASKS.length} feladat)</a><a class="btn" href="#/gyakorlas/mintaesszek">${SV('file')}Mintaesszék (${me.length})</a><a class="btn ghost" href="#/erettsegi?resz=II&csop=tema">Az esszéfeladatok a Feladatok között</a></div></div>`;
  const drawMe = (id) => { const e = me.find(x => x.id === id); if (!e) return; const cnt = ESS_K.map(x => [x, e.szegmensek.filter(s => s.k === x).length]);
    $('#eu-mebox').innerHTML = `<div class="card eu-me"><p class="small muted">${e.tipus === 'rovid' ? 'Rövid' : 'Hosszú'} esszé · ${wc(e.szegmensek.map(s => s.t).join(' '))} szó · ${e.magyar ? 'magyar' : 'egyetemes'}</p><h3>${esc(e.tema)}</h3><p class="small"><b>Feladat:</b> ${inline(e.feladat)}</p>
    <div class="essay-text prose ess-wrap${essMkOn() ? '' : ' mk-off'}">${essaySegments(e.szegmensek)}</div>
    <p class="eu-cnt small">${cnt.map(([x, n]) => `<span>${essChip(x)} ${n} helyen</span>`).join('')}</p>${e.megjegyzes ? `<p class="small"><b>Mire figyelj?</b> ${inline(e.megjegyzes)}</p>` : ''}
    <p class="small"><a href="#/gyakorlas/mintaesszek/${e.id}">Megnyitás külön oldalon</a> · <a href="#/gyakorlas/mintaesszek">Mind a ${me.length} mintaesszé</a></p></div>`; };
  $$('#eu-me [data-me]', main).forEach(b => b.onclick = () => { $$('#eu-me [data-me]', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawMe(b.dataset.me); });
  if (meSel[0]) drawMe(meSel[0].id);
  bindEssMk(main); bindScroll(main);
  $$('[data-ck]', main).forEach(c => c.onchange = () => { const cur = Object.assign({}, S.checklists); cur[ckey] = $$('[data-ck]:checked', main).map(x => +x.dataset.ck); save('checklists', cur); });
  const rb = $('#ck-reset', main); if (rb) rb.onclick = () => { const cur = Object.assign({}, S.checklists); delete cur[ckey]; save('checklists', cur); $$('[data-ck]', main).forEach(x => { x.checked = false; }); toast('A pipákat töröltük.'); };
}
function viewMintaesszek(main, id) {
  const all = D.mintaesszek || [];
  if (id) {
    const e = all.find(x => x.id === id); if (!e) throw new NotFound();
    setTitle(e.tema);
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a> › <a href="#/gyakorlas/mintaesszek">Mintaesszék</a></nav>
    <h1>${esc(e.tema)}</h1><div class="row small"><span class="chip ${e.tipus === 'hosszu' ? 'acc' : 'teal'}">${e.tipus === 'hosszu' ? 'Hosszú (210–260 szó)' : 'Rövid (100–130 szó)'}</span><span class="chip">${wc(e.szegmensek.map(s => s.t).join(' '))} szó</span><span class="chip">${e.magyar ? 'magyar' : 'egyetemes'} · ${e.utan1849 ? '1849 után' : '1849 előtt'}</span></div>
    <div class="card"><b>Feladat:</b> ${md(e.feladat)}${e.forrasok_leiras ? `<p class="small muted">Források: ${inline(e.forrasok_leiras)}</p>` : ''}</div>
    <div class="row eu-mebar"><h2 style="margin:0">A mintaszöveg</h2>${essMkBtn()}</div>${essayLegend()}<div class="card essay-text prose ess-wrap${essMkOn() ? '' : ' mk-off'}">${essaySegments(e.szegmensek)}</div><p class="eu-cnt small">${ESS_K.map(x => `<span>${essChip(x)} ${e.szegmensek.filter(z => z.k === x).length} helyen</span>`).join('')}</p>
    ${e.megjegyzes ? `<div class="notice tip">${inline(e.megjegyzes)}</div>` : ''}
    <p class="small muted">Saját mintaszöveg, nem hivatalos. A színes kiemelések a javítókulcs szempontjait mutatják: ezekért a részekért jár pont. <a href="#/gyakorlas/kifejtos">Mit jelentenek a szempontok?</a></p>
    ${(e.leckek || []).filter(x => L[x]).length ? `<p>Kapcsolódó lecke: ${(e.leckek || []).filter(x => L[x]).map(x => lessonLink(x)).join(', ')}</p>` : ''}`;
    bindEssMk(main);
    return;
  }
  setTitle('Mintaesszék');
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Mintaesszék</h1>
  <p class="lead">Kidolgozott rövid és hosszú esszék szószámmal. A színes kiemelés mutatja, melyik rész melyik pontozási szempontot teljesíti.</p>${essayLegend()}<p class="small">Mit jelent a négy szín, és mennyi pontot ér? <a href="#/gyakorlas/kifejtos">Esszé-útmutató</a></p>
  <div class="row chips-f" role="group" aria-label="Esszé hossza" id="me-len">${[['', 'Mind'], ['rovid', 'Rövid esszék'], ['hosszu', 'Hosszú esszék']].map(([v, l]) => `<button type="button" class="btn small" data-h="${v}" aria-pressed="${v === ''}">${l} <span class="muted">(${v ? all.filter(e => e.tipus === v).length : all.length})</span></button>`).join('')}</div>
  <div id="me-list"></div>`;
  const drawMe = (h) => { $('#me-list').innerHTML = `${['rovid', 'hosszu'].filter(t => !h || t === h).map(t => `<h2>${t === 'rovid' ? 'Rövid esszék' : 'Hosszú esszék'}</h2><div class="grid-2">${all.filter(e => e.tipus === t).map(e => `<a class="cardlink" href="#/gyakorlas/mintaesszek/${e.id}"><div class="card"><b>${esc(e.tema)}</b><br><span class="small muted">${e.magyar ? 'magyar' : 'egyetemes'} · ${e.utan1849 ? '1849 után' : '1849 előtt'} · ${wc(e.szegmensek.map(s => s.t).join(' '))} szó</span></div></a>`).join('') || '<p class="muted">Hamarosan.</p>'}</div>`).join('')}`; };
  $$('#me-len [data-h]', main).forEach(b => b.onclick = () => { $$('#me-len [data-h]', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawMe(b.dataset.h); });
  drawMe('');
}

/* ---- esszéíró mód (hivatalos kifejtős feladatokkal) ---- */
function viewEsszeiro(main, id, query) {
  requireData(['feladatok']);
  if (!id) {
    setTitle('Esszéíró');
    const ef = { temakor: query.get('temakor') || '', lecke: query.get('lecke') || '', hossz: query.get('hossz') || '', allapot: query.get('allapot') || '', csop: query.get('csop') || '' };
    if (ef.lecke && L[ef.lecke]) ef.temakor = L[ef.lecke].temakor;
    const essN = (l) => ESSAY_TASKS.filter(t => t.lecke === l.id || (t.leckek || []).includes(l.id)).length;
    const essState = (t) => { const e = S.essays[t.id]; return e && e.total != null ? 'pont' : e && e.text ? 'piszkozat' : 'uj'; };
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a></nav><h1>Esszéíró mód</h1>
    <p class="lead">Válassz egy hivatalos kifejtős feladatot, írd meg az esszét szószámlálóval (és ha akarod, időre), aztán pontozd magad szempontonként, és vesd össze a vázlattal.</p>
    <p class="eu-hint">${SV('check')}<span>Előbb nézd meg, <a href="#/gyakorlas/kifejtos">hogyan épül fel egy esszé, és mit pontoz a javító (T, K, F, E)</a>.</span></p>
    <div class="row chips-f" role="group" aria-label="Esszé hossza" id="es-len">${[['', 'Minden esszé', ESSAY_TASKS.length], ['rovid', 'Rövid esszé · 17 p · 100–130 szó', ESSAY_TASKS.filter(t => t.pont !== 33).length], ['hosszu', 'Hosszú esszé · 33 p · 210–260 szó', ESSAY_TASKS.filter(t => t.pont === 33).length]].map(([v, l, n]) => `<button type="button" class="btn small" data-h="${v}" aria-pressed="${ef.hossz === v}">${l} <span class="muted">(${n})</span></button>`).join('')}</div>
    <form class="filters" id="esf" role="search" aria-label="Esszéfeladatok szűrése"><input type="hidden" name="hossz">
      <label class="field">Csoportosítás<select name="csop"><option value="">Feladatsor szerint</option><option value="tema">Témakör szerint</option></select></label>
      <label class="field">Témakör<select name="temakor">${tkOptions(ef.temakor, k => ESSAY_TASKS.filter(t => t.temakor === k.id).length)}</select></label>
      <label class="field">Lecke<select name="lecke">${lessonOptions(ef.temakor, ef.lecke, essN)}</select></label>
      <label class="field">Állapot<select name="allapot"><option value="">Mind</option><option value="uj">Még nem írtam</option><option value="piszkozat">Piszkozat</option><option value="pont">Kész, pontozva</option></select></label>
    </form>
    <p id="es-cnt" class="muted" aria-live="polite"></p><div id="es-list"></div>`;
    const form = $('#esf');
    Object.entries(ef).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
    bindLessonFilter(form, essN);
    const card = (t, sub) => { const e = S.essays[t.id]; return `<a class="cardlink" href="#/gyakorlas/esszeiro/${t.id}"><div class="card"><div class="row small"><b>${t.sorszam}.</b><span class="chip ${t.pont === 33 ? 'acc' : 'teal'}">${t.pont === 33 ? 'hosszú' : 'rövid'}</span>${e && e.total != null ? `<span class="chip ok">${e.total}/${t.pont} p</span>` : e && e.text ? '<span class="chip">piszkozat</span>' : ''}</div>${esc(t.cim || '')}<div class="small muted">${sub}</div></div></a>`; };
    const draw = () => {
      const v = Object.fromEntries(new FormData(form));
      const res = ESSAY_TASKS.filter(t => (v.lecke ? t.lecke === v.lecke || (t.leckek || []).includes(v.lecke) : !v.temakor || t.temakor === v.temakor)
        && (!v.hossz || (v.hossz === 'hosszu') === (t.pont === 33)) && (!v.allapot || essState(t) === v.allapot));
      $('#es-cnt').textContent = `${res.length} ${v.hossz === 'rovid' ? 'rövid ' : v.hossz === 'hosszu' ? 'hosszú ' : ''}esszéfeladat` + (v.csop === 'tema' ? `, ${new Set(res.map(t => t.temakor)).size} témakörben` : `, ${new Set(res.map(t => t.sor)).size} feladatsorban`);
      const lsub = (t) => t.lecke && L[t.lecke] ? esc(L[t.lecke].cim) : esc(tkName(t.temakor));
      $('#es-list').innerHTML = !res.length ? '<p>Nincs a szűrőknek megfelelő esszéfeladat.</p>' : v.csop === 'tema'
        ? D.tematika.temakorok.filter(k => res.some(t => t.temakor === k.id)).map(k => { const inK = res.filter(t => t.temakor === k.id); return `<section><h2>${esc(k.sorszam + '. ' + k.cim)} <span class="chip">${inK.length} feladat</span></h2><div class="grid-2">${inK.map(t => card(t, esc(t.idoszak) + ' · ' + lsub(t))).join('')}</div></section>`; }).join('')
        : SETS.filter(s => res.some(t => t.sor === s.sor)).map(s => `<section><h2>${esc(s.idoszak)}${OLD_SET(s) ? ' <span class="chip">2023-ig érvényes követelmény</span>' : ''}</h2><div class="grid-2">${res.filter(t => t.sor === s.sor).map(t => card(t, esc(tkName(t.temakor)) + (t.lecke && L[t.lecke] ? ' · ' + esc(L[t.lecke].cim) : ''))).join('')}</div></section>`).join('');
      const qs = new URLSearchParams(Object.entries(v).filter(([, x]) => x));
      history.replaceState(null, '', '#/gyakorlas/esszeiro' + (qs.toString() ? '?' + qs : ''));
    };
    $$('#es-len [data-h]', main).forEach(b => b.onclick = () => { form.elements.hossz.value = b.dataset.h; $$('#es-len [data-h]', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
    form.oninput = draw; form.onsubmit = (e) => e.preventDefault(); draw();
    return;
  }
  const t = T[id]; if (!t || t.resz !== 'II') throw new NotFound();
  setTitle('Esszéíró – ' + (t.cim || ''));
  const long = t.pont === 33; const [lo, hi] = long ? [210, 260] : [100, 130];
  const st = S.essays[id] || {}; let crit = ((t.kifejtos || {}).szempontok) || [];
  const noCrit = !crit.length; if (noCrit) crit = [{ szempont: 'Összpontszám a hivatalos javítási útmutató szempontjai szerint', pont: t.pont }];
  const utLink = `<a href="${esc(t.ut)}#page=${(t.ut_oldalak || [1])[0]}" target="_blank" rel="noopener">hivatalos javítási útmutató (${(t.ut_oldalak || []).join(', ')}. o.)</a>`;
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/gyakorlas">Gyakorlás</a> › <a href="#/gyakorlas/esszeiro">Esszéíró</a></nav>
  <h1>${esc(t.cim || '')}</h1><div class="row small"><span class="chip">${esc(t.idoszak)} · ${t.sorszam}. feladat</span><span class="chip ${long ? 'acc' : 'teal'}">${long ? 'Hosszú' : 'Rövid'}: ${lo}–${hi} szó, ${t.pont} pont</span></div>
  <details class="box" open><summary>A feladat (eredeti feladatlap)</summary><div class="inner task-imgs">${(t.kepek || []).map((k, j) => `<button type="button" data-zoom="${j}" aria-label="Nagyítás: ${j + 1}. kép"><img src="${esc(imgSrc(k.src))}" width="${k.w}" height="${k.h}" loading="lazy" alt="Az eredeti feladatlap részlete (${k.oldal}. oldal)"></button>`).join('')}</div></details>
  <div class="row" style="margin:10px 0"><button class="btn" id="es-timer">${SV('timer')}Időzítő (${long ? 40 : 20} perc, javasolt)</button><span id="es-clock" class="big-num" aria-live="off" hidden></span></div>
  <p class="small eu-hint2">Felépítés: tájolás (T) → fókusz → forrás-elem${long ? 'ek' : ''} (F) → saját ismeret (E) → ${long ? 'kiegészítés → ' : ''}zárás. <a href="#/gyakorlas/kifejtos">Részletesen</a></p>
  ${taskLadder(t, { title: 'Elakadtál? Segítség lépésenként', lead: 'Írás közben is kinyithatod, de mindig csak a következő lépcsőt: feladatértelmezés → első támpont → vázlatpontok egyenként → teljes megoldás. Az állás ugyanaz, mint a feladat oldalán.' })}
  <label class="field">Az esszéd<textarea id="es-text" rows="12" placeholder="Írd ide az esszédet…">${esc(st.text || '')}</textarea></label>
  <p id="es-wc" class="small" aria-live="polite"></p>
  <button class="btn primary" id="es-done">Kész, jöhet az önértékelés →</button>
  <section id="es-eval" ${st.done ? '' : 'hidden'}>
    <h2>Önértékelés szempontonként</h2><p class="small muted">${noCrit ? `Ehhez a 2023-ig érvényes követelményre készült feladathoz nincs saját szempontlista: nyisd meg a ${utLink} szempontjait, pontozd magad azok szerint, és írd be az összpontszámot.` : 'Olvasd el a szempontot, és add meg, hány pontot adnál magadnak. A szempontok és pontok a hivatalos javítási útmutatóból valók (saját szavakkal).'}</p>
    ${crit.map((c, i) => `<div class="card crit"><div class="row" style="justify-content:space-between"><b>${esc(c.szempont)}</b><label class="small">Pont: <select data-c="${i}" aria-label="${esc(c.szempont)} – pont">${Array.from({ length: (+c.pont || 0) + 1 }, (_, p) => `<option ${((st.scores || {})[i] ?? '') === p ? 'selected' : ''}>${p}</option>`).join('')}</select> / ${esc(c.pont)}</label></div>${list(c.elemek)}</div>`).join('')}
    <p class="big-num" id="es-total" role="status"></p>
    <details class="box"><summary>Vázlat összevetéshez</summary><div class="inner">${list((t.kifejtos || {}).vazlat)}</div></details>
    <p><a href="#/erettsegi/${t.id}">A feladat teljes megoldása →</a> · <a href="#/gyakorlas/kifejtos">Esszé-útmutató (T, K, F, E) →</a></p>
  </section>`;
  const ta = $('#es-text'), wcEl = $('#es-wc');
  const upd = () => { const n = wc(ta.value); wcEl.innerHTML = `<b>${n}</b> szó · cél: ${lo}–${hi} ${n < lo ? `<span class="chip warn">még ${lo - n} szó kell</span>` : n > hi ? `<span class="chip bad">${n - hi} szóval több – a ${hi}. szó utáni rész már nem számít pontba</span>` : '<span class="chip ok">jó terjedelem</span>'}`; };
  let tmo; ta.oninput = () => { upd(); clearTimeout(tmo); tmo = setTimeout(() => save('essays', Object.assign({}, S.essays, { [id]: Object.assign({}, S.essays[id], { text: ta.value, ts: Date.now() }) })), 400); };
  upd();
  $$('[data-zoom]', main).forEach(b => b.onclick = () => openViewer(t, +b.dataset.zoom));
  ERS.ladder.mount(main, { id: 'tori:' + t.id });
  $('#es-timer').onclick = () => { const clock = $('#es-clock'); clock.hidden = false; const end = Date.now() + (long ? 40 : 20) * 60000; stopTimer(); const tick = () => { const left = (end - Date.now()) / 1000; clock.textContent = fmtTime(left); if (left <= 0) { stopTimer(); clock.textContent = 'Lejárt az idő'; announce('Lejárt az idő'); } }; tick(); TIMER = setInterval(tick, 1000); };
  const total = (persist = true) => { const sc = {}; let sum = 0; $$('#es-eval select').forEach(s => { sc[s.dataset.c] = +s.value; sum += +s.value; }); $('#es-total').textContent = `Összesen: ${sum} / ${t.pont} pont`; if (persist) save('essays', Object.assign({}, S.essays, { [id]: Object.assign({}, S.essays[id], { text: ta.value, scores: sc, total: sum, done: true }) })); };
  $('#es-done').onclick = () => { $('#es-eval').hidden = false; total(); $('#es-eval h2').scrollIntoView(); $('#es-eval h2').setAttribute('tabindex', '-1'); $('#es-eval h2').focus({ preventScroll: true }); };
  $$('#es-eval select').forEach(s => s.onchange = total);
  if (st.done) total(false);   // megnyitás önmagában ne számítson tanulónapnak / ne írjon
}

/* ---- próbaérettségi ---- */
function viewProba(main, parts) {
  requireData(['feladatok']);
  const sor = parts[0];
  if (!sor) {
    setTitle('Próbaérettségi');
    main.innerHTML = `<h1>Próbaérettségi</h1><p class="lead">Egy teljes hivatalos feladatsor 180 perc alatt, a valódi szabályokkal: az I. rész 12 feladata, a II. részből egy rövid és egy hosszú esszé. A végén a hivatalos megoldásokkal pontozod magad, és témakörönként látod az eredményt.</p>
    <div class="notice small">Szabály: a kifejtendő feladatok közül <b>egy rövidet (mindig egyetemes) és egy hosszút (mindig magyar témájú)</b> kell választani úgy, hogy az egyik 1849 előtti, a másik 1849 utáni témájú legyen (13+16 vagy 14+15). Atlasz használható.</div>
    ${PROBA_SETS.length < SETS.length ? `<p class="small muted">Nem szerepel itt: ${SETS.filter(s => !FULL_SET(s)).map(s => esc(s.idoszak)).join(', ')}. Ezekből a feladatsorokból kivettünk egy-egy feladatot, mert a témája 2024 óta nem középszintű követelmény, így teljes vizsgaként már nem írhatók meg. A megmaradt feladataik a <a href="#/erettsegi">Hivatalos feladatok</a> között vannak.</p>` : ''}
    <div class="grid-2">${PROBA_SETS.slice().sort((a, b) => b.rend - a.rend).map(s => { const p = S.proba[s.sor] || {}; return `<a class="cardlink" href="#/proba/${s.sor}"><div class="card"><b>${esc(s.idoszak)}</b> <span class="chip">${s.kod}</span><br><span class="small muted">${p.result != null ? `Eredmény: ${p.result}/100 pont` : p.start ? 'Folyamatban' : 'Még nem írtad meg'}</span></div></a>`; }).join('')}</div>`;
    return;
  }
  const set = SETS.find(s => s.sor === sor); if (!set) throw new NotFound();
  if (!FULL_SET(set)) {
    setTitle('Próbaérettségi – ' + set.idoszak);
    const old = (S.proba[sor] || {}).result;
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/proba">Próbaérettségi</a></nav><h1>${esc(set.idoszak)}</h1>
    <div class="notice">Ez a feladatsor teljes vizsgaként már nem írható meg: kivettünk belőle feladatot, mert a témája 2024 óta nem középszintű követelmény.${old != null ? ` A korábbi eredményed: ${old}/100 pont.` : ''}</div>
    <p><a class="btn primary" href="#/proba">Másik feladatsort választok</a> <a class="btn" href="#/erettsegi?sor=${esc(sor)}">A megmaradt feladatai</a></p>`;
    return;
  }
  const tasks = TASKS.filter(t => t.sor === sor);
  const p = S.proba[sor] || {};
  const upd = (patch) => save('proba', Object.assign({}, S.proba, { [sor]: Object.assign({}, S.proba[sor], patch) }));
  setTitle('Próbaérettségi – ' + set.idoszak);
  if (!p.start) {
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/proba">Próbaérettségi</a></nav><h1>${esc(set.idoszak)}</h1>
    <ul class="checklist"><li>180 perc, az óra a kezdéskor indul (az oldal elhagyása után is fut).</li><li>Papíron dolgozz (vagy nyisd meg a feladatlap PDF-et); a feladatokat képként is látod itt.</li><li>Atlasz használható, más segédeszköz nem.</li><li>A végén a hivatalos megoldásokkal pontozod magad.</li></ul>
    <button class="btn primary big" id="pr-start">Indítás – 180 perc</button>`;
    $('#pr-start').onclick = () => { upd({ start: Date.now(), scores: {}, choice: null, result: null }); render(); };
    return;
  }
  const phase = p.result != null ? 'eredmeny' : p.finished ? 'pontozas' : 'iras';
  const short = tasks.filter(t => t.sorszam === 13 || t.sorszam === 14), lng = tasks.filter(t => t.sorszam === 15 || t.sorszam === 16);
  const chosen = p.choice ? tasks.filter(t => t.sorszam <= 12 || p.choice.includes(t.sorszam)) : tasks.filter(t => t.sorszam <= 12);
  if (phase === 'iras') {
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/proba">Próbaérettségi</a></nav>
    <div class="exam-clock" role="timer" aria-live="off"><span>Hátralévő idő:</span> <b id="pr-clock">–</b></div>
    <h1>${esc(set.idoszak)}</h1>
    <p><a class="btn" href="${esc(set.fl)}" target="_blank" rel="noopener">${SV('file')}A teljes feladatlap PDF-ben</a></p>
    <h2>I. rész – rövid választ igénylő feladatok</h2>
    ${tasks.filter(t => t.sorszam <= 12).map(t => `<details class="box"><summary>${t.sorszam}. feladat · ${t.pont} pont</summary><div class="inner task-imgs">${t.kepek.map((k, j) => `<button type="button" data-t="${t.id}" data-zoom="${j}" aria-label="${t.sorszam}. feladat ${j + 1}. kép nagyítása"><img src="${esc(imgSrc(k.src))}" width="${k.w}" height="${k.h}" loading="lazy" alt="Az eredeti feladatlap részlete"></button>`).join('')}</div></details>`).join('')}
    <h2>II. rész – válassz egy rövid és egy hosszú esszét</h2>
    <div class="row" role="group" aria-label="Esszéválasztás">${[[13, 16], [14, 15]].map(c => `<button class="btn ${p.choice && p.choice[0] === c[0] ? 'primary' : ''}" data-ch="${c.join(',')}">${c[0]}. (rövid) + ${c[1]}. (hosszú)</button>`).join('')}</div>
    <p class="small muted">A két érvényes kombináció: egyik 1849 előtti, a másik 1849 utáni téma.</p>
    ${short.concat(lng).map(t => `<details class="box"><summary>${t.sorszam}. ${t.pont === 33 ? 'hosszú' : 'rövid'} feladat · ${t.pont} pont</summary><div class="inner task-imgs">${t.kepek.map((k, j) => `<button type="button" data-t="${t.id}" data-zoom="${j}" aria-label="${t.sorszam}. feladat ${j + 1}. kép nagyítása"><img src="${esc(imgSrc(k.src))}" width="${k.w}" height="${k.h}" loading="lazy" alt="Az eredeti feladatlap részlete"></button>`).join('')}</div></details>`).join('')}
    <button class="btn primary big" id="pr-finish" ${p.choice ? '' : 'disabled'} style="margin-top:16px">Beadom – jöhet a pontozás</button>
    ${p.choice ? '' : '<p class="small muted">Előbb válaszd ki az esszépárt.</p>'}`;
    const end = p.start + 180 * 60000; const clock = $('#pr-clock');
    const tick = () => { const left = (end - Date.now()) / 1000; clock.textContent = left > 0 ? fmtTime(left) : 'lejárt'; if (left <= 0) { stopTimer(); announce('Lejárt a 180 perc'); } };
    stopTimer(); tick(); TIMER = setInterval(tick, 1000);
    $$('[data-zoom]', main).forEach(b => b.onclick = () => openViewer(T[b.dataset.t], +b.dataset.zoom));
    $$('[data-ch]', main).forEach(b => b.onclick = () => { upd({ choice: b.dataset.ch.split(',').map(Number) }); render(); });
    $('#pr-finish').onclick = () => confirmDlg('Beadod?', `<p>Eltelt idő: <b>${fmtTime((Date.now() - p.start) / 1000)}</b>. A beadás után a hivatalos megoldásokkal pontozod magad.</p>`, 'Beadom', () => { upd({ finished: Date.now() }); render(); });
    return;
  }
  if (phase === 'pontozas') {
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/proba">Próbaérettségi</a></nav><h1>Pontozás – ${esc(set.idoszak)}</h1>
    <p class="lead">Nyisd ki a megoldást, vesd össze a saját válaszoddal, és add meg a pontszámod. Munkaidő: ${fmtTime((p.finished - p.start) / 1000)}.</p>
    ${chosen.map(t => `<div class="card" style="margin:10px 0"><div class="row" style="justify-content:space-between"><b>${t.sorszam}. ${esc(t.cim || '')}</b><label class="small">Pont: <input type="number" min="0" max="${t.pont}" step="0.5" data-score="${t.id}" value="${(p.scores || {})[t.id] ?? ''}" style="width:80px"> / ${t.pont}</label></div>
      <details class="box"><summary>Megoldás és pontozás</summary><div class="inner">${taskSolution(t)}</div></details></div>`).join('')}
    <p class="big-num" id="pr-sum" role="status"></p><button class="btn primary big" id="pr-result">Eredmény</button>`;
    const sum = () => { const sc = {}; let s = 0; $$('[data-score]', main).forEach(i => { const v = parseFloat(i.value); const t = T[i.dataset.score]; if (!isNaN(v) && v >= 0 && v <= t.pont) { sc[t.id] = v; s += v; } }); $('#pr-sum').textContent = `${s} / 100 pont`; upd({ scores: sc }); return s; };
    $$('[data-score]', main).forEach(i => i.oninput = sum); sum();
    $('#pr-result').onclick = () => { const missing = chosen.filter(t => (S.proba[sor].scores || {})[t.id] == null).length; const go = () => { upd({ result: sum() }); render(); }; if (missing) confirmDlg('Hiányzó pontszámok', `<p>${missing} feladatnál nem adtál meg pontot (0-nak számítjuk).</p>`, 'Mehet', go); else go(); };
    return;
  }
  const sc = p.scores || {};
  const byTk = D.tematika.temakorok.map(tk => { const ts = chosen.filter(t => t.temakor === tk.id); const max = ts.reduce((a, t) => a + t.pont, 0); const got = ts.reduce((a, t) => a + (sc[t.id] || 0), 0); return { tk, max, got, ts }; }).filter(x => x.max);
  const weak = chosen.filter(t => (sc[t.id] || 0) < t.pont * 0.6 && t.lecke && L[t.lecke]);
  main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/proba">Próbaérettségi</a></nav><h1>Eredmény – ${esc(set.idoszak)}</h1>
  <div class="today-card"><span class="big-num">${p.result} / 100</span> <span class="small muted">írásbeli pont · munkaidő ${fmtTime((p.finished - p.start) / 1000)}</span>
  <p class="small muted">Tájékoztató: a végső jegy az írásbeli (100 p) és a szóbeli (50 p) összegéből születik; külön írásbeli jegy nincs. Az írásbelid most ${p.result}%. A hivatalos sávok az összpontszám százalékában: 80–100% jeles, 60–79% jó, 40–59% közepes, 25–39% elégséges, alatta elégtelen; vizsgarészenként legalább 12% kell.</p></div>
  <h2>Témakörönként</h2>${byTk.map(x => `<div class="bar-row"><span>${esc(x.tk.sorszam + '. ' + x.tk.cim)}</span><span class="progress" aria-hidden="true"><span style="width:${pct(x.got, x.max)}%;background:${ERA(x.tk.id)}"></span></span><span class="small">${x.got}/${x.max}</span></div>`).join('')}
  <h2>Ezeket ismételd át</h2>${weak.length ? `<ul>${weak.map(t => `<li>${t.sorszam}. feladat (${sc[t.id] || 0}/${t.pont} p) → ${lessonLink(t.lecke)}</li>`).join('')}</ul>` : '<p>Minden feladatnál legalább 60%-ot értél el.</p>'}
  <div class="row"><button class="btn" id="pr-again">Újrakezdés</button><a class="btn primary" href="#/proba">Másik feladatsor</a></div>`;
  $('#pr-again').onclick = () => confirmDlg('Újrakezded?', '<p>A mostani eredmény törlődik.</p>', 'Újrakezdés', () => { const o = Object.assign({}, S.proba); delete o[sor]; save('proba', o); render(); });
}

/* ---- szóbeli felelet-gyakorló ---- */
function oralPractice(main, t) {
  const box = $('#oral-box', main); let phase = 'ready';
  const total = 15 * 60;
  const rows = (t.idobeosztas || []).map(r => { const m = String(r.perc).match(/(\d+)\D+(\d+)/); return { a: m ? +m[1] : 0, b: m ? +m[2] : 15, mit: r.mit }; });
  const draw = () => {
    if (phase === 'ready') box.innerHTML = `<p>A vázlat el lesz takarva – csak a szempontokat látod. Mondd el hangosan a feleletet; az óra jelzi, melyik résznél kellene tartanod.</p><button class="btn primary" id="op-start">▶ Indítás (15 perc)</button>`;
  };
  draw();
  box.addEventListener('click', (e) => {
    if (e.target.id === 'op-start') {
      phase = 'run'; const start = Date.now();
      box.innerHTML = `<div class="exam-clock"><span>Felelet:</span> <b id="op-clock">0:00</b> / 15:00</div>${t.szempontok ? `<div class="card"><b>Szempontok</b>${list(t.szempontok)}</div>` : ''}<ol class="op-rows">${rows.map((r, i) => `<li data-r="${i}"><b>${r.a}–${r.b}. perc</b> ${inline(r.mit)}</li>`).join('')}</ol><button class="btn primary" id="op-stop">Befejeztem</button>`;
      $('#op-stop').focus({ preventScroll: true });
      $$('.oral-content', main).forEach(x => x.hidden = true);
      stopTimer(); const tick = () => { const el = (Date.now() - start) / 1000; $('#op-clock').textContent = fmtTime(el); const m = el / 60; $$('.op-rows li', box).forEach((li, i) => { const on = m >= rows[i].a && m < rows[i].b; li.classList.toggle('now', on); if (on && li.getAttribute('aria-current') !== 'step') li.setAttribute('aria-current', 'step'); else if (!on) li.removeAttribute('aria-current'); }); if (el >= total) { stopTimer(); announce('Letelt a 15 perc'); } }; tick(); TIMER = setInterval(tick, 1000);
      box.dataset.start = start;
    } else if (e.target.id === 'op-stop') {
      stopTimer(); const secs = (Date.now() - +box.dataset.start) / 1000;
      const words = [...(t.fogalmak || []), ...(t.evszamok || []), ...(t.szemelyek || [])];
      box.innerHTML = `<p>Felelet hossza: <b>${fmtTime(secs)}</b> ${secs < 10 * 60 ? '<span class="chip warn">rövid – próbáld kitölteni a 15 percet</span>' : secs > 15 * 60 ? '<span class="chip bad">túl hosszú</span>' : '<span class="chip ok">jó időbeosztás</span>'}</p>
      <h3>Mit említettél meg?</h3><p class="small muted">Pipáld ki a kulcsszavakat, amelyeket a feleletben használtál.</p><ul class="checklist">${words.map((w, i) => `<li><input type="checkbox" id="kw${i}"><label for="kw${i}">${esc(w)}</label></li>`).join('')}</ul><p id="op-res" class="big-num" role="status"></p>${gyRateHTML(t.id, S.rate[t.id], 'Hogy ment a felelet?')}<button class="btn" id="op-again">Újra</button>`;
      const hh = $('h3', box); hh.tabIndex = -1; hh.focus({ preventScroll: true });
      $$('.oral-content', main).forEach(x => x.hidden = false);
      const res = (keep) => { const n = $$('.checklist input:checked', box).length; $('#op-res').textContent = `${n}/${words.length} kulcsszó`; if (keep) { save('oral', Object.assign({}, S.oral, { [t.id]: { best: Math.max(n, (S.oral[t.id] || {}).best || 0), last: n, max: words.length, ts: Date.now() } })); gySaveT(); } };
      $$('.checklist input', box).forEach(c => c.onchange = () => res(true)); res(false); gyRateBindT(box, t);
    } else if (e.target.id === 'op-again') { phase = 'ready'; draw(); $('#op-start', box).focus({ preventScroll: true }); }
  });
}

/* ============ Szereplőháló („buboréktó”) – a magyar oldal szereplőábrájának motorja, változatlan elrendezéssel ============
   Középen a tétel központi szereplője, körülötte a többiek kövekként egy közös tóban; a kő körvonala a kapcsolat típusa,
   két további szereplő közvetlen kapcsolatát összeolvadó buborékhíd jelzi. Az ábra mellett mindig ott a szöveges lista is. */
function netM() { return Object.create(null); }
var NET_TYPE = { csalad: 'család, rokonság', szerelem: 'házasság, élettárs', konfliktus: 'ellenfél, konfliktus', szovetseg: 'szövetség, támogatás', hatalom: 'alá- és fölérendeltség', egyeb: 'egyéb kapcsolat (előd, utód, kortárs)' };
function netWrap(s, max) { var w = String(s).split(/\s+/), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); return out.slice(0, 3); }
/* kölcsönös viszony (nem kell hozzá alany): „házastársak”, „szerelmesek”, „barátok”, „tiltott szerelem” … */
var NET_SYM = /^(\S+\s)?(szerelm\S*|szerelem|szeretet|házastárs\S*|barát\S*|testvér\S*|társak|kapitánytársak|ellenség\S*|jegyes\S*|viszony|kapcsolat|vonzalom|egymás\S*|úr|úrnő|bonyolult|isteni)(\s|$|:)/i;
function netShort(n) { return String(n).replace(/\s*\([^)]*\)\s*/g, ' ').trim(); }
function netInit(n) { var w = netShort(n).replace(/[.,„”"]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(a|az|egy|[IVX]+)$/i.test(x); }); return ((w[0] || '?').charAt(0) + (w[1] ? w[1].charAt(0) : '')).toUpperCase(); }
/* szöveg tördelése becsült szélesség alapján (a betűk átlagos szélessége: k × betűméret); egy-egy sor szélessége külön korlátozható */
function netLines(s, maxW, fs, k, maxL) {
  var words = String(s).split(/\s+/).filter(Boolean), out = [], cur = '', cw = fs * k, lim = function (i) { return typeof maxW === 'function' ? maxW(i) : maxW; };
  for (var i = 0; i < words.length; i++) { var t = cur ? cur + ' ' + words[i] : words[i]; if (t.length * cw > lim(out.length) && cur) { out.push(cur); cur = words[i]; } else cur = t; }
  if (cur) out.push(cur);
  var ok = out.length <= maxL && out.every(function (l, i) { return l.length * cw <= lim(i); });
  if (out.length > maxL) { out = out.slice(0, maxL); out[maxL - 1] = out[maxL - 1].replace(/\s*\S*$/, '') + '…'; }
  return { lines: out, ok: ok };
}
/* a név a kövön belül: monogrammal 1–2 sor, ha nem fér, monogram nélkül 1–3 sor, végül kisebb betűvel */
function netFitName(name, R, fs) {
  var nm = netShort(name), chord = function (yEdge) { return 2 * Math.sqrt(Math.max(0, R * R - yEdge * yEdge)) - 8; };
  var tryFit = function (f, mono, maxL) {
    for (var n = 1; n <= maxL; n++) {
      var lh = f * 1.12, y0 = mono ? R * (n === 1 ? 0.36 : 0.22) : -(n - 1) * lh / 2 + f * 0.36, base = [];
      for (var i = 0; i < n; i++) base.push(y0 + i * lh);
      var r = netLines(nm, function (i) { var b = base[Math.min(i, n - 1)]; return chord(Math.max(Math.abs(b - f * 0.74), Math.abs(b + f * 0.24))); }, f, 0.6, n);
      if (r.ok && r.lines.length === n && base[n - 1] + f * 0.3 < R - 3) return { lines: r.lines, fs: f, base: base, mono: mono };
    }
    return null;
  };
  for (var f = fs; f >= fs - 1.6; f -= 0.4) { var a = tryFit(f, true, 2); if (a) return a; }
  for (f = fs; f >= fs - 2.4; f -= 0.4) { var b = tryFit(f, false, 3); if (b) return b; }
  var lh = (fs - 2.4) * 1.12; return { lines: netWrap(nm, 10), fs: fs - 2.4, base: [-lh, 0, lh].map(function (y) { return y + (fs - 2.4) * 0.36; }), mono: false };
}
/* buborékhíd két kő között: folyékony „nyak”, amely a kövek felé kiszélesedik (két csepp összefolyik); nagyon messze: apró buborékok sora */
function netBridge(a, ra, b, rb) {
  var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), f = function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); };
  if (d < 1) return '';
  var ux = dx / d, uy = dy / d, nx = -uy, ny = ux, gap = d - ra - rb;
  if (gap > 130) { var s = '', n = Math.max(3, Math.round(gap / 13)); for (var i = 1; i <= n; i++) { var t = (ra + gap * i / (n + 1)) / d, rr = 3.2 + 2.6 * Math.sin(Math.PI * i / (n + 1)); s += '<circle cx="' + (a.x + dx * t).toFixed(1) + '" cy="' + (a.y + dy * t).toFixed(1) + '" r="' + rr.toFixed(1) + '"/>'; } return { dots: s }; }
  var phi = 0.95 - Math.min(0.42, Math.max(0, gap) / 230), w = Math.min(ra, rb) * Math.max(0.22, 0.6 - Math.max(0, gap) / 170);
  var on = function (c, r, sgn, side) { var cs = Math.cos(phi) * sgn, sn = Math.sin(phi) * side; return [c.x + r * (cs * ux + sn * nx), c.y + r * (cs * uy + sn * ny)]; };
  var A1 = on(a, ra, 1, 1), A2 = on(a, ra, 1, -1), B1 = on(b, rb, -1, 1), B2 = on(b, rb, -1, -1);
  var mx = a.x + ux * (ra + gap / 2), my = a.y + uy * (ra + gap / 2), W1 = [mx + nx * w, my + ny * w], W2 = [mx - nx * w, my - ny * w];
  var h = Math.max(6, gap / 2 + 4) * 0.62, ha = ra * (1 - Math.cos(phi)) + h, hb = rb * (1 - Math.cos(phi)) + h;
  var mv = function (p, k) { return [p[0] + ux * k, p[1] + uy * k]; };
  return { d: 'M' + f(A1) + 'C' + f(mv(A1, ha)) + ' ' + f(mv(W1, -h)) + ' ' + f(W1) + 'C' + f(mv(W1, h)) + ' ' + f(mv(B1, -hb)) + ' ' + f(B1) + 'L' + f(B2) +
    'C' + f(mv(B2, -hb)) + ' ' + f(mv(W2, h)) + ' ' + f(W2) + 'C' + f(mv(W2, -h)) + ' ' + f(mv(A2, ha)) + ' ' + f(A2) + 'Z' };
}
/* a tó körvonala: véges hatósugarú (a sugár kétszereséig ható) „metaball” mező a kövek, feliratok és hidak köré, marching squares, majd simítás */
function netPond(src, req, W, H, g) {
  var OX = -60, OY = -60; W += 120; H += 120;   /* a rács a rajznál 60 egységgel nagyobb minden irányban: a tó sosem vágódik le */
  var nx = Math.ceil(W / g) + 1, ny = Math.ceil(H / g) + 1, T = 0.5625, v = new Float32Array(nx * ny), tmp = new Float32Array(nx * ny), i, j, k;
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
    var x = OX + i * g, y = OY + j * g, s = 0;
    for (k = 0; k < src.length; k++) { var q = src[k], dx = x - q[0], dy = y - q[1], d2 = dx * dx + dy * dy, r2 = q[2] * q[2] * 4; if (d2 < r2) { var t = 1 - d2 / r2; s += t * t; } }
    v[j * nx + i] = s;
  }
  /* elmosás (kétszeri dobozszűrő, ~30 egység): a sarkok lekerekednek, a keskeny öblök feltöltődnek – nyugodt, kerek tó */
  var rb = Math.max(2, Math.round(30 / g));
  for (var pass = 0; pass < 2; pass++) {
    for (j = 0; j < ny; j++) { var acc = 0, cnt = 0; for (i = -rb; i < nx + rb; i++) { if (i + rb < nx) { acc += v[j * nx + i + rb]; cnt++; } if (i - rb - 1 >= 0) { acc -= v[j * nx + i - rb - 1]; cnt--; } if (i >= 0 && i < nx) tmp[j * nx + i] = acc / cnt; } }
    for (i = 0; i < nx; i++) { var acc2 = 0, cnt2 = 0; for (j = -rb; j < ny + rb; j++) { if (j + rb < ny) { acc2 += tmp[(j + rb) * nx + i]; cnt2++; } if (j - rb - 1 >= 0) { acc2 -= tmp[(j - rb - 1) * nx + i]; cnt2--; } if (j >= 0 && j < ny) v[j * nx + i] = acc2 / cnt2; } }
  }
  /* küszöb: minden kötelező pont (kövek széle, feliratok sarka) biztosan a tavon belül legyen */
  var smp = function (x, y) { var fx = Math.max(0, Math.min(nx - 1.001, (x - OX) / g)), fy = Math.max(0, Math.min(ny - 1.001, (y - OY) / g)), i0 = Math.floor(fx), j0 = Math.floor(fy), tx = fx - i0, ty = fy - j0; return v[j0 * nx + i0] * (1 - tx) * (1 - ty) + v[j0 * nx + i0 + 1] * tx * (1 - ty) + v[(j0 + 1) * nx + i0] * (1 - tx) * ty + v[(j0 + 1) * nx + i0 + 1] * tx * ty; };
  var th = T; req.forEach(function (p) { var fv = smp(p[0], p[1]) * 0.96; if (fv < th) th = fv; }); th = Math.max(th, 0.04);
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) v[j * nx + i] = (!i || !j || i === nx - 1 || j === ny - 1) ? -1 : v[j * nx + i] - th;
  var P = netM(), adj = netM(), V = function (a, b) { return a / (a - b); };
  var pt = function (key) { if (P[key]) return; var p = key.split(','), ii = +p[1], jj = +p[2]; if (p[0] === 'h') P[key] = [OX + (ii + V(v[jj * nx + ii], v[jj * nx + ii + 1])) * g, OY + jj * g]; else P[key] = [OX + ii * g, OY + (jj + V(v[jj * nx + ii], v[(jj + 1) * nx + ii])) * g]; };
  var link = function (a, b) { pt(a); pt(b); (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); };
  var CASES = { 1: [['L', 'B']], 2: [['B', 'R']], 3: [['L', 'R']], 4: [['T', 'R']], 5: [['L', 'T'], ['B', 'R']], 6: [['T', 'B']], 7: [['L', 'T']], 8: [['L', 'T']], 9: [['T', 'B']], 10: [['T', 'R'], ['L', 'B']], 11: [['T', 'R']], 12: [['L', 'R']], 13: [['B', 'R']], 14: [['L', 'B']] };
  for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
    var c = (v[j * nx + i] > 0 ? 8 : 0) | (v[j * nx + i + 1] > 0 ? 4 : 0) | (v[(j + 1) * nx + i + 1] > 0 ? 2 : 0) | (v[(j + 1) * nx + i] > 0 ? 1 : 0);
    if (!CASES[c]) continue;
    var E = { T: 'h,' + i + ',' + j, B: 'h,' + i + ',' + (j + 1), L: 'v,' + i + ',' + j, R: 'v,' + (i + 1) + ',' + j };
    CASES[c].forEach(function (e) { link(E[e[0]], E[e[1]]); });
  }
  var seen = netM(), loops = [];
  Object.keys(adj).forEach(function (st) {
    if (seen[st]) return; var loop = [], cur = st, prev = null, guard = 0;
    while (cur && !seen[cur] && guard++ < 1e5) { seen[cur] = 1; loop.push(P[cur]); var nb = adj[cur].filter(function (x) { return x !== prev && !seen[x]; }); prev = cur; cur = nb[0]; }
    if (loop.length > 8) loops.push(loop);
  });
  var area = function (L) { var a = 0; for (var n = 0; n < L.length; n++) { var p = L[n], q = L[(n + 1) % L.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
  var inside = function (p, L) { var c2 = false; for (var n = 0, m = L.length - 1; n < L.length; m = n++) { var a = L[n], b = L[m]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c2 = !c2; } return c2; };
  loops.sort(function (a, b) { return area(b) - area(a); });
  var outer = loops.filter(function (L, n) { return !loops.slice(0, n).some(function (O) { return inside(L[0], O); }); });
  /* egyszerűsítés (RDP), majd a felezőpontokon átmenő négyzetes görbe: sima, rövid útvonal */
  var rdp = function (pts, eps) {
    if (pts.length < 3) return pts; var a = pts[0], b = pts[pts.length - 1], dm = 0, im = 0;
    for (var n = 1; n < pts.length - 1; n++) { var p = pts[n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, dd = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L; if (dd > dm) { dm = dd; im = n; } }
    return dm > eps ? rdp(pts.slice(0, im + 1), eps).slice(0, -1).concat(rdp(pts.slice(im), eps)) : [a, b];
  };
  var f = function (x) { return x.toFixed(1); };
  var d = outer.map(function (L) {
    var half = Math.floor(L.length / 2), pts = rdp(L.slice(0, half + 1), 1.2).slice(0, -1).concat(rdp(L.slice(half).concat([L[0]]), 1.2).slice(0, -1));
    for (var ch = 0; ch < 2; ch++) pts = pts.reduce(function (acc, p, q2) { var r = pts[(q2 + 1) % pts.length]; acc.push([p[0] * 0.75 + r[0] * 0.25, p[1] * 0.75 + r[1] * 0.25], [p[0] * 0.25 + r[0] * 0.75, p[1] * 0.25 + r[1] * 0.75]); return acc; }, []);
    var n = pts.length;
    var mid = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, m0 = mid(pts[n - 1], pts[0]), s = 'M' + f(m0[0]) + ',' + f(m0[1]);
    for (var q = 0; q < n; q++) { var m = mid(pts[q], pts[(q + 1) % n]); s += 'Q' + f(pts[q][0]) + ',' + f(pts[q][1]) + ' ' + f(m[0]) + ',' + f(m[1]); }
    return s + 'Z';
  }).join('');
  var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; outer.forEach(function (L) { L.forEach(function (p) { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); }); });
  return { d: d, n: outer.length, bb: [bx0, by0, bx1, by1] };
}
/* elrendezés: főhős középen, a többiek ellipszisen; sorrend és elforgatás a hidak, átfedések és tömörség szerint,
   utána determinisztikus rugós lazítás (a híddal kötött kövek közelednek, az ütközők szétválnak) */
var NET_CACHE = netM(), NET_UID = 0;
function netPondLayout(c, o) {
  var ck = JSON.stringify([c.p, c.l, o]); if (NET_CACHE[ck]) return NET_CACHE[ck];
  var P = c.p || [], Ls = c.l || [], ids = P.map(function (p) { return p[0]; }), hero = ids[0], name = netM();
  P.forEach(function (p) { name[p[0]] = p[1]; });
  var heroShort = P[0][3] || netShort(P[0][1]), N = netM();
  P.forEach(function (p, i) {
    var id = p[0], nd = { id: id, i: i, hero: !i, r: i ? o.R : o.hr, mono: netInit(p[1]) };
    if (i) {
      var hl = Ls.filter(function (l) { return (l[0] === id && l[1] === hero) || (l[1] === id && l[0] === hero); })[0], pl = hl || Ls.filter(function (l) { return l[0] === id || l[1] === id; })[0];
      if (pl) {
        var lab = pl[3].split(';')[0].trim(), cap = lab;
        if (pl[1] === id && !(NET_SYM.test(lab) && lab.indexOf(',') < 0)) cap = (pl[0] === hero ? heroShort : netShort(name[pl[0]])) + ': ' + lab;
        nd.type = pl[2]; nd.cap = netLines(cap, o.capW, o.capFs, 0.56, 3).lines;
      } else { nd.type = 'egyeb'; nd.cap = []; }
      nd.fit = netFitName(p[1], o.R, o.fs);
      var cw = Math.max.apply(null, nd.cap.map(function (x) { return x.length; }).concat([0])) * o.capFs * 0.56;
      nd.bw = Math.max(2 * o.R, cw + 6); nd.top = o.R; nd.bot = o.R + (nd.cap.length ? 6 + nd.cap.length * o.capFs * 1.25 : 0);
    } else {
      nd.hn = netLines(netShort(p[1]), o.capW + 30, o.fs + 1.5, 0.6, 2).lines;
      var hw = Math.max.apply(null, nd.hn.map(function (x) { return x.length; })) * (o.fs + 1.5) * 0.6;
      nd.bw = Math.max(2 * o.hr + 16, hw + 6); nd.top = o.hr + 6; nd.bot = o.hr + 9 + nd.hn.length * (o.fs + 1.5) * 1.2;
    }
    N[id] = nd;
  });
  var br = Ls.filter(function (l) { return l[0] !== hero && l[1] !== hero; });
  var cx = o.W / 2, m = o.pad + 14, n = Math.max(1, ids.length - 1), rx = o.rx, ry = o.ry;
  var bx = function (pos, id, mg) { var q = pos[id], nd = N[id]; return { x0: q.x - nd.bw / 2 - mg, x1: q.x + nd.bw / 2 + mg, y0: q.y - nd.top - mg, y1: q.y + nd.bot + mg }; };
  var ovl = function (a, b) { var dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return dx > 0 && dy > 0 ? [dx, dy] : null; };
  var orient = function (a, b, q) { return (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x); };
  var cross = function (a, b, c2, d) { return (orient(c2, d, a) > 0) !== (orient(c2, d, b) > 0) && (orient(a, b, c2) > 0) !== (orient(a, b, d) > 0); };
  var segd = function (a, b, q) { var dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy); };
  /* span < 2π: a többiek csak egy íven (a híddal kötött párok így nem kerülnek a főhős két oldalára) */
  var place = function (ord, rot, span) { var pos = netM(); pos[hero] = { x: cx, y: 0 }; ord.forEach(function (id, i) { var a = span ? rot - span / 2 + (i + 0.5) * span / n : -Math.PI / 2 + rot + i * 2 * Math.PI / n; pos[id] = { x: cx + rx * Math.cos(a), y: ry * Math.sin(a) }; }); return pos; };
  var cost = function (pos) {
    var k = 0, y0 = 1e9, y1 = -1e9;
    ids.forEach(function (a, i) {
      var A = bx(pos, a, 7); y0 = Math.min(y0, A.y0); y1 = Math.max(y1, A.y1);
      if (A.x0 < m - 7 || A.x1 > o.W - m + 7) k += 30 + Math.max(m - 7 - A.x0, A.x1 - o.W + m - 7, 0);
      ids.slice(i + 1).forEach(function (b) { var v = ovl(A, bx(pos, b, 7)); if (v) k += 50 + v[0] * v[1] / 20; });
    });
    br.forEach(function (l, i) {
      var a = pos[l[0]], b = pos[l[1]]; k += Math.hypot(a.x - b.x, a.y - b.y) / 35;
      br.slice(i + 1).forEach(function (e) { if (e[0] !== l[0] && e[0] !== l[1] && e[1] !== l[0] && e[1] !== l[1] && cross(a, b, pos[e[0]], pos[e[1]])) k += 10; });
      ids.forEach(function (id) { if (id !== l[0] && id !== l[1] && segd(a, b, pos[id]) < N[id].r + 10) k += 14; });
    });
    return k + (y1 - y0) / 120;
  };
  var best = null, bestC = Infinity, starts = [];
  var cfg = [0, 0.25, 0.5, 0.75].map(function (fr) { return [fr * 2 * Math.PI / n, 0]; });
  if (br.length) [-Math.PI / 2, 0, Math.PI / 2, Math.PI].forEach(function (c0) { cfg.push([c0, Math.min(2 * Math.PI, Math.PI * 1.25)]); });
  cfg.forEach(function (cf) {
    var rot = cf[0], span = cf[1], ord = ids.slice(1), bc = cost(place(ord, rot, span)), more = true, guard = 0;
    while (more && guard++ < 30) { more = false; for (var i = 0; i < ord.length; i++) for (var j = i + 1; j < ord.length; j++) { var o2 = ord.slice(), t = o2[i]; o2[i] = o2[j]; o2[j] = t; var cs = cost(place(o2, rot, span)); if (cs < bc - 1e-6) { bc = cs; ord = o2; more = true; } } }
    starts.push(place(ord, rot, span)); if (bc < bestC - 1e-6) { bestC = bc; best = place(ord, rot, span); }
  });
  /* erőalapú elrendezés az ellipszisről indulva (determinisztikus, hűlő lépésközzel): a főhőshöz kötöttek a főhős köré,
     a híddal kötött kövek egymás mellé húzódnak, az átfedő elemek szétválnak; enyhe gravitáció tartja egyben a tavat */
  var hl = Ls.filter(function (l) { return l[0] === hero || l[1] === hero; }).map(function (l) { return l[0] === hero ? l[1] : l[0]; });
  var force = function (start, ITER) {
    var pos = netM(); ids.forEach(function (id) { pos[id] = { x: start[id].x, y: start[id].y }; });
    var Dh = o.hr + o.R + o.R * 0.9; ITER = ITER || 420;
    for (var it = 0; it < ITER; it++) {
      var temp = 1 - it / ITER, mv = netM(), H0 = pos[hero];
      ids.forEach(function (id) { mv[id] = { x: (H0.x - pos[id].x) * 0.006, y: (H0.y - pos[id].y) * 0.006 }; });
      hl.forEach(function (id) { var q = pos[id], dx = q.x - H0.x, dy = q.y - H0.y, d = Math.hypot(dx, dy) || 1, f = (Dh - d) * 0.04 / d; mv[id].x += dx * f; mv[id].y += dy * f; });
      br.forEach(function (l) { var A2 = pos[l[0]], B2 = pos[l[1]], dx = B2.x - A2.x, dy = B2.y - A2.y, d = Math.hypot(dx, dy) || 1, tg = N[l[0]].r + N[l[1]].r + 16, f = (d - tg) * 0.1 / d; mv[l[0]].x += dx * f; mv[l[0]].y += dy * f; mv[l[1]].x -= dx * f; mv[l[1]].y -= dy * f; });
      ids.forEach(function (a2, i) { ids.slice(i + 1).forEach(function (b2) {
        var v = ovl(bx(pos, a2, 9), bx(pos, b2, 9)); if (!v) return;
        var dx = pos[b2].x - pos[a2].x, dy = pos[b2].y - pos[a2].y, ax = v[0] < v[1], s2 = 0.5 * (ax ? v[0] : v[1]), sg = ax ? (dx >= 0 ? 1 : -1) : (dy >= 0 ? 1 : -1);
        var wa = a2 === hero ? 0 : (b2 === hero ? 1 : 0.5), wb = 1 - wa;
        if (ax) { mv[a2].x -= sg * s2 * wa * 2; mv[b2].x += sg * s2 * wb * 2; } else { mv[a2].y -= sg * s2 * wa * 2; mv[b2].y += sg * s2 * wb * 2; }
      }); });
      ids.forEach(function (id) {
        if (id === hero) return; var st = Math.hypot(mv[id].x, mv[id].y), cap = 3 + 9 * temp, k2 = st > cap ? cap / st : 1;
        pos[id].x += mv[id].x * k2; pos[id].y += mv[id].y * k2; var nd = N[id]; pos[id].x = Math.max(m + nd.bw / 2, Math.min(o.W - m - nd.bw / 2, pos[id].x));
      });
    }
    /* maradék átfedés: csak taszítás, amíg el nem tűnik */
    for (var it2 = 0; it2 < 200; it2++) {
      var any = false;
      ids.forEach(function (a2, i) { ids.slice(i + 1).forEach(function (b2) {
        var v = ovl(bx(pos, a2, 7), bx(pos, b2, 7)); if (!v) return; any = true;
        var dx = pos[b2].x - pos[a2].x, dy = pos[b2].y - pos[a2].y, ax = v[0] < v[1], s2 = 0.55 * (ax ? v[0] : v[1]) + 0.5, sg = ax ? (dx >= 0 ? 1 : -1) : (dy >= 0 ? 1 : -1);
        var wa = a2 === hero ? 0 : (b2 === hero ? 1 : 0.5), wb = 1 - wa;
        if (ax) { pos[a2].x -= sg * s2 * wa; pos[b2].x += sg * s2 * wb; } else { pos[a2].y -= sg * s2 * wa; pos[b2].y += sg * s2 * wb; }
        [a2, b2].forEach(function (id) { var nd = N[id]; pos[id].x = Math.max(m + nd.bw / 2, Math.min(o.W - m - nd.bw / 2, pos[id].x)); });
      }); });
      if (!any) break;
    }
    return pos;
  };
  /* a négy kiindulásból az a változat marad, ahol a hidak a legrövidebbek, nincs átfedés és a rajz tömör */
  var score = function (pos) {
    var k = 0, y0 = 1e9, y1 = -1e9;
    br.forEach(function (l) {
      var A2 = pos[l[0]], B2 = pos[l[1]], g = Math.hypot(A2.x - B2.x, A2.y - B2.y) - N[l[0]].r - N[l[1]].r; k += Math.max(0, g - 16) + (g > 122 ? 400 : 0);   // túl hosszú híd (pöttysor lenne)
      ids.forEach(function (id) { if (id !== l[0] && id !== l[1] && segd(A2, B2, pos[id]) < N[id].r + 4) k += 300; });   // a híd ne fusson át más kövön (a főhősön sem)
    });
    ids.forEach(function (a2, i) { var A2 = bx(pos, a2, 6); y0 = Math.min(y0, A2.y0); y1 = Math.max(y1, A2.y1); ids.slice(i + 1).forEach(function (b2) { if (ovl(A2, bx(pos, b2, 6))) k += 1e4; }); });
    return k + (y1 - y0) * 0.25;
  };
  var pos = null, bsc = Infinity; starts.forEach(function (st) { var pp = force(st), sc = score(pp); if (sc < bsc - 1e-6) { bsc = sc; pos = pp; } });
  /* ha így is maradt túl hosszú vagy kövön átfutó híd: két-két szereplő helycseréje, rövid lazítással (legfeljebb két kör) */
  for (var pass = 0; pass < 2 && bsc >= 250; pass++) {
    var improved = false, ring = ids.slice(1);
    for (var i3 = 0; i3 < ring.length; i3++) for (var j3 = i3 + 1; j3 < ring.length; j3++) {
      var sw = netM(); ids.forEach(function (id) { sw[id] = { x: pos[id].x, y: pos[id].y }; }); var t3 = sw[ring[i3]]; sw[ring[i3]] = sw[ring[j3]]; sw[ring[j3]] = t3;
      var pp3 = force(sw, 240), sc3 = score(pp3); if (sc3 < bsc - 1e-6) { bsc = sc3; pos = pp3; improved = true; }
    }
    if (!improved) break;
  }
  /* függőleges keret: a tartalom + a tó sávja; minden a rajzon belül */
  var top = 1e9, bot = -1e9; ids.forEach(function (id) { top = Math.min(top, pos[id].y - N[id].top); bot = Math.max(bot, pos[id].y + N[id].bot); });
  var H = Math.ceil(bot - top + 2 * m), sh = m - top; ids.forEach(function (id) { pos[id].y += sh; });
  /* a tó mezőforrásai: kövek, feliratok, hidak */
  var src = [];
  ids.forEach(function (id) {
    var q = pos[id], nd = N[id]; src.push([q.x, q.y, nd.r + o.pad]);
    var ch = nd.hero ? nd.hn.length * (o.fs + 1.5) * 1.2 : nd.cap.length * o.capFs * 1.25;
    if (ch > 0) { var yc = q.y + nd.bot - ch / 2, rr = ch / 2 + o.pad * 0.8, half = Math.max(0, nd.bw / 2 - rr + o.pad * 0.4); src.push([q.x, yc, rr]); if (half > 4) { src.push([q.x - half, yc, rr]); src.push([q.x + half, yc, rr]); } }
  });
  br.forEach(function (l) { var a = pos[l[0]], b = pos[l[1]]; [0.33, 0.67].forEach(function (t) { src.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, o.R * 0.55 + o.pad]); }); });
  /* a főhős és a gyűrű közti tér is a tóhoz tartozzon (egy összefüggő, kerekded tó) */
  var dm = ids.slice(1).reduce(function (a, id) { return a + Math.hypot(pos[id].x - pos[hero].x, pos[id].y - pos[hero].y); }, 0) / n; src.push([pos[hero].x, pos[hero].y, Math.max(o.hr + o.pad, dm * 0.62)]);
  ids.slice(1).forEach(function (id) { var a = pos[hero], b = pos[id]; src.push([(a.x + b.x) / 2, (a.y + b.y) / 2, o.R * 0.7 + o.pad * 0.6]); });
  /* kötelező pontok: a kövek köre (kis ráhagyással), a feliratok sarkai */
  var req = [];
  ids.forEach(function (id) { var q = pos[id], nd = N[id], rr = nd.r + o.pad * 0.45; for (var a = 0; a < 12; a++) req.push([q.x + rr * Math.cos(a * Math.PI / 6), q.y + rr * Math.sin(a * Math.PI / 6)]); var hw = nd.bw / 2 + o.pad * 0.3, yb = q.y + nd.bot + o.pad * 0.3; req.push([q.x - hw, yb], [q.x + hw, yb], [q.x - hw, q.y + nd.r], [q.x + hw, q.y + nd.r]); });
  var pd = netPond(src, req, o.W, H, o.g);
  for (var tries = 0; pd.n > 1 && tries < 4; tries++) { src.forEach(function (s) { s[2] += 6; }); pd = netPond(src, req, o.W, H, o.g); }
  /* a rajz kerete: a tartalom és a teljes tó (3 egység ráhagyással) */
  var vb = [Math.min(0, Math.floor(pd.bb[0] - 3)), Math.min(0, Math.floor(pd.bb[1] - 3))]; vb.push(Math.max(o.W, Math.ceil(pd.bb[2] + 3)) - vb[0], Math.max(H, Math.ceil(pd.bb[3] + 3)) - vb[1]);
  return (NET_CACHE[ck] = { pos: pos, N: N, br: br, H: H, vb: vb, pond: pd.d, ponds: pd.n });
}
function netSVG(c, o, cls) {
  var P = c.p || [], L = netPondLayout(c, o), pos = L.pos, N = L.N, uid = 'np' + (++NET_UID), f = function (x) { return x.toFixed(1); };
  var s = '<svg class="' + cls + '" viewBox="' + L.vb.join(' ') + '" role="group" aria-label="Kapcsolati ábra: ' + esc(P.map(function (p) { return p[1]; }).join(', ')) + '. Válassz ki egy szereplőt, és megjelennek a kapcsolatai; szövegesen az ábra alatt is olvashatók.">' +
    '<defs><pattern id="' + uid + '" width="14" height="14" patternUnits="userSpaceOnUse"><circle class="pd-dot" cx="7" cy="7" r=".8"/></pattern></defs>' +
    '<path class="pond" d="' + L.pond + '"/><path class="pond-g" d="' + L.pond + '" fill="url(#' + uid + ')"/>';
  var boxes = P.map(function (p) { var nd = N[p[0]], q = pos[p[0]]; return [q.x - nd.bw / 2 - 3, q.y + nd.r + 2, q.x + nd.bw / 2 + 3, q.y + nd.bot + 3, q.x, q.y, nd.r + 3]; });
  var free = function (x, y, r) { return !boxes.some(function (b) { return (x + r > b[0] && x - r < b[2] && y + r > b[1] && y - r < b[3]) || Math.hypot(x - b[4], y - b[5]) < b[6] + r; }); };
  L.br.forEach(function (l) { var a = pos[l[0]], b = pos[l[1]], g = netBridge(a, N[l[0]].r - 1, b, N[l[1]].r - 1); if (!g) return;
    if (g.d) { s += '<path class="bridge b-' + esc(l[2]) + '" data-a="' + esc(l[0]) + '" data-b="' + esc(l[1]) + '" d="' + g.d + '"/>'; return; }
    var dots = g.dots.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"\/>/g, function (m0, x, y, r) { return free(+x, +y, +r) ? m0 : ''; });
    if (dots) s += '<g class="bridge b-' + esc(l[2]) + '" data-a="' + esc(l[0]) + '" data-b="' + esc(l[1]) + '">' + dots + '</g>'; });
  P.forEach(function (p) {
    var nd = N[p[0]], q = pos[p[0]];
    if (nd.hero) {
      s += '<g class="hero-n" data-nid="' + esc(p[0]) + '" tabindex="0" role="button" aria-pressed="false" aria-label="' + esc(netShort(p[1])) + ' (' + NET_HW + '): kapcsolatai"><circle class="hr-g" cx="' + f(q.x) + '" cy="' + f(q.y) + '" r="' + (o.hr + 6) + '"/><circle class="hr" cx="' + f(q.x) + '" cy="' + f(q.y) + '" r="' + o.hr + '"/>' +
        '<text class="hr-m" x="' + f(q.x) + '" y="' + f(q.y + o.fs * 0.42) + '" text-anchor="middle" font-size="' + (o.fs + 2) + '">' + esc(nd.mono) + '</text>' +
        nd.hn.map(function (ln, k) { return '<text class="hr-n" x="' + f(q.x) + '" y="' + f(q.y + o.hr + 9 + (o.fs + 1.5) * (0.95 + k * 1.2)) + '" text-anchor="middle" font-size="' + (o.fs + 1.5) + '">' + esc(ln) + '</text>'; }).join('') + '</g>';
      return;
    }
    var ft = nd.fit;
    s += '<g class="st t-' + esc(nd.type) + '" data-nid="' + esc(p[0]) + '" tabindex="0" role="button" aria-pressed="false" aria-label="' + esc(netShort(p[1])) + ' (' + esc(NET_TYPE[nd.type] || nd.type) + '): kapcsolatai"><circle class="st-o" cx="' + f(q.x) + '" cy="' + f(q.y) + '" r="' + o.R + '"/><circle class="st-i" cx="' + f(q.x) + '" cy="' + f(q.y) + '" r="' + (o.R - 5) + '"/>' +
      (ft.mono ? '<circle class="st-m" cx="' + f(q.x) + '" cy="' + f(q.y - o.R * 0.36) + '" r="' + f(o.R * 0.3) + '"/>' + netIcoAt(nd.type, q.x, q.y - o.R * 0.36, o.R * 0.3) : '<circle class="st-bd" cx="' + f(q.x + o.R * 0.72) + '" cy="' + f(q.y - o.R * 0.72) + '" r="' + f(o.R * 0.27) + '"/>' + netIcoAt(nd.type, q.x + o.R * 0.72, q.y - o.R * 0.72, o.R * 0.27)) +
      ft.lines.map(function (ln, k) { return '<text class="st-n" x="' + f(q.x) + '" y="' + f(q.y + ft.base[k]) + '" text-anchor="middle" font-size="' + ft.fs.toFixed(1) + '">' + esc(ln) + '</text>'; }).join('') +
      nd.cap.map(function (ln, k) { return '<text class="st-c" x="' + f(q.x) + '" y="' + f(q.y + o.R + 6 + o.capFs * (0.95 + k * 1.25)) + '" text-anchor="middle" font-size="' + o.capFs + '">' + esc(ln) + '</text>'; }).join('') + '</g>';
  });
  return s + '</svg>';
}
/* méretek: asztali (640 széles) és mobil (340 széles) változat; a gyűrű mérete a szereplők számától függ */
function netOpts(n, mobile) {
  var k = n - 1;
  if (mobile) return { W: 340, R: 33, hr: 27, fs: 10.4, capFs: 9.6, capW: 104, pad: 16, g: 5, rx: k <= 2 ? 0 : k <= 4 ? 88 : 96, ry: k <= 2 ? 120 : k <= 4 ? 150 : k <= 6 ? 200 : 236 };
  return { W: 640, R: 40, hr: 31, fs: 11.2, capFs: 10, capW: 132, pad: 20, g: 5, rx: k <= 2 ? 150 : k <= 4 ? 190 : 222, ry: k <= 2 ? 80 : k <= 4 ? 120 : k <= 6 ? 150 : 170 };
}
var NET_HW = 'központi szereplő';
/* ---- szereplőábra: típusjelek, kiválasztás és részletkártya (a két oldalon betűre azonos) ----
   A kő felső korongjában a kapcsolattípus jele (nem csak a szín), a kőre koppintva kiemelődnek a kapcsolatai,
   és az ábra alatt megjelenik, ki ő és kivel milyen viszonyban áll. */
var NET_ICON = {
  csalad: 'M4.5 11.2 12 4.8l7.5 6.4M6.8 9.5v9.7h10.4V9.5M10.2 19.2v-4.6h3.6v4.6',
  szerelem: 'M12 19.4c-4.6-3-7.6-5.9-7.6-9.4a3.9 3.9 0 0 1 7.6-1.3A3.9 3.9 0 0 1 19.6 10c0 3.5-3 6.4-7.6 9.4z',
  konfliktus: 'M13.6 3.6 6.2 13.3h5.2l-1 7.1 7.4-9.7h-5.2z',
  szovetseg: 'M13.4 12a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 0 1 9.2 0zM19.8 12a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 0 1 9.2 0z',
  hatalom: 'M5 17.4 4.2 8.6l4.6 3.6L12 6.4l3.2 5.8 4.6-3.6-.8 8.8zM5.4 20h13.2',
  egyeb: 'M4.4 12h15.2M7.6 8.8 4.4 12l3.2 3.2M16.4 8.8l3.2 3.2-3.2 3.2'
};
function netIco(t) { return '<svg class="ni t-' + esc(t) + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="' + (NET_ICON[t] || NET_ICON.egyeb) + '"/></svg>'; }
/* a kő korongjába rajzolt jel (cx, cy középpont, rd a korong sugara) */
function netIcoAt(t, cx, cy, rd) { var s = rd * 1.5 / 24; return '<path class="st-ic" vector-effect="non-scaling-stroke" transform="translate(' + (cx - 12 * s).toFixed(1) + ' ' + (cy - 12 * s).toFixed(1) + ') scale(' + s.toFixed(3) + ')" d="' + (NET_ICON[t] || NET_ICON.egyeb) + '"/>'; }
/* az ábra alatti rész: tipp / részletkártyák, jelmagyarázat, csoportosított listák; hw: „főhős” vagy „központi szereplő” */
function netBody(c, hw) {
  var P = c.p || [], Ls = c.l || [], name = Object.create(null), hero = P.length ? P[0][0] : '', types = [];
  P.forEach(function (p) { name[p[0]] = p[1]; });
  Ls.forEach(function (l) { if (types.indexOf(l[2]) < 0) types.push(l[2]); });
  var hls = Ls.filter(function (l) { return l[0] === hero || l[1] === hero; }), brs = Ls.filter(function (l) { return l[0] !== hero && l[1] !== hero; });
  var rel = function (l) { return '<li>' + netIco(l[2]) + '<span><b>' + esc(name[l[0]] || l[0]) + '</b> → <b>' + esc(name[l[1]] || l[1]) + '</b>: ' + esc(l[3]) + ' <em class="net-ty">' + esc(NET_TYPE[l[2]] || l[2]) + '</em></span></li>'; };
  var cards = P.map(function (p) {
    var id = p[0], mine = Ls.filter(function (l) { return l[0] === id || l[1] === id; }), oth = mine.map(function (l) { return l[0] === id ? l[1] : l[0]; });
    return '<div class="net-card" data-nid="' + esc(id) + '" data-rel="' + esc(oth.join(' ')) + '" hidden><div class="net-ch"><b>' + esc(p[1]) + '</b>' + (id === hero ? '<span class="net-hb">' + esc(hw) + '</span>' : '') +
      '<button type="button" class="net-x" aria-label="Kiválasztás megszüntetése">×</button></div><p>' + esc(p[2]) + '</p>' +
      (mine.length ? '<span class="lx-lbl">Kapcsolatai (' + mine.length + ')</span><ul class="lx-rel">' + mine.map(rel).join('') + '</ul>' : '') + '</div>';
  }).join('');
  var ex = brs[0] ? ' (például ' + esc(netShort(name[brs[0][0]])) + ' és ' + esc(netShort(name[brs[0][1]])) + ')' : '';
  return '<div class="net-info" aria-live="polite"><p class="net-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.5V5.8a1.8 1.8 0 0 1 3.6 0v4.7m0-1a1.8 1.8 0 0 1 3.6 0v1.3m0-.3a1.8 1.8 0 0 1 3.4.8v3.9c0 3.4-2.3 5.8-5.6 5.8h-1.4c-2 0-3.3-.8-4.4-2.3L5 15.3a1.7 1.7 0 0 1 2.6-2.2L9 14.6"/></svg><span><b>Koppints egy szereplőre:</b> kiemeljük a kapcsolatait, és itt megjelenik, ki ő és kivel milyen viszonyban áll.</span></p>' + cards + '</div>' +
    '<ul class="lx-legend" aria-label="Jelmagyarázat"><li><svg viewBox="0 0 14 14" aria-hidden="true"><circle class="lg-hero" cx="7" cy="7" r="5.5"/></svg>' + esc(hw) + ' (középen)</li>' +
    types.map(function (t) { return '<li>' + netIco(t) + esc(NET_TYPE[t] || t) + '</li>'; }).join('') +
    (brs.length ? '<li><svg viewBox="0 0 30 14" aria-hidden="true"><path class="lg-br" d="M7,1.6C10.5,1.6 12,5 15,5C18,5 19.5,1.6 23,1.6L23,12.4C19.5,12.4 18,9 15,9C12,9 10.5,12.4 7,12.4Z"/><circle class="lg-st" cx="7" cy="7" r="5.2"/><circle class="lg-st" cx="23" cy="7" r="5.2"/></svg>összeérő buborékok: ők ketten is kapcsolatban állnak' + ex + '</li>' : '') + '</ul>' +
    '<div class="lx-net-b"><div><span class="lx-lbl">Szereplők</span><dl class="lx-cast">' + P.map(function (p, i) { return '<div' + (i === 0 ? ' class="hero"' : '') + '><dt>' + esc(p[1]) + '</dt><dd>' + esc(p[2]) + '</dd></div>'; }).join('') + '</dl></div>' +
    '<div><span class="lx-lbl">Kapcsolatok</span><p class="net-rule">„A → B: …”: a felirat A-ról szól, azt mondja meg, ki ő B-nek, vagy mit tett vele.</p>' +
    (hls.length ? '<span class="net-sub">A ' + esc(hw) + ' kapcsolatai</span><ul class="lx-rel">' + hls.map(rel).join('') + '</ul>' : '') +
    (brs.length ? '<span class="net-sub">A többiek egymás közt</span><ul class="lx-rel">' + brs.map(rel).join('') + '</ul>' : '') + '</div></div>';
}
/* kiválasztás: a kő, a vele kapcsolatban állók és a hídjai kiemelve, a többi halványítva; üres id: alaphelyzet */
function netSel(fig, id) {
  var i, card = null, cards = fig.querySelectorAll('.net-card'), els = fig.querySelectorAll('svg [data-nid], svg .bridge');
  for (i = 0; i < cards.length; i++) { var on = !!id && cards[i].getAttribute('data-nid') === id; cards[i].hidden = !on; if (on) card = cards[i]; }
  if (!card) id = '';
  var rel = card ? ' ' + card.getAttribute('data-rel') + ' ' : '';
  for (i = 0; i < els.length; i++) {
    var e = els[i], n = e.getAttribute('data-nid');
    if (n !== null) { e.classList.toggle('sel', !!id && n === id); e.classList.toggle('on', !!id && (n === id || rel.indexOf(' ' + n + ' ') >= 0)); e.setAttribute('aria-pressed', String(!!id && n === id)); }
    else e.classList.toggle('on', !!id && (e.getAttribute('data-a') === id || e.getAttribute('data-b') === id));
  }
  fig.classList.toggle('has-sel', !!id);
  var hint = fig.querySelector('.net-hint'); if (hint) hint.hidden = !!id;
  return card;
}
function netWire() {
  if (window.__netWired) return; window.__netWired = 1;
  var vis = function (fig, sel) { var gs = fig.querySelectorAll(sel); for (var i = 0; i < gs.length; i++) if (gs[i].getBoundingClientRect().width) return gs[i]; return null; };
  var act = function (e, kb) {
    var t = e.target; if (!t || !t.closest) return;
    var fig = t.closest('.lx-net'); if (!fig) return;
    if (t.closest('.net-x')) { var cur = vis(fig, 'svg .sel'); netSel(fig, ''); if (cur) cur.focus({ preventScroll: true }); return; }
    var g = t.closest('svg [data-nid]'); if (!g) return;
    if (kb) e.preventDefault();
    var card = netSel(fig, g.classList.contains('sel') ? '' : g.getAttribute('data-nid'));
    if (card) { var r = card.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 0) card.scrollIntoView({ block: 'nearest', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  };
  document.addEventListener('click', function (e) { act(e, false); });
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if ((e.key === 'Enter' || e.key === ' ') && t.closest('svg [data-nid]')) act(e, true);
    else if (e.key === 'Escape') { var fig = t.closest('.lx-net.has-sel'); if (fig) { var cur = vis(fig, 'svg .sel'); netSel(fig, ''); if (cur) cur.focus({ preventScroll: true }); } }
  });
}
netWire();
/* a töri tételoldal ábrája: egy szereplőháló, alatta tipp/részletkártya, jelmagyarázat és szöveges listák */
function netFigureT(c) {
  const P = c.p || [];
  return '<figure class="lx-net sz-net">' + netSVG(c, netOpts(P.length, false), 'nt-d') + netSVG(c, netOpts(P.length, true), 'nt-m') + netBody(c, NET_HW) + '</figure>';
}
/* ---- ok–okozat ábra: okok → esemény → következmények; kattintásra magyarázat, „takard le és mondd el” mód ---- */
const CC_TER = { politikai: 'politikai', gazdasagi: 'gazdasági', tarsadalmi: 'társadalmi', nemzetkozi: 'nemzetközi', katonai: 'katonai', technikai: 'technikai', eszmei: 'eszmei', vallasi: 'vallási', kulturalis: 'kulturális' };
const CC_OK = [['hosszu', 'Hosszú távú okok', 'a háttér, amely évtizedek alatt érlelődött'], ['rovid', 'Rövid távú okok', 'a közvetlen előzmények'], ['kivalto', 'Kiváltó ok', 'ami elindította az eseményt']];
const CC_KOV = [['rovid', 'Rövid távú következmények', 'azonnal vagy néhány éven belül'], ['hosszu', 'Hosszú távú következmények', 'évtizedekre kiható változások']];
const CC_CHEV = '<svg class="cc-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
function ccFigure(t) {
  const c = t.okokozat; let n = 0;
  const bub = (side, g, x) => { const id = `cc-${t.id}-${n++}`, kind = side === 'ok' ? (g === 'kivalto' ? 'kiváltó ok' : (g === 'hosszu' ? 'hosszú távú ok' : 'rövid távú ok')) : (g === 'hosszu' ? 'hosszú távú következmény' : 'rövid távú következmény');
    return `<li class="cc-li g-${side}-${g}"><button type="button" class="cc-btn" aria-expanded="false" aria-controls="${id}"><span class="cc-tag">${esc(CC_TER[x[1]] || x[1])}</span><span class="cc-l">${esc(x[2])}</span><span class="cc-q"><span class="sr-only">Letakart ${kind}. Mondd el, mi lehet, majd koppints a felfedéshez.</span><span aria-hidden="true">?</span></span>${CC_CHEV}</button><div class="cc-x" id="${id}" hidden>${esc(x[3])}</div></li>`; };
  const grp = (side, defs, rows) => defs.map(([g, h, sub]) => { const r = rows.filter(x => x[0] === g); return r.length ? `<div class="cc-grp g-${side}-${g}"><p class="cc-gh"><i aria-hidden="true"></i><b>${h}</b><span>${sub}</span></p><ul>${r.map(x => bub(side, g, x)).join('')}</ul></div>` : ''; }).join('');
  const total = c.okok.length + c.kov.length;
  return `<figure class="cc" data-total="${total}">
  <div class="cc-bar"><button type="button" class="btn cc-all" aria-pressed="false">Minden magyarázat</button><button type="button" class="btn cc-quiz" aria-pressed="false">Takard le és mondd el</button></div>
  <div class="cc-qinfo" hidden><p class="cc-cnt" aria-live="polite"></p><div class="cc-qbtn"><button type="button" class="btn cc-reveal">Mind felfed</button><button type="button" class="btn cc-reset">Újra letakar</button></div></div>
  <div class="cc-grid"><svg class="cc-lines" aria-hidden="true"></svg>
   <div class="cc-col cc-okok"><h3 class="cc-h">Okok <span>miért történt?</span></h3>${grp('ok', CC_OK, c.okok)}</div>
   <div class="cc-mid"><div class="cc-ev"><span class="cc-evl">Az esemény</span><b>${esc(c.esemeny)}</b><span class="cc-evd">${esc(c.ido)}</span></div></div>
   <div class="cc-col cc-kov"><h3 class="cc-h">Következmények <span>mi lett belőle?</span></h3>${grp('kov', CC_KOV, c.kov)}</div>
  </div>
  <div class="lx-box cc-phr"><span class="lx-lbl">Mondatkezdések a feleletbe</span><ul>${[['hosszu', 'Ennek hosszú távú előzménye, hogy…'], ['rovid', 'A rövid távú okok közül kiemelendő…'], ['kivalto', 'A közvetlen kiváltó ok … volt.']].filter(([g]) => c.okok.some(x => x[0] === g)).map(([, x]) => `<li>„${x}”</li>`).join('')}<li>„Ennek következtében rövid időn belül…”</li><li>„Hosszú távon … vezetett / … alapja lett.”</li></ul></div>
 </figure>`;
}
function szCcSection(t) {
  const c = t.okokozat; if (!c || !(c.okok || []).length) return '';
  return `<section class="card oral-content sz-ccsec" aria-labelledby="cc-h" style="margin-top:12px"><h2 id="cc-h" style="margin-top:0">Okok és következmények</h2><p class="small muted">Az ábra az okoktól (hosszú távú háttér, rövid távú előzmények, kiváltó ok) az eseményen át a következményekig vezet. Koppints egy buborékra a magyarázatért. A „Takard le és mondd el” mód letakarja a buborékokat: mondd el hangosan, mi lehet alattuk, aztán koppints rá, és ellenőrizd.</p>${ccFigure(t)}<p class="lx-note">Saját összeállítás. A feleletben ne sorold fel az összes okot: válassz ki 2–3 fontosat, és mondd el, hogyan vezettek az eseményhez.</p></section>`;
}
/* vonalak: széles nézetben (három oszlop) minden ok a középső eseménybe fut, onnan ágaznak ki a következmények */
function ccDraw(grid) {
  const svg = grid.querySelector('.cc-lines'), ev = grid.querySelector('.cc-ev'); if (!svg || !ev) return;
  const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
  const g = grid.getBoundingClientRect();
  if (cols < 3 || !g.width) { svg.innerHTML = ''; return; }
  const e = ev.getBoundingClientRect(), f = v => v.toFixed(1);
  const ex1 = e.left - g.left, ex2 = e.right - g.left, ey = e.top - g.top + e.height / 2;
  let s = '';
  grid.querySelectorAll('.cc-okok .cc-li').forEach(li => {
    const r = li.getBoundingClientRect(), b = li.querySelector('.cc-btn').getBoundingClientRect();
    const x1 = r.right - g.left, y1 = b.top - g.top + Math.min(b.height / 2, 26), x2 = ex1 - 7, dx = (x2 - x1) * 0.55;
    s += `<path class="ln ${li.className.match(/g-[\w-]+/)[0]}" d="M${f(x1)} ${f(y1)}C${f(x1 + dx)} ${f(y1)} ${f(x2 - dx)} ${f(ey)} ${f(x2)} ${f(ey)}"/>`;
  });
  s += `<path class="ah" d="M${f(ex1)} ${f(ey)}l-8 -4.6v9.2z"/>`;
  grid.querySelectorAll('.cc-kov .cc-li').forEach(li => {
    const r = li.getBoundingClientRect(), b = li.querySelector('.cc-btn').getBoundingClientRect();
    const x2 = r.left - g.left, y2 = b.top - g.top + Math.min(b.height / 2, 26), x1 = ex2, dx = (x2 - 7 - x1) * 0.55, cl = li.className.match(/g-[\w-]+/)[0];
    s += `<path class="ln ${cl}" d="M${f(x1)} ${f(ey)}C${f(x1 + dx)} ${f(ey)} ${f(x2 - 7 - dx)} ${f(y2)} ${f(x2 - 7)} ${f(y2)}"/><path class="ah ${cl}" d="M${f(x2)} ${f(y2)}l-7 -4v8z"/>`;
  });
  svg.setAttribute('viewBox', `0 0 ${f(g.width)} ${f(g.height)}`);
  svg.innerHTML = s;
}
let CC_RO = null;
function ccInit(root) {
  if (CC_RO) { CC_RO.disconnect(); CC_RO = null; }
  const grids = $$('.cc-grid', root); if (!grids.length) return;
  if (window.ResizeObserver) { CC_RO = new ResizeObserver(ents => { const seen = new Set(); ents.forEach(en => { const gr = en.target.closest('.cc-grid'); if (gr && !seen.has(gr)) { seen.add(gr); ccDraw(gr); } }); }); grids.forEach(gr => { CC_RO.observe(gr); $$('.cc-col', gr).forEach(c => CC_RO.observe(c)); }); }
  grids.forEach(ccDraw);
}
function ccCount(fig) {
  const all = $$('.cc-li', fig), rev = all.filter(li => li.classList.contains('rev')).length, p = fig.querySelector('.cc-cnt');
  if (p) p.textContent = rev === all.length ? `Mind a ${all.length} buborékot felfedted. Most mondd el az egészet összefüggően, ábra nélkül!` : `Felfedve: ${rev} / ${all.length}. Mondd el hangosan, mi lehet a letakart ok vagy következmény, aztán koppints rá, és ellenőrizd!`;
}
function ccOpen(li, on) { const b = li.querySelector('.cc-btn'), x = li.querySelector('.cc-x'); b.setAttribute('aria-expanded', String(on)); x.hidden = !on; li.classList.toggle('open', on); }
function ccWire() {
  if (window.__ccWired) return; window.__ccWired = 1;
  document.addEventListener('click', e => {
    const t = e.target; if (!t || !t.closest) return;
    const fig = t.closest('figure.cc'); if (!fig) return;
    const lis = $$('.cc-li', fig), quiz = fig.classList.contains('quiz'), grid = fig.querySelector('.cc-grid');
    const allBtn = fig.querySelector('.cc-all');
    if (t.closest('.cc-btn')) {
      const li = t.closest('.cc-li');
      if (quiz && !li.classList.contains('rev')) { li.classList.add('rev'); ccOpen(li, true); ccCount(fig); }
      else ccOpen(li, li.querySelector('.cc-btn').getAttribute('aria-expanded') !== 'true');
      if (!quiz) allBtn.setAttribute('aria-pressed', String(lis.every(l => l.classList.contains('open'))));
    } else if (t.closest('.cc-all')) {
      const on = allBtn.getAttribute('aria-pressed') !== 'true';
      allBtn.setAttribute('aria-pressed', String(on)); lis.forEach(li => ccOpen(li, on));
    } else if (t.closest('.cc-quiz')) {
      const on = !quiz, qb = fig.querySelector('.cc-quiz');
      fig.classList.toggle('quiz', on); qb.setAttribute('aria-pressed', String(on));
      fig.querySelector('.cc-qinfo').hidden = !on; allBtn.disabled = on; allBtn.setAttribute('aria-pressed', 'false');
      lis.forEach(li => { li.classList.remove('rev'); ccOpen(li, false); });
      if (on) ccCount(fig);
    } else if (t.closest('.cc-reveal')) { lis.forEach(li => { li.classList.add('rev'); ccOpen(li, false); }); ccCount(fig); }
    else if (t.closest('.cc-reset')) { lis.forEach(li => { li.classList.remove('rev'); ccOpen(li, false); }); ccCount(fig); const f0 = fig.querySelector('.cc-btn'); if (f0) f0.focus({ preventScroll: true }); }
    else return;
    if (grid) ccDraw(grid);
  });
}
ccWire();
function szNetSection(t) {
  const c = t.szereplok; if (!c || !(c.p || []).length) return '';
  return `<section class="card oral-content sz-netsec" aria-labelledby="net-h" style="margin-top:12px"><h2 id="net-h" style="margin-top:0">Szereplők és kapcsolataik</h2><p class="small muted">Középen a tétel központi szereplője, körülötte a többiek. A buborék színe és jele mutatja, milyen viszonyban áll vele (család, szövetséges, ellenfél, alá-fölérendelt…), alatta röviden a viszony. Koppints egy szereplőre a részletekért.</p>${netFigureT(c)}<p class="lx-note">Saját összeállítás a tétel megértéséhez szükséges fő szereplőkről. A feleletben ne a nevek felsorolására, hanem a szerepükre és a kapcsolataikra építs.</p></section>`;
}

/* ---- tételhúzás-szimulátor: húzás → forrás(ok) → felkészülés jegyzettel → 15 perces felelet → önértékelés ---- */
const SIM_CHECK = [
  'Bevezetéssel indítottam: elhelyeztem a témát időben és térben.',
  'Felhasználtam a kapott forrást: megneveztem, értelmeztem, hivatkoztam rá.',
  'Legalább három pontos évszámot mondtam.',
  'Megneveztem a fő szereplőket, és elmondtam a szerepüket.',
  'Szakszavakkal beszéltem (legalább öt kulcsfogalom).',
  'Ok–okozati összefüggést mutattam be: miért történt, mi lett a következménye?',
  'Minden szempontra kitértem.',
  'Összegzéssel zártam, és legalább 10 percig beszéltem.'
];
const simMaps = (t) => (D.terkepek || []).filter(m => (m.leckek || []).some(x => (t.leckek || []).includes(x)));
const simAtlas = (t) => { const seen = new Set(); return (t.leckek || []).flatMap(x => (L[x] && L[x].atlasz) || []).filter(a => { const k = a.oldal + a.cim; if (seen.has(k)) return false; seen.add(k); return true; }); };
function simSave(cur) { save('szim', Object.assign({}, S.szim, { cur })); }
function viewSzim(main) {
  setTitle('Tételhúzás');
  const tt = ((D.szobeli || {}).tetelek || []).filter(t => !t.kiegeszito);
  const byId = (id) => tt.find(t => t.id === id);
  const hist = (Array.isArray(S.szim.hist) ? S.szim.hist : []).filter(h => byId(h.id));
  let cur = S.szim.cur && byId(S.szim.cur.id) ? Object.assign({}, S.szim.cur) : null;
  requireData(['szobeli'].concat(cur && cur.map && MAPS[cur.map] ? mapChunks([cur.map]) : []));
  const crumbs = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/szobeli">Szóbeli</a> › <span>Tételhúzás</span></nav>`;
  const head = (t) => `${crumbs}<h1><span class="sz-num">${esc(t.sorszam)}</span> ${esc(t.cim)}</h1><div class="row small"><span class="chip">${t.magyar ? 'magyar' : 'egyetemes'}</span><span class="chip teal">${esc(t.terulet)}</span></div>`;
  const sources = (t, open) => {
    const f = t.szim_forras, m = cur.map ? MAPS[cur.map] : null, at = simAtlas(t);
    let n = 0;
    const parts = [];
    if (f) parts.push(`<div class="card sim-src"><span class="lx-lbl">${++n}. forrás · szöveg</span><h3>${esc(f.cim)}</h3><blockquote class="sim-q">${esc(f.szoveg)}</blockquote><p class="small"><b>Kérdés a forráshoz:</b> ${esc(f.kerdes)}</p></div>`);
    if (m) parts.push(`<div class="card sim-src"><span class="lx-lbl">${++n}. forrás · térkép</span><h3>${esc(m.cim)}</h3>${mapFigureHTML(m, false)}<p class="small"><b>Kérdés a forráshoz:</b> Mit ábrázol a térkép, és hogyan kapcsolódik a tételhez? Mutass meg rajta legalább két helyszínt, és mondd el, mi történt ott!</p></div>`);
    if (at.length) parts.push(`<div class="lx-box"><span class="lx-lbl">Az atlaszban (a vizsgán is használhatod)</span><ul>${at.map(a => `<li><b>${esc(a.oldal)}</b> – ${esc(a.cim)}</li>`).join('')}</ul></div>`);
    const body = parts.join('');
    return open ? `<div class="sim-srcs"><h2 style="margin-top:0">A kapott forrás${n > 1 ? 'ok' : ''}</h2>${body}</div>` : `<details class="box sim-srcbox"><summary>A kapott forrás${n > 1 ? 'ok' : ''} (${n})</summary><div class="inner">${body}</div></details>`;
  };
  const task = (t) => `<div class="card sim-task"><span class="lx-lbl">A feladat</span><p><b>Mutassa be a témát: ${esc(t.cim)}!</b> Használja fel a kapott ${t.szim_forras && cur.map ? 'forrásokat' : 'forrást'} és történelmi ismereteit!</p>${t.szempontok && t.szempontok.length ? `<p class="small muted">Szempontok:</p>${list(t.szempontok)}` : ''}</div>`;

  if (!cur) {
    const pool = (S.szim.pool === 'egyetemes' || S.szim.pool === 'magyar') ? S.szim.pool : 'mind';
    const drawn = new Set(hist.map(h => h.id));
    main.innerHTML = `${crumbs}<h1>Tételhúzás-szimulátor</h1>
    <p class="lead">Úgy gyakorolhatsz, mint a vizsgán: húzol egy tételt, kapsz hozzá forrást, felkészülsz (közben jegyzetelhetsz), majd 15 percben felelsz. A végén önértékelő lista mutatja, mi maradt ki.</p>
    <div class="card sim-start"><fieldset class="sim-opt"><legend>Melyik tételek közül húzzon?</legend>
      ${[['mind', `Mind a ${tt.length}`], ['egyetemes', 'Egyetemes történelem'], ['magyar', 'Magyar történelem']].map(([v, l]) => `<label class="opt"><input type="radio" name="sim-pool" value="${v}"${pool === v ? ' checked' : ''}> <span>${l}</span></label>`).join('')}</fieldset>
      <fieldset class="sim-opt"><legend>Felkészülési idő</legend>
      ${[[30, '30 perc (mint a vizsgán)'], [10, '10 perc (gyors kör)']].map(([v, l]) => `<label class="opt"><input type="radio" name="sim-len" value="${v}"${(S.szim.len || 30) === v ? ' checked' : ''}> <span>${l}</span></label>`).join('')}</fieldset>
      <div class="btnrow"><button class="btn primary" id="sim-draw">Tételt húzok</button></div>
      <p class="small muted">A húzás véletlenszerű; a legutóbb húzott tételeket egy ideig kihagyja. A vizsgán a tételhez tartozó forrást is csak húzáskor ismered meg.</p></div>
    ${hist.length ? `<h2>Eddigi húzásaid</h2><p class="small muted">${drawn.size}/${tt.length} tételt húztál már legalább egyszer.</p><div class="table-wrap"><table><thead><tr><th>Dátum</th><th>Tétel</th><th>Felelet</th><th>Önértékelés</th></tr></thead><tbody>${hist.slice(-10).reverse().map(h => { const t = byId(h.id); return `<tr><td style="white-space:nowrap">${esc(new Date(h.ts).toLocaleDateString('hu-HU'))}</td><td><a href="#/szobeli/${t.id}">${esc(t.sorszam)} · ${esc(t.cim)}</a></td><td>${h.ans != null ? fmtTime(h.ans) : '–'}</td><td>${h.pont}/${h.max}</td></tr>`; }).join('')}</tbody></table></div>` : ''}`;
    $$('input[name="sim-pool"]', main).forEach(r => r.onchange = () => save('szim', Object.assign({}, S.szim, { pool: r.value })));
    $$('input[name="sim-len"]', main).forEach(r => r.onchange = () => save('szim', Object.assign({}, S.szim, { len: +r.value })));
    $('#sim-draw', main).onclick = () => {
      const pv = ($('input[name="sim-pool"]:checked', main) || {}).value || 'mind', len = +((($('input[name="sim-len"]:checked', main) || {}).value) || 30);
      let cand = tt.filter(t => pv === 'mind' || (pv === 'magyar') === !!t.magyar);
      const recent = hist.slice(-Math.min(5, Math.max(0, cand.length - 2))).map(h => h.id);
      const fresh = cand.filter(t => !recent.includes(t.id)); if (fresh.length) cand = fresh;
      const t = cand[Math.floor(Math.random() * cand.length)], ms = simMaps(t);
      const nc = { id: t.id, phase: 'prep', ps: Date.now(), pl: len, notes: '' };
      if (ms.length) nc.map = ms[Math.floor(Math.random() * ms.length)].id;
      save('szim', Object.assign({}, S.szim, { pool: pv, len, cur: nc }));
      render();
    };
    return;
  }

  const t = byId(cur.id);
  if (cur.map && !MAPS[cur.map]) delete cur.map;
  if (cur.phase === 'prep') {
    const end = cur.ps + cur.pl * 60000;
    main.innerHTML = `${head(t)}
    <div class="exam-clock" role="timer" aria-live="off"><span>Felkészülés:</span> <b id="sim-clock">${fmtTime((end - Date.now()) / 1000)}</b> <span class="small muted">van hátra (${cur.pl} perc)</span></div>
    ${task(t)}
    <div class="sim-grid">${sources(t, true)}
    <div class="card sim-notes"><label for="sim-notes"><b>Jegyzeteid</b> <span class="small muted">– kulcsszavak, évszámok, nyilak (ok → következmény); a feleletnél is látni fogod</span></label><textarea id="sim-notes" rows="12" spellcheck="false">${esc(cur.notes || '')}</textarea><p class="small muted" id="sim-saved" aria-live="polite"></p></div></div>
    <div class="btnrow"><button class="btn primary" id="sim-ans">Kész vagyok, kezdem a feleletet</button><button class="btn" id="sim-cancel">Másik tételt húzok</button></div>`;
    fitMaps(main);
    let nt = 0; const ta = $('#sim-notes', main);
    ta.addEventListener('input', () => { clearTimeout(nt); nt = setTimeout(() => { cur.notes = ta.value.slice(0, 20000); simSave(cur); $('#sim-saved', main).textContent = 'Mentve.'; }, 400); });
    stopTimer(); let warned = false;
    const tick = () => { const left = (end - Date.now()) / 1000, c = $('#sim-clock'); if (!c) { stopTimer(); return; } c.textContent = left > 0 ? fmtTime(left) : '0:00'; if (left <= 0 && !warned) { warned = true; stopTimer(); c.closest('.exam-clock').classList.add('over'); announce('Letelt a felkészülési idő, kezdd a feleletet!'); } };
    tick(); if (end > Date.now()) TIMER = setInterval(tick, 1000);
    $('#sim-ans', main).onclick = () => { clearTimeout(nt); cur.notes = ta.value.slice(0, 20000); cur.phase = 'answer'; cur.as = Date.now(); simSave(cur); render(); };
    $('#sim-cancel', main).onclick = () => { if (ta.value.trim() && !confirm('Elveted a jegyzeteidet, és új tételt húzol?')) return; simSave(null); render(); };
    return;
  }
  if (cur.phase === 'answer') {
    const total = 15 * 60;
    const rows = (t.idobeosztas || []).map(r => { const m = String(r.perc).match(/(\d+)\D+(\d+)/); return { a: m ? +m[1] : 0, b: m ? +m[2] : 15, mit: r.mit }; });
    main.innerHTML = `${head(t)}
    <div class="exam-clock" role="timer" aria-live="off"><span>Felelet:</span> <b id="sim-clock">0:00</b> / 15:00</div>
    <div class="sim-grid"><div class="card"><h2 style="margin-top:0">Jegyzeteid</h2>${cur.notes && cur.notes.trim() ? `<div class="sim-notes-ro">${esc(cur.notes)}</div>` : '<p class="muted">Nem írtál jegyzetet.</p>'}</div>
    <div class="card"><h2 style="margin-top:0">Időbeosztás</h2><ol class="op-rows">${rows.map((r, i) => `<li data-r="${i}"><b>${r.a}–${r.b}. perc</b> ${inline(r.mit)}</li>`).join('')}</ol></div></div>
    ${sources(t, false)}
    <div class="btnrow"><button class="btn primary" id="sim-stop">Befejeztem a feleletet</button></div>`;
    fitMaps(main);
    stopTimer();
    const tick = () => { const c = $('#sim-clock'); if (!c) { stopTimer(); return; } const el = (Date.now() - cur.as) / 1000; c.textContent = fmtTime(el); const m = el / 60; $$('.op-rows li', main).forEach((li, i) => { const on = m >= rows[i].a && m < rows[i].b; li.classList.toggle('now', on); if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); if (el >= total) { stopTimer(); c.closest('.exam-clock').classList.add('over'); announce('Letelt a 15 perc'); } };
    tick(); if (Date.now() - cur.as < total * 1000) TIMER = setInterval(tick, 1000);
    $('#sim-stop', main).focus({ preventScroll: true });
    $('#sim-stop', main).onclick = () => { stopTimer(); cur.ae = Date.now(); cur.phase = 'eval'; cur.chk = []; const h = (Array.isArray(S.szim.hist) ? S.szim.hist : []).concat({ id: t.id, ts: cur.ae, ans: Math.round((cur.ae - cur.as) / 1000), pont: 0, max: SIM_CHECK.length }).slice(-100); save('szim', Object.assign({}, S.szim, { hist: h, cur })); render(); };
    return;
  }
  /* értékelés */
  const secs = Math.max(0, Math.round(((cur.ae || Date.now()) - (cur.as || Date.now())) / 1000));
  const chk = new Set(Array.isArray(cur.chk) ? cur.chk : []);
  main.innerHTML = `${head(t)}
  <div class="card sim-eval"><h2 style="margin-top:0" tabindex="-1" id="sim-eh">Önértékelés</h2>
  <p>Felelet hossza: <b>${fmtTime(secs)}</b> ${secs < 10 * 60 ? '<span class="chip warn">rövid – próbáld kitölteni a 10–15 percet</span>' : secs > 15 * 60 ? '<span class="chip bad">túl hosszú – a 15 perc a felső határ</span>' : '<span class="chip ok">jó időbeosztás</span>'}</p>
  <p class="small muted">Pipáld ki, ami igaz volt a feleletedre.</p>
  <ul class="checklist">${SIM_CHECK.map((c, i) => `<li><input type="checkbox" id="sc${i}"${chk.has(i) ? ' checked' : ''}><label for="sc${i}">${esc(c)}</label></li>`).join('')}</ul>
  <p id="sim-res" class="big-num" role="status"></p><p id="sim-verdict"></p></div>
  <div class="card" style="margin-top:12px"><h2 style="margin-top:0">Vesd össze a kidolgozással</h2><p>A tétel oldalán megtalálod a vázlatot, a kidolgozott mintafeleletet, az ok–okozat ábrát, a szereplőhálót és a kulcsszavas felelet-gyakorlót.</p><div class="btnrow"><a class="btn" href="#/szobeli/${t.id}">A kidolgozott tétel →</a></div>
  ${cur.notes && cur.notes.trim() ? `<details class="box"><summary>Jegyzeteid</summary><div class="inner"><div class="sim-notes-ro">${esc(cur.notes)}</div></div></details>` : ''}</div>
  <div class="btnrow"><button class="btn primary" id="sim-new">Új tételt húzok</button><a class="btn" href="#/szobeli">Vissza a tételekhez</a></div>`;
  const res = () => {
    const sel = $$('.checklist input', main).map((x, i) => x.checked ? i : -1).filter(i => i >= 0), n = sel.length;
    $('#sim-res', main).textContent = `${n}/${SIM_CHECK.length} szempont`;
    $('#sim-verdict', main).textContent = n >= 7 ? 'Vizsgaérett felelet. Húzz egy másik tételt is!' : n >= 5 ? 'Jó alap. A ki nem pipált pontokat gyakorold a következő feleletben.' : 'Nézd át a kidolgozott tételt, és próbáld újra – a ki nem pipált pontok mutatják, hol javíthatsz.';
    cur.chk = sel;
    const h = (Array.isArray(S.szim.hist) ? S.szim.hist : []).map(x => x.ts === cur.ae && x.id === t.id ? Object.assign({}, x, { pont: n }) : x);
    save('szim', Object.assign({}, S.szim, { hist: h, cur }));
  };
  $$('.checklist input', main).forEach(x => x.onchange = res);
  const r0 = chk.size; $('#sim-res', main).textContent = `${r0}/${SIM_CHECK.length} szempont`; if (r0) res();
  const eh = $('#sim-eh', main); eh.focus({ preventScroll: true });
  $('#sim-new', main).onclick = () => { simSave(null); render(); };
}

/* ============ Szóbeli ============ */
/* ============ Gyengeségtérkép: a 20 szóbeli tétel színe a jelekből (közös motor: GY-blokk) ============ */
function gyResT(t) {
  const sig = [gyRateSig(S.rate[t.id])];
  const o = S.oral[t.id];
  if (o && o.max > 0) { const n = Number.isInteger(o.last) ? o.last : o.best; sig.push({ k: 'prac', v: n / o.max / 0.8, w: 1, ts: o.ts || 0, txt: `Felelet-gyakorló: ${n}/${o.max} kulcsszó` }); }
  const h = (Array.isArray(S.szim.hist) ? S.szim.hist : []).filter(x => x.id === t.id && x.max > 0).sort((a, b) => b.ts - a.ts)[0];
  if (h) sig.push({ k: 'sim', v: h.pont / h.max, w: 1.25, ts: h.ts, txt: `Szimulátor: ${h.pont}/${h.max} pont` });
  let qo = 0, qn = 0;
  (t.leckek || []).forEach(lid => (QUIZ[lid] || []).forEach(q => { const st = S.quiz[qkey(lid, q.id)]; if (st) { qn++; if (st === 'ok') qo++; } }));
  if (qn >= 2) sig.push({ k: 'quiz', v: qo / qn, w: 0.5, ts: 0, txt: `Leckekvízek: ${qo}/${qn} jó` });
  return gyCombine(sig);
}
function gyItemsT() { return ((D.szobeli || {}).tetelek || []).filter(t => !t.kiegeszito).map(t => ({ id: t.id, num: t.sorszam || t.id.toUpperCase(), title: t.cim, href: '#/szobeli/' + t.id, magyar: !!t.magyar, act: { href: '#/szobeli/' + t.id + '?gyakorlo=1', label: 'Gyakorold' }, res: gyResT(t) })); }
function gySaveT() { gySave('tori', gyItemsT()); }
function gyRateBindT(root, t) { gyRateBind(root, v => { const r = Object.assign({}, S.rate); if (v) r[t.id] = { v, ts: Date.now() }; else delete r[t.id]; save('rate', r); gySaveT(); }); }
const GY_HOW_T = `<p>Minden tétel színét ezek a jelek adják együtt (súlyozott átlag):</p><ul><li><b>Önértékelés</b> a tétel oldalán: megy / bizonytalan / még nem.</li><li><b>Felelet-gyakorló</b>: hány kulcsszót említettél a legutóbbi feleletben (a kulcsszavak 80%-a már teljes értékű).</li><li><b>Tételhúzás-szimulátor</b>: a legutóbbi önértékelésed pontszáma; ez számít a legtöbbet.</li><li><b>Kapcsolódó leckék kvízei</b>: kisebb súllyal; ha csak ez van, a tétel legfeljebb sárga.</li></ul><p>Zöld: 75% fölött, sárga: 45–75%, piros: 45% alatt. A csíkos mintás csempe azt jelzi, hogy 3 hétnél régebben foglalkoztál vele.</p>`;
function gyMapT(compact) {
  const it = gyItemsT(); gySave('tori', it);
  return gyMapHTML(compact ? [{ items: it }] : [{ label: 'Egyetemes történelem', items: it.filter(x => !x.magyar) }, { label: 'Magyar történelem', items: it.filter(x => x.magyar) }], compact ? { compact: true, more: '#/szobeli', title: 'Szóbeli tételek', hid: 'gy-hh' } : { how: GY_HOW_T });
}
function viewSzobeli(main, parts, query) {
  requireData(['szobeli']);
  const sz = D.szobeli || { tetelek: [] };
  const fo = sz.tetelek.filter(t => !t.kiegeszito);
  const kor = t => t['1849_utan'] ? '1849 után' : '1849 előtt';
  const num = t => t.sorszam ? `<span class="sz-num" aria-hidden="true">${esc(t.sorszam)}</span>` : '';
  const card = t => `<a class="cardlink" href="#/szobeli/${t.id}"><div class="card sz-card">${num(t)}<div><b>${esc(t.cim)}</b><div class="small muted">${esc(t.terulet)} · ${kor(t)}</div></div></div></a>`;
  if (parts[0] === 'huzas') { viewSzim(main); return; }
  if (parts[0]) {
    const t = sz.tetelek.find(x => x.id === parts[0]); if (!t) throw new NotFound();
    setTitle(t.cim);
    const i = fo.indexOf(t), prev = i > 0 ? fo[i - 1] : null, next = i >= 0 && i < fo.length - 1 ? fo[i + 1] : null;
    const kid = t.kidolgozas || [];
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/szobeli">Szóbeli</a> › <span>${t.magyar ? 'Magyar történelem' : 'Egyetemes történelem'}</span></nav><h1>${t.sorszam ? `<span class="sz-num">${esc(t.sorszam)}</span> ` : ''}${esc(t.cim)}</h1>
    <div class="row small"><span class="chip">${t.magyar ? 'magyar' : 'egyetemes'}</span><span class="chip">${kor(t)}</span><span class="chip teal">${esc(t.terulet)}</span></div>
    ${gyRateHTML(t.id, S.rate[t.id])}
    <div class="notice small">A cím az iskolád kihirdetett témakörlistájából való, a kidolgozás saját gyakorlóanyag. A vizsgán a tételhez feladat és forrás(ok) is tartoznak – ezeket csak a húzáskor ismered meg, ezért a feleletben mindig a kapott forrásra építs.</div>
    ${t.szempontok && t.szempontok.length ? `<div class="card" style="margin-bottom:12px"><h2 style="margin-top:0">A tétel szempontjai</h2>${list(t.szempontok)}</div>` : ''}
    <section class="card" style="margin-bottom:12px" aria-labelledby="op-h"><h2 id="op-h" style="margin-top:0">Felelet-gyakorló mód</h2><div id="oral-box"></div>${S.oral[t.id] ? `<p class="small muted">Legjobb eredményed: ${S.oral[t.id].best}/${S.oral[t.id].max} kulcsszó</p>` : ''}</section>
    <div class="oral-content">${hlBarHTML(HL_LAB)}</div>
    <div class="grid-2 oral-content"><div class="card"><h2>Vázlat</h2>${list(t.vazlat, 'hlx')}</div><div class="card"><h2>15 perces felelet</h2><div class="table-wrap"><table><tbody>${(t.idobeosztas || []).map(r => `<tr><td style="white-space:nowrap"><b>${esc(r.perc)}</b></td><td>${inline(r.mit)}</td></tr>`).join('')}</tbody></table></div></div></div>
    ${kid.length ? `<section class="card sz-kid oral-content" aria-labelledby="kid-h" style="margin-top:12px"><h2 id="kid-h" style="margin-top:0">Kidolgozott tétel</h2><p class="small muted">Mintafelelet folyó szövegben (hangosan kb. 5–6 perc). A kapott forrás elemzésével és a részletek kifejtésével töltsd ki a 10–15 percet. A <mark class="hl hl-km">sárgán aláhúzott</mark> mondat minden bekezdés lényege: ha csak ezeket mondod el, már megvan a felelet váza.</p><div class="hlx">${kid.map(k => `<h3>${esc(k.cim)}</h3>${md(k.szoveg)}`).join('')}</div></section>` : ''}
    ${szCcSection(t)}
    ${szNetSection(t)}
    <div class="grid-2" style="margin-top:12px"><div class="card"><h3>Kulcsfogalmak</h3><p>${(t.fogalmak || []).map(esc).join(' · ')}</p><h3>Évszámok</h3>${list(t.evszamok)}<h3>Személyek</h3><p>${(t.szemelyek || []).map(esc).join(' · ')}</p></div>
    <div class="card"><h3>Várható forrástípusok</h3>${list(t.forrastipusok)}<h3>Tipikus kérdések</h3>${list(t.kerdesek)}<h3>Tipikus hibák</h3>${list(t.hibak)}</div></div>
    ${t.leckek && t.leckek.length ? `<h2>Kapcsolódó leckék</h2><ul>${t.leckek.filter(x => L[x]).map(x => `<li>${lessonLink(x)}</li>`).join('')}</ul>` : ''}
    <div class="lesson-nav">${prev ? `<a class="btn" href="#/szobeli/${prev.id}">← ${esc(prev.sorszam || 'Előző')}</a>` : '<span></span>'}<a class="btn" href="#/szobeli">Összes tétel</a>${next ? `<a class="btn" href="#/szobeli/${next.id}">${esc(next.sorszam || 'Következő')} →</a>` : '<span></span>'}</div>`;
    oralPractice(main, t);
    gyRateBindT(main, t);
    if (query && query.get('gyakorlo')) setTimeout(() => { const g = $('#op-h', main); if (g) g.scrollIntoView({ block: 'start' }); const b = $('#op-start', main); if (b) b.focus({ preventScroll: true }); }, 60);
    ccInit(main);
    hlPage(main, { names: [...(t.szemelyek || []), ...((t.szereplok || {}).p || []).map(x => x[1])], terms: t.fogalmak || [], bold: 'fo' });
    return;
  }
  setTitle('Szóbeli tételek');
  const eg = fo.filter(t => !t.magyar), hu = fo.filter(t => t.magyar);
  main.innerHTML = `<h1>Szóbeli tételek</h1>
  <p class="lead">Az iskolád ${fo.length} kihirdetett témaköre (${eg.length} egyetemes, ${hu.length} magyar történelem) kidolgozva: szempontok, vázlat, 15 perces időbeosztás, kidolgozott mintafelelet, kulcsfogalmak, évszámok, tipikus kérdések és hibák.</p>
  <div class="notice warn">${md(sz.megjegyzes)}</div>
  <p><a href="#/vizsga">Mit tegyél a szóbelin? (vizsgastratégia) →</a> · Középszintű szóbeli vizsgák: <b>${esc(D.vizsga.szobeli_kozep.cimke)}</b></p>
  ${gyMapT()}
  <a class="cardlink sim-cta" href="#/szobeli/huzas"><div class="card"><span class="lx-lbl">Gyakorolj vizsgaszerűen</span><h2 style="margin:.2em 0 .25em">Tételhúzás-szimulátor</h2><p class="small muted" style="margin:0">Véletlen tétel forrással, 30 perc felkészülés jegyzettel, 15 perces felelet, a végén önértékelés.</p></div></a>
  ${eg.length ? `<h2>Egyetemes történelem</h2><div class="grid-2">${eg.map(card).join('')}</div>` : ''}
  ${hu.length ? `<h2>Magyar történelem</h2><div class="grid-2">${hu.map(card).join('')}</div>` : ''}
  ${sz.tetelek.some(t => t.kiegeszito) ? `<h2>Kiegészítő tételvázlatok</h2><div class="grid-2">${sz.tetelek.filter(t => t.kiegeszito).map(card).join('')}</div>` : ''}`;
}

/* ============ Idővonal ============ */
function fmtYearSpan(e) { return e.cimke; }
function viewIdovonal(main, parts, query) {
  setTitle('Idővonal');
  const f = { temakor: query.get('temakor') || '', tema: query.get('tema') || '', hely: query.get('hely') || '', kulcs: query.get('kulcs') || '' };
  main.innerHTML = `<h1>Idővonal</h1><p class="lead">Időrendi tengely korszak és téma szerint szűrhetően. Minden bejegyzés a leckéjére mutat.</p>
  <div class="tl-axis" role="group" aria-label="Ugrás témakörre">${D.tematika.temakorok.map(t => `<button type="button" data-tk="${t.id}" aria-pressed="${f.temakor === t.id}" title="${esc(t.cim)}">${esc(t.cim.replace(/^(Az?|A) /, ''))}</button>`).join('')}</div>
  <form class="filters" id="tf">
    <label class="field">Témakör<select name="temakor"><option value="">Mind</option>${D.tematika.temakorok.map(t => `<option value="${t.id}">${esc(t.sorszam + '. ' + t.cim)}</option>`).join('')}</select></label>
    <label class="field">Téma<select name="tema"><option value="">Mind</option>${Object.entries(TEMA_NEV).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="field">Történelem<select name="hely"><option value="">Magyar és egyetemes</option><option value="magyar">Csak magyar</option><option value="egyetemes">Csak egyetemes</option></select></label>
    <label class="field">Bejegyzések<select name="kulcs"><option value="">Mind</option><option value="1">Csak kulcsévszámok</option></select></label>
  </form><p id="tcnt" class="muted" aria-live="polite"></p><div id="tl"></div>`;
  const form = $('#tf'); Object.entries(f).forEach(([k, v]) => form.elements[k].value = v);
  const draw = () => {
    const v = Object.fromEntries(new FormData(form));
    $$('.tl-axis button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tk === v.temakor)));
    const ev = (D.idovonal || []).filter(e => (!v.temakor || e.temakor === v.temakor) && (!v.tema || e.tema === v.tema) && (!v.hely || (v.hely === 'magyar') === !!e.magyar) && (!v.kulcs || e.kulcs)).sort((a, b) => a.ev - b.ev || (a.veg || a.ev) - (b.veg || b.ev));
    $('#tcnt').textContent = `${ev.length} bejegyzés`;
    let cur = '';
    $('#tl').innerHTML = `<div class="tl">${ev.map(e => { let h = ''; if (e.temakor !== cur) { cur = e.temakor; h += `<div class="tl-era">${esc(tkName(cur))}</div>`; }
      return h + `<div class="tl-item ${e.magyar ? 'hu' : ''}"><span class="y">${esc(fmtYearSpan(e))}</span> ${esc(e.cim)} ${e.kulcs ? '<span class="chip acc" title="kulcsévszám">kulcs</span>' : ''}<br><span class="small muted">${esc(TEMA_NEV[e.tema] || '')}${e.magyar ? ' · magyar' : ' · egyetemes'}${e.lecke && L[e.lecke] ? ' · ' + lessonLink(e.lecke) : ''}</span></div>`; }).join('')}</div>`;
    const qs = new URLSearchParams(Object.entries(v).filter(([, x]) => x)); history.replaceState(null, '', '#/idovonal' + (qs.toString() ? '?' + qs : ''));
  };
  form.onchange = draw;
  $$('.tl-axis button').forEach(b => b.onclick = () => { form.elements.temakor.value = form.elements.temakor.value === b.dataset.tk ? '' : b.dataset.tk; draw(); });
  draw();
}

/* ============ Fogalomtár, személyek ============ */
/* Fogalomtár és Személyek: a teljes lista kirajzolva, a szűrés a böngészőben (ERS.filter): keresés ékezet nélkül,
   témakörszűrő, kezdőbetűs összecsukható csoportok (mobilon csukva, találatnál nyitva), élő találatszám */
function lexView(main, opts) {
  const { title, lead, items, route, query, noun, idp, render: rowFn, text } = opts;
  setTitle(title);
  // betűrend és betűcsoport ugyanazon kulcs szerint: a sorszám (I., IV.), a zárójeles előtag ((Szapolyai), (Hunyadi)) és a nyitó idézőjel nem számít
  const key = (n) => n.replace(/^(?:[IVXL]+\.\s*|\(.*?\)\s*)+/, '').replace(/^[^\p{L}\d]+/u, '');
  const FOLD = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ő: 'Ö', Ú: 'U', Ű: 'Ü' }; /* a magyar betűrendben Á = A, É = E stb. */
  const sorted = items.slice().sort((a, b) => key(a.nev).localeCompare(key(b.nev), 'hu') || a.nev.localeCompare(b.nev, 'hu'));
  const groups = new Map();
  sorted.forEach(i => { const c0 = key(i.nev).charAt(0).toLocaleUpperCase('hu'), fl = FOLD[c0] || c0 || '#'; if (!groups.has(fl)) groups.set(fl, []); groups.get(fl).push(i); });
  main.innerHTML = `<h1>${title}</h1><p class="lead">${lead}</p><div class="ers-flwrap" id="lexfl">${ERS.filter.formHTML({ id: 'lf', aria: title + ' – szűrés', label: 'Keresés (ékezet nélkül is)', value: query.get('q') || '', groupLabel: 'Témakör', groupOptions: D.tematika.temakorok.map(t => [t.id, t.sorszam + '. ' + t.cim]), groupValue: query.get('temakor') || '' })}
  ${[...groups].map(([k, arr]) => ERS.filter.groupHTML(k, arr.map(i => `<div class="ers-fli lexi" id="${idp}${esc(i.id)}" data-fq="${esc(ERS.util.norm(i.nev + ' ' + text(i) + ' ' + tkName(i.temakor)))}" data-fg="${esc(i.temakor || '')}">${rowFn(i)}</div>`).join(''))).join('')}</div>`;
  ERS.filter.mount($('#lexfl', main), { noun, onChange: (q, g) => { const qs = new URLSearchParams(Object.entries({ q, temakor: g }).filter(([, x]) => x)); history.replaceState(null, '', '#/' + route + (qs.toString() ? '?' + qs : '')); } });
}
const lexLessons = (ls) => (ls || []).filter(x => L[x]).length ? `<br><span class="small">→ ${ls.filter(x => L[x]).map(x => lessonLink(x)).join(', ')}</span>` : '';
function viewFogalomtar(main, parts, query) {
  lexView(main, { title: 'Fogalomtár', lead: `${(D.fogalomtar || []).length} fogalom definícióval, a leckékhez kötve.`, items: D.fogalomtar || [], route: 'fogalomtar', query, noun: 'fogalom', idp: 'f-', text: f => f.def || '',
    render: f => `<b>${esc(f.nev)}</b> <span class="small muted">${esc(tkName(f.temakor))}</span><br>${inline(f.def)}${lexLessons(f.leckek)}` });
}
function viewSzemelyek(main, parts, query) {
  lexView(main, { title: 'Személyek', lead: `${(D.szemelyek || []).length} kulcsszemély – ki volt, mit tett.`, items: D.szemelyek || [], route: 'szemelyek', query, noun: 'személy', idp: 'p-', text: p => (p.evek || '') + ' ' + (p.szerep || ''),
    render: p => `<b>${esc(p.nev)}</b>${p.evek ? ` <span class="muted small">(${esc(p.evek)})</span>` : ''}<br>${inline(p.szerep)}${lexLessons(p.leckek)}` });
}

/* ============ Térképek ============ */
function viewTerkepek(main, parts) {
  const ms = D.terkepek || [];
  if (parts[0]) {
    const m = MAPS[parts[0]]; if (!m) throw new NotFound();
    requireData(mapChunks([m.id]));
    setTitle(m.cim);
    main.innerHTML = `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/terkepek">Térképek</a></nav><h1>${esc(m.cim)}</h1>
    ${mapFigureHTML(m, false)}
    <section class="lx-box tint map-watch" aria-labelledby="mw-h"><h2 id="mw-h" class="lx-lbl nb">${SV('target')} Mit figyelj meg?</h2>${list(m.figyelj)}</section>
    <p class="small muted">Saját, egyszerűsített vázlattérkép – a határok közelítők. Az érettségin a történelmi atlaszt használhatod. ${m.forras ? 'Alap: ' + esc(m.forras) : ''}</p>
    ${(m.leckek || []).filter(x => L[x]).length ? `<h2>Kapcsolódó leckék</h2><ul>${m.leckek.filter(x => L[x]).map(x => `<li>${lessonLink(x)}</li>`).join('')}</ul>` : ''}`;
    $$('.map-figure svg', main).forEach(s => { s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); });
    fitMaps(main);
    return;
  }
  setTitle('Térképek');
  main.innerHTML = `<h1>Térképek és ábrák</h1><p class="lead">Saját rajzolású, egyszerűsített vázlattérképek, mindegyikhez „Mit figyelj meg?” magyarázattal. Lejjebb a leckék <a href="#/terkepek#vazlatabrak">vázlatábrái</a>.</p>
  ${D.tematika.temakorok.filter(t => ms.some(m => m.temakor === t.id)).map(t => `<h2>${esc(t.sorszam + '. ' + t.cim)}</h2><div class="grid">${ms.filter(m => m.temakor === t.id).map(m => `<a class="cardlink" href="#/terkepek/${m.id}"><div class="card"><div class="map-figure thumb" aria-hidden="true" style="max-height:170px;overflow:hidden">${m.svg_tartalom || ''}</div><h3 style="margin:.5em 0 0">${esc(m.cim)}</h3></div></a>`).join('')}</div>`).join('')}
  ${(() => { const ls = D.leckek.filter(l => (l.abrak || []).length); if (!ls.length) return ''; const KIND = { szerkezet: 'szerkezeti ábra', piramis: 'társadalmi szerkezet', folyamat: 'folyamatábra', osszevetes: 'összevetés', adat: 'adatok' };
    return `<h2 id="vazlatabrak" tabindex="-1">Vázlatábrák a leckékben (${ls.reduce((a, l) => a + l.abrak.length, 0)})</h2><p class="muted">Saját rajzolású szerkezeti ábrák, folyamatábrák és összevetések; a tényeket az Oktatási Hivatal tankönyveivel vetettük össze.</p>
    ${D.tematika.temakorok.filter(t => ls.some(l => l.temakor === t.id)).map(t => `<h3>${esc(t.sorszam + '. ' + t.cim)}</h3><ul class="ab-index">${ls.filter(l => l.temakor === t.id).map(l => l.abrak.map(a => `<li><a href="#/tananyag/${l.id}/${STEP_SLUGS[(a.lepes || 1) - 1]}#abra-${esc(a.id)}">${inline(a.cim)}</a> <span class="small muted">· ${KIND[a.tipus] || 'ábra'} · ${esc(l.cim)}</span></li>`).join('')).join('')}</ul>`).join('')}`; })()}`;
  $$('.map-figure svg', main).forEach(s => { s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); });
  const anc = (location.hash.split('#')[2] || ''); if (anc) { const el = document.getElementById(anc); if (el) setTimeout(() => { el.scrollIntoView(); el.focus({ preventScroll: true }); }, 0); }
}

/* ============ Haladás ============ */
function exportData() { const o = { app: 'tortkozep', v: 1, ts: new Date().toISOString(), data: {} }; KEYS.forEach(k => { o.data[k] = S[k]; }); return o; }
function validateImport(o) {
  if (!isObj(o) || o.app !== 'tortkozep' || !isObj(o.data)) return 'Ez nem ennek az oldalnak a mentése.';
  if (o.v !== 1) return 'Ez a mentés más (újabb vagy régebbi) verzióból származik, nem tölthető be.';
  for (const [k, v] of Object.entries(o.data)) { if (!KEYS.includes(k)) return `Ismeretlen rész: ${k}`; if (!VALID[k](v)) return `Hibás formájú rész: ${k}`; }
  return null;
}
const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
const b64d = (s) => decodeURIComponent(escape(atob(s.replace(/\s+/g, ''))));
function masterySection() {
  const rows = D.tematika.temakorok.map(tk => { const ls = LESSONS.filter(l => l.temakor === tk.id); const m = tkMastery(tk.id); const started = ls.some(l => lessonStarted(l.id)); return { tk, m, started, lab: masteryLabel(m, started) }; });
  const weak = [];
  LESSONS.forEach(l => {
    const bq = QUIZ[l.id].filter(q => S.quiz[qkey(l.id, q.id)] === 'bad').length;
    const bo = tasksForLesson(l.id).filter(t => officialStatus(t.id) === 'bad').length;
    const st = lessonState(l.id).steps.length;
    if (bq || bo) weak.push({ l, score: bq + bo * 2, txt: [bq ? `${bq} rossz visszakérdezés` : '', bo ? `${bo} nem sikerült hivatalos feladat` : ''].filter(Boolean).join(', '), href: bo ? `#/erettsegi?lecke=${l.id}&allapot=bad` : `#/tananyag/${l.id}/${STEP_SLUGS[Math.min(5, (QUIZ[l.id].find(q => S.quiz[qkey(l.id, q.id)] === 'bad') || { lepes: 0 }).lepes)]}`, act: bo ? 'Oldd meg újra' : 'Nézd át a részt' });
    else if (st && st < 7 && (lessonState(l.id).last || 0) < Date.now() - 7 * 86400000) weak.push({ l, score: 0.5, txt: `félbehagyva (${st}/7 rész)`, href: lessonHrefT(l), act: 'Folytasd' });
  });
  weak.sort((a, b) => b.score - a.score);
  const days = new Set(studyDays()); let wk = 0; const d0 = today(); for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() - i); if (days.has(isoDay(d))) wk++; }
  const due = dueCards().length;
  return `<h2>Elsajátítás témakörönként</h2><p class="small muted">A szint a végigolvasott leckerészekből, a visszakérdezésekből, a gyors kérdésekből és a hivatalos feladatokból számolódik: Kezdő → Halad → Biztos.</p>
  ${rows.map(r => `<div class="bar-row"><a href="#/felmeres/${r.tk.id}" title="Felmérés">${esc(r.tk.sorszam + '. ' + r.tk.cim)}</a><span class="progress" aria-hidden="true"><span style="width:${Math.round(r.m * 100)}%;background:${ERA(r.tk.id)}"></span></span><span class="chip ${r.lab[1]}">${r.lab[0]}</span></div>`).join('')}
  <h2>Gyenge pontjaid</h2>${weak.length ? `<ul class="weak">${weak.slice(0, 8).map(w => `<li><b>${esc(w.l.cim)}</b> – ${esc(w.txt)} · <a href="${w.href}">${w.act} →</a></li>`).join('')}</ul>` : '<p class="muted">Még nincs gyenge pontod – vagy még nem gyakoroltál eleget. A visszakérdezések és a hivatalos feladatok után itt jelennek meg.</p>'}
  <h2>Az elmúlt 7 nap</h2><p>${wk} tanulónap · ${streak()} napos sorozat · ${due} esedékes ismétlőkártya ${due ? '· <a href="#/gyakorlas/kartyak">Ismétlés most →</a>' : ''}</p>`;
}
function viewHaladas(main) {
  setTitle('Haladás');
  const stats = D.tematika.temakorok.map(tk => {
    const ls = LESSONS.filter(l => l.temakor === tk.id);
    const ts = TASKS.filter(t => t.temakor === tk.id);
    const cards = allCards().filter(c => c.temakor === tk.id);
    const quickK = ls.flatMap(l => ((l.onellenorzes || {}).gyors || []).map((g, i) => qkey(l.id, g.id || ('g' + (i + 1)))));
    return { tk, ls: ls.length, lDone: ls.filter(l => lessonDone(l.id)).length, steps: ls.reduce((a, l) => a + lessonState(l.id).steps.length, 0),
      ts: ts.length, tOk: ts.filter(t => officialStatus(t.id) === 'ok').length, tBad: ts.filter(t => officialStatus(t.id) === 'bad').length,
      cards: cards.length, cKnown: cards.filter(c => (S.leitner[c.id] || {}).box >= 3).length,
      q: quickK.length, qOk: quickK.filter(k => S.quick[k] === 'ok').length };
  });
  const tot = (k) => stats.reduce((a, s) => a + s[k], 0);
  const scored = TASKS.filter(t => (S.official[t.id] || {}).score != null);
  main.innerHTML = `<h1>Haladás</h1>
  ${!storageOK ? '<div class="notice bad">A böngésző nem enged menteni: a haladás csak ennek a lapnak a bezárásáig él. Mentsd el kódként vagy fájlba!</div>' : '<p class="lead">A haladásod csak ebben a böngészőben, ezen az eszközön tárolódik. Más eszközre fájllal vagy kóddal viheted át.</p>'}
  ${gyMapT(true)}
  ${masterySection()}
  <h2>Számokban</h2>
  <div class="grid">
    <div class="card"><div class="big-num">${tot('lDone')}/${tot('ls')}</div>befejezett lecke<div class="progress" aria-hidden="true"><span style="width:${pct(tot('steps'), tot('ls') * 7)}%"></span></div><div class="small muted">${pct(tot('steps'), tot('ls') * 7)}% leckerész kész</div></div>
    <div class="card"><div class="big-num">${tot('tOk')}/${tot('ts')}</div>sikerült hivatalos feladat<div class="small muted">${tot('tBad')} nem sikerült${scored.length ? ` · átlag ${pct(scored.reduce((a, t) => a + S.official[t.id].score, 0), scored.reduce((a, t) => a + t.pont, 0))}% (${scored.length} pontozott)` : ''}</div></div>
    <div class="card"><div class="big-num">${tot('cKnown')}/${tot('cards')}</div>kártya legalább a 3. dobozban</div>
    <div class="card"><div class="big-num">${tot('qOk')}/${tot('q')}</div>gyors kérdés „tudtam”</div>
  </div>
  <h2>Témakörönként</h2>
  <div class="table-wrap"><table><thead><tr><th scope="col">Témakör</th><th scope="col">Leckék</th><th scope="col">Hiv. feladatok</th><th scope="col">Kártyák</th><th scope="col">Gyors kérdések</th></tr></thead><tbody>
  ${stats.map(s => `<tr><th scope="row">${esc(s.tk.sorszam + '. ' + s.tk.cim)}</th><td>${s.lDone}/${s.ls}<div class="progress" aria-hidden="true"><span style="width:${pct(s.steps, s.ls * 7)}%"></span></div></td><td>${s.tOk}✓ ${s.tBad}✗ / ${s.ts}</td><td>${s.cKnown}/${s.cards}</td><td>${s.qOk}/${s.q}</td></tr>`).join('')}
  </tbody></table></div>
  <h2>Mentés és visszatöltés</h2>
  <div class="card"><h3>Közös mentőfájl (mindhárom tantárgy)</h3><div id="ers-bk"></div></div>
  <h3>Csak a történelem</h3>
  <p class="small muted">Ha csak ezt a tantárgyat akarod átvinni: a régi formátumú mentés és a másolható kód továbbra is működik.</p>
  <div class="grid-2">
    <div class="card"><h3>Mentés</h3><div class="row"><button class="btn primary" id="exp-file">Letöltés JSON-fájlként</button><button class="btn" id="exp-code">Másolható kód</button></div><textarea id="code-out" readonly hidden aria-label="Mentési kód" style="margin-top:8px"></textarea></div>
    <div class="card"><h3>Visszatöltés</h3><label class="field">JSON-fájl<input type="file" id="imp-file" accept="application/json,.json"></label>
    <label class="field" style="margin-top:8px">vagy illeszd be a kódot<textarea id="imp-code" placeholder="Mentési kód…"></textarea></label><button class="btn" id="imp-go" style="margin-top:8px">Kód betöltése</button><div id="imp-msg" aria-live="polite"></div></div>
  </div>
  <h2>Alaphelyzet</h2><button class="btn bad" id="reset">Minden haladás törlése…</button>`;
  $('#exp-file').onclick = async () => {
    const json = JSON.stringify(exportData(), null, 1); const name = `tori-erettsegi-haladas-${isoDay(new Date())}.json`;
    const ta = $('#code-out'); ta.hidden = false; ta.value = json;
    try {
      const dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null;
      if (dl) { await dl.save({ filename: name, data: json }); toast('Mentés elindítva'); return; }
    } catch (e) { toast('A mentést elutasították vagy nem sikerült – másold ki a szöveget.'); return; }
    try { const blob = new Blob([json], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Ha a letöltés nem indul el, másold ki a lenti szöveget egy .json fájlba.'); } catch (e) { toast('Másold ki a lenti szöveget egy .json fájlba.'); }
  };
  $('#exp-code').onclick = async () => { const ta = $('#code-out'); ta.hidden = false; ta.value = b64e(JSON.stringify(exportData())); ta.select(); try { await navigator.clipboard.writeText(ta.value); toast('Kód a vágólapon'); } catch (e) { toast('Jelöld ki és másold ki a kódot'); } };
  const doImport = (txt) => {
    let o; const msg = $('#imp-msg');
    if (txt.length > 5e6) { msg.innerHTML = '<div class="notice bad">Túl nagy mentés.</div>'; return; }
    try { o = JSON.parse(txt); } catch (e) { try { o = JSON.parse(b64d(txt)); } catch (e2) { msg.innerHTML = '<div class="notice bad">Nem olvasható mentés.</div>'; return; } }
    const err = validateImport(o); if (err) { msg.innerHTML = `<div class="notice bad">${esc(err)}</div>`; return; }
    const d = o.data; const n = (x) => Object.keys(x || {}).length;
    confirmDlg('Visszatöltés megerősítése', `<p>A mentés ideje: <b>${esc(o.ts && !isNaN(new Date(o.ts)) ? new Date(o.ts).toLocaleString('hu-HU') : 'ismeretlen')}</b></p><ul><li>${n(d.lessons)} megkezdett lecke</li><li>${n(d.official)} jelölt hivatalos feladat</li><li>${n(d.leitner)} kártya</li><li>${n(d.tasks)} saját feladat</li></ul><p><b>A jelenlegi haladásod felülíródik.</b></p>`, 'Felülírás és betöltés', () => {
      KEYS.forEach(k => save(k, d[k] || {})); migrateKeys(); applyTheme(); toast('Haladás betöltve'); render();
    });
  };
  $('#imp-file').onchange = (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 5e6) { $('#imp-msg').innerHTML = '<div class="notice bad">Túl nagy fájl.</div>'; return; } const r = new FileReader(); r.onload = () => doImport(String(r.result)); r.onerror = () => { $('#imp-msg').innerHTML = '<div class="notice bad">A fájl nem olvasható.</div>'; }; r.readAsText(f); e.target.value = ''; };
  $('#imp-go').onclick = () => { const v = $('#imp-code').value.trim(); if (v) doImport(v); };
  ERS.backup.panel($('#ers-bk'));
  $('#reset').onclick = () => confirmDlg('Minden haladás törlése', '<p>Biztosan törlöd az összes haladást? Előtte érdemes menteni. Ez nem vonható vissza.</p>', 'Törlés', () => { KEYS.forEach(k => save(k, {})); applyTheme(); toast('Törölve'); render(); });
}
function confirmDlg(title, html, okText, onOk) {
  const dlg = $('#confirm'); $('#c-title').textContent = title; $('#c-body').innerHTML = html; $('#c-ok').textContent = okText;
  $('#c-ok').onclick = () => { dlg.close(); onOk(); }; $('#c-cancel').onclick = () => dlg.close();
  dlg.showModal(); $('#c-cancel').focus();
}

/* ============ Vizsgastratégia ============ */
function viewVizsga(main) {
  setTitle('A vizsga');
  const s = D.strategia || {}; const ir = s.irasbeli || {}; const sz = s.szobeli || {}; const vl = D.tematika.vizsgaleiras || {};
  main.innerHTML = `<h1>A vizsga</h1><p class="lead">Írásbeli: <b>${esc(D.vizsga.irasbeli.cimke)}</b>, 180 perc, 100 pont. Szóbeli: ${esc(D.vizsga.szobeli_kozep.cimke)}, 15 perc, 50 pont.</p>
  <h2>Az írásbeli időbeosztása</h2><div class="table-wrap"><table><tbody>${(ir.idobeosztas || []).map(r => `<tr><td style="white-space:nowrap"><b>${esc(r.perc)}</b></td><td>${inline(r.mit)}</td></tr>`).join('')}</tbody></table></div>
  <h2>Mi ér pontot?</h2>${list(ir.pontok)}
  <h2>Hogyan válassz a kifejtendő feladatok közül?</h2>${list(ir.valasztas)}
  <h2>Tipikus pontvesztések</h2>${list(ir.pontvesztesek)}
  <h2>A szóbelin</h2><div class="grid-2"><div class="card"><h3>Felkészülési idő</h3>${list(sz.felkeszules)}</div><div class="card"><h3>A felelet</h3>${list(sz.felelet)}</div></div>
  ${sz.pontozas ? `<h3>A szóbeli értékelése</h3><div class="table-wrap"><table><thead><tr><th scope="col">Szempont</th><th scope="col">Pont</th><th scope="col">Mire figyelj?</th></tr></thead><tbody>${sz.pontozas.map(p => `<tr><td>${esc(p.szempont)}</td><td>${esc(p.pont)}</td><td>${inline(p.mit)}</td></tr>`).join('')}</tbody></table></div>` : ''}
  <h2>A vizsga napján</h2><ul class="checklist">${(s.napja || []).map((x, i) => `<li><input type="checkbox" id="vn${i}"><label for="vn${i}">${inline(x)}</label></li>`).join('')}</ul>
  ${s.forrasok ? `<p class="small muted">Források: ${s.forrasok.map(esc).join('; ')}</p>` : ''}`;
}

/* ============ Tanulási terv ============ */
function viewTerv(main) {
  setTitle('Tanulási terv');
  const min = S.settings.dailyMin || 30; const exam = examDate(); const t0 = today();
  const daysLeft = Math.max(0, daysBetween(t0, exam));
  const studyDaysPerWeek = 5;
  const weeksTotal = Math.max(1, Math.ceil(daysLeft / 7));
  const reviewWeeks = Math.min(4, Math.max(1, Math.floor(weeksTotal / 5)));
  const learnWeeks = Math.max(1, weeksTotal - reviewWeeks);
  const todo = LESSONS.filter(l => !lessonDone(l.id));
  const prio = (l) => tasksForLesson(l.id).length * 2 + (S.settings.weakTk === l.temakor ? 3 : 0) + (1 - lessonMastery(l));
  const order = S.plan.mode === 'gyakorisag' ? todo.slice().sort((a, b) => prio(b) - prio(a)) : todo;
  const needMin = order.reduce((a, l) => a + lessonMinutesLeft(l), 0);
  const haveMin = learnWeeks * studyDaysPerWeek * min * 0.6;
  const over = needMin > haveMin;
  const weeks = []; let i = 0;
  for (let w = 0; w < weeksTotal; w++) {
    const ws = new Date(t0); ws.setDate(ws.getDate() + 7 * w); const we = new Date(ws); we.setDate(we.getDate() + 6);
    const ls = []; let budget = studyDaysPerWeek * min * 0.6;
    if (w < learnWeeks) while (i < order.length && (budget > 0 || !ls.length)) { budget -= lessonMinutesLeft(order[i]); ls.push(order[i++]); }
    weeks.push({ w, ws, we: we > exam ? exam : we, ls, review: w >= learnWeeks });
  }
  const left = order.length - i;
  const sets = PROBA_SETS.slice().sort((a, b) => b.rend - a.rend);
  main.innerHTML = `<h1>Tanulási terv</h1>
  <p class="lead">${daysLeft} nap az írásbeliig (<b>${esc(D.vizsga.irasbeli.cimke)}</b>). Heti ${studyDaysPerWeek} tanulónappal, napi <b>${min} perccel</b> számolunk; ennek kb. 60%-a jut új leckére, a többi ismétlésre és feladatokra.</p>
  <div class="row" role="group" aria-label="Napi időkeret">${[15, 30, 60].map(m => `<button class="btn ${m === min ? 'primary' : ''}" data-min="${m}" aria-pressed="${m === min}">${m} perc/nap</button>`).join('')}</div>
  <div class="row" role="group" aria-label="Sorrend" style="margin-top:8px"><button class="btn ${S.plan.mode !== 'gyakorisag' ? 'primary' : ''}" data-mode="sorrend" aria-pressed="${S.plan.mode !== 'gyakorisag'}">Időrendben</button><button class="btn ${S.plan.mode === 'gyakorisag' ? 'primary' : ''}" data-mode="gyakorisag" aria-pressed="${S.plan.mode === 'gyakorisag'}">A gyakran előforduló témák előre</button></div>
  ${over ? `<div class="notice warn">A hátralévő ${todo.length} lecke kb. ${Math.round(needMin / 60)} óra – ez a napi ${min} percbe nem fér bele${left ? ` (${left} lecke kimarad a tervből)` : ''}. Növeld a napi időt, vagy válaszd a „gyakran előforduló témák előre” sorrendet, hogy a legfontosabbak biztosan sorra kerüljenek.</div>` : `<div class="notice ok">A terv belefér: kb. ${Math.round(needMin / 60)} óra lecke van hátra, és marad ${reviewWeeks} hét a próbaérettségikre.</div>`}
  ${weeks.map(w => { const now = t0 >= w.ws && t0 <= w.we; const done = w.ls.filter(l => lessonDone(l.id)).length;
    return `<div class="week ${now ? 'now' : ''}"><div class="row"><b>${w.w + 1}. hét</b><span class="small muted">${fmtDate(w.ws)} – ${fmtDate(w.we)}</span>${now ? '<span class="chip acc">most</span>' : ''}${w.ls.length ? `<span class="chip ${done === w.ls.length ? 'ok' : ''}">${done}/${w.ls.length}</span>` : ''}</div>
    ${w.review ? `<ul><li><a href="#/proba/${(sets[(w.w - learnWeeks) % sets.length] || {}).sor}">Próbaérettségi: ${esc((sets[(w.w - learnWeeks) % sets.length] || {}).idoszak || '')}</a></li><li>A <a href="#/haladas">gyenge pontjaid</a> átnézése</li><li>Napi kártyaismétlés</li></ul>`
      : `<ul>${w.ls.map(l => `<li>${lessonLink(l.id)} <span class="small muted">kb. ${lessonMinutesLeft(l)} perc</span>${frequent(l) ? ' <span class="chip acc small">Gyakran jön</span>' : ''}</li>`).join('') || '<li class="muted">Ismétlés</li>'}</ul>`}</div>`; }).join('')}
  <h2>A szóbelire</h2><p>Az írásbeli után a <a href="#/szobeli">kidolgozott szóbeli tételekkel</a> és a felelet-gyakorló móddal készülj (középszintű szóbeli: ${esc(D.vizsga.szobeli_kozep.cimke)}).</p>`;
  $$('[data-min]', main).forEach(b => b.onclick = () => { save('settings', Object.assign({}, S.settings, { dailyMin: +b.dataset.min })); render(); });
  $$('[data-mode]', main).forEach(b => b.onclick = () => { save('plan', Object.assign({}, S.plan, { mode: b.dataset.mode })); render(); });
}

/* ============ Keresés ============ */
let searchIndex = null;
function buildIndex() {
  const idx = [];
  D.tematika.temakorok.forEach(k => idx.push({ t: 'Témakör', tkid: k.id, title: k.sorszam + '. ' + k.cim, href: `#/tananyag/tema/${k.id}`, text: [tkYears(k.id), LESSONS.filter(l => l.temakor === k.id).map(l => l.cim).join(' ')].join(' ') }));
  LESSONS.forEach(l => idx.push({ t: 'Lecke', lid: l.id, title: l.cim, href: `#/tananyag/${l.id}`, text: [l.rovid, l.jellemzes, (l.fogalmak || []).map(f => f.nev + ' ' + f.def).join(' '), (l.szemelyek || []).map(p => p.nev).join(' '), (l.evszamok || []).map(e => e.ev + ' ' + e.esemeny).join(' '), (l.osszefoglalas || []).join(' '), (l.reszletek || []).map(g => g.cim + ' ' + (g.pontok || []).join(' ')).join(' ').replace(/\*/g, '')].join(' ') }));
  (D.fogalomtar || []).forEach(f => idx.push({ t: 'Fogalom', title: f.nev, href: `#/fogalomtar?q=${encodeURIComponent(f.nev)}`, text: f.def }));
  (D.szemelyek || []).forEach(p => idx.push({ t: 'Személy', title: p.nev, href: `#/szemelyek?q=${encodeURIComponent(p.nev)}`, text: (p.evek || '') + ' ' + p.szerep }));
  (D.idovonal || []).forEach(e => idx.push({ t: 'Évszám', title: `${e.cimke} – ${e.cim}`, href: e.lecke && L[e.lecke] ? `#/tananyag/${e.lecke}/fogalmak` : '#/idovonal', text: '' }));
  TASKS.forEach(t => idx.push({ t: 'Hivatalos feladat', title: `${t.idoszak} ${t.sorszam}. – ${t.cim || ''}`, href: `#/erettsegi/${t.id}`, text: t.kereso || '' }));
  ((D.szobeli || {}).tetelek || []).forEach(s => idx.push({ t: 'Szóbeli', title: (s.sorszam ? s.sorszam + ' · ' : '') + s.cim, href: `#/szobeli/${s.id}`, text: [...(s.vazlat || []), ...(s.kidolgozas || []).map(k => k.szoveg), ...((s.szereplok || {}).p || []).map(x => x[1]), ...(((s.okokozat || {}).okok) || []).concat(((s.okokozat || {}).kov) || []).map(x => x[2])].join(' ') }));
  (D.terkepek || []).forEach(m => idx.push({ t: 'Térkép', title: m.cim, href: `#/terkepek/${m.id}`, text: (m.figyelj || []).join(' ') }));
  ((D.gyakorlas || {}).tipusok || []).forEach(g => idx.push({ t: 'Gyakorlás', title: g.cim, href: `#/gyakorlas/${g.id}`, text: g.rovid || '' }));
  idx.forEach(i => { i.text = String(i.text || '').replace(/==/g, ''); i.nt = norm(i.title); i.nx = norm(i.text); });
  return idx;
}
/* Keresés: ha a legjobb találat lecke vagy témakör, egy kártya közvetlen gombokkal a hozzá tartozó feladatokra */
function searchTopicCard(i) {
  if (!i || !(i.lid || i.tkid)) return '';
  if (i.lid) {
    const l = L[i.lid]; if (!l) return ''; const n = tasksForLesson(l.id), en = n.filter(t => t.resz === 'II').length;
    return `<div class="card topic-card"><div class="small muted">Lecke · ${esc(tkName(l.temakor))}</div><h2>${esc(l.cim)}</h2><div class="row"><a class="btn primary" href="#/tananyag/${l.id}">Lecke megnyitása</a>${n.length ? `<a class="btn" href="#/erettsegi?lecke=${l.id}&csop=tema">${n.length} érettségi feladat</a>` : ''}${en ? `<a class="btn" href="#/gyakorlas/esszeiro?lecke=${l.id}">${en} esszé</a>` : ''}<a class="btn ghost" href="#/tananyag/tema/${l.temakor}">A témakör oldala</a></div></div>`;
  }
  const k = TK[i.tkid]; if (!k) return ''; const n = tasksForTk(k.id), en = n.filter(t => t.resz === 'II').length;
  return `<div class="card topic-card"><div class="small muted">Témakör · ${LESSONS.filter(l => l.temakor === k.id).length} lecke</div><h2>${esc(k.sorszam + '. ' + k.cim)}</h2><div class="row"><a class="btn primary" href="#/tananyag/tema/${k.id}">Témakör megnyitása</a><a class="btn" href="#/erettsegi?temakor=${k.id}&csop=tema">${n.length} érettségi feladat</a>${en ? `<a class="btn" href="#/gyakorlas/esszeiro?temakor=${k.id}">${en} esszé</a>` : ''}</div></div>`;
}
function viewKereses(main, parts, query) {
  requireData(['feladatok', 'szobeli']);   /* a keresőindex a feladatok és tételek teljes szövegét is tartalmazza */
  setTitle('Keresés');
  const q0 = query.get('q') || '';
  const TYPES = ['Témakör', 'Lecke', 'Fogalom', 'Személy', 'Évszám', 'Hivatalos feladat', 'Szóbeli', 'Térkép', 'Gyakorlás']; let ftype = query.get('t') || '';
  main.innerHTML = `<h1>Keresés</h1><form id="sf" role="search"><label class="field">Keresett szó (ékezet nélkül is működik)<input type="search" name="q" id="sq" autocomplete="off" placeholder="pl. aranybulla, tatarjaras, 1848"></label></form>
  <div class="row chips-f" role="group" aria-label="Találatok típusa"><button type="button" class="btn small" data-t="" aria-pressed="${!ftype}">Mind</button>${TYPES.map(t => `<button type="button" class="btn small" data-t="${t}" aria-pressed="${ftype === t}">${t}</button>`).join('')}</div>
  <p id="sc" class="muted" aria-live="polite"></p><div id="sr"></div>`;
  $$('.chips-f [data-t]', main).forEach(b => b.onclick = () => { ftype = b.dataset.t; $$('.chips-f [data-t]', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  const inp = $('#sq'); inp.value = q0; inp.focus();
  const draw = () => {
    if (!inp.isConnected) return;   // időzítő lefutott, miután az oldalt elhagyták
    const raw = inp.value.trim(); const terms = norm(raw).split(/\s+/).filter(Boolean);
    history.replaceState(null, '', '#/kereses' + (raw ? '?q=' + encodeURIComponent(raw) + (ftype ? '&t=' + encodeURIComponent(ftype) : '') : ''));
    if (!terms.length) { $('#sc').textContent = ''; $('#sr').innerHTML = ''; return; }
    searchIndex = searchIndex || buildIndex();
    const res = [];
    searchIndex.forEach(i => { if (ftype && i.t !== ftype) return; let sc = 0; for (const tm of terms) { const a = i.nt.includes(tm), b = i.nx.includes(tm); if (!a && !b) { sc = 0; break; } sc += a ? (i.nt.startsWith(tm) ? 6 : 4) : 1; } if (sc) res.push([sc, i]); });
    res.forEach(r => { if (r[1].t === 'Lecke') r[0] += 3; else if (r[1].t === 'Témakör') r[0] += 4; });
    res.sort((a, b) => b[0] - a[0]);
    $('#sc').textContent = `${res.length} találat`;
    const snip = (i) => { if (!i.text) return ''; const p = i.nx.indexOf(terms[0]); if (p < 0) return ''; const s = Math.max(0, p - 60); return '…' + esc(i.text.slice(s, s + 160).replace(/\*\*/g, '')) + '…'; };
    $('#sr').innerHTML = searchTopicCard(res[0] && res[0][1]) + res.slice(0, 80).map(([, i]) => `<div class="term"><span class="chip">${i.t}</span> <a href="${i.href}">${esc(i.title)}</a><br><span class="small muted">${snip(i)}</span></div>`).join('');
    if (!res.length) $('#sr').innerHTML = '<div class="notice">Nincs találat. Próbáld rövidebben (pl. csak a szótő: „jobbágy”), ékezet nélkül, vagy nézd meg a <a href="#/fogalomtar">Fogalomtárat</a>, a <a href="#/szemelyek">Személyeket</a> és az <a href="#/idovonal">Idővonalat</a>.</div>';
  };
  $('#sf').onsubmit = (e) => { e.preventDefault(); draw(); };
  let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(draw, 150); };
  draw();
}

/* ============ Indítás ============ */
/* Nyomtatás: a becsukott lenyíló részek is kerüljenek papírra */
window.addEventListener('beforeprint', () => { $$('main details:not([open])').forEach(d => { d.setAttribute('open', ''); d.setAttribute('data-po', ''); }); });
window.addEventListener('afterprint', () => { $$('main details[data-po]').forEach(d => { d.removeAttribute('open'); d.removeAttribute('data-po'); }); });
function openDrawer() { const d = $('#drawer'); d.classList.add('open'); $('#menu-btn').setAttribute('aria-expanded', 'true'); const f = $('a', d); if (f) f.focus(); }
function closeDrawer() { const d = $('#drawer'); if (!d.classList.contains('open')) return; d.classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); }
$('#menu-btn').onclick = openDrawer;
if ($('#tab-more')) $('#tab-more').onclick = openDrawer;
$('#drawer .scrim').onclick = () => { closeDrawer(); $('#menu-btn').focus(); };
$('.skip').onclick = (e) => { e.preventDefault(); $('#main').focus(); };
$('#drawer-close').onclick = () => { closeDrawer(); $('#menu-btn').focus(); };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#drawer').classList.contains('open')) { closeDrawer(); $('#menu-btn').focus(); }
  if (e.key === 'Tab' && $('#drawer').classList.contains('open')) {   // fókuszcsapda a mobil menüben
    const f = $$('a[href], button:not([disabled])', $('#drawer .panel')).filter(x => x.offsetParent !== null);
    if (f.length) { const first = f[0], last = f[f.length - 1], ae = document.activeElement;
      if (!$('#drawer .panel').contains(ae)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && ae === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && ae === last) { e.preventDefault(); first.focus(); } }
  }
});
$('#theme-btn').onclick = () => { const order = ['auto', 'light', 'dark']; const cur = S.settings.theme || 'auto'; save('settings', Object.assign({}, S.settings, { theme: order[(order.indexOf(cur) + 1) % 3] })); applyTheme(); toast($('#theme-btn').title); };
$('#v-close').onclick = () => $('#viewer').close();
$('#drawer-nav').innerHTML = $('#side-nav').innerHTML;
/* a másik tantárgyban választott téma itt is érvényes */
(() => { let sh = null; try { sh = localStorage.getItem(THEME_KEY); } catch (e) {} if (['auto', 'light', 'dark'].includes(sh) && sh !== (S.settings.theme || 'auto')) save('settings', Object.assign({}, S.settings, { theme: sh })); })();
applyTheme(); showStorageBanner();
window.addEventListener('hashchange', () => { if (location.hash && !location.hash.startsWith('#/')) return; render(); });
/* másik fül (pl. a közös Ismétlés) írt: újraolvasás, hogy a következő mentés ne írja felül; az áttekintő oldalak frissülnek */
ERS.sync.watch([PREFIX], () => {
  KEYS.forEach(k => { S[k] = load(k); });
  const name = parseHash().parts[0] || '', ae = document.activeElement;
  const typing = ae && (ae.tagName === 'TEXTAREA' || (ae.tagName === 'INPUT' && ae.type !== 'checkbox' && ae.type !== 'radio'));
  if (!typing && !KSESSION && ['', 'haladas', 'terv'].includes(name) || (name === 'gyakorlas' && parseHash().parts[1] === 'kartyak' && !KSESSION && !typing)) render();
});
ERS.setExam('t', ERS.exams.t || D.vizsga.irasbeli.datum);
render();
ERS.backup.reminder();
window.__app = { D, S, KEYS, validateImport };
} /* boot */
})();
