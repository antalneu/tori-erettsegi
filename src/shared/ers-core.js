/* ERS – a három tantárgyi oldal (magyar, történelem, matek) és a közös kezdőoldal közös kódja.
   Egyetlen forrás: magyar-erettsegi-kozepszint/shared/ers-core.js. A töri tároló src/shared/ mappájában ennek pontos másolata van;
   a scripts/build-combined.mjs leáll, ha a kettő eltér. A közös oldalon mindhárom tantárgy ugyanazt az egy fájlt tölti be.
   Részei:
     ERS.util     – dátum, escape, localStorage, letöltés, ellenőrzőösszeg
     ERS.data     – adatdarabok lusta betöltése (a build data/<darab>.<hash>.json fájlokat ír; az egyfájlos változatban beágyazva)
     ERS.srs      – Leitner-ütemező (5 doboz, hosszú időközök, a vizsga dátumához igazítva)
     ERS.subjects – a három tantárgy tárolási formátuma (kártyaállapot olvasása és írása)
     ERS.sync     – másik fülben történt változás figyelése
     ERS.profile  – közös beállítások (melyik tantárgyak, napi idő)
     ERS.backup   – mentőfájl, emlékeztető, visszatöltés ütközéskezeléssel
     ERS.ui       – párbeszédablak, értesítés
     ERS.chapters – fejezetenkénti leckenézet „Kész, következő” gombbal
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

  /* ================= srs: Leitner-ütemező ================= */
  /* Doboz → a következő ismétlésig eltelő napok, ha tudtad (1. doboz: 1 nap … 5. doboz: 45 nap).
     „Nem tudtam”: 1. doboz, még ma újra. „Bizonytalan”: marad a dobozban, fél időközzel.
     A vizsga dátumához igazítás: az utolsó 14 napban legfeljebb a hátralévő idő fele, és minden kártya
     legkésőbb a vizsga előtti 2. napon esedékes – így a korán tanult anyag is előjön még a vizsga előtt. */
  ERS.srs = (function () {
    var BOX_DAYS = [0, 1, 3, 8, 21, 45];
    function fit(iv, today, exam) {
      if (!exam || iv <= 0 || !U.isDay(exam)) return iv;
      var left = U.diffDays(exam, today);
      if (left == null || left <= 0) return iv;
      if (left <= 14) iv = Math.min(iv, Math.max(1, Math.floor(left / 2)));
      if (left >= 3) iv = Math.min(iv, left - 2); else iv = 1;
      return Math.max(1, iv);
    }
    /* prev: {box} vagy null; grade: 0 nem tudtam, 1 bizonytalan, 2 tudtam */
    function next(prev, grade, o) {
      o = o || {};
      var today = o.today || U.today(), box = prev && prev.box >= 1 ? Math.min(5, Math.floor(prev.box)) : 0, nb, iv;
      if (grade <= 0) { nb = 1; iv = 0; }
      else if (grade === 1) { nb = Math.max(1, box); iv = nb <= 1 ? 1 : Math.max(1, Math.round(BOX_DAYS[nb] / 2)); }
      else { nb = box ? Math.min(5, box + 1) : 1; iv = BOX_DAYS[nb]; } // új kártya: 1. doboz (1 nap), utána 3, 8, 21, 45 nap
      iv = fit(iv, today, o.exam);
      var dueDay = U.addDays(today, iv), mid = U.parseDay(dueDay).getTime();
      return { box: nb, interval: iv, dueDay: dueDay, dueMs: mid, againMs: iv === 0 ? (o.now || Date.now()) + 10 * 60000 : mid };
    }
    /* esedékesség állapota: overdue (lejárt), due (ma), soon (3 napon belül), later */
    function status(due, today) {
      var d = U.toDay(due); today = today || U.today();
      if (!d) return 'new';
      var k = U.diffDays(d, today);
      return k < 0 ? 'overdue' : k === 0 ? 'due' : k <= 3 ? 'soon' : 'later';
    }
    function describe(iv) { return iv <= 0 ? 'még ma újra előjön' : iv === 1 ? 'holnap jön újra' : iv + ' nap múlva jön újra'; }
    /* áttekintés: items = [{ due (ms vagy nap), box, topic? }] → darabszámok, a következő 7 nap, a nehéz témák */
    var DOW = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'], DOW_S = ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'];
    function overview(items, today) {
      today = today || U.today();
      var o = { total: 0, overdue: 0, due: 0, soon: 0, later: 0, weak: 0, days: [], weakTopics: [] }, byDay = {}, tp = {};
      (items || []).forEach(function (it) {
        if (!it || !(it.box >= 1)) return;
        var d = U.toDay(it.due) || today, k = U.diffDays(d, today);
        o.total++;
        if (k < 0) o.overdue++; else if (k === 0) o.due++; else if (k <= 3) o.soon++; else o.later++;
        if (k >= 1 && k <= 7) byDay[k] = (byDay[k] || 0) + 1;
        if (it.box <= 1) { o.weak++; if (it.topic) tp[it.topic] = (tp[it.topic] || 0) + 1; }
      });
      for (var i = 1; i <= 7; i++) { var day = U.addDays(today, i), wd = U.parseDay(day).getDay(); o.days.push({ day: day, n: byDay[i] || 0, label: i === 1 ? 'holnap' : DOW[wd], short: DOW_S[wd] }); }
      o.weakTopics = Object.keys(tp).map(function (t) { return { topic: t, n: tp[t] }; }).sort(function (a, b) { return b.n - a.n || (a.topic < b.topic ? -1 : 1); }).slice(0, 3);
      return o;
    }
    /* áttekintő doboz (mindhárom tantárgyban ugyanaz): o.weakHref(topic) → link az adott téma kártyáihoz */
    function panelHTML(ov, o) {
      o = o || {};
      var max = Math.max.apply(null, ov.days.map(function (d) { return d.n; }).concat([1]));
      var cell = function (cls, n, label) { return '<div class="' + cls + '"><dt>' + label + '</dt><dd>' + n + '</dd></div>'; };
      return '<section class="ers-srs" aria-label="' + U.esc(o.label || 'Az ismétlés állása') + '">' +
        '<dl class="ers-srs-k">' + cell('od', ov.overdue, 'lejárt') + cell('du', ov.due, 'ma esedékes') + cell('so', ov.soon, '1–3 napon belül') + cell('la', ov.later, 'később') + '</dl>' +
        '<div class="ers-srs-w"><p class="ers-srs-h">A következő 7 nap</p><ol class="ers-srs-days">' + ov.days.map(function (d) {
          return '<li><span class="ers-srs-bar" style="height:' + Math.round(6 + 34 * d.n / max) + 'px" aria-hidden="true"></span><b>' + d.n + '</b><span aria-hidden="true">' + U.esc(d.short) + '</span><span class="ers-sr"> kártya: ' + U.esc(d.label) + '</span></li>';
        }).join('') + '</ol></div>' +
        (ov.weak ? '<p class="ers-srs-weak"><b>Érdemes átismételni:</b> ' + ov.weak + ' kártya van az 1. dobozban (ezeket legutóbb nem tudtad)' +
          (ov.weakTopics.length ? '; a legtöbb itt: ' + ov.weakTopics.map(function (t) { var lbl = U.esc(t.topic) + ' (' + t.n + ')'; return o.weakHref ? '<a href="' + U.esc(o.weakHref(t.topic)) + '">' + lbl + '</a>' : lbl; }).join(', ') : '') + '.</p>' : '') +
        '</section>';
    }
    /* az időközök leírása a magyarázó szövegekhez */
    function scheduleText(exam, today) {
      var t = 'Ha tudtad, a kártya egyre ritkábban jön elő: 1, 3, 8, 21, végül 45 nap múlva. Ha bizonytalan voltál, ugyanabban a dobozban marad, fele akkora szünettel; ha nem tudtad, az 1. dobozba kerül, és még ma újra előjön.';
      var left = exam ? U.diffDays(exam, today || U.today()) : null;
      if (left != null && left > 0) t += ' A vizsgáig ' + left + ' nap van: minden kártya legkésőbb a vizsga előtti második napon újra sorra kerül' + (left <= 14 ? ', és most már legfeljebb a hátralévő idő felét várja.' : '.');
      return t;
    }
    return { BOX_DAYS: BOX_DAYS, next: next, status: status, fit: fit, describe: describe, overview: overview, panelHTML: panelHTML, scheduleText: scheduleText };
  })();

  /* ================= subjects: a tantárgyak tárolása ================= */
  var SUBJ = ERS.subjects = {
    t: { id: 't', slug: 'tori', name: 'Történelem', short: 'Töri', prefixes: ['tortkozep.v1.'] },
    m: { id: 'm', slug: 'magyar', name: 'Magyar nyelv és irodalom', short: 'Magyar', prefixes: ['mner1:'] },
    e: { id: 'e', slug: 'matek', name: 'Matematika (emelt szint)', short: 'Matek', prefixes: ['emm.'] }
  };
  ERS.SUBJECT_IDS = ['m', 't', 'e'];
  ERS.SHARED_PREFIX = 'erettsegi:';
  /* kártyaállapotok: { kártyaazonosító: { box, dueDay } } */
  SUBJ.t.readCards = function (map) {
    var o = parseIn(map, 'tortkozep.v1.leitner', {}), out = {};
    Object.keys(U.isObj(o) ? o : {}).forEach(function (k) { var v = o[k]; if (U.isObj(v) && v.box >= 1) out[k] = { box: v.box, dueDay: U.toDay(v.due) }; });
    return out;
  };
  SUBJ.t.writeCard = function (id, st) {
    var k = 'tortkozep.v1.leitner', o = U.json(k, {}); if (!U.isObj(o)) o = {};
    o[id] = { box: st.box, due: st.dueDay }; return U.lsSet(k, JSON.stringify(o)) && ERS.touch('t');
  };
  SUBJ.m.readCards = function (map) {
    var s = parseIn(map, 'mner1:state', {}), c = U.isObj(s) && U.isObj(s.cards) ? s.cards : {}, out = {};
    Object.keys(c).forEach(function (k) { var v = c[k]; if (U.isObj(v) && v.box >= 1) out[k] = { box: v.box, dueDay: U.toDay(v.due) || U.today() }; });
    return out;
  };
  SUBJ.m.writeCard = function (id, st) {
    var k = 'mner1:state', s = U.json(k, null);
    if (!U.isObj(s)) return false; // a magyar oldal még nem hozta létre az állapotot: ilyenkor nincs mit frissíteni
    if (!U.isObj(s.cards)) s.cards = {};
    s.cards[id] = { box: st.box, due: st.dueMs }; return U.lsSet(k, JSON.stringify(s)) && ERS.touch('m');
  };
  SUBJ.e.readCards = function (map) {
    var c = parseIn(map, 'emm.cards', {}), out = {};
    Object.keys(U.isObj(c) ? c : {}).forEach(function (k) { var v = c[k]; if (U.isObj(v) && v.box >= 1) out[k] = { box: v.box, dueDay: U.toDay(v.due) || U.today() }; });
    return out;
  };
  SUBJ.e.writeCard = function (id, st) {
    var k = 'emm.cards', c = U.json(k, {}); if (!U.isObj(c)) c = {};
    c[id] = { box: st.box, due: st.againMs }; return U.lsSet(k, JSON.stringify(c)) && ERS.touch('e');
  };
  /* haladás röviden (mentés-összevetéshez és a közös kezdőoldalhoz) – map: { kulcs: nyers érték } vagy null (= localStorage) */
  SUBJ.t.summary = function (map) {
    var ls = parseIn(map, 'tortkozep.v1.lessons', {}), done = 0, started = 0;
    Object.keys(U.isObj(ls) ? ls : {}).forEach(function (k) { var v = ls[k]; if (!U.isObj(v)) return; var n = Array.isArray(v.steps) ? v.steps.length : 0; if (n >= 7) done++; else if (n || (Array.isArray(v.ch) && v.ch.length)) started++; });
    return { done: done, started: started, cards: Object.keys(SUBJ.t.readCards(map)).length };
  };
  SUBJ.m.summary = function (map) {
    var s = parseIn(map, 'mner1:state', {}), ls = U.isObj(s) && U.isObj(s.lessons) ? s.lessons : {}, done = 0, started = 0;
    Object.keys(ls).forEach(function (k) { var v = ls[k]; if (!U.isObj(v)) return; if (v.done) done++; else if ((v.steps || []).length || v.st) started++; });
    return { done: done, started: started, cards: Object.keys(SUBJ.m.readCards(map)).length };
  };
  SUBJ.e.summary = function (map) {
    var st = parseIn(map, 'emm.status', {}), done = 0, started = 0;
    Object.keys(U.isObj(st) ? st : {}).forEach(function (k) { var v = +st[k] || 0; if (v >= 2) done++; else if (v === 1) started++; });
    return { done: done, started: started, cards: Object.keys(SUBJ.e.readCards(map)).length };
  };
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

  /* ================= sync: másik fülben (pl. a közös ismétlésben) történt változás ================= */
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
        onboarded: Number(p.onboarded) || 0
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
    /* o: { title, body (HTML), actions: [{ label, value, kind: 'primary'|'ghost'|'bad' }], onOpen(dlg) } → Promise<value|null> */
    function dialog(o) {
      return new Promise(function (resolve) {
        var opener = document.activeElement, d = document.createElement('dialog');
        d.className = 'ers-dlg'; d.setAttribute('aria-labelledby', 'ers-dlg-t');
        d.innerHTML = '<form method="dialog" class="ers-dlg-in"><h2 id="ers-dlg-t">' + U.esc(o.title) + '</h2><div class="ers-dlg-b">' + (o.body || '') + '</div><div class="ers-dlg-a">' +
          (o.actions || [{ label: 'Rendben', value: 'ok', kind: 'primary' }]).map(function (a) { return '<button type="submit" class="ers-btn ' + (a.kind || '') + '" value="' + U.esc(a.value) + '">' + U.esc(a.label) + '</button>'; }).join('') + '</div></form>';
        document.body.appendChild(d);
        var done = false, finish = function (v) { if (done) return; done = true; try { d.close(); } catch (e) { /* már zárva */ } d.remove(); if (opener && opener.focus) opener.focus({ preventScroll: true }); resolve(v); };
        d.addEventListener('close', function () { finish(d.returnValue || null); });
        d.addEventListener('cancel', function () { d.returnValue = ''; });
        if (o.onOpen) o.onOpen(d);
        if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
        var first = d.querySelector('[autofocus]') || d.querySelector('.ers-dlg-a .ers-btn.ghost') || d.querySelector('.ers-dlg-a .ers-btn');
        if (first) first.focus();
      });
    }
    return { dialog: dialog, say: say };
  })();

  /* ================= backup: mentőfájl és visszatöltés ================= */
  ERS.backup = (function () {
    var PREFIXES = ['tortkozep.v1.', 'mner1:', 'emm.', ERS.SHARED_PREFIX];
    var LAST = ERS.SHARED_PREFIX + 'lastbackup', SNOOZE = ERS.SHARED_PREFIX + 'backup-snooze', PRE = ERS.SHARED_PREFIX + 'pre-restore';
    /* nem mentjük: ideiglenes és biztonsági másolatok, tesztkulcsok */
    var SKIP = /(__test|\.hibas$|:backup-\d+$|^erettsegi:(pre-restore|backup-snooze|lastbackup)$)/;
    function want(k) { return !!k && !SKIP.test(k) && PREFIXES.some(function (p) { return k.indexOf(p) === 0; }); }
    function groupOf(k) { for (var s in SUBJ) if (SUBJ[s].prefixes.some(function (p) { return k.indexOf(p) === 0; })) return s; return k.indexOf(ERS.SHARED_PREFIX + 'mod:') === 0 ? k.slice(ERS.SHARED_PREFIX.length + 4) : 'shared'; }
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
    function hasProgress(map) { return ERS.SUBJECT_IDS.some(function (s) { var x = SUBJ[s].summary(map); return x.done || x.started || x.cards; }); }
    function save() {
      var keys = collect();
      return build(keys).then(function (o) {
        var txt = JSON.stringify(o), name = 'erettsegi-mentes-' + U.today() + '.json';
        return U.download(name, txt).then(function () { U.lsSet(LAST, String(Date.now())); U.lsDel(SNOOZE); return { name: name, size: txt.length }; });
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
    function sumText(x, mod) { return x.done + ' kész lecke, ' + x.started + ' elkezdett, ' + x.cards + ' kártya' + (mod ? ' · módosítva: ' + U.huDate(mod) : ''); }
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
        onOpen: function (d) { d.addEventListener('submit', function () { list.forEach(function (r) { var x = d.querySelector('input[name="rs-' + r.id + '"]:checked'); choice[r.id] = x ? x.value : 'keep'; }); var sh = d.querySelector('input[name="rs-shared"]'); choice.shared = sh && sh.checked ? 'file' : 'keep'; }); }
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
        '<p class="ers-sub">A mentőfájl mindhárom tantárgy haladását, az ismétlési ütemezést és a közös beállításokat tartalmazza. Bármelyik böngészőben visszatölthető, akár a kezdőoldalon, akár egy tantárgy Haladás oldalán.</p>' +
        '<div class="ers-row"><button type="button" class="ers-btn primary" data-bk="save">Mentőfájl letöltése</button>' +
        '<label class="ers-btn ghost ers-file">Visszatöltés fájlból…<input type="file" accept="application/json,.json" data-bk="file"></label>' +
        (pre ? '<button type="button" class="ers-btn ghost" data-bk="pre">Visszatöltés előtti állapot letöltése</button><button type="button" class="ers-btn ghost" data-bk="undo">…visszaállítása</button>' : '') + '</div>' +
        '<div class="ers-bk-msg" role="status" aria-live="polite"></div></div>';
      var msg = el.querySelector('.ers-bk-msg'), show = function (t, kind) { msg.innerHTML = '<p class="ers-note ' + (kind || '') + '">' + t + '</p>'; };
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
            if (res.done && res.ok) { if (o.onRestore) o.onRestore(); else setTimeout(function () { location.reload(); }, 900); }
          });
        }).catch(function (er) { show(U.esc(er.message || 'A fájl nem olvasható.'), 'bad'); });
      };
      var pb = el.querySelector('[data-bk="pre"]'); if (pb) pb.onclick = function () { U.download('erettsegi-visszatoltes-elotti-' + U.today() + '.json', U.lsGet(PRE) || ''); };
      var ub = el.querySelector('[data-bk="undo"]'); if (ub) ub.onclick = function () {
        ERS.ui.dialog({ title: 'Előző állapot visszaállítása', body: '<p>A legutóbbi visszatöltés előtti állapot kerül vissza; a mostani adatok helyére lép. Biztosan folytatod?</p>', actions: [{ label: 'Mégse', value: '', kind: 'ghost' }, { label: 'Visszaállítás', value: 'go', kind: 'bad' }] })
          .then(function (v) { if (v !== 'go') return; return undo().then(function (r) { show(U.esc(r.msg), r.ok ? 'ok' : 'bad'); if (r.ok) setTimeout(function () { location.reload(); }, 900); }); });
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

  root.ERS = ERS;
})(typeof window !== 'undefined' ? window : globalThis);
