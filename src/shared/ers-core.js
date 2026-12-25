/* ERS – a három tantárgyi oldal (magyar, történelem, matek) és a közös kezdőoldal közös kódja.
   Egyetlen forrás: magyar-erettsegi-kozepszint/shared/ers-core.js. A töri tároló src/shared/ mappájában ennek pontos másolata van;
   a scripts/build-combined.mjs leáll, ha a kettő eltér. A közös oldalon mindhárom tantárgy ugyanazt az egy fájlt tölti be.
   Részei:
     ERS.util     – dátum, escape, localStorage, letöltés, ellenőrzőösszeg
     ERS.data     – adatdarabok lusta betöltése (a build data/<darab>.<hash>.json fájlokat ír; az egyfájlos változatban beágyazva)
     ERS.subjects – a három tantárgy tárolási formátuma (haladás röviden, megoldott hivatalos feladatok)
     ERS.sync     – másik fülben történt változás figyelése
     ERS.profile  – közös beállítások (melyik tantárgyak, napi idő)
     ERS.backup   – mentőfájl, emlékeztető, visszatöltés ütközéskezeléssel
     ERS.migrate  – tárolt haladás verziózott átalakítása (pl. átnevezett leckerészek), előtte biztonsági másolattal
     ERS.ui       – párbeszédablak, értesítés
     ERS.shell    – közös keret: fejléc, tárgyváltó, alsó sáv, beállítások
     ERS.view     – oldalrészek: képes nyitó, csempék, időválasztó, sávdiagram, témakör-lista, osztott lap, képaláírások
     ERS.film     – a leckék közös részei: képsáv, kiemelt mondat, táblázat, fejből tudandó doboz, felidézés
     ERS.chapters – fejezetenkénti leckenézet „Tovább” gombbal
     ERS.filter – kereshető, szűrhető, összecsukható referencialisták (fogalomtár, követelmények)
     ERS.ladder   – lépcsőzetes segítség (feladatértelmezés → támpont → részlépések → teljes megoldás)
     ERS.onboard  – első használatkori eligazítás
   Nem ES-modul, hogy file:// alatt (egyfájlos offline változat) is fusson. */
(function (root) {
  'use strict';
  if (root.ERS && root.ERS.v) return;
  var ERS = { v: 1 };

  /* ================= util ================= */
  var U = ERS.util = {};
  U.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  U.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  U.dayStr = function (d) { d = d || new Date(); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); };
  U.parseDay = function (s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; };
  U.isDay = function (s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); };
  /* tetszőleges esedékesség (ms vagy 'ÉÉÉÉ-HH-NN') → nap */
  U.toDay = function (x) { if (U.isDay(x)) return x; var n = Number(x); return isFinite(n) && n > 0 ? U.dayStr(new Date(n)) : null; };
  U.addDays = function (day, n) { var d = U.parseDay(day); d.setDate(d.getDate() + n); return U.dayStr(d); };
  U.diffDays = function (a, b) { var x = U.parseDay(a), y = U.parseDay(b); return x && y ? Math.round((x - y) / 864e5) : null; };
  U.today = function () { return U.dayStr(new Date()); };
  U.lsGet = function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } };
  U.lsSet = function (k, v) { try { root.localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  U.lsDel = function (k) { try { root.localStorage.removeItem(k); } catch (e) { /* nincs tárolás */ } };
  U.lsKeys = function () { var out = []; try { for (var i = 0; i < root.localStorage.length; i++) out.push(root.localStorage.key(i)); } catch (e) { /* nincs tárolás */ } return out; };
  U.json = function (k, def) { var r = U.lsGet(k); if (r == null) return def; try { var v = JSON.parse(r); return v == null ? def : v; } catch (e) { return def; } };
  /* kereséshez: kisbetű, ékezet nélkül, egyszerű szóközökkel */
  U.norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
  U.isObj = function (o) { return !!o && typeof o === 'object' && !Array.isArray(o); };
  U.huDate = function (ms) { var d = new Date(ms); return isNaN(d) ? '' : d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }) + ' ' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); };
  U.ago = function (ms) {
    var d = Math.floor((Date.now() - ms) / 864e5);
    if (!(ms > 0)) return 'soha'; if (d <= 0) return 'ma'; if (d === 1) return 'tegnap'; if (d < 30) return d + ' napja'; return U.huDate(ms).split(' ').slice(0, 3).join(' ');
  };
  U.kb = function (n) { return n < 1024 ? n + ' bájt' : (n / 1024).toLocaleString('hu-HU', { maximumFractionDigits: 0 }) + ' KB'; };
  /* FNV-1a (32 bit): minden környezetben működik, a sérült/csonka fájlt jelzi */
  U.fnv = function (s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  U.sha256 = function (s) {
    var c = root.crypto && root.crypto.subtle; if (!c || typeof TextEncoder === 'undefined') return Promise.resolve(null);
    return c.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }).catch(function () { return null; });
  };
  /* letöltés: a claude.ai előnézetben a downloads képesség, máshol egy ideiglenes link */
  U.download = function (name, data, type) {
    type = type || 'application/json';
    var viaClaude = root.claude && typeof root.claude.use === 'function' ? Promise.resolve(root.claude.use('downloads')).catch(function () { return null; }) : Promise.resolve(null);
    return viaClaude.then(function (dl) {
      if (dl && typeof dl.save === 'function') return Promise.resolve(dl.save({ filename: name, data: data })).then(function () { return true; });
      var blob = data instanceof Blob ? data : new Blob([data], { type: type });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      return true;
    });
  };
  U.readFile = function (file, max) {
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error('Nincs kiválasztott fájl.'));
      if (file.size > (max || 5e6)) return rej(new Error('A fájl túl nagy (' + U.kb(file.size) + ').'));
      var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = function () { rej(new Error('A fájl nem olvasható.')); }; r.readAsText(file);
    });
  };

  /* ================= data: adatdarabok lusta betöltése ================= */
  /* A lap egy kis jegyzéket kap (<script type="application/json" id="app-chunks">{"név":"data/név.hash.json",…}</script>).
     Az egyfájlos változatban a darabok <script type="application/json" id="chunk-<név>"> elemekben vannak. */
  ERS.data = (function () {
    var urls = {}, loaded = {}, pending = {}, merge = null;
    function init(onChunk) {
      merge = onChunk;
      var m = document.getElementById('app-chunks');
      if (m) { try { urls = JSON.parse(m.textContent) || {}; } catch (e) { urls = {}; } }
    }
    function fromPage(name) {
      var el = document.getElementById('chunk-' + name);
      if (!el) return undefined;
      var v = JSON.parse(el.textContent); el.remove(); return v;
    }
    function load(name) {
      if (loaded[name]) return Promise.resolve();
      if (pending[name]) return pending[name];
      var inl = fromPage(name);
      if (inl !== undefined) { merge(name, inl); loaded[name] = true; return Promise.resolve(); }
      if (!urls[name]) return Promise.reject(new Error('Ismeretlen adatrész: ' + name));
      pending[name] = fetch(urls[name], { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (obj) { merge(name, obj); loaded[name] = true; delete pending[name]; }, function (e) { delete pending[name]; throw e; });
      return pending[name];
    }
    return {
      init: init,
      need: function (names) { return Promise.all((names || []).map(load)); },
      has: function (name) { return !!loaded[name]; },
      ready: function (names) { return (names || []).every(function (n) { return loaded[n]; }); },
      urls: function () { return urls; }
    };
  })();

  /* ================= subjects: a tantárgyak tárolása ================= */
  var SUBJ = ERS.subjects = {
    t: { id: 't', slug: 'tori', name: 'Történelem', short: 'Töri', prefixes: ['tortkozep.v1.'] },
    m: { id: 'm', slug: 'magyar', name: 'Magyar nyelv és irodalom', short: 'Magyar', prefixes: ['mner1:'] },
    e: { id: 'e', slug: 'matek', name: 'Matematika (emelt szint)', short: 'Matek', prefixes: ['emm.'] }
  };
  ERS.SUBJECT_IDS = ['m', 't', 'e'];
  ERS.SHARED_PREFIX = 'erettsegi:';
  /* A régi kártyás ismétlés állapota (tortkozep.v1.leitner, mner1:state.cards, emm.cards) a tárolóban és a mentésben
     megmarad, de a felület már nem használja: az Ismétlés témakörönként hivatalos feladatokat gyűjt PDF-be. */
  /* haladás röviden (mentés-összevetéshez és a közös kezdőoldalhoz) – map: { kulcs: nyers érték } vagy null (= localStorage) */
  SUBJ.t.summary = function (map) {
    var ls = parseIn(map, 'tortkozep.v1.lessons', {}), done = 0, started = 0;
    Object.keys(U.isObj(ls) ? ls : {}).forEach(function (k) { var v = ls[k]; if (!U.isObj(v)) return; var n = Array.isArray(v.steps) ? v.steps.length : 0; if (n >= 7) done++; else if (n || (Array.isArray(v.ch) && v.ch.length)) started++; });
    return { done: done, started: started, tasks: Object.keys(SUBJ.t.triedTasks(map)).length };
  };
  SUBJ.m.summary = function (map) {
    var s = parseIn(map, 'mner1:state', {}), ls = U.isObj(s) && U.isObj(s.lessons) ? s.lessons : {}, done = 0, started = 0;
    Object.keys(ls).forEach(function (k) { var v = ls[k]; if (!U.isObj(v)) return; if (v.done) done++; else if ((v.steps || []).length || v.st) started++; });
    return { done: done, started: started, tasks: Object.keys(SUBJ.m.triedTasks(map)).length };
  };
  SUBJ.e.summary = function (map) {
    var st = parseIn(map, 'emm.status', {}), done = 0, started = 0;
    Object.keys(U.isObj(st) ? st : {}).forEach(function (k) { var v = +st[k] || 0; if (v >= 3) done++; else if (v >= 1) started++;  /* 3 = „Tudom” (a matek Haladás oldalán is ez a kész) */ });
    return { done: done, started: started, tasks: Object.keys(SUBJ.e.triedTasks(map)).length };
  };
  /* hivatalos feladatok: amelyikhez a diák már jelölt eredményt (a közös Ismétlés „csak még meg nem oldott” szűrője) */
  SUBJ.t.triedTasks = function (map) { var o = parseIn(map, 'tortkozep.v1.official', {}), out = {}; Object.keys(U.isObj(o) ? o : {}).forEach(function (k) { if (U.isObj(o[k]) && (o[k].status || o[k].score != null)) out[k] = 1; }); return out; };
  SUBJ.m.triedTasks = function (map) { var s = parseIn(map, 'mner1:state', {}), o = U.isObj(s) && U.isObj(s.official) ? s.official : {}, out = {}; Object.keys(o).forEach(function (k) { if (o[k] === 'ok' || o[k] === 'fail') out[k] = 1; }); return out; };
  /* matek: részfeladatonként tárolja (pl. „24maj-3b”); a feladat („24maj-3”) akkor számít, ha bármelyik részét jelölte */
  SUBJ.e.triedTasks = function (map) { var o = parseIn(map, 'emm.xprob', {}), out = {}; Object.keys(U.isObj(o) ? o : {}).forEach(function (k) { var m = /^(.+-\d+)[a-z]$/.exec(k); if (m && (o[k] === 'ok' || o[k] === 'bad')) out[m[1]] = 1; }); return out; };
  function parseIn(map, key, def) {
    var raw = map ? map[key] : U.lsGet(key);
    if (raw == null) return def;
    try { var v = JSON.parse(raw); return v == null ? def : v; } catch (e) { return def; }
  }
  /* a tantárgy adatainak utolsó módosítása (a mentés-emlékeztetőhöz és az ütközésjelzéshez) */
  ERS.touch = function (subj) { U.lsSet(ERS.SHARED_PREFIX + 'mod:' + subj, String(Date.now())); return true; };
  ERS.lastMod = function (subj, map) { var raw = map ? map[ERS.SHARED_PREFIX + 'mod:' + subj] : U.lsGet(ERS.SHARED_PREFIX + 'mod:' + subj); return Number(raw) || 0; };
  /* vizsgadátumok: a közös oldalon a build adja át (window.__SITE__.exams), önállóan az oldal maga állítja be */
  ERS.exams = {};
  (function () { var s = root.__SITE__; if (s && U.isObj(s.exams)) Object.keys(s.exams).forEach(function (k) { if (U.isDay(s.exams[k])) ERS.exams[k] = s.exams[k]; }); })();
  ERS.setExam = function (subj, day) { if (U.isDay(day)) ERS.exams[subj] = day; };

  /* ================= sync: másik fülben (pl. egy másik tantárgy oldalán) történt változás ================= */
  ERS.sync = {
    watch: function (prefixes, cb) {
      root.addEventListener('storage', function (e) {
        if (!e.key || e.storageArea !== root.localStorage) return;
        for (var i = 0; i < prefixes.length; i++) if (e.key.indexOf(prefixes[i]) === 0) { cb(e.key); return; }
      });
    }
  };

  /* ================= profile: közös beállítások ================= */
  ERS.profile = {
    KEY: ERS.SHARED_PREFIX + 'profile',
    get: function () {
      var p = U.json(this.KEY, null); if (!U.isObj(p)) return null;
      var subjects = Array.isArray(p.subjects) ? p.subjects.filter(function (s) { return SUBJ[s]; }) : [];
      return {
        subjects: subjects.length ? subjects : ERS.SUBJECT_IDS.slice(),
        dailyMin: p.dailyMin >= 10 && p.dailyMin <= 600 ? Math.round(p.dailyMin) : 60,
        days: p.days >= 1 && p.days <= 7 ? Math.round(p.days) : 5,
        review: Array.isArray(p.review) ? p.review.filter(function (s) { return SUBJ[s]; }) : null,
        onboarded: Number(p.onboarded) || 0,
        split: U.isObj(p.split) ? p.split : null
      };
    },
    set: function (patch) { var cur = U.json(this.KEY, {}); if (!U.isObj(cur)) cur = {}; Object.keys(patch).forEach(function (k) { cur[k] = patch[k]; }); U.lsSet(this.KEY, JSON.stringify(cur)); return this.get(); }
  };

  /* ================= ui: párbeszédablak, értesítés ================= */
  ERS.ui = (function () {
    var live;
    function say(msg) {
      if (!live) { live = document.createElement('div'); live.className = 'ers-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); document.body.appendChild(live); }
      live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30);
    }
    /* o: { title, body (HTML), actions: [{ label, value, kind: 'primary'|'ghost'|'bad' }], onOpen(dlg), beforeClose(dlg, value) } → Promise<value|null>
       beforeClose: gombnyomáskor, a bezárás előtt fut – itt olvasható ki az ablak űrlapjának állapota */
    function dialog(o) {
      return new Promise(function (resolve) {
        var opener = document.activeElement, d = document.createElement('dialog');
        d.className = 'ers-dlg'; d.setAttribute('aria-labelledby', 'ers-dlg-t');
        d.innerHTML = '<form method="dialog" class="ers-dlg-in"><h2 id="ers-dlg-t">' + U.esc(o.title) + '</h2><div class="ers-dlg-b">' + (o.body || '') + '</div><div class="ers-dlg-a">' +
          (o.actions || [{ label: 'Rendben', value: 'ok', kind: 'primary' }]).map(function (a) { return '<button type="button" class="ers-btn ' + (a.kind || '') + '" value="' + U.esc(a.value) + '">' + U.esc(a.label) + '</button>'; }).join('') + '</div></form>';
        document.body.appendChild(d);
        var done = false, finish = function (v) { if (done) return; done = true; try { d.close(); } catch (e) { /* már zárva */ } d.remove(); if (opener && opener.focus) opener.focus({ preventScroll: true }); resolve(v); };
        d.addEventListener('close', function () { finish(d.returnValue || null); });
        d.addEventListener('cancel', function () { d.returnValue = ''; });
        /* a gombok maguk zárnak: az appok globális submit-kezelője (preventDefault) így nem akaszthatja meg az ablakot */
        d.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); });
        [].forEach.call(d.querySelectorAll('.ers-dlg-a .ers-btn'), function (b) {
          b.addEventListener('click', function () { if (o.beforeClose) { try { o.beforeClose(d, b.value); } catch (e) { /* a bezárás ettől még megtörténik */ } } d.returnValue = b.value; if (typeof d.close === 'function' && d.open) d.close(b.value); else finish(b.value); });
        });
        if (o.onOpen) o.onOpen(d);
        if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
        var first = d.querySelector('[autofocus]') || d.querySelector('.ers-dlg-a .ers-btn.ghost') || d.querySelector('.ers-dlg-a .ers-btn');
        if (first) first.focus();
      });
    }
    return { dialog: dialog, say: say };
  })();

  /* ================= migrate: a tárolt haladás verziózott átalakítása =================
     Ha egy átalakítás a tárolt adat jelentését érinti (átnevezett leckerész, lépésszám), itt kell regisztrálni, nem az appban.
     ERS.migrate.register(subj, v, name, fn(io))  – v: egész, növekvő; fn megkapja: io.get(kulcs) / io.set(kulcs, érték) / io.del / io.keys()
     ERS.migrate.run(subj)  – az app indulásakor, az állapot betöltése ELŐTT; a még le nem futott lépéseket sorban futtatja.
     Az első lépés előtt a tantárgy minden kulcsáról egyszeri másolat készül (erettsegi:premigrate:<subj>:<v>); hibánál a lépés
     írásai visszaállnak, a verzió nem nő, és a többi lépés sem fut le. A verzió: erettsegi:schema:<subj>. */
  ERS.migrate = (function () {
    var REG = { m: [], t: [], e: [] };
    function vkey(s) { return ERS.SHARED_PREFIX + 'schema:' + s; }
    function own(s, k) { return (SUBJ[s] ? SUBJ[s].prefixes : []).some(function (p) { return k.indexOf(p) === 0; }); }
    function keys(s) { var out = []; try { for (var i = 0; i < root.localStorage.length; i++) { var k = root.localStorage.key(i); if (own(s, k)) out.push(k); } } catch (e) { /* nincs tárolás */ } return out.sort(); }
    function version(s) { var v = Number(U.lsGet(vkey(s))); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
    return {
      register: function (s, v, name, fn) {
        if (!REG[s] || !(v >= 1) || typeof fn !== 'function') throw new Error('ERS.migrate.register: hibás paraméter');
        if (REG[s].some(function (m) { return m.v === v; })) throw new Error('ERS.migrate.register: ' + s + ' ' + v + ' már létezik');
        REG[s].push({ v: v, name: name || '', fn: fn }); REG[s].sort(function (a, b) { return a.v - b.v; });
      },
      latest: function (s) { var l = REG[s] || []; return l.length ? l[l.length - 1].v : 0; },
      version: version,
      list: function (s) { return (REG[s] || []).map(function (m) { return { v: m.v, name: m.name }; }); },
      run: function (s) {
        var cur = version(s), todo = (REG[s] || []).filter(function (m) { return m.v > cur; }), res = { from: cur, to: cur, ran: [], error: null };
        if (!todo.length) return res;
        var snapKey = ERS.SHARED_PREFIX + 'premigrate:' + s + ':' + cur;
        if (U.lsGet(snapKey) == null) {
          var snap = {}; keys(s).forEach(function (k) { snap[k] = U.lsGet(k); });
          if (!U.lsSet(snapKey, JSON.stringify({ at: Date.now(), from: cur, keys: snap }))) { res.error = 'nincs hely a biztonsági másolatnak'; return res; }
        }
        for (var i = 0; i < todo.length; i++) {
          var m = todo[i], undo = {};
          var io = {
            keys: function () { return keys(s); },
            get: function (k) { var v = U.lsGet(k); if (v == null) return null; try { return JSON.parse(v); } catch (e) { return v; } },
            set: function (k, v) { if (!own(s, k)) throw new Error('idegen kulcs: ' + k); if (!(k in undo)) undo[k] = U.lsGet(k); if (!U.lsSet(k, typeof v === 'string' ? v : JSON.stringify(v))) throw new Error('nem írható: ' + k); },
            del: function (k) { if (!own(s, k)) throw new Error('idegen kulcs: ' + k); if (!(k in undo)) undo[k] = U.lsGet(k); U.lsDel(k); }
          };
          try { m.fn(io); }
          catch (e) {
            Object.keys(undo).forEach(function (k) { if (undo[k] == null) U.lsDel(k); else U.lsSet(k, undo[k]); });
            res.error = s + ' ' + m.v + ' (' + m.name + '): ' + (e && e.message || e); try { console.warn('ERS.migrate', res.error); } catch (x) { /* */ }
            return res;
          }
          U.lsSet(vkey(s), String(m.v)); res.to = m.v; res.ran.push(m.v);
        }
        return res;
      }
    };
  })();

  /* ================= shell: fejléc, tárgyváltó, alsó sáv, beállítások (DESIGN.md v9, Keret) =================
     Mindhárom tantárgy ugyanazt a keretet kapja. A négy fő menüpont: Ma (#/), Tananyag, Gyakorlás, Haladás.
     ERS.shell.mount({ subj, home, subjects:[{k,short,href}], onSearch(), getTheme(), setTheme(t), extraSettings:[{label,href}] })
     ERS.shell.update(primary)  – primary: '' | 'tananyag' | 'gyakorlas' | 'haladas' | null */
  ERS.shell = (function () {
    var PRIM = [['', 'Ma'], ['tananyag', 'Tananyag'], ['gyakorlas', 'Gyakorlás'], ['haladas', 'Haladás']];
    var IC = {
      search: '<circle cx="11" cy="11" r="6.25"/><path d="M19.5 19.5l-3.9-3.9"/>',
      sliders: '<path d="M4.5 8h8.5M17.5 8h2M4.5 16h2M11 16h8.5"/><circle cx="15.25" cy="8" r="2.25"/><circle cx="8.75" cy="16" r="2.25"/>',
      down: '<path d="M7 10l5 5 5-5"/>'
    };
    function ic(k, cls) { return '<svg class="ers-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }
    var cfg = null, cur = null;
    function subjHref(s, prim) { var base = String(s.href || '').split('#')[0]; return base + '#/' + (prim == null ? '' : prim); }
    function mount(o) {
      cfg = o || {};
      var hd = document.getElementById('ers-hd'), bb = document.getElementById('ers-bb');
      if (!hd) return;
      var subs = (cfg.subjects || []).filter(function (s) { return s && SUBJ[s.k]; });
      var me = SUBJ[cfg.subj] || { short: '' };
      /* tárgyváltó: tárgyszínű pont, név, lefelé nyíl; lenyílik a három tárgy és „Minden tantárgy” (DESIGN.md, Keret) */
      var seg = subs.length > 1 ? '<div class="ers-subj-m"><button type="button" class="ers-subj-b" aria-haspopup="true" aria-expanded="false" aria-controls="ers-subj-l">' + U.esc(me.short) + ic('down', 'ers-i-s') + '<span class="ers-sr"> – tantárgyváltás</span></button><div class="ers-subj-l" id="ers-subj-l" hidden>' +
        subs.map(function (s) { return '<a data-k="' + U.esc(s.k) + '" href="' + U.esc(subjHref(s, '')) + '"' + (s.k === cfg.subj ? ' aria-current="true"' : '') + '>' + U.esc(SUBJ[s.k].name) + '</a>'; }).join('') + (cfg.home ? '<a href="' + U.esc(cfg.home) + '">Minden tantárgy</a>' : '') + '</div></div>'
        : '<div class="ers-subj-m"><span class="ers-subj-b">' + U.esc(me.short) + '</span></div>';
      hd.innerHTML = '<div class="ers-hd-in"><a class="ers-brand" href="' + U.esc(cfg.home || '#/') + '" aria-label="érettségi – ' + (cfg.home ? 'minden tantárgy' : 'kezdőlap') + '">érettségi</a>' + seg +
        '<nav class="ers-prim" aria-label="Fő menü">' + PRIM.map(function (p) { return '<a data-p="' + p[0] + '" href="#/' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
        '<button type="button" class="ers-search" data-ers="search"' + (cfg.subj === 'm' ? ' aria-haspopup="dialog"' : '') + ' aria-label="Keresés">' + ic('search') + '<span>Keresés</span></button>' +
        '<button type="button" class="ers-icon" data-ers="settings" aria-haspopup="dialog" aria-label="Beállítások">' + ic('sliders') + '</button></div>';
      if (bb) bb.innerHTML = PRIM.map(function (p) { return '<a data-p="' + p[0] + '" href="#/' + p[0] + '">' + p[1] + '</a>'; }).join('');
      hd.addEventListener('click', function (e) {
        var t = e.target.closest('[data-ers],.ers-subj-b'); if (!t) return;
        if (t.classList.contains('ers-subj-b')) { toggleSubj(); return; }
        if (t.getAttribute('data-ers') === 'search' && cfg.onSearch) cfg.onSearch();
        if (t.getAttribute('data-ers') === 'settings') settings();
      });
      document.addEventListener('click', function (e) { var m = hd.querySelector('.ers-subj-m'); if (m && !m.contains(e.target)) toggleSubj(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var b = hd.querySelector('.ers-subj-b'); if (b && b.getAttribute('aria-expanded') === 'true') { toggleSubj(false); b.focus(); } } });
      hd.addEventListener('focusout', function (e) { var m = hd.querySelector('.ers-subj-m'), l = hd.querySelector('.ers-subj-l'); if (m && l && !l.hidden && e.relatedTarget && !m.contains(e.relatedTarget)) toggleSubj(false); });
      update(cur);
    }
    function toggleSubj(on) {
      var hd = document.getElementById('ers-hd'), b = hd && hd.querySelector('.ers-subj-b'), l = hd && hd.querySelector('.ers-subj-l'); if (!b || !l) return;
      var open = on == null ? l.hidden : on; l.hidden = !open; b.setAttribute('aria-expanded', String(open));
      if (open) { var a = l.querySelector('[aria-current]') || l.querySelector('a'); if (a) a.focus(); }
    }
    function update(primary) {
      cur = primary;
      [].forEach.call(document.querySelectorAll('#ers-hd .ers-prim a, #ers-bb a'), function (a) { if (a.getAttribute('data-p') === primary) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      onHero();
      /* a tárgyváltó ugyanarra a fő oldalra visz a másik tárgyban; egyébként a tárgy Ma képernyőjére */
      var subs = (cfg && cfg.subjects) || [];
      [].forEach.call(document.querySelectorAll('#ers-hd [data-k]'), function (a) { var s = subs.filter(function (x) { return x.k === a.getAttribute('data-k'); })[0]; if (s) a.setAttribute('href', subjHref(s, primary == null ? '' : primary)); });
    }
    /* képpel kezdődő oldalon a fejléc átlátszó, amíg az oldal tetején vagy */
    var heroOn = false;
    function onHero() {
      var f = function () { var h = document.querySelector('.nb.eg-dk'); document.documentElement.classList.toggle('eg-ov', !!h && (window.scrollY || 0) < 40); };
      if (!heroOn) { heroOn = true; window.addEventListener('scroll', f, { passive: true }); }
      f(); if (window.requestAnimationFrame) requestAnimationFrame(f);
    }
    function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
    function setTheme(t) { if (cfg && cfg.setTheme) cfg.setTheme(t); }
    function settings() {
      var t = cfg.getTheme ? cfg.getTheme() : 'dark'; if (t === 'auto') t = 'dark';
      var opts = [['dark', 'Sötét'], ['light', 'Világos'], ['system', 'A rendszer szerint']];
      var links = (cfg.extraSettings || []).concat(cfg.home ? [{ label: 'Minden tantárgy', href: cfg.home }] : []);
      ERS.ui.dialog({
        title: 'Beállítások',
        body: '<fieldset class="ers-rs"><legend>Megjelenés</legend>' + opts.map(function (o) { return '<label><input type="radio" name="ers-theme" value="' + o[0] + '"' + (o[0] === t ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</fieldset>' +
          (links.length ? '<ul class="ers-set-l">' + links.map(function (l) { return '<li><a href="' + U.esc(l.href) + '">' + U.esc(l.label) + '</a></li>'; }).join('') + '</ul>' : ''),
        actions: [{ label: 'Kész', value: 'ok', kind: 'primary' }],
        onOpen: function (d) {
          [].forEach.call(d.querySelectorAll('input[name="ers-theme"]'), function (r) { r.addEventListener('change', function () { if (cfg.setTheme) cfg.setTheme(r.value); }); });
          [].forEach.call(d.querySelectorAll('.ers-set-l a'), function (a) { a.addEventListener('click', function () { try { d.close(); } catch (e) { /* már zárva */ } }); });
        }
      });
    }
    return { mount: mount, update: update, settings: settings, hero: onHero, dark: dark, setTheme: setTheme, PRIMARY: PRIM.map(function (p) { return p[0]; }) };
  })();

  /* ================= backup: mentőfájl és visszatöltés ================= */
  ERS.backup = (function () {
    var PREFIXES = ['tortkozep.v1.', 'mner1:', 'emm.', ERS.SHARED_PREFIX];
    var LAST = ERS.SHARED_PREFIX + 'lastbackup', SNOOZE = ERS.SHARED_PREFIX + 'backup-snooze', PRE = ERS.SHARED_PREFIX + 'pre-restore';
    /* nem mentjük: ideiglenes és biztonsági másolatok, tesztkulcsok */
    var SKIP = /(__test|\.hibas$|:backup-\d+$|^erettsegi:(pre-restore|backup-snooze|lastbackup|premigrate:.*)$)/;
    function want(k) { return !!k && !SKIP.test(k) && PREFIXES.some(function (p) { return k.indexOf(p) === 0; }); }
    function groupOf(k) { for (var s in SUBJ) if (SUBJ[s].prefixes.some(function (p) { return k.indexOf(p) === 0; })) return s; var m = /^erettsegi:(?:mod|schema):([mte])$/.exec(k); return m ? m[1] : 'shared'; }
    function canon(keys) { return JSON.stringify(Object.keys(keys).sort().map(function (k) { return [k, keys[k]]; })); }
    function collect() {
      var keys = {};
      U.lsKeys().forEach(function (k) { if (want(k)) { var v = U.lsGet(k); if (v != null) keys[k] = v; } });
      return keys;
    }
    function build(keys) {
      var c = canon(keys);
      return U.sha256(c).then(function (h) {
        return { app: 'erettsegi', kind: 'mentes', v: 1, created: new Date().toISOString(), keys: keys, fnv: U.fnv(c), sha256: h || undefined };
      });
    }
    function hasProgress(map) { return ERS.SUBJECT_IDS.some(function (s) { var x = SUBJ[s].summary(map); return x.done || x.started || x.tasks; }); }
    function save() {
      var keys = collect();
      return build(keys).then(function (o) {
        var txt = JSON.stringify(o), name = 'erettsegi-mentes-' + U.today() + '.json';
        return U.download(name, txt).then(function () { U.lsSet(LAST, String(Date.now())); U.lsDel(SNOOZE); try { document.dispatchEvent(new CustomEvent('ers:backup')); } catch (e) { /* a kezdőoldal ebből frissíti a „Legutóbb” feliratot */ } return { name: name, size: txt.length }; });
      });
    }
    /* beolvasás és ellenőrzés: { ok, file, error } */
    function parse(txt) {
      var o;
      if (txt.length > 5e6) return Promise.resolve({ ok: false, error: 'A fájl túl nagy.' });
      try { o = JSON.parse(txt); } catch (e) { return Promise.resolve({ ok: false, error: 'A fájl nem olvasható mentés (nem JSON).' }); }
      if (!U.isObj(o) || o.app !== 'erettsegi' || o.kind !== 'mentes') return Promise.resolve({ ok: false, error: 'Ez nem az érettségi oldal közös mentőfájlja. (A tantárgyi mentést a tantárgy Haladás oldalán töltheted vissza.)' });
      if (o.v !== 1) return Promise.resolve({ ok: false, error: 'A mentőfájl egy újabb változathoz készült; frissítsd az oldalt, és próbáld újra.' });
      if (!U.isObj(o.keys)) return Promise.resolve({ ok: false, error: 'A mentőfájl hiányos.' });
      var bad = Object.keys(o.keys).filter(function (k) { return !want(k) || typeof o.keys[k] !== 'string' || o.keys[k].length > 2e6; });
      if (bad.length) return Promise.resolve({ ok: false, error: 'A mentőfájl ismeretlen vagy hibás bejegyzést tartalmaz (' + bad.slice(0, 3).map(U.esc).join(', ') + ').' });
      var c = canon(o.keys);
      if (o.fnv !== U.fnv(c)) return Promise.resolve({ ok: false, error: 'A mentőfájl sérült vagy módosították (az ellenőrzőösszeg nem egyezik). A meglévő adataidhoz nem nyúltunk.' });
      return (o.sha256 ? U.sha256(c) : Promise.resolve(null)).then(function (h) {
        if (o.sha256 && h && h !== o.sha256) return { ok: false, error: 'A mentőfájl sérült (SHA-256 eltérés). A meglévő adataidhoz nem nyúltunk.' };
        return { ok: true, file: o };
      });
    }
    function rows(file) {
      var here = collect();
      var list = ERS.SUBJECT_IDS.map(function (s) {
        var a = SUBJ[s].summary(null), b = SUBJ[s].summary(file.keys), ma = ERS.lastMod(s), mb = ERS.lastMod(s, file.keys);
        var inFile = Object.keys(file.keys).some(function (k) { return groupOf(k) === s && k.indexOf(ERS.SHARED_PREFIX) !== 0; });
        var inHere = Object.keys(here).some(function (k) { return groupOf(k) === s && k.indexOf(ERS.SHARED_PREFIX) !== 0; });
        var ga = Object.keys(file.keys).filter(function (k) { return groupOf(k) === s && k.indexOf(ERS.SHARED_PREFIX) !== 0; }), gb = Object.keys(here).filter(function (k) { return groupOf(k) === s && k.indexOf(ERS.SHARED_PREFIX) !== 0; });
        var same = inFile && inHere && ga.length === gb.length && ga.every(function (k) { return here[k] === file.keys[k]; });
        return { id: s, name: SUBJ[s].name, here: a, file: b, modHere: ma, modFile: mb, inFile: inFile, inHere: inHere, same: same, pick: !inFile ? 'keep' : !inHere ? 'file' : same ? 'keep' : (mb >= ma ? 'file' : 'keep') };
      });
      return list;
    }
    function sumText(x, mod) { return x.done + ' kész lecke, ' + x.started + ' elkezdett, ' + x.tasks + ' megoldott hivatalos feladat' + (mod ? ', módosítva: ' + U.huDate(mod) : ''); }
    /* visszatöltés párbeszéddel: tantárgyanként választható, felülírás előtt biztonsági másolat */
    function restoreDialog(file) {
      var list = rows(file);
      var body = '<p>A mentés ideje: <b>' + U.esc(U.huDate(Date.parse(file.created))) + '</b>. Tantárgyanként válaszd ki, mi maradjon. ' +
        'Ahol a fájlból töltesz vissza, ott a mostani állapotról előbb biztonsági másolat készül, és később visszaállítható.</p>' +
        list.map(function (r) {
          var dis = !r.inFile ? ' disabled' : '';
          return '<fieldset class="ers-rs"><legend>' + U.esc(r.name) + (r.same ? ' <span class="ers-tag">azonos</span>' : (r.inFile && r.inHere && r.modFile && r.modHere && r.modFile < r.modHere ? ' <span class="ers-tag warn">itt újabb</span>' : '')) + '</legend>' +
            '<label><input type="radio" name="rs-' + r.id + '" value="keep"' + (r.pick === 'keep' ? ' checked' : '') + '> Megtartom a mostanit <span class="ers-sub">' + U.esc(r.inHere ? sumText(r.here, r.modHere) : 'nincs adat') + '</span></label>' +
            '<label><input type="radio" name="rs-' + r.id + '" value="file"' + (r.pick === 'file' ? ' checked' : '') + dis + '> Visszatöltöm a fájlból <span class="ers-sub">' + U.esc(r.inFile ? sumText(r.file, r.modFile) : 'a fájlban nincs ilyen adat') + '</span></label></fieldset>';
        }).join('') +
        '<fieldset class="ers-rs"><legend>Közös beállítások</legend><label><input type="checkbox" name="rs-shared" value="file"' + (Object.keys(file.keys).some(function (k) { return groupOf(k) === 'shared'; }) ? ' checked' : ' disabled') + '> A fájlból (tantárgyválasztás, napi idő, téma)</label></fieldset>';
      var choice = {};
      return ERS.ui.dialog({
        title: 'Visszatöltés mentőfájlból', body: body,
        actions: [{ label: 'Mégse', value: '', kind: 'ghost' }, { label: 'Visszatöltés', value: 'go', kind: 'primary' }],
        beforeClose: function (d) { (function () { list.forEach(function (r) { var x = d.querySelector('input[name="rs-' + r.id + '"]:checked'); choice[r.id] = x ? x.value : 'keep'; }); var sh = d.querySelector('input[name="rs-shared"]'); choice.shared = sh && sh.checked ? 'file' : 'keep'; })(); }
      }).then(function (v) {
        if (v !== 'go') return { done: false };
        var take = Object.keys(choice).filter(function (k) { return choice[k] === 'file'; });
        if (!take.length) return { done: false, msg: 'Nem választottál semmit a fájlból; minden maradt a régiben.' };
        return apply(file, take).then(function (r) { r.done = true; return r; });
      });
    }
    function apply(file, groups) {
      var cur = collect();
      return build(cur).then(function (safety) {
        var safeTxt = JSON.stringify(safety);
        if (!U.lsSet(PRE, safeTxt)) return { ok: false, msg: 'Nincs elég hely a böngészőben a biztonsági másolathoz, ezért nem töltöttünk vissza semmit. Előbb töltsd le a mostani állapotot mentőfájlként.' };
        var inG = function (k) { return groups.indexOf(groupOf(k)) >= 0; };
        Object.keys(cur).forEach(function (k) { if (inG(k)) U.lsDel(k); });
        var failed = 0;
        Object.keys(file.keys).forEach(function (k) { if (inG(k) && !U.lsSet(k, file.keys[k])) failed++; });
        if (failed) { /* részleges írás: vissza az egészet a biztonsági másolatból */
          Object.keys(cur).forEach(function (k) { U.lsSet(k, cur[k]); });
          return { ok: false, msg: 'A visszatöltés nem fért el a böngésző tárhelyén, ezért mindent visszaállítottunk az előző állapotra.' };
        }
        /* aki fájlból töltött vissza, annak van mentőfájlja: a „még nem mentettél” üzenet már nem igaz */
        var made = Date.parse(file.created) || 0; if (made > (Number(U.lsGet(LAST)) || 0) && made <= Date.now()) U.lsSet(LAST, String(made));
        return { ok: true, msg: 'Visszatöltve: ' + groups.map(function (g) { return g === 'shared' ? 'közös beállítások' : SUBJ[g].name; }).join(', ') + '. Az előző állapotról biztonsági másolat készült.' };
      });
    }
    function undo() {
      var raw = U.lsGet(PRE); if (!raw) return Promise.resolve({ ok: false, msg: 'Nincs visszaállítható előző állapot.' });
      return parse(raw).then(function (r) {
        if (!r.ok) return { ok: false, msg: r.error };
        var cur = collect(); Object.keys(cur).forEach(function (k) { U.lsDel(k); });
        Object.keys(r.file.keys).forEach(function (k) { U.lsSet(k, r.file.keys[k]); });
        U.lsDel(PRE);
        return { ok: true, msg: 'Visszaállítottuk a legutóbbi visszatöltés előtti állapotot.' };
      });
    }
    /* panel: mentés + visszatöltés (közös kezdőoldal és a tantárgyak Haladás oldala) */
    function panel(el, o) {
      o = o || {};
      var last = Number(U.lsGet(LAST)) || 0, pre = !!U.lsGet(PRE);
      el.innerHTML = '<div class="ers-bk"><p class="ers-bk-st">' + (last ? 'Legutóbbi mentés: <b>' + U.esc(U.huDate(last)) + '</b> (' + U.esc(U.ago(last)) + ').' : '<b>Még nem készült mentőfájl.</b> A haladásod csak ebben a böngészőben van meg: böngészőváltás vagy az adatok törlése után elveszne.') + '</p>' +
        '<p class="ers-sub">A mentőfájl mindhárom tantárgy haladását, a próbaérettségik eredményeit és a közös beállításokat tartalmazza. Bármelyik böngészőben visszatölthető, akár a kezdőoldalon, akár egy tantárgy Haladás oldalán.</p>' +
        '<div class="ers-row"><button type="button" class="ers-btn primary" data-bk="save">Mentőfájl letöltése</button>' +
        '<label class="ers-btn ghost ers-file">Visszatöltés fájlból…<input type="file" accept="application/json,.json" data-bk="file"></label>' +
        (pre ? '<button type="button" class="ers-btn ghost" data-bk="pre">Visszatöltés előtti állapot letöltése</button><button type="button" class="ers-btn ghost" data-bk="undo">Visszatöltés előtti állapot visszaállítása</button>' : '') + '</div>' +
        '<div class="ers-bk-msg" role="status" aria-live="polite"></div></div>';
      var msg = el.querySelector('.ers-bk-msg'), show = function (t, kind) { msg.innerHTML = '<p class="ers-note ' + (kind || '') + '">' + t + '</p>'; };
      try { var dm = sessionStorage.getItem('ers:bk-msg'); if (dm) { sessionStorage.removeItem('ers:bk-msg'); show(U.esc(dm), 'ok'); setTimeout(function () { msg.scrollIntoView({ block: 'center' }); }, 120); } } catch (e) { /* tárhely nélkül is működik */ }
      var later = function (t) { try { sessionStorage.setItem('ers:bk-msg', t); } catch (e) { /* tárhely nélkül is működik */ } setTimeout(function () { location.reload(); }, 900); };
      el.querySelector('[data-bk="save"]').onclick = function () {
        save().then(function (r) { show('Kész: <b>' + U.esc(r.name) + '</b> (' + U.kb(r.size) + '). Ha a letöltés nem indult el, engedélyezd a böngészőben. Tedd biztos helyre, pl. a felhőtárhelyedre.', 'ok'); refreshSt(); ERS.backup.hideReminder(); })
          .catch(function () { show('A mentés nem sikerült. Próbáld újra.', 'bad'); });
      };
      el.querySelector('[data-bk="file"]').onchange = function (e) {
        var f = e.target.files[0]; e.target.value = '';
        U.readFile(f).then(parse).then(function (r) {
          if (!r.ok) { show(U.esc(r.error), 'bad'); return; }
          return restoreDialog(r.file).then(function (res) {
            if (res.msg) show(U.esc(res.msg), res.ok === false ? 'bad' : 'ok');
            if (res.done && res.ok) { if (o.onRestore) o.onRestore(); else later(res.msg || 'A mentés visszatöltve.'); }
          });
        }).catch(function (er) { show(U.esc(er.message || 'A fájl nem olvasható.'), 'bad'); });
      };
      var pb = el.querySelector('[data-bk="pre"]'); if (pb) pb.onclick = function () { U.download('erettsegi-visszatoltes-elotti-' + U.today() + '.json', U.lsGet(PRE) || ''); };
      var ub = el.querySelector('[data-bk="undo"]'); if (ub) ub.onclick = function () {
        ERS.ui.dialog({ title: 'Előző állapot visszaállítása', body: '<p>A legutóbbi visszatöltés előtti állapot kerül vissza; a mostani adatok helyére lép. Biztosan folytatod?</p>', actions: [{ label: 'Mégse', value: '', kind: 'ghost' }, { label: 'Visszaállítás', value: 'go', kind: 'bad' }] })
          .then(function (v) { if (v !== 'go') return; return undo().then(function (r) { show(U.esc(r.msg), r.ok ? 'ok' : 'bad'); if (r.ok) later(r.msg); }); });
      };
      function refreshSt() { var l = Number(U.lsGet(LAST)) || 0; el.querySelector('.ers-bk-st').innerHTML = 'Legutóbbi mentés: <b>' + U.esc(U.huDate(l)) + '</b> (ma).'; }
    }
    /* emlékeztető: 7 nap után, ha azóta tanultál; „Később” 3 napra elhalasztja */
    function due() {
      if (!hasProgress(null)) return false;
      var last = Number(U.lsGet(LAST)) || 0, snooze = Number(U.lsGet(SNOOZE)) || 0, now = Date.now();
      var mod = Math.max.apply(null, ERS.SUBJECT_IDS.map(function (s) { return ERS.lastMod(s); }).concat([0]));
      if (snooze > now) return false;
      if (mod && mod <= last) return false;
      if (!last) { var first = Number(U.lsGet(ERS.SHARED_PREFIX + 'first-seen')) || 0; if (!first) { U.lsSet(ERS.SHARED_PREFIX + 'first-seen', String(now)); return false; } return now - first > 2 * 864e5; }
      return now - last > 7 * 864e5;
    }
    function reminder(o) {
      o = o || {};
      if (document.getElementById('ers-remind') || !due()) return;
      var last = Number(U.lsGet(LAST)) || 0, d = document.createElement('section');
      d.id = 'ers-remind'; d.className = 'ers-remind'; d.setAttribute('aria-label', 'Mentési emlékeztető');
      d.innerHTML = '<p><b>Mentsd el a haladásod.</b> ' + (last ? 'Legutóbb ' + U.esc(U.ago(last)) + ' mentettél.' : 'Még nincs mentőfájlod.') + ' A haladás csak ebben a böngészőben van meg.</p>' +
        '<div class="ers-row"><button type="button" class="ers-btn primary" data-r="save">Mentés most</button><button type="button" class="ers-btn ghost" data-r="later">Később</button></div><p class="ers-sub" role="status"></p>';
      document.body.appendChild(d);
      d.querySelector('[data-r="save"]').onclick = function () { save().then(function (r) { d.querySelector('[role="status"]').textContent = 'Mentve: ' + r.name; setTimeout(function () { d.remove(); }, 2500); }); };
      d.querySelector('[data-r="later"]').onclick = function () { U.lsSet(SNOOZE, String(Date.now() + 3 * 864e5)); d.remove(); };
    }
    return { collect: collect, build: build, save: save, parse: parse, rows: rows, apply: apply, undo: undo, restoreDialog: restoreDialog, panel: panel, reminder: reminder, reminderDue: due, hideReminder: function () { var d = document.getElementById('ers-remind'); if (d) d.remove(); }, groupOf: groupOf, PREFIXES: PREFIXES };
  })();

  /* ================= view: oldalrészek (DESIGN.md v9, „Együtt”) =================
     A képek a közös oldal shared/img mappájából jönnek (window.__SITE__.img); ha nincs kép (önálló, egyfájlos változat), a felület sötét marad.
     Minden kirajzolt kép forrása a láblécbe kerül: credits(). A forrásjegyzék: shared/img/FORRASOK.md. */
  ERS.view = (function () {
    var E = U.esc, used = [], tmSel = '15';
    function base() { return (window.__SITE__ || {}).img || ''; }
    /* képek: kulcs (többnyire leckeazonosító) → [forrás, igazítás, álló kép-e]; az összeállító teszi a lapba a shared/img/kepek.json alapján */
    function P(k) { var p = (window.__SITE__ || {}).pics; return p && Object.prototype.hasOwnProperty.call(p, k) ? p[k] : null; }
    /* a lecke saját képe, ha nincs, a tartalék */
    function key(id, alt) { return P(id) ? id : alt; }
    /* own: a kép saját igazítása (kepek.json 4. elem: külön a lapos témasávhoz) – tp: egy téma képe: shared/img/temak.json (lecke → témánként egy kulcs, null: a lecke saját képe) */
    function tp(id, i, im) { var t = ((window.__SITE__ || {}).tp || {})[id], k = t && t[i]; return k && P(k) ? k : im; }
    function pic(k, sizes, eager, pos) {
      var b = base(), q = P(k); if (!b || !q) return '<span class="eg-im"></span>';
      if (used.indexOf(k) < 0) used.push(k);
      return '<span class="eg-im' + (q[2] ? ' po' : '') + '"><img' + (pos || q[1] ? ' style="object-position:' + (pos || q[1]) + '"' : '') + ' src="' + b + k + '-800.webp"' + (/^[fk]-/.test(k) ? '' : ' srcset="' + b + k + '-800.webp 800w,' + b + k + '-1600.webp 1600w" sizes="' + (q[2] && !(sizes && sizes !== '100vw') ? '(max-width:760px) 78vw,600px' : sizes || '100vw') + '"') + ' alt="" decoding="async"' + (eager ? '' : ' loading="lazy"') + '></span>';
    }
    /* fogalomkép: egy méret (800×600), a szövegben; jel: [[x%, y%, felirat, 'b': a felirat a ponttól balra]] */
    function fig(k, alt, jel) {
      var b = base(), q = P(k); if (!b || !q) return '';
      if (used.indexOf(k) < 0) used.push(k);
      return '<span class="f-kf"><img src="' + b + k + '-800.webp" width="800" height="600" alt="' + E(alt || '') + '" loading="lazy" decoding="async">' + (jel || []).map(function (j) { return '<span class="f-kj' + (j[3] ? ' ' + j[3] : '') + '" style="left:' + j[0] + '%;top:' + j[1] + '%"><span>' + E(j[2]) + '</span></span>'; }).join('') + '</span>';
    }
    /* a kép neve a fotós és a felhasználási engedély nélkül (azok a láblécben vannak) */
    function name(k) { var p = P(k); return p ? p[0].replace(/,? (fotó|kép|rajz): .*|, (Fortepan|CC |közkincs|U\.S\. Army).*/, '') : ''; }
    function credits() { var u = used; used = []; return u.length ? '<p class="eg-cr">' + (u.length > 1 ? 'Képek: ' : 'Kép: ') + u.map(function (k) { return E(P(k)[0]); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join('; ')
      .replace(/CC (BY(?:-SA)?) (\d\.\d)/g, function (m, t, v) { return '<a href="https://creativecommons.org/licenses/' + t.toLowerCase() + '/' + v + '/" rel="license noopener" target="_blank">' + m + '</a>'; }) + '.</p>' : ''; }
    function hero(o) { return '<div class="eg-he">' + pic(o.img, '(max-width:760px) 100vw,56vw', 1) + '<div class="eg-tx"><h1>' + o.h + '</h1>' + (o.p ? '<p>' + o.p + '</p>' : '') + (o.acts ? '<div class="eg-bb">' + o.acts + '</div>' : '') + '</div></div>'; }
    function bt(href, t, cls) { return '<a class="eg-bt' + (cls ? ' ' + cls : '') + '" href="' + E(href) + '">' + t + '</a>'; }
    function band(k, html, attr) { return '<section class="eg-rm eg-' + (k === 'dk' ? 'dk eg-th' : k) + '"' + (attr ? ' ' + attr : '') + '>' + html + '</section>'; }
    function bar(p) { return '<span class="eg-ba" aria-hidden="true"><i style="width:' + Math.round(100 * p) + '%"></i></span>'; }
    function tiles(xs, n4) { return '<ul class="eg-tg' + (n4 ? ' n4' : '') + '">' + xs.map(function (x) { return '<li><a href="' + E(x.href) + '"' + (x.attr || '') + '>' + pic(x.img, n4 ? '(max-width:1000px) 50vw,300px' : '(max-width:760px) 100vw,400px') + '<b>' + x.t + '</b>' + (x.p == null ? '' : bar(x.p)) + (x.s ? '<span class="s">' + x.s + '</span>' : '') + '</a></li>'; }).join('') + '</ul>'; }
    function row(x) { return '<li><a class="row" href="' + E(x.href) + '"' + (x.attr || '') + '>' + (x.k ? '<span class="row-k">' + x.k + '</span>' : '') + '<span class="row-t">' + x.t + (x.s ? '<small>' + x.s + '</small>' : '') + '</span>' + (x.m ? '<span class="row-m">' + x.m + '</span>' : '') + '</a></li>'; }
    function rows(xs, two) { return '<ul class="rows' + (two ? ' two' : '') + '">' + xs.map(row).join('') + '</ul>'; }
    /* lenyitható sorok: [{ t, s, h }] – a cím és egy sor arról, mi van benne; a tartalom csukva is a lapon van */
    function fold(xs) { return '<div class="eg-fd">' + xs.map(function (x) { return '<details><summary><h2>' + x.t + '</h2><span class="s">' + x.s + '</span></summary>' + x.h + '</details>'; }).join('') + '</div>'; }
    function stats(xs) { return '<dl class="eg-st">' + xs.map(function (x) { return '<div><dt>' + x.t + '</dt><dd>' + x.v + '</dd>' + (x.p == null ? '' : bar(x.p)) + '</div>'; }).join('') + '</dl>'; }
    /* xs: egy betű leckénként: d = kész, c = itt tartasz, egyéb = hátravan */
    function segs(xs) { return '<span class="eg-sv" aria-hidden="true">' + xs.map(function (c) { return '<i' + (c ? ' class="' + c + '"' : '') + '></i>'; }).join('') + '</span>'; }
    function prog(xs) { return '<ul class="eg-po">' + xs.map(function (x) { return '<li><a class="eg-pr" href="' + E(x.href) + '"><span>' + x.t + (x.s ? '<small>' + x.s + '</small>' : '') + '</span>' + segs(x.segs) + '<span class="n">' + x.segs.filter(function (c) { return c === 'd'; }).length + '/' + x.segs.length + '<span class="ers-sr"> lecke kész</span></span></a></li>'; }).join('') + '</ul>'; }
    /* „12 lecke kész a 47-ből”: a szám ragja a kiejtés szerint */
    function bol(n) { var o = n % 10, t = n % 100; return n + '-' + (o ? ({ 3: 1, 6: 1, 8: 1 }[o] ? 'ból' : 'ből') : ({ 20: 1, 30: 1, 60: 1, 80: 1, 0: 1 }[t] ? 'ból' : 'ből')); }
    function legend() { return '<p class="eg-lg"><span><i class="d"></i>kész</span><span><i class="c"></i>itt tartasz</span><span><i></i>hátravan</span></p>'; }
    /* o: { h, p, 5:[…], 15:[…], 45:[…], 180:[…] } – a választott idő a munkamenetben megmarad */
    var TM = [['5', '5 perc'], ['15', '15 perc'], ['45', '45 perc'], ['180', 'Egy délután']];
    function time(o) {
      var T = TM.filter(function (t) { return (o[t[0]] || []).length; }); if (!T.some(function (t) { return t[0] === tmSel; })) tmSel = T[0][0];
      var H = o.h1 ? 'h1' : 'h2'; return band('dk', '<div class="eg-k2"><div><' + H + ' id="eg-tmh">' + (o.h1 || o.h || 'Mennyi időd van most?') + '</' + H + '>' + (o.p ? '<p>' + o.p + '</p>' : '') + '<div class="eg-sg" role="group" aria-labelledby="eg-tmh">' + T.map(function (t) { return '<button type="button" data-tm="' + t[0] + '" aria-pressed="' + (t[0] === tmSel) + '">' + t[1] + '</button>'; }).join('') + '</div></div><div>' +
        T.map(function (t) { return '<div data-tml="' + t[0] + '"' + (t[0] === tmSel ? '' : ' hidden') + '>' + rows(o[t[0]]) + '</div>'; }).join('') + '</div></div>', 'aria-labelledby="eg-tmh"');
    }
    /* o: { h, p, top, img, name, groups: [{ h, items: [{ id, t, n, img, open, body, L: [{ href, t, st, m }] }] }], end } */
    function topics(o) {
      return '<div class="eg-an"><div class="eg-pa">' + pic(o.img, '(max-width:1000px) 100vw,40vw', 1) + '<p aria-hidden="true">' + E(o.name || '') + '</p></div><div class="eg-ac"><h1>' + o.h + '</h1>' + (o.p ? '<p>' + o.p + '</p>' : '') + (o.top || '') +
        o.groups.map(function (g) { return (g.h ? '<h2 class="eg-ar"' + (g.id ? ' id="' + E(g.id) + '"' : '') + '>' + g.h + '</h2>' : '') + g.items.map(function (t) {
          return '<details class="eg-tm" id="' + E(t.id) + '" data-pk="' + E(t.img || '') + '"' + (t.open ? ' open' : '') + '><summary><span>' + t.t + '</span><small>' + t.n + '</small></summary><ul class="eg-ll">' + t.L.map(function (l) { return '<li' + (l.st ? ' class="' + l.st + '"' : '') + '><a href="' + E(l.href) + '"><span>' + l.t + '</span>' + (l.m ? '<span class="m">' + l.m + '</span>' : '') + '</a></li>'; }).join('') + '</ul>' + (t.body || '') + '</details>';
        }).join(''); }).join('') + (o.end || '') + '</div></div>';
    }
    /* kész oldal átrendezése: a cím és a teendő a sötét részbe, a többi a világosba.
       root: a blokkok szülője; o.k: 'ls' (lista: keskeny bal), 'ts' (feladat: széles bal), 'he' (képes fejléc, o.img); o.stop: az első világos blokk; o.also: később jövő, de balra való blokkok */
    function wrap(root, o) {
      var main = root.closest('main'), ch = [].filter.call(root.children, function (x) { return !x.matches('.footer'); }), i = ch.findIndex(function (x) { return x.matches(o.stop || 'h2,form,section:not(.prose),ul,ol,details,.card'); });
      if (i < 1 || !root.querySelector('h1')) return;
      var bx = document.createElement('div'), he = o.k === 'he', q = root === main ? '' : root.className;
      bx.innerHTML = he ? '<header class="eg-he eg-mi">' + pic(o.img, '(max-width:760px) 100vw,56vw', 1) + '<div class="eg-tx"></div></header><section class="eg-rm eg-lt n"><div class="' + q + '"></div></section>' : '<div class="eg-sp eg-' + o.k + '"><div class="eg-dk eg-th"><div></div></div><div class="eg-lt ' + q + '"></div></div>';
      var A = bx.querySelector(he ? '.eg-tx' : '.eg-dk>div'), Z = he ? bx.lastChild.firstChild : bx.querySelector('.eg-lt'), at = root === main ? ch[ch.length - 1].nextSibling : root;
      while (bx.firstChild) main.insertBefore(bx.firstChild, at);
      ch.forEach(function (x, n) { (n < i || (o.also && x.matches(o.also)) ? A : Z).appendChild(x); });
      if (root !== main) root.remove();
    }
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-tm]'); if (!b) return;
        var s = b.closest('section'); tmSel = b.getAttribute('data-tm');
        [].forEach.call(s.querySelectorAll('[data-tm]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        [].forEach.call(s.querySelectorAll('[data-tml]'), function (x) { x.hidden = x.getAttribute('data-tml') !== tmSel; });
      });
      document.addEventListener('toggle', function (e) {
        var d = e.target; if (!d.classList || !d.classList.contains('eg-tm') || !d.open) return;
        var an = d.closest('.eg-an'), pa = an && an.querySelector('.eg-pa'), k = d.getAttribute('data-pk'), n = d.querySelector('summary span'); if (!pa) return;
        [].forEach.call(an.querySelectorAll('.eg-tm[open]'), function (x) { if (x !== d) x.open = false; });
        pa.querySelector('p').textContent = n ? n.textContent : '';
        var im = pa.querySelectorAll('.eg-im'), old = im[im.length - 1], oi = old && old.querySelector('img');
        if (!k || !base() || (oi && oi.src.indexOf('/' + k + '-') >= 0)) return;
        pa.insertAdjacentHTML('afterbegin', pic(k, '(max-width:1000px) 100vw,40vw', 1)); var nw = pa.firstChild; pa.insertBefore(nw, old.nextSibling);
        var cr = document.querySelector('.eg-cr'); if (cr && P(k) && cr.textContent.indexOf(P(k)[0]) < 0) cr.textContent = 'Képek: ' + cr.textContent.replace(/^Kép(ek)?: |\.$/g, '') + '; ' + P(k)[0] + '.';
        setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 600);
      }, true);
    }
    return { pic: pic, name: name, fig: fig, key: key, tp: tp, own: function (k) { var p = P(k); return p && (p[2] || /^t-/.test(k)) ? p[3] || p[1] : ''; }, credits: credits, hero: hero, bt: bt, band: band, bar: bar, tiles: tiles, row: row, rows: rows, fold: fold, stats: stats, segs: segs, prog: prog, bol: bol, legend: legend, time: time, topics: topics, wrap: wrap };
  })();

  /* ================= film: a leckék közös részei (DESIGN.md „Film”) ================= */
  /* Egy lecke = Áttekintés + 2–5 téma + Gyakorlás + Érettségi. Minden témának vezető kérdése, követelménysora,
     egy kiemelt mondata, a szövege táblázatban vagy rövid listában, a jobb oldalon pedig a „fejből tudandó” doboza van. */
  ERS.film = (function () {
    var E = U.esc, V = ERS.view;
    /* rész: { id, n: rövid név, t: cím, k: kérdés, i: sorszám, im: a téma képe a nyitó sávban (a csempéjéé), cap: a képhez tartozó mondat HTML-ben, ha nincs, a kép neve, de: a lecke képének hányadik részlete (matek), kov: [HTML], mn, as, wide } – cím nélkül (o.h) csak képernyőolvasónak;
       wide: nincs oldalsó hasáb, a blokkok címe bal oldalt áll, a tartalma mellette, az o.as dobozai a rész végére kerülnek */
    function sec(o) {
      var h = '<h2 id="h-' + o.id + '"' + (o.h ? ' class="ers-sr"' : '') + '>' + o.t + '</h2>';
      return '<section class="lxc' + (o.wide ? ' f-wd' : '') + '" id="sec-' + o.id + '" data-sec="' + o.id + '" data-n="' + E(o.n) + '" tabindex="-1" aria-labelledby="h-' + o.id + '">' +
        (o.h ? h : '<div class="f-op' + (o.im ? '' : ' np') + '"><div>' + h + (o.k ? '<p>' + o.k + '</p>' : '') + '</div>' + (o.im ? (o.de ? V.pic(o.im, '(max-width:760px) 72vw,800px').replace('class="eg-im', 'data-de="' + o.de % 5 + '" class="eg-im') : V.pic(o.im, '(max-width:760px) 40vw,440px', 0, V.own(o.im))) + (o.cap || (!o.de && V.name(o.im)) ? '<p class="f-oc">A képen: ' + (o.cap || E(V.name(o.im)) + '.') + '</p>' : '') : '') + '</div>') +
        (o.kov && o.kov.length ? (o.wide ? '<details class="f-rq f-kov"><summary>Mit kér ebből a követelmény?</summary><p>' + o.kov.join('; ') + '</p></details>' : '<p class="f-rq"><b>Követelmény:</b> ' + o.kov.join('; ') + '</p>') : '') +
        '<div class="f-co' + (o.as ? '' : ' one') + '"><div class="f-mn">' + o.mn + '</div>' + (o.as ? '<aside class="f-as" aria-label="Fejből tudandó és kiegészítés">' + o.as + '</aside>' : '') + '</div><span class="lxc-end" aria-hidden="true"></span></section>';
    }
    function b(t, html, cls) { return html ? '<div class="f-b' + (cls ? ' ' + cls : '') + '">' + (t ? '<h3>' + t + '</h3>' : '') + html + '</div>' : ''; }
    function box(t, html) { return html ? '<div class="f-bx"><h3>' + t + '</h3>' + html + '</div>' : ''; }
    function key(lab, html) { return html ? '<div class="f-b f-key"><p>' + (lab ? '<b>' + lab + '</b>' : '') + html + '</p></div>' : ''; }
    /* a lecke témái képes csempéken: [{ sid, href, img, t, k }] – kép csak akkor, ha minden témának saját képe van */
    function tiles(xs) {
      var im = xs.map(function (x) { return x.img; }), pic = im.every(function (k, i) { return k && im.indexOf(k) === i; });
      return '<ol class="f-ti n' + xs.length + (pic ? '' : ' np') + '">' + xs.map(function (x) { return '<li><a href="' + E(x.href) + '" data-scroll="sec-' + x.sid + '">' + (pic ? V.pic(x.img, '(max-width:760px) 120px,360px', 0, V.own(x.img)) : '') + '<b>' + x.t + '</b><span>' + x.k + '</span></a></li>'; }).join('') + '</ol>';
    }
    /* „Ezt fejből tudd”: csoportok egy sávban, [[címke, dl-HTML]]; rest: ami csak segít, összecsukva */
    function memo(t, gs, rest, cov) { gs = gs.filter(function (g) { return g[1]; }); return gs.length || rest ? '<div class="f-b f-fj"><h3>' + t + '</h3>' + (cov && gs.length ? '<button type="button" class="ers-btn f-cv" data-cover aria-pressed="false">Takard le, felmondom</button>' : '') + gs.map(function (g) { return '<div class="f-gr"><h4>' + g[0] + '</h4>' + g[1] + '</div>'; }).join('') + (rest || '') + '</div>' : ''; }
    /* a téma vázlata, a legfontosabb egy pillantásra: va = { s: [[mikor, cím, mondat, kötőszó?]] } történet | { o: [bal, jobb], r: [[szempont, bal, jobb]] } két oldal | { p: [[cím, mondat]] } részek | { e: [[[[szó, felirat]], tanulság, egybeírva?]] } példa feliratokkal;
       va.d: a bővebb mondatok – s és p mellett elemenként egy, a táblázat és a téma ábrája (va.a) alatt bekezdésenként; T: szöveg → HTML */
    function plan(va, T) {
      var d = va.d || [], P = function (i) { return d[i] ? '<p class="f-vd">' + T(d[i]) + '</p>' : ''; };
      if (va.s) {
        var y = va.s.some(function (x) { return x[0]; }), n = va.s.length;
        return '<ol class="f-va f-vs' + (y ? '' : ' ny') + (n > 4 ? ' l' : ' n' + n) + '">' + va.s.map(function (x, i) { return '<li>' + (x[3] ? '<i>' + x[3] + '</i>' : '') + (x[0] ? '<b class="f-vw">' + E(x[0]) + '</b>' : '') + '<h3>' + T(x[1]) + '</h3><p>' + T(x[2]) + '</p>' + P(i) + '</li>'; }).join('') + '</ol>';
      }
      if (va.r) return '<table class="f-va f-vk" role="table"><thead role="rowgroup"><tr role="row"><td role="cell"></td>' + va.o.map(function (h) { return '<th role="columnheader" scope="col">' + T(h) + '</th>'; }).join('') + '</tr></thead><tbody role="rowgroup">' + va.r.map(function (r) { return '<tr role="row"><th role="rowheader" scope="row">' + E(r[0]) + '</th>' + r.slice(1).map(function (c) { return '<td role="cell">' + T(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' + text(d, T);
      if (va.e) return '<ul class="f-va f-ve hl-skip">' + va.e.map(function (x) { return '<li><p class="f-sg' + (x[2] ? ' j' : '') + (x[0].every(function (g) { return g[0].length < 15; }) ? ' w' : '') + '">' + x[0].map(function (g) { return '<span><b>' + T(g[0]) + '</b>' + (g[1] ? '<small>' + T(g[1]) + '</small>' : '') + '</span>'; }).join(' ') + '</p><p>' + T(x[1]) + '</p></li>'; }).join('') + '</ul>';
      return va.p ? '<ul class="f-va f-vp n' + va.p.length + '">' + va.p.map(function (x, i) { return '<li><h3>' + T(x[0]) + '</h3><p>' + T(x[1]) + '</p>' + P(i) + '</li>'; }).join('') + '</ul>' : '';
    }
    /* a táblázat vagy az ábra alatti rövid szöveg */
    function text(d, T) { return d && d.length ? '<div class="f-vt">' + d.map(function (x) { return '<p>' + T(x) + '</p>'; }).join('') + '</div>' : ''; }
    /* „Képekben”: a téma fogalmai fényképen, festményen: [[képkulcs, cím, egy mondat arról, mit nézz meg rajta, jelölések?]] */
    function pics(xs, T) {
      xs = xs.map(function (x) { return [V.fig(x[0], x[1], x[3]), x]; }).filter(function (x) { return x[0]; }); if (!xs.length) return '';
      var n = xs.length;
      return b('Képekben', '<ul class="f-kp n' + n + (n % 3 ? ' p' : '') + '"' + (n > 2 ? ' tabindex="0" aria-label="Képek, oldalra görgethető"' : '') + '>' + xs.map(function (x) { return '<li>' + x[0] + '<div><h4>' + E(x[1][1]) + '</h4><p>' + T(x[1][2]) + '</p></div></li>'; }).join('') + '</ul>', 'f-full');
    }
    function deep(t, html) { return ERS.more(t, html).replace('class="ers-more"', 'class="ers-more f-de"'); }
    /* az okok és a hatásuk mondatonként, felirat nélkül: a második bekezdés abból következik, ami előtte áll */
    function why(xs) { return '<ol class="f-cau">' + xs.map(function (x) { return '<li><p class="f-ok">' + x[0] + '</p><p class="f-ef"><span class="ers-sr">Ezért: </span>' + x[1] + '</p></li>'; }).join('') + '</ol>'; }
    /* gyakori hiba: [[a rossz gondolat, a jó]] */
    function wrong(xs) { return '<ul class="f-hb hlx">' + xs.map(function (x) { return '<li><p class="x"><span class="ers-sr">Hibás: </span>' + x[0] + '</p><p class="v"><span class="ers-sr">Helyesen: </span>' + x[1] + '</p></li>'; }).join('') + '</ul>'; }
    /* kérdéssor: egyszerre egy kérdés látszik */
    function quiz(t, xs) {
      return '<div class="f-b f-qz"><h3>' + t + '</h3><div class="f-qs">' + xs.map(function (x, i) { return '<div class="f-qi"' + (i ? ' hidden' : '') + '>' + x + '</div>'; }).join('') + '</div>' +
        (xs.length > 1 ? '<div class="f-qn"><button type="button" class="ers-btn" data-qn="-1" disabled>Előző</button><span role="status">1 / ' + xs.length + '</span><button type="button" class="ers-btn" data-qn="1">Következő kérdés</button></div>' : '') + '</div>';
    }
    /* a rész(ek)re mutató követelménysorok: [{ t, s, to: [[részazonosító, felirat, href]] }] */
    function map(xs) { return '<ol class="f-map">' + xs.map(function (x) { return '<li><p>' + x.t + (x.s ? '<small>' + x.s + '</small>' : '') + '</p><p class="f-go">' + x.to.map(function (r) { return '<a href="' + E(r[2]) + '" data-scroll="sec-' + r[0] + '">' + E(r[1]) + '</a>'; }).join('') + '</p></li>'; }).join('') + '</ol>'; }
    function flow(xs) { return xs.length > 1 ? '<ol class="f-fl">' + xs.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol>' : ''; }
    /* táblázat: az első oszlop sorfejléc; o: { cap, wide } */
    function table(head, rows, o) {
      o = o || {};
      return '<div class="f-tw" tabindex="0" role="region" aria-label="' + E(o.cap || 'Táblázat') + '"><table class="f-t' + (head && head.length > 2 ? ' n' + head.length : '') + '">' + (head ? '<thead><tr>' + head.map(function (h) { return h ? '<th scope="col">' + h + '</th>' : '<td></td>'; }).join('') + '</tr></thead>' : '') +
        '<tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    /* [{ k, v, id }] */
    function dl(xs, cls) { return xs.length ? '<dl class="f-dl' + (cls ? ' ' + cls : '') + '">' + xs.map(function (x) { return '<div' + (x.id ? ' id="' + E(x.id) + '" tabindex="-1"' : '') + (x.c ? ' class="' + x.c + '"' : '') + '><dt>' + x.k + '</dt>' + (x.v ? '<dd>' + x.v + '</dd>' : '') + '</div>'; }).join('') + '</dl>' : ''; }
    /* hosszú kiegészítő lista: az első n látszik, a többi egy koppintásra */
    function more(xs, n, lab) { return xs.length > n + 2 ? dl(xs.slice(0, n)) + '<details class="f-mo"><summary>' + lab(xs.length - n) + '</summary>' + dl(xs.slice(n)) + '</details>' : dl(xs); }
    function two(xs) { return '<div class="f-two">' + xs.map(function (x) { return '<div><h4>' + x[0] + '</h4>' + x[1] + '</div>'; }).join('') + '</div>'; }
    /* felidézés: [[amit látsz, amit fel kell idézni]] */
    function rec(xs) { return xs.length ? '<ol class="f-rec">' + xs.map(function (x) { return '<li><button type="button" class="f-hid" aria-expanded="false"><span class="f-sh">Mutasd</span><span class="f-an" hidden>' + x[1] + '</span></button><span>' + x[0] + '</span></li>'; }).join('') + '</ol><button type="button" class="ers-btn" data-recall-all>Mutasd mindet</button>' : ''; }
    /* „Takard le”: a kulcselemek magyarázata helyén gomb áll, egyenként fedhető fel; nem ment semmit */
    function cover(t) {
      var un = function (d) { var o = d.nextElementSibling; d.remove(); o.hidden = false; return o; };
      if (t.matches('.f-cvb')) { var li = t.closest('dl'), o = un(t.parentNode), nx = li.closest('.f-fj').querySelector('.f-cvb'); (nx || o.closest('.f-fj').querySelector('[data-cover]')).focus({ preventScroll: true }); return; }
      var bx = t.closest('.f-fj'), on = t.getAttribute('aria-pressed') !== 'true';
      [].forEach.call(bx.querySelectorAll('.f-cvd'), un);
      if (on) [].forEach.call(bx.querySelectorAll('.f-gr dd'), function (d) { if (d.closest('details')) return; var c = document.createElement('dd'), b = document.createElement('button'); c.className = 'f-cvd'; b.type = 'button'; b.className = 'f-cvb'; b.textContent = 'Mutasd'; b.setAttribute('aria-label', 'Mutasd: ' + d.parentNode.querySelector('dt').textContent); c.appendChild(b); d.before(c); d.hidden = true; });
      t.setAttribute('aria-pressed', String(on)); t.textContent = on ? 'Mutasd mindet' : 'Takard le, felmondom';
    }
    function show(bt, on) { bt.setAttribute('aria-expanded', String(on)); bt.querySelector('.f-sh').hidden = on; bt.querySelector('.f-an').hidden = !on; }
    if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.f-hid,[data-recall-all],[data-qn],[data-cover],.f-cvb'); if (!t) return;
      if (t.matches('[data-cover],.f-cvb')) { cover(t); return; }
      if (t.matches('[data-qn]')) {
        var q = t.closest('.f-qz'), qi = [].slice.call(q.querySelectorAll('.f-qi')), at = qi.findIndex(function (x) { return !x.hidden; }) + Number(t.getAttribute('data-qn')), nb = q.querySelectorAll('[data-qn]');
        if (!qi[at]) return;
        qi.forEach(function (x, i) { x.hidden = i !== at; }); nb[0].disabled = !at; nb[1].disabled = at === qi.length - 1; q.querySelector('.f-qn [role=status]').textContent = (at + 1) + ' / ' + qi.length;
        if (t.disabled) nb[at ? 0 : 1].focus(); if (q.getBoundingClientRect().top < 0) q.scrollIntoView({ block: 'start' });
        return;
      }
      if (t.matches('.f-hid')) { show(t, t.getAttribute('aria-expanded') !== 'true'); return; }
      var l = [].slice.call(t.parentNode.querySelectorAll('.f-hid')), on = l.some(function (x) { return x.getAttribute('aria-expanded') !== 'true'; });
      l.forEach(function (x) { show(x, on); }); t.textContent = on ? 'Rejtsd el újra' : 'Mutasd mindet';
    });
    /* „**kulcs**: szöveg” pontokból álló lista → táblázatsorok; ha akár egy pont is más alakú, null */
    function kv(xs) { var r = xs.map(function (x) { var m = /^\*\*([^*]{2,60})\*\*\s*(?::|–|-)\s*(\S[\s\S]*)$/.exec(x) || /^\*\*([^*]{2,60}):\*\*\s*(\S[\s\S]*)$/.exec(x); return m ? [m[1], m[2]] : null; }); return r.length > 1 && r.every(Boolean) ? r : null; }
    /* hosszú, egybefolyó bekezdés → rövidebb gondolatok: csak mondat végén (vagy „(1)”, „2.” jelölésnél) törünk, a szöveg betűre ugyanaz marad */
    var AIR = /(?:(?:\p{Ll}{4}|\p{Ll}[)”»]|\d\)|\)”)[.!?]|\p{Ll}{3}[?!]”|\p{Ll}{2}\.”)(\s+)(?=[„(]?\p{Lu}[\p{Ll}\s])|[.;:,)](\s+)(?=\(\d\)\s|\(\p{Lu}(?:, ?\p{Lu})*\)\s|\d\.\s\p{Lu})|[.;:,)?!](\s+)(?=[a-h]\)\s)/gu;
    function air(root) {
      if (!root) return;
      /* a mintadolgozat bekezdései a felépítést is tanítják: ahol a megoldás legalább három hosszú bekezdés, ott nem törünk */
      var own = [].filter.call(root.querySelectorAll('.solution,details,.lxc:not([data-sec^="tananyag"]) .prose'), function (x) { var h = x.matches('details') && x.querySelector('summary'); return h ? /minta/i.test(h.textContent) : [].filter.call(x.querySelectorAll('p'), function (p) { return p.textContent.length > 240; }).length > 2; });
      /* ami máshol már önálló egység (rövid összefoglaló, a megoldás megadott eleje), az itt ne legyen külön bekezdés */
      var key = function (x) { return x.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim(); }, has = {};
      [].forEach.call(root.querySelectorAll('p,li,dd,td'), function (x) { has[key(x.textContent)] = 1; });
      [].forEach.call(root.querySelectorAll('.f-wd .f-mn p,.f-wd .f-qi p'), function (p) {
        if (own.some(function (x) { return x.contains(p); })) return;
        if (p.closest('.qopts,.f-key,.f-va,.quick,.lx-note,figure,svg')) return;
        var s = p.textContent, wc = function (x) { return (x.match(/\S+/g) || []).length; }; var abc = (s.match(/(?:^|\s)[a-h]\)\s/g) || []).length > 2; if (wc(s) < (abc ? 18 : 46)) return;
        var num = (s.match(/(?:^|\s)(?:\(\d\)|\(\p{Lu}(?:, ?\p{Lu})*\)|\d\.(?=\s\p{Lu}))\s/gu) || []).length > 1, at = [], last = 0, m; AIR.lastIndex = 0;
        while ((m = AIR.exec(s))) { var abcd = m[3] != null, list = m[2] != null || abcd, x = m.index + m[0].length; if (has[key(s.slice(last, x))] || has[key(s.slice(x))]) continue; if (abcd ? abc : list && num ? wc(s.slice(last, x)) > 6 : !list && wc(s.slice(last, x)) >= 24 && wc(s.slice(x)) >= 12) { at.push(x); last = x; } }
        at.reverse().forEach(function (x) {
          for (var n = p.firstChild, o = 0; n; n = n.nextSibling) { var len = n.textContent.length; if (x <= o + len) break; o += len; }
          if (!n) return; if (x < o + len) { if (n.nodeType !== 3) return; n = n.splitText(x - o); } else n = n.nextSibling;
          if (!n) return; var q = document.createElement('p'); q.className = (p.className + ' f-sz2').trim(); while (n) { var nx = n.nextSibling; q.appendChild(n); n = nx; } p.after(q);
        });
      });
    }
    return { sec: sec, air: air, b: b, box: box, key: key, map: map, flow: flow, table: table, dl: dl, more: more, two: two, rec: rec, kv: kv, tiles: tiles, memo: memo, wrong: wrong, quiz: quiz, plan: plan, pics: pics, text: text, why: why, deep: deep };
  })();

  /* ================= chapters: fejezetenkénti leckenézet ================= */
  /* A három tantárgy közös leckeszerkezetére (.lx > .lx-main > .lx-phase + .lxc[data-sec] … + záró rész) épül.
     Alapból egyszerre egy fejezet látszik, a végén „Tovább: <rész>” gombbal; az „Egy oldalon” kapcsoló
     az egész leckét egymás alatt mutatja (a választás megmarad: erettsegi:chapters). Cím nélküli megnyitáskor
     az első még nem kész fejezetnél folytatódik. o: { seen, start, end (szelektor), onFinish(sid), href(sid), onShow(sid) } */
  ERS.chapters = (function () {
    var KEY = ERS.SHARED_PREFIX + 'chapters', last = null;
    function pref() { return U.lsGet(KEY) === 'all' ? 'all' : 'one'; }
    function mount(root, o) {
      o = o || {};
      var secs = [].slice.call(root.querySelectorAll('.lxc[data-sec]'));
      if (secs.length < 2) { last = null; return null; }
      var ids = secs.map(function (x) { return x.getAttribute('data-sec'); });
      var byId = function (sid) { return secs[ids.indexOf(sid)]; };
      var title = function (x) { if (x.getAttribute('data-n')) return x.getAttribute('data-n'); var h = x.querySelector('.lxc-h h2') || x.querySelector('h2'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; };
      var main = root.querySelector('.lx-main') || root, end = o.end ? root.querySelector(o.end) : null;
      var phases = [].slice.call(main.querySelectorAll('.lx-phase')), phaseOf = {}, ph = null;
      [].forEach.call(main.querySelectorAll('.lx-phase, .lxc[data-sec]'), function (el) { if (el.classList.contains('lx-phase')) ph = el; else phaseOf[el.getAttribute('data-sec')] = ph; });
      if (end) end.classList.add('ers-ch-end');
      var seen = (o.seen || []).slice();
      var cur = o.start && ids.indexOf(o.start) >= 0 ? o.start : (ids.filter(function (x) { return seen.indexOf(x) < 0; })[0] || ids[0]);
      var m = pref();
      var bar = document.createElement('div'); bar.className = 'ers-chbar';
      var ar = function (d, p, l) { return '<button type="button" class="ers-btn ers-tn" data-tn="' + d + '" aria-label="' + l + '"><svg class="ers-i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg></button>'; };
      bar.innerHTML = ar(-1, 'M14.5 6l-6 6 6 6', 'Előző rész') + '<span class="lx-mt-n"></span>' + ar(1, 'M9.5 6l6 6-6 6', 'Következő rész') +
        '<button type="button" class="ers-btn ers-chtog">Egy oldalon</button><button type="button" class="ers-btn ers-thm" aria-pressed="false">Sötét</button>';
      (root.querySelector('.lx-map') || main).appendChild(bar);
      var thm = bar.querySelector('.ers-thm');
      var thmS = function () { thm.setAttribute('aria-pressed', String(ERS.shell.dark())); };
      thmS(); thm.addEventListener('click', function () { ERS.shell.setTheme(ERS.shell.dark() ? 'light' : 'dark'); thmS(); });
      var tog = bar.querySelector('.ers-chtog'), hl = root.querySelector('.hl-dd'), pos = bar.querySelector('.lx-mt-n'), tns = bar.querySelectorAll('.ers-tn');
      if (hl) bar.appendChild(hl);
      [].forEach.call(tns, function (b) { b.addEventListener('click', function () { var i = ids.indexOf(m === 'one' ? cur : inView()) + Number(b.getAttribute('data-tn')); if (ids[i]) go(ids[i]); }); });
      secs.forEach(function (x, i) {
        var nx = secs[i + 1], nav = document.createElement('nav'), op = x.querySelector('.f-op'), ni = nx && nx.querySelector('.f-op>.eg-im>img');
        /* a nyitó sáv sorszáma ugyanaz, mint a részek listájában; a „Tovább” gombon a következő téma képe */
        if (op) op.setAttribute('data-no', i + 1);
        nav.className = 'ers-chn'; nav.setAttribute('aria-label', 'Lépés a részek között');
        nav.innerHTML = (i ? '<button type="button" class="ers-btn f-pv" data-ch="prev">Vissza: ' + U.esc(title(secs[i - 1])) + '</button>' : '') +
          (nx ? '<button type="button" class="ers-btn primary" data-ch="next">' + (ni ? ni.outerHTML : '') + '<span>Tovább: ' + U.esc(title(nx)) + '</span></button>' : '');
        var em = x.querySelector('.lxc-end'); x.insertBefore(nav, em && em.parentNode === x ? em : null);
      });
      function apply() {
        var one = m === 'one';
        root.classList.toggle('ers-ch-one', one); root.classList.toggle('ers-ch-all', !one);
        tog.textContent = one ? 'Egy oldalon' : 'Részenként';
        secs.forEach(function (x) { x.hidden = one && x.getAttribute('data-sec') !== cur; });
        phases.forEach(function (p) { p.hidden = one && p !== phaseOf[cur]; });
        if (end) end.hidden = one && cur !== ids[ids.length - 1];
        var i = ids.indexOf(cur);
        pos.textContent = one ? (i + 1) + ' / ' + ids.length : ids.length + ' rész';
        root.classList.toggle('lx-np', one && i > 0);
        tns[0].disabled = one && !i; tns[1].disabled = one && i === ids.length - 1;
        /* a részek listájában az aktuális rész rögtön ki van jelölve, nem csak görgetés után */
        [].forEach.call(root.querySelectorAll('.lx-ml a[data-sec]'), function (x) { if (x.getAttribute('data-sec') === cur) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        var li = root.querySelector('.lx-ml a[data-sec="' + cur + '"]'), sc = li && li.closest('.lx-ml');
        if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = li.offsetLeft - 24;
      }
      function focusSec(x) {
        try { if (m === 'one') window.scrollTo(0, 0); else x.scrollIntoView({ block: 'start' }); } catch (e) { /* régi böngésző */ }
        var h = x.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
      function go(sid) {
        var ch = sid !== cur; cur = sid; apply(); focusSec(byId(sid)); addr(sid, ch);
        if (o.onShow) o.onShow(sid);
      }
      /* részenkénti nézetben minden rész külön előzménybejegyzés: a böngésző Vissza gombja az előző részre visz, nem ki a leckéből */
      function addr(sid, ch) { if (!o.href) return; try { if (ch && m === 'one') { hist[location.hash] = hist[location.hash] || was; history.pushState(null, '', o.href(sid)); } else history.replaceState(history.state, '', o.href(sid)); hist[location.hash] = was = sid; } catch (e) { /* file:// vagy beágyazás */ } }
      function inView() { var best = cur; secs.some(function (x) { var r = x.getBoundingClientRect(); if (r.bottom > window.innerHeight * 0.3) { best = x.getAttribute('data-sec'); return true; } return false; }); return best; }
      tog.addEventListener('click', function () {
        if (m === 'one') { m = 'all'; apply(); focusSec(byId(cur)); }
        else { cur = inView(); m = 'one'; apply(); focusSec(byId(cur)); }
        U.lsSet(KEY, m); ERS.ui.say(m === 'one' ? 'Részenkénti nézet' : 'A teljes lecke egy oldalon');
      });
      root.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-ch]');
        if (b && root.contains(b)) {
          e.preventDefault();
          var x = b.closest('.lxc'), sid = x.getAttribute('data-sec'), i = ids.indexOf(sid);
          if (b.getAttribute('data-ch') === 'prev') { if (i > 0) go(ids[i - 1]); return; }
          if (seen.indexOf(sid) < 0) seen.push(sid);
          if (o.onFinish) o.onFinish(sid);
          if (i < ids.length - 1) go(ids[i + 1]);
          return;
        }
        /* fejezettérkép, ugrólinkek: ha a cél egy rejtett fejezetben van, előbb azt mutatjuk (a lap saját kezelője görget) */
        var a = e.target.closest && e.target.closest('[data-scroll]');
        if (a) { var tg = document.getElementById(a.getAttribute('data-scroll')), c0 = cur; if (tg) reveal(tg);
          /* a kiválasztott rész a címbe is bekerül: újratöltéskor és Vissza gombnál ugyanide érkezel */
          var sx = tg && tg.closest('.lxc[data-sec]');
          if (sx && root.contains(sx) && o.href) { addr(sx.getAttribute('data-sec'), cur !== c0); if (o.onShow) o.onShow(sx.getAttribute('data-sec')); } }
      }, true);
      function reveal(el) {
        /* léptethető kérdéssorban a keresett kérdésig lépünk */
        var qi = el.closest && el.closest('.f-qi'), nx = qi && qi.closest('.f-qz').querySelector('[data-qn="1"]'); while (qi && qi.hidden && nx && !nx.disabled) nx.click();
        if (!el) return;
        var d = el.closest('details'); if (d && !d.open) d.open = true;
        if (m !== 'one') return;
        var x = el.closest('.lxc[data-sec]');
        if (x && x.hidden) { cur = x.getAttribute('data-sec'); apply(); if (o.onShow) o.onShow(cur); }
        else if (end && end.contains(el) && end.hidden) { cur = ids[ids.length - 1]; apply(); }
      }
      apply();
      var hist = {}, was = cur; hist[location.hash] = cur;
      last = { back: function () { var sid = root.isConnected && m === 'one' && hist[location.hash]; if (!sid) return false; cur = was = sid; apply(); if (!(history.state && history.state.ersY > 0)) focusSec(byId(sid)); if (o.onShow) o.onShow(sid); return true; }, reveal: reveal, show: function (sid) { if (ids.indexOf(sid) >= 0) { cur = sid; apply(); } }, mode: function () { return m; }, current: function () { return cur; } };
      return last;
    }
    return { mount: mount, reveal: function (el) { if (last) last.reveal(el); }, back: function () { return !!last && last.back(); }, pref: pref };
  })();

  /* ================= görgetés és Vissza gomb ================= */
  /* A görgetési helyet az előzménybejegyzés őrzi (history.state.ersY): Vissza után ugyanoda érkezel, új linkre a lap tetejére. */
  (function () {
    if (!window.addEventListener || !document.addEventListener) return;
    var t = 0, busy = 0;
    function keep() { clearTimeout(t); t = 0; if (Date.now() < busy) return; try { history.replaceState(Object.assign({}, history.state, { ersY: Math.round(window.scrollY) }), ''); } catch (e) { /* beágyazás */ } }
    window.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(keep, 200); }, { passive: true });
    document.addEventListener('click', function () { if (t) keep(); }, true);
    window.addEventListener('hashchange', function () {
      var y = history.state && history.state.ersY, end = Date.now() + 1500; clearTimeout(t);
      if (!(y > 0)) return;
      busy = end;
      var stop = function () { busy = 0; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { window.addEventListener(k, stop, { passive: true, once: true }); });
      (function step() {
        if (!busy) return;
        if (Math.abs(window.scrollY - y) > 2 && document.documentElement.scrollHeight >= y + window.innerHeight - 2) window.scrollTo({ top: y, behavior: 'instant' });
        if (Date.now() < end - 900 || (Date.now() < end && Math.abs(window.scrollY - y) > 2)) requestAnimationFrame(step); else busy = 0;
      })();
    });
    /* Vissza ugyanabban a leckében: csak a részt váltjuk, a lap nem épül újra (a megkezdett válaszok megmaradnak) */
    window.addEventListener('hashchange', function (e) { if (ERS.chapters.back()) e.stopImmediatePropagation(); });
  })();
  if (window.addEventListener && document.addEventListener) (function () {
  /* Escape: a nyitott Tartalom és a Kiemelések is bezárul, a fókusz a gombjára kerül */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var dd = document.querySelector('.hl-dd[open]');
    if (dd) { dd.open = false; dd.querySelector('summary').focus(); }
  });
  /* nyomtatás: a lenyílók nyitva, a színek világosak (sötét témából is olvasható papír); utána minden visszaáll */
  (function () {
    var th = null, R = document.documentElement;
    window.addEventListener('beforeprint', function () {
      [].forEach.call(document.querySelectorAll('main details:not([open])'), function (d) { d.open = true; d.setAttribute('data-po', ''); });
      if (th == null) th = R.getAttribute('data-theme') || ''; R.setAttribute('data-theme', 'light');
    });
    window.addEventListener('afterprint', function () {
      [].forEach.call(document.querySelectorAll('main details[data-po]'), function (d) { d.open = false; d.removeAttribute('data-po'); });
      if (th) R.setAttribute('data-theme', th); th = null;
    });
  })();
  /* a feladatlapok képei: ha internet nélkül nem jönnek le, a törött ikon helyett magyarázat áll */
  document.addEventListener('error', function (e) {
    var im = e.target; if (!im || im.tagName !== 'IMG' || !im.closest('main,dialog') || im.hidden) return;
    var s = document.createElement('span'); s.className = 'ers-noimg';
    s.textContent = navigator.onLine === false ? 'Ez a kép internet nélkül nem érhető el. A kezdőoldalon, a „Telepítés és offline” résznél előre letöltheted.' : 'Ez a kép most nem töltődött be. Frissítsd az oldalt.';
    im.hidden = true; im.parentNode.insertBefore(s, im.nextSibling);
  }, true);
  /* széles képlet vagy táblázat: ha vízszintesen görgethető, billentyűzettel is elérhető */
  function scrollable() { [].forEach.call(document.querySelectorAll('main .mathblock, main .katex-display, main .table-wrap, .lbbody'), function (x) { if (x.scrollWidth > x.clientWidth + 1 || (x.className === 'lbbody' && x.scrollHeight > x.clientHeight)) { if (!x.hasAttribute('tabindex') && !x.closest('[aria-hidden="true"]')) { x.setAttribute('tabindex', '0'); x.setAttribute('role', 'group'); x.setAttribute('aria-label', 'Görgethető rész'); } } }); }
  ['click', 'hashchange', 'load', 'keyup'].forEach(function (k) { window.addEventListener(k, function () { setTimeout(scrollable, 350); }); });

  })();
  /* nagyított kép: a telefon Vissza gombja csak az ablakot zárja be, az oldalt nem hagyja el */
  ERS.backCloses = function (d) {
    try { history.pushState(Object.assign({}, history.state, { ersDlg: 1 }), ''); } catch (e) { return; }
    var off = function () { window.removeEventListener('popstate', pop); d.removeEventListener('close', cl); };
    var pop = function () { off(); if (d.open) d.close(); };
    var cl = function () { off(); if (history.state && history.state.ersDlg) history.back(); };
    window.addEventListener('popstate', pop); d.addEventListener('close', cl);
  };

  /* „Bővebben”: kiegészítő rész összecsukva (semmi nem vész el, csak nem ez az első, amit látsz) */
  ERS.more = function (summary, html) {
    return '<details class="ers-more"><summary><span class="ers-more-k">Bővebben</span><span class="ers-more-t">' + U.esc(summary) + '</span></summary><div class="ers-more-b">' + html + '</div></details>';
  };

  /* ================= filter: kereshető, szűrhető, csoportosított referencialisták ================= */
  /* Az app a teljes listát rajzolja ki; ez csak elrejt és kinyit. Szerkezet:
       form.ers-fl > input[data-fl-q] (+ select[data-fl-g]) + [data-fl-n] (élő találatszám) + button[data-fl-all]
       details.ers-flg (csoport; summary-ban [data-fl-c] darabszám) > … [data-fq="ékezet nélküli szöveg"][data-fg="szűrőkulcs …"]
     Mobilon a csoportok alapból csukva, asztalin nyitva; kereséskor/szűréskor a találatos csoportok kinyílnak.
     o: { noun: 'fogalom', onChange(q, g) – pl. az URL frissítése } */
  ERS.filter = (function () {
    function isMobile(root) { var w = root.ownerDocument.defaultView; return !!(w.matchMedia && w.matchMedia('(max-width: 719px)').matches); }
    /* a csoportok állapota a (már elrejtett/megjelenített) tételek alapján: üres csoport rejtve, darabszám,
       szűrésnél a találatos csoport nyitva; alaphelyzetben (initial) mobilon csukva, asztalin nyitva */
    function syncGroups(root, item, active, initial) {
      var mobile = isMobile(root);
      /* alcsoport (pl. egy lecke kártyái): rejtve, ha nincs benne látható tétel */
      [].forEach.call(root.querySelectorAll('[data-fl-sub]'), function (sb) { sb.hidden = ![].some.call(sb.querySelectorAll(item), function (x) { return !x.hidden; }); });
      [].forEach.call(root.querySelectorAll('.ers-flg'), function (gr) {
        var k = [].filter.call(gr.querySelectorAll(item), function (x) { return !x.hidden; }).length;
        gr.hidden = !k;
        var c = gr.querySelector('[data-fl-c]'); if (c) c.textContent = String(k);
        if (active) { if (k) gr.open = true; }
        else if (initial) gr.open = !mobile;
      });
      allLabel(root);
    }
    function allLabel(root) {
      var all = root.querySelector('[data-fl-all]'); if (!all) return;
      var vis = [].filter.call(root.querySelectorAll('.ers-flg'), function (g) { return !g.hidden; }), openN = vis.filter(function (g) { return g.open; }).length;
      var shut = vis.length && openN === vis.length;
      all.textContent = shut ? 'Összes becsukása' : 'Összes kinyitása';
      all.setAttribute('data-shut', shut ? '1' : '');
    }
    function wireAll(root) {
      if (root.getAttribute('data-fl-wired')) return; root.setAttribute('data-fl-wired', '1');
      var all = root.querySelector('[data-fl-all]');
      if (all) all.addEventListener('click', function () {
        var shut = all.getAttribute('data-shut') === '1';
        [].forEach.call(root.querySelectorAll('.ers-flg'), function (gr) { if (!gr.hidden) gr.open = !shut; });
        allLabel(root);
      });
      [].forEach.call(root.querySelectorAll('.ers-flg'), function (gr) { gr.addEventListener('toggle', function () { allLabel(root); }); });
    }
    function mount(root, o) {
      o = o || {};
      var form = root.querySelector('.ers-fl'); if (!form) return null;
      var qi = form.querySelector('[data-fl-q]'), gs = form.querySelector('[data-fl-g]'), cnt = root.querySelector('[data-fl-n]');
      var empty = root.querySelector('[data-fl-empty]'), items = [].slice.call(root.querySelectorAll('[data-fq]'));
      var total = items.length, noun = o.noun || 'tétel', timer = null;
      function run(initial) {
        var q = U.norm(qi ? qi.value : ''), g = gs ? gs.value : '', words = q ? q.split(' ') : [], n = 0;
        items.forEach(function (it) {
          var t = it.getAttribute('data-fq') || '', fg = ' ' + (it.getAttribute('data-fg') || '') + ' ';
          var ok = (!g || fg.indexOf(' ' + g + ' ') >= 0) && words.every(function (w) { return t.indexOf(w) >= 0; });
          it.hidden = !ok; if (ok) n++;
        });
        syncGroups(root, '[data-fq]', !!(q || g), initial);
        if (cnt) cnt.textContent = (q || g) ? n + ' találat (összesen ' + total + ' ' + noun + ')' : total + ' ' + noun;
        if (empty) empty.hidden = n > 0;
        if (!initial && o.onChange) o.onChange(qi ? qi.value : '', g);
      }
      if (qi) qi.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { run(false); }, 120); });
      if (gs) gs.addEventListener('change', function () { run(false); });
      form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); run(false); });
      wireAll(root);
      run(true);
      return { run: function () { run(false); } };
    }
    /* saját szűrőlogikájú oldalakhoz (a tételek hidden-jét az app állítja): o: { item: szelektor, active: van-e szűrés, initial } */
    function sync(root, o) {
      if (!root) return;
      o = o || {};
      wireAll(root);
      syncGroups(root, o.item || '[data-fq]', !!o.active, !!o.initial);
    }
    /* segéd a jelöléshez: a kereső űrlap HTML-je (opts: { id, label, value, groupLabel, groupOptions:[[érték, felirat]], groupValue }) */
    function formHTML(x) {
      var id = x.id || 'fl';
      return '<form class="ers-fl" role="search" aria-label="' + U.esc(x.aria || 'Szűrés') + '">' +
        '<div class="ers-fl-f"><label for="' + id + '-q">' + U.esc(x.label || 'Keresés') + '</label><input type="search" id="' + id + '-q" data-fl-q autocomplete="off" value="' + U.esc(x.value || '') + '"></div>' +
        (x.groupOptions && x.groupOptions.length ? '<div class="ers-fl-f"><label for="' + id + '-g">' + U.esc(x.groupLabel || 'Témakör') + '</label><select id="' + id + '-g" data-fl-g><option value="">Mind</option>' +
          x.groupOptions.map(function (o) { return '<option value="' + U.esc(o[0]) + '"' + (o[0] === x.groupValue ? ' selected' : '') + '>' + U.esc(o[1]) + '</option>'; }).join('') + '</select></div>' : '') +
        '<button type="button" class="ers-btn ghost" data-fl-all>Összes kinyitása</button></form>' +
        '<p class="ers-fl-n" data-fl-n role="status" aria-live="polite"></p><p class="ers-fl-empty" data-fl-empty hidden>Nincs találat. Próbáld rövidebb szóval, vagy válaszd a „Mind” szűrőt.</p>';
    }
    function groupHTML(title, inner, extraCls) {
      return '<details class="ers-flg' + (extraCls ? ' ' + extraCls : '') + '"><summary><span class="ers-flg-t">' + U.esc(title) + '</span><span class="ers-flg-c" data-fl-c></span></summary><div class="ers-flg-b">' + inner + '</div></details>';
    }
    return { mount: mount, sync: sync, formHTML: formHTML, groupHTML: groupHTML };
  })();

  /* ================= ladder: lépcsőzetes segítség ================= */
  /* Négy lépcső: 1. feladatértelmezés → 2. első támpont → 3. részlépések egyenként → 4. teljes megoldás.
     Mindig csak a következő lépcső nyílik; a teljes megoldás a részlépések után, vagy külön, megerősített kérésre.
     Az állás feladatonként megmarad (erettsegi:ladder → { "<tárgy>:<feladat>": { l: 0–4, s: megnyitott részlépések } }).
     Csak a meglévő adatból dolgozik: amelyik lépcsőhöz nincs tartalom, az kimarad.
     html(o) → jelölés; mount(root, o) → működés. o: { id, title, lead, read, hint, steps: [{ label, html }], full, fullLabel, onChange(st),
       gate: { from: 3, open: false, note, onBlocked() } } – „előbb próbáld meg”: a from-adik lépcsőtől csak unlock() után lehet továbblépni.
     ERS.ladder.unlock(gyökér) a gyökérben lévő összes lépcső zárját feloldja (pl. amikor a diák leírta a válaszát).
     Lusta tartalom: ha egy lépcső (vagy részlépés html-je) értéke true, a jelölésben üres marad, és a mount o.fill(lépcső, részlépés-index)
     függvénye tölti ki, amikor kinyílik (pl. képletek kirajzolása csak akkor, ha a diák tényleg megnézi). o.level: a cím szintje (alap: 2). */
  ERS.ladder = (function () {
    var KEY = ERS.SHARED_PREFIX + 'ladder', MAX = 600;
    var NAMES = ['', 'Feladatértelmezés', 'Első támpont', 'Részlépések', 'Teljes megoldás'];
    function load() { var m = U.json(KEY, {}); return U.isObj(m) ? m : {}; }
    function get(id) {
      var e = load()[id];
      if (!U.isObj(e)) return { l: 0, s: 0 };
      var l = Math.round(Number(e.l)), s = Math.round(Number(e.s));
      return { l: l >= 0 && l <= 4 ? l : 0, s: s > 0 ? s : 0 };
    }
    function put(id, st) {
      var m = load();
      if (!st.l) delete m[id]; else m[id] = { l: st.l, s: st.s, t: Date.now() };
      var ks = Object.keys(m);
      if (ks.length > MAX) ks.sort(function (a, b) { return (m[a].t || 0) - (m[b].t || 0); }).slice(0, ks.length - MAX).forEach(function (k) { delete m[k]; });
      U.lsSet(KEY, JSON.stringify(m));
    }
    function slug(id) { return 'lad-' + String(id).replace(/[^a-zA-Z0-9_-]+/g, '-'); }
    function has(o, lv) { return lv === 1 ? !!o.read : lv === 2 ? !!o.hint : lv === 3 ? !!(o.steps && o.steps.length) : !!o.full; }
    function html(o) {
      var p = slug(o.id), steps = o.steps || [], hl = Math.min(Math.max(+o.level || 2, 2), 5), ht = 'h' + hl, hr = 'h' + (hl + 1);
      var lazy = function (x) { return x === true ? ' data-fill=""' : ''; }, body = function (x) { return x === true ? '' : x; };
      var rung = function (lv, b, lz) {
        if (!has(o, lv)) return '';
        var name = lv === 4 && o.fullLabel ? o.fullLabel : NAMES[lv];
        return '<li class="ers-lad-s is-locked" data-lv="' + lv + '"><span class="ers-lad-n" aria-hidden="true">' + lv + '</span>' +
          '<' + hr + ' class="ers-lad-h" id="' + p + '-h' + lv + '" tabindex="-1">' + U.esc(name) + (lv === 3 ? ' <span class="ers-lad-c">(' + steps.length + ')</span>' : '') +
          '<span class="ers-lad-lk"> – még zárva</span></' + hr + '><div class="ers-lad-b" id="' + p + '-b' + lv + '"' + (lz || '') + ' hidden>' + b + '</div></li>';
      };
      var sub = '<ol class="ers-lad-sub">' + steps.map(function (s, i) {
        return '<li data-si="' + i + '" tabindex="-1" hidden>' + (s.label ? '<b class="ers-lad-sl">' + U.esc(s.label) + '</b> ' : '') + '<div class="ers-lad-st"' + lazy(s.html) + '>' + body(s.html) + '</div></li>';
      }).join('') + '</ol>';
      return '<section class="ers-lad" data-lad="' + U.esc(o.id) + '" aria-labelledby="' + p + '-t">' +
        '<' + ht + ' class="ers-lad-t" id="' + p + '-t">' + U.esc(o.title || 'Segítség lépésenként') + '</' + ht + '>' +
        '<p class="ers-sub">' + (o.lead || 'Előbb próbáld meg egyedül. Ha elakadsz, mindig csak a következő lépcsőt nyisd ki: így a megoldás nagyobb része a tiéd marad.') + '</p>' +
        '<ol class="ers-lad-list">' + rung(1, body(o.read), lazy(o.read)) + rung(2, body(o.hint), lazy(o.hint)) + rung(3, sub) + rung(4, body(o.full), lazy(o.full)) + '</ol>' +
        (o.gate ? '<p class="ers-lad-gate" id="' + p + '-gate" hidden>' + (o.gate.note || 'Előbb próbáld meg megoldani: utána nyílik a következő lépcső.') + '</p>' : '') +
        '<div class="ers-lad-act"><button type="button" class="ers-btn primary" data-lad-next></button>' +
        '<button type="button" class="ers-btn ghost" data-lad-full>Teljes megoldás most</button>' +
        '<button type="button" class="ers-btn ghost" data-lad-reset hidden>Elölről</button></div>' +
        '<p class="ers-sr" data-lad-live role="status" aria-live="polite"></p></section>';
    }
    function mount(root, o) {
      var box = root && (root.matches && root.matches('.ers-lad') ? root : root.querySelector('.ers-lad'));
      if (!box) return null;
      o = o || {};
      var id = o.id || box.getAttribute('data-lad'), nSteps = box.querySelectorAll('.ers-lad-sub > li').length;
      var levels = [].map.call(box.querySelectorAll('.ers-lad-s'), function (li) { return +li.getAttribute('data-lv'); });
      var gate = o.gate || null, gateEl = box.querySelector('.ers-lad-gate');
      var st = get(id), next = box.querySelector('[data-lad-next]'), full = box.querySelector('[data-lad-full]'), reset = box.querySelector('[data-lad-reset]'), live = box.querySelector('[data-lad-live]');
      if (levels.indexOf(st.l) < 0 && st.l) st.l = levels.filter(function (x) { return x <= st.l; }).pop() || 0;
      if (st.s > nSteps) st.s = nSteps;
      if (gate && !gate.open && st.l >= gate.from) { st.l = levels.filter(function (x) { return x < gate.from; }).pop() || 0; st.s = 0; }
      function gated() { if (!gate || gate.open) return false; var nx = st.l === 3 && st.s < nSteps ? 3 : nextLevel(); return !!nx && nx >= gate.from; }
      function nextLevel() { return levels.filter(function (x) { return x > st.l; })[0] || 0; }
      function label() {
        if (st.l === 3 && st.s < nSteps) return 'Következő részlépés (' + (st.s + 1) + '/' + nSteps + ')';
        var nx = nextLevel();
        if (!nx) return '';
        if (nx === 1) return 'Mutasd a feladatértelmezést';
        if (nx === 2) return 'Kérek egy támpontot';
        if (nx === 3) return 'Első részlépés (1/' + nSteps + ')';
        return 'Mutasd a teljes megoldást';
      }
      function fill(el, lv, si) {
        if (!el || !el.hasAttribute('data-fill')) return;
        el.removeAttribute('data-fill');
        if (o.fill) { try { el.innerHTML = o.fill(lv, si) || ''; } catch (e) { el.textContent = 'Ez a rész most nem jeleníthető meg.'; } }
      }
      function apply() {
        [].forEach.call(box.querySelectorAll('.ers-lad-s'), function (li) {
          var lv = +li.getAttribute('data-lv'), open = lv <= st.l;
          if (open) fill(li.querySelector('.ers-lad-b'), lv);
          li.classList.toggle('is-locked', !open); li.classList.toggle('is-open', open);
          li.querySelector('.ers-lad-b').hidden = !open;
          var lk = li.querySelector('.ers-lad-lk'); if (lk) lk.hidden = open;
        });
        [].forEach.call(box.querySelectorAll('.ers-lad-sub > li'), function (li, i) { li.hidden = !(st.l > 3 || (st.l === 3 && i < st.s)); if (!li.hidden) fill(li.querySelector('.ers-lad-st'), 3, i); });
        var lb = label(), g = gated();
        next.hidden = !lb; next.textContent = lb;
        if (g) { next.setAttribute('aria-disabled', 'true'); if (gateEl) next.setAttribute('aria-describedby', gateEl.id); }
        else { next.removeAttribute('aria-disabled'); next.removeAttribute('aria-describedby'); }
        next.classList.toggle('is-gated', g);
        if (gateEl) gateEl.hidden = !g;
        full.hidden = st.l >= 4 || levels.indexOf(4) < 0 || nextLevel() === 4 || (!!gate && !gate.open);
        reset.hidden = !st.l;
        box.classList.toggle('is-done', st.l >= 4);
      }
      function announce(el, txt) {
        if (el) { try { el.scrollIntoView({ block: 'nearest' }); } catch (e) { /* régi böngésző */ } }
        if (live) { live.textContent = ''; setTimeout(function () { live.textContent = txt; }, 30); }
      }
      function changed() { put(id, st); if (o.onChange) o.onChange({ l: st.l, s: st.s }); }
      function step() {
        if (gated()) { announce(gateEl, gateEl ? gateEl.textContent : ''); if (gate.onBlocked) gate.onBlocked(); return; }
        if (st.l === 3 && st.s < nSteps) {
          st.s++; apply(); changed();
          var li = box.querySelector('.ers-lad-sub > li[data-si="' + (st.s - 1) + '"]');
          announce(li, st.s + '. részlépés: ' + (li ? li.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : ''));
          return;
        }
        var nx = nextLevel(); if (!nx) return;
        st.l = nx; if (nx === 3) st.s = 1; if (nx === 4) st.s = nSteps;
        apply(); changed();
        var b = box.querySelector('#' + slug(id) + '-b' + nx);
        announce(b, nx + '. lépcső megnyitva: ' + NAMES[nx] + '. ' + (b ? b.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : ''));
        if (st.l >= 4) { var h = box.querySelector('#' + slug(id) + '-h4'); if (h) h.focus({ preventScroll: true }); }
      }
      next.addEventListener('click', step);
      full.addEventListener('click', function () {
        ERS.ui.dialog({
          title: 'Megnézed most a teljes megoldást?',
          body: '<p>A részlépéseket egyenként kinyitva többet tanulsz: minden lépés után még te gondolhatod tovább. A teljes megoldás után már nehéz „elfelejteni”, mi volt a jó válasz.</p>',
          actions: [{ label: 'Mégse, inkább lépésenként', value: 'no', kind: 'ghost' }, { label: 'Igen, mutasd', value: 'yes', kind: 'primary' }]
        }).then(function (v) {
          if (v !== 'yes') return;
          st.l = 4; st.s = nSteps; apply(); changed();
          var h = box.querySelector('#' + slug(id) + '-h4');
          announce(h, 'A teljes megoldás megnyitva.');
          if (h) h.focus({ preventScroll: true });
        });
      });
      reset.addEventListener('click', function () {
        st = { l: 0, s: 0 }; apply(); changed(); next.focus({ preventScroll: true });
        announce(null, 'A segítség újra zárva. Próbáld meg előbb egyedül.');
      });
      apply();
      var ctl = {
        state: function () { return { l: st.l, s: st.s }; },
        unlock: function () { if (!gate || gate.open) return false; gate.open = true; apply(); return true; },
        focus: function () { if (!next.hidden) next.focus({ preventScroll: true }); }
      };
      box._ersLad = ctl;
      return ctl;
    }
    function unlock(root) { var n = 0; [].forEach.call((root || document).querySelectorAll('.ers-lad'), function (b) { if (b._ersLad && b._ersLad.unlock()) n++; }); return n; }
    return { html: html, mount: mount, unlock: unlock, get: get, KEY: KEY };
  })();

  /* ================= onboard: közös terv (melyik tárgyak, napi idő, heti napok) =================
     Nem felugró ablak: a kezdőoldalon beágyazott űrlap, a tantárgyak kezdőlapján egy kis kártya (a beállítás párbeszédablakban nyílik).
     A napi időkeret a kiválasztott tárgyak között a hátralévő leckék ideje és a vizsgáig hátralévő napok arányában oszlik meg
     (a leckék száma a közös oldalon: window.__SITE__.totals; egy lecke átlagos ideje: LMIN). Az összeg mindig a megadott napi idő. Az adapterek (adopt) a tantárgyak saját beállításaiba is beírják
     – egyszer, minden mentés után (erettsegi:adopt:<tárgy>). */
  ERS.onboard = (function () {
    var MINS = [20, 30, 45, 60, 90, 120, 180], NAMES = { m: 'Magyar', t: 'Töri', e: 'Matek' }, LMIN = { m: 45, t: 45, e: 90 }; // egy lecke kb. ennyi perc
    function totals() { var s = root.__SITE__; return s && U.isObj(s.totals) ? s.totals : null; }
    function split(prof, today) {
      prof = prof || ERS.profile.get(); if (!prof) return null;
      var tot = totals() || {}, w = {}, sum = 0, out = {};
      today = today || U.today();
      prof.subjects.forEach(function (s) {
        var done = 0; try { done = SUBJ[s].summary(null).done; } catch (e) { done = 0; }
        var left = tot[s] ? Math.max(1, tot[s] - done) : 10, days = ERS.exams[s] ? U.diffDays(ERS.exams[s], today) : null;
        w[s] = left * (LMIN[s] || 45) / Math.max(7, days == null || days < 0 ? 365 : days); sum += w[s];
      });
      /* 5 perces egységek: tárgyanként legalább 10 (kis napi időnél 5) perc; ami a kerekítésen elcsúszik, az a leginkább rövidre vagy hosszúra kerekített tárgyhoz kerül */
      var n = prof.subjects.length, min = prof.dailyMin / n >= 10 ? 2 : 1, units = Math.max(n * min, Math.round(prof.dailyMin / 5)), used = 0, raw = {};
      prof.subjects.forEach(function (s) { raw[s] = units * w[s] / (sum || 1); out[s] = Math.max(min, Math.round(raw[s])); used += out[s]; });
      while (used !== units) {
        var d = used < units ? 1 : -1, pick = null;
        prof.subjects.forEach(function (s) { if (d < 0 && out[s] <= min) return; if (pick == null || d * (raw[s] - out[s]) > d * (raw[pick] - out[pick])) pick = s; });
        if (pick == null) break;
        out[pick] += d; used += d;
      }
      prof.subjects.forEach(function (s) { out[s] *= 5; });
      return out;
    }
    function formHTML(prof, idp) {
      idp = idp || 'ers-ob';
      prof = prof || { subjects: ERS.SUBJECT_IDS.slice(), dailyMin: 60, days: 5 };
      var site = root.__SITE__ || {}, subs = Array.isArray(site.subjects) && site.subjects.length ? site.subjects.map(function (x) { return x.k; }) : ERS.SUBJECT_IDS;
      return '<fieldset class="ers-rs ers-ob-s"><legend>Melyik tárgyakból érettségizel?</legend>' + subs.filter(function (s) { return SUBJ[s]; }).map(function (s) {
        return '<label><input type="checkbox" name="' + idp + '-s" value="' + s + '"' + (prof.subjects.indexOf(s) >= 0 ? ' checked' : '') + '><span>' + U.esc(SUBJ[s].name) + (ERS.exams[s] ? '<span class="ers-sub">írásbeli: ' + U.esc(ERS.exams[s].replace(/-/g, '. ')) + '.</span>' : '') + '</span></label>';
      }).join('') + '</fieldset>' +
        '<div class="ers-ob-g"><label class="ers-ob-f" for="' + idp + '-min">Napi tanulási idő összesen<select id="' + idp + '-min">' + MINS.map(function (m) { return '<option value="' + m + '"' + (m === prof.dailyMin ? ' selected' : '') + '>' + (m < 60 ? m + ' perc' : m % 60 ? Math.floor(m / 60) + ' óra ' + (m % 60) + ' perc' : (m / 60) + ' óra') + '</option>'; }).join('') +
        (MINS.indexOf(prof.dailyMin) < 0 ? '<option value="' + prof.dailyMin + '" selected>' + prof.dailyMin + ' perc</option>' : '') + '</select></label>' +
        '<label class="ers-ob-f" for="' + idp + '-days">Hány napot tanulsz egy héten?<select id="' + idp + '-days">' + [1, 2, 3, 4, 5, 6, 7].map(function (d) { return '<option value="' + d + '"' + (d === prof.days ? ' selected' : '') + '>' + d + ' nap</option>'; }).join('') + '</select></label></div>';
    }
    function read(rootEl, idp) {
      idp = idp || 'ers-ob';
      var subs = [].slice.call(rootEl.querySelectorAll('input[name="' + idp + '-s"]:checked')).map(function (i) { return i.value; });
      var min = parseInt((rootEl.querySelector('#' + idp + '-min') || {}).value, 10), days = parseInt((rootEl.querySelector('#' + idp + '-days') || {}).value, 10);
      return { subjects: subs, dailyMin: min >= 10 && min <= 600 ? min : 60, days: days >= 1 && days <= 7 ? days : 5 };
    }
    function save(v) {
      if (!v.subjects.length) return null;
      var p = ERS.profile.set({ subjects: v.subjects, dailyMin: v.dailyMin, days: v.days, onboarded: Date.now() });
      p = ERS.profile.set({ split: split(p) });
      return p;
    }
    /* a tantárgy saját beállításaiba: fn(profil, perc a tárgyra) – mentésenként egyszer */
    function adopt(subj, fn) {
      var p = ERS.profile.get(); if (!p || !p.onboarded || p.subjects.indexOf(subj) < 0) return false;
      var key = ERS.SHARED_PREFIX + 'adopt:' + subj;
      if (U.lsGet(key) === String(p.onboarded)) return false;
      var sp = split(p) || {};
      try { fn(p, sp[subj] || null); } catch (e) { return false; }
      U.lsSet(key, String(p.onboarded)); return true;
    }
    function summaryText(p, sp) {
      return p.subjects.map(function (s) { return NAMES[s] + ' ' + (sp[s] || 0) + ' perc'; }).join(', ');
    }
    /* beállítás párbeszédablakban (a tantárgyi kártyáról) */
    function open() {
      var prof = ERS.profile.get(), err = false, val = null;
      return ERS.ui.dialog({
        title: 'Közös terv mindhárom tárgyhoz',
        body: '<p>Add meg, mely tárgyakból készülsz, és naponta mennyi időd van. A napi időt a tárgyak között a hátralévő leckék ideje és a vizsgáig hátralévő napok arányában osztjuk el; a tantárgyak saját terve is ehhez igazodik.</p>' + formHTML(prof, 'ers-obd') + '<p class="ers-note bad" id="ers-obd-err" hidden>Legalább egy tárgyat jelölj be.</p>',
        actions: [{ label: 'Mégse', value: 'no', kind: 'ghost' }, { label: 'Mentés', value: 'yes', kind: 'primary' }],
        beforeClose: function (d, v) { if (v === 'yes') { val = read(d, 'ers-obd'); err = !val.subjects.length; } }
      }).then(function (v) {
        if (v !== 'yes') return false;
        if (err) { ERS.ui.say('Nem mentettem: legalább egy tárgyat jelölj be.'); return false; }
        save(val); ERS.ui.say('A közös terv elmentve.'); return true;
      });
    }
    /* kis kártya a tantárgyak kezdőlapján (csak a közös oldalon, ahol a három tárgy együtt van) */
    function card(el, subj) {
      if (!el || !root.__SITE__ || !totals()) return;
      var p = ERS.profile.get(), site = root.__SITE__;
      var draw = function () {
        p = ERS.profile.get();
        var sp = p && p.onboarded ? split(p) : null;
        el.className = 'ers-ob';
        el.innerHTML = !sp
          ? '<p>Több tárgyból készülsz? <button type="button" class="ers-lb" data-ob="open">Állítsd be a napi idődet</button>, és szétosztjuk köztük.</p>'
          : '<p>Mai közös terv: <b>' + U.esc(summaryText(p, sp)) + '</b>' + (sp[subj] ? ' – ebből itt ' + sp[subj] + ' perc.' : '.') + ' Hetente ' + p.days + ' nap. <button type="button" class="ers-lb" data-ob="open">Módosítom</button></p>';
        var b = el.querySelector('[data-ob="open"]');
        if (b) b.onclick = function () { open().then(function (ok) { if (ok) { draw(); if (typeof el.onsaved === 'function') el.onsaved(); } }); };
      };
      draw();
    }
    return { split: split, formHTML: formHTML, read: read, save: save, adopt: adopt, open: open, card: card, summaryText: summaryText };
  })();

  root.ERS = ERS;
})(typeof window !== 'undefined' ? window : globalThis);
