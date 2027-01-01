/* i18n/motor.js · LANG-APP-1231 (Noé 31 dic: «toda la app debe de estar en el idioma que seleccionen»)
   Traduce lo pintado en español: las pantallas de herramientas (calculadora, guía, tablas, tests, farmacología) y, en la app completa,
   lo que viene de los datos (plan, avisos, frase del coach…).
   Idioma: ?lang= o #…&lang= (la app completa lo manda al abrir una pantalla); si no viene, el del globo de ese celular (fittrack_lang).
   1) Diccionario fijo: i18n/<idioma>.json → {t: {texto en español: traducción}}; {x} (cualquier valor) y {#n} (número) son patrones.
   2) Contenido del alumno (lo programado para él, que el coach escribe en español): aft/coach/i18n_alumnos/<nip>/<idioma> y
      aft/coach/i18n_global/<idioma> → {clave: {s: texto en español, t: traducción}}.
   Lo que escribe el alumno (inputs, textarea) nunca se toca. [data-noi18n] excluye algo.
   API: AFT_I18N.setLang(idioma), AFT_I18N.setNip(nip), AFT_I18N.tr(texto), AFT_I18N.faltan */
(function () {
  'use strict';
  if (window.__AFT_I18N_MOTOR) return; window.__AFT_I18N_MOTOR = 1;
  var VER = '20261231a', DB = 'https://fittrack-pro-1ef09-default-rtdb.firebaseio.com/';
  var LANGS = ['es', 'es_usted', 'en', 'pt', 'it', 'fr', 'de', 'ru', 'ar', 'zh_tw', 'zh_cn', 'pl'];
  var LOC = {es: 'es-MX', es_usted: 'es-MX', en: 'en-US', pt: 'pt-BR', it: 'it-IT', fr: 'fr-FR', de: 'de-DE', ru: 'ru-RU', ar: 'ar', zh_tw: 'zh-TW', zh_cn: 'zh-CN', pl: 'pl-PL'};
  function param(n) {
    try { var q = new URLSearchParams(location.search); if (q.get(n)) return q.get(n); } catch (e) {}
    try { var h = new URLSearchParams(String(location.hash || '').replace(/^#/, '')); if (h.get(n)) return h.get(n); } catch (e) {}
    return null;
  }
  function limpiaLang(L) {
    L = String(L || 'es').toLowerCase().replace('-', '_');
    if (L === 'zh' || L === 'zh_hans') L = 'zh_cn'; if (L === 'zh_hant' || L === 'zh_hk') L = 'zh_tw';
    return LANGS.indexOf(L) >= 0 ? L : 'es';
  }
  function elegir() { var L = param('lang'); if (!L) { try { L = localStorage.getItem('fittrack_lang'); } catch (e) {} } return limpiaLang(L); }
  var base = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/motor\.js(\?.*)?$/, ''); } catch (e) {} return 'i18n/'; })();
  var L = elegir(), nip = (function () { var n = param('nip'); return /^\d{4}$/.test(n || '') ? n : null; })();
  var X = null, C = null, E2 = null, EST = {memo: Object.create(null), n: 0, pat: null, gen: 1, obs: null, pide: 0};
  var API = {lang: L, listo: false, faltan: {}};
  /* lo que el motor cambió (nodo → texto original en español), para regresarlo si el alumno cambia de idioma sin recargar */
  var TOC = typeof Set !== 'undefined' ? new Set() : null;
  function toca(n) { if (!TOC) return; TOC.add(n); if (TOC.size > 6000) TOC.forEach(function (x) { if (!x.isConnected) TOC.delete(x); }); }
  function regresa() { if (!TOC) return; TOC.forEach(function (x) { try {
      if (x.nodeType === 3) { if (x.__i18t != null && x.nodeValue === x.__i18t && x.__i18o != null) x.nodeValue = x.__i18o; x.__i18o = x.__i18t = null; x.__i18 = null; }
      else if (x.__i18Ao) { Object.keys(x.__i18Ao).forEach(function (a) { var o = x.__i18Ao[a]; if (o && x.getAttribute(a) === o.t) x.setAttribute(a, o.o); }); x.__i18Ao = null; x.__i18A = null; }
    } catch (e) {} }); TOC.clear(); }
  window.AFT_I18N = API;
  var SALTA = 'script,style,textarea,[data-noi18n],[contenteditable="true"],[contenteditable=""],code,pre';
  var SALTA_ATR = SALTA.replace('textarea,', '');
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var LET = /[A-Za-zÁÉÍÓÚáéíóúñÑ]/;
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function lleno(o) { if (!o) return false; for (var k in o) if (has(o, k)) return true; return false; }
  function activo() { return L !== 'es' && !!(X || lleno(C) || E2); }
  function exacto(s) { if (X && has(X, s) && X[s]) return X[s]; if (C && has(C, s) && C[s]) return C[s]; if (E2 && has(E2, s) && E2[s]) return E2[s]; return null; }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function patrones() {
    if (EST.pat) return EST.pat; var P = [], vis = Object.create(null);
    [X || {}, E2 || {}].forEach(function (DD) { Object.keys(DD).forEach(function (k) {
      if (vis[k] || k.indexOf('{') < 0 || !/\{#?\w+\}/.test(k)) return; var v = DD[k]; if (typeof v !== 'string' || !v) return; vis[k] = 1;
      var k0 = k; if (k.indexOf('{x}{x}') >= 0 && (k.split('{x}{x}').length === v.split('{x}{x}').length)) { k = k.split('{x}{x}').join('{x}'); v = v.split('{x}{x}').join('{x}'); }
      var nom = [], lit = k.split(/\{(#?\w+)\}/).filter(function (x, i) { if (i % 2) { nom.push(x); return false; } return true; });
      if (!/[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/.test(lit.join(' ')) && nom.some(function (n) { return n.charAt(0) !== '#'; })) return;
      var src = '^' + lit.map(esc).reduce(function (a, b, i) { return a + (i ? (nom[i - 1].charAt(0) === '#' ? '([-+]?\\d[\\d.,]*)' : (/[A-Za-zÁÉÍÓÚáéíóúñÑ]$/.test(lit[i - 1]) ? '([\\s\\S]*?)' : '([\\s\\S]+?)')) : '') + b; }, '') + '$';
      var largo = lit.reduce(function (a, b) { return b.length > a.length ? b : a; }, '');
      try { P.push({re: new RegExp(src), nom: nom, v: v, lit: largo, pre: lit[0]}); } catch (e) {}
    }); });
    P.sort(function (a, b) { return (b.pre.length - a.pre.length) || (b.lit.length - a.lit.length); });
    return (EST.pat = P);
  }
  /* fechas en español → idioma del alumno */
  var MLARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MCORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
  var DLARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function fmt(d, o) { try { return d.toLocaleDateString(LOC[L] || 'es-MX', o); } catch (e) { return ''; } }
  function idxMes(t) { t = t.toLowerCase().replace(/\.$/, ''); if (t === 'sep') t = 'sept'; var i = MCORTO.indexOf(t); return i >= 0 ? i : MLARGO.indexOf(t); }
  function fechas(s) {
    if (L === 'es_usted') return null; var o = s;
    s = s.replace(/\b(\d{1,2}) al (\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?/gi,
      function (t, d1, d2, ml, y) { try { var yy = +(y || 2026), m = idxMes(ml), op = {day: 'numeric', month: 'long'}; if (y) op.year = 'numeric'; return new Intl.DateTimeFormat(LOC[L] || 'es-MX', op).formatRange(new Date(yy, m, +d1, 12), new Date(yy, m, +d2, 12)); } catch (e) { return t; } });
    s = s.replace(/(?:\b(domingo|lunes|martes|miércoles|jueves|viernes|sábado),? )?\b(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?/gi,
      function (t, dl, d, ml, y) { var op = {day: 'numeric', month: 'long'}; if (dl) op.weekday = 'long'; if (y) op.year = 'numeric'; return fmt(new Date(+(y || 2026), idxMes(ml), +d, 12), op) || t; });
    s = s.replace(/\b(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sep|sept|oct|nov|dic)\.?(?= |$|,|\)|·|\.)(?: (\d{4}))?/g,
      function (t, d, ms, y) { var op = {day: 'numeric', month: 'short'}; if (y) op.year = 'numeric'; return fmt(new Date(+(y || 2026), idxMes(ms), +d, 12), op) || t; });
    var dl = s.match(/^(domingo|lunes|martes|miércoles|jueves|viernes|sábado)$/i);
    if (dl) { var w = fmt(new Date(2026, 10, 1 + DLARGO.indexOf(dl[1].toLowerCase()), 12), {weekday: 'long'}); if (w) return w.charAt(0).toUpperCase() + w.slice(1); }
    return s !== o ? s : null;
  }
  /* marcas repetidas ({x} … {x}): cada una toma su valor en orden; {x2} = la 2.ª {x} del español (para cambiar el orden en otro idioma) */
  function cual(nom, n, vistos) { var mm = /^(#?[A-Za-z]+)(\d+)$/.exec(n), base = n, k;
    if (mm && nom.indexOf(n) < 0 && nom.indexOf(mm[1]) >= 0) { base = mm[1]; k = +mm[2]; } else { k = vistos[n] = (vistos[n] || 0) + 1; }
    for (var q = 0, c = 0; q < nom.length; q++) if (nom[q] === base && ++c === k) return q;
    return nom.indexOf(base); }
  /* valor que la app mete dentro de una frase: se traduce solo; si viene en minúsculas («pechuga de pollo sin piel») se busca con mayúscula
     inicial; «10 g menos de proteína y 6 g más de grasa» se traduce por partes */
  function subTr(cc, prof) { var u = tr(cc, prof); if (u != null) return u;
    if (/^[a-záéíóúñ]/.test(cc)) { u = tr(cc.charAt(0).toUpperCase() + cc.slice(1), prof); if (u != null) return (/^(de|zh_tw|zh_cn|ar|ru)$/.test(L) || !/^[A-ZÁÉÍÓÚÑÀ-Ý][a-zà-ÿ]/.test(u)) ? u : u.charAt(0).toLowerCase() + u.slice(1); }
    if (prof < 5 && cc.indexOf(' y ') > 0) { var ps = cc.split(' y '), ok = 0, r = ps.map(function (x) { var y = subTr(x.trim(), prof + 1); if (y != null) ok++; return y == null ? x : y; });
      if (ok === ps.length) { var yy = exacto('y'); return r.join(yy ? ' ' + String(yy).trim() + ' ' : ' y '); } }
    return null; }
  function tr(s, prof, sinFecha) {
    if (!s) return null; var t = exacto(s); if (t != null) return t;
    if (prof > 2) return sinFecha ? null : fechas(s);
    var P = patrones();
    for (var i = 0; i < P.length; i++) { var p = P[i]; if (p.pre && s.lastIndexOf(p.pre, 0) !== 0) continue; if (p.lit && s.indexOf(p.lit) < 0) continue;
      var m = s.match(p.re); if (!m) continue;
      var vistos = {}; return p.v.replace(/\{(#?\w+)\}/g, function (x, n) { var j = cual(p.nom, n, vistos); if (j < 0) return x; var c = m[j + 1] || '', cc = c.trim(); if (!cc) return c;
        var u = LET.test(cc) ? subTr(cc, prof + 1) : null; return u == null ? c : c.replace(cc, u); }); }
    return sinFecha ? null : fechas(s);
  }
  function trad(s) {
    var r = EST.memo[s]; if (r !== undefined) return r === '' ? null : r;
    r = tr(s, 0, true);   /* primero frases completas; las fechas solas, al final (si no, «⚠️ Del 26 al 28 de…» solo traducía la fecha) */
    if (r == null) { var px = s.match(/^([^A-Za-zÁÉÍÓÚáéíóúñÑ0-9¿¡«"(]+)([\s\S]*[A-Za-zÁÉÍÓÚáéíóúñÑ][\s\S]*)$/);
      if (px) { var r2 = tr(px[2], 1); if (r2 != null) r = px[1] + r2; }
      if (r == null) { var sx = s.match(/^([\s\S]*[A-Za-zÁÉÍÓÚáéíóúñÑ.?!)])(\s*[›»→✓:]+)$/); if (sx) { var r3 = tr(sx[1], 1); if (r3 != null) r = r3 + sx[2]; } }
      /* «Cuádriceps 0 %», «Peso 65 kg»: texto conocido + número al final */
      if (r == null) { var nx = s.match(/^([\s\S]*[A-Za-zÁÉÍÓÚáéíóúñÑ)])(\s+[-+−]?\d[\d.,]*\s*(?:%|kg|lb|cm|in|g|ml|kcal|min|s|h)?)$/); if (nx) { var r4 = tr(nx[1], 1); if (r4 != null) r = r4 + nx[2]; } }
      /* «Vas en meta (90 % o más)»: texto conocido + paréntesis al final */
      if (r == null) { var qx = s.match(/^([\s\S]+?)(\s*)\(([^()]+)\)([.:]?)$/); if (qx) { var r5 = tr(qx[1], 1); if (r5 != null) { var r6 = tr(qx[3], 2); r = r5 + qx[2] + '(' + (r6 == null ? qx[3] : r6) + ')' + qx[4]; } } }
      /* «Parte · Parte · Parte»: se traduce cada parte que la app conoce (fechas, números y nombres se quedan) */
      if (r == null && s.indexOf(' · ') > 0) { var ps = s.split(' · '), ok = 0; ps = ps.map(function (x) { var y = x.trim() ? trad(x) : null; if (y != null && y !== x) ok++; return y == null ? x : y; }); if (ok) r = ps.join(' · '); } }
    if (r == null) r = fechas(s);
    if (EST.n > 30000) { EST.memo = Object.create(null); EST.n = 0; } EST.memo[s] = r == null ? '' : r; EST.n++; return r;
  }
  API.tr = function (s) { if (!activo() || s == null) return s; var c = norm(s), t = trad(c); return t == null ? s : String(s).replace(c, t); };
  function salta(el) { return !el || (el.closest && el.closest(SALTA)); }
  function saltaAtr(el) { return !el || (el.closest && el.closest(SALTA_ATR)); }
  function nodo(n) {
    var s = n.nodeValue; if (!s || (n.__i18 === s && n.__i18g === EST.gen)) return; var p = n.parentNode;
    if (!p || p.nodeType !== 1 || salta(p) || !LET.test(s) || (p.tagName === 'OPTION' && !p.hasAttribute('value'))) { n.__i18 = s; n.__i18g = EST.gen; return; }
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2].replace(/\s+/g, ' '), t = trad(core);
    if (t != null && t !== core) { var orig = n.nodeValue; n.nodeValue = m[1] + t + m[3]; if (n.__i18o == null) n.__i18o = orig; n.__i18t = n.nodeValue; toca(n); }
    else if (t == null && X && /[áéíóúñ¿¡]|\b(de|tu|tus|el|la|los|las|que|con|para|del|una)\b/i.test(core)) API.faltan[core] = (API.faltan[core] || 0) + 1;
    n.__i18 = n.nodeValue; n.__i18g = EST.gen;
  }
  function attrs(el) {
    if (!el.getAttribute || saltaAtr(el)) return; var A = el.__i18A || (el.__i18A = {});
    for (var i = 0; i < ATTRS.length; i++) { var a = ATTRS[i], s = el.getAttribute(a); if (!s || (A[a] === s && A[a + '_g'] === EST.gen)) continue;
      var t = trad(norm(s)); if (t != null && t !== s) { el.setAttribute(a, t); var O = el.__i18Ao || (el.__i18Ao = {}); if (!O[a]) O[a] = {o: s, t: t}; else O[a].t = t; toca(el); } A[a] = el.getAttribute(a); A[a + '_g'] = EST.gen; }
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type) && el.value) { var v = trad(el.value.trim()); if (v != null && v !== el.value) el.value = v; }
  }
  function aplicar(root) {
    if (!root) return; if (root.nodeType === 3) { nodo(root); return; } if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { attrs(root); if (salta(root)) return; }
    var w = (root.ownerDocument || root).createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode: function (x) {
      if (x.nodeType === 1 && x.matches && x.matches(SALTA)) { attrs(x); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }}), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) nodo(n); else attrs(n); }
  }
  function todo() {
    if (!activo() || !document.body) return;
    try { document.documentElement.lang = (LOC[L] || 'es').split('-u-')[0]; if (L === 'ar') document.documentElement.dir = 'rtl'; } catch (e) {}
    try { var tt = trad(norm(document.title)); if (tt) document.title = tt; } catch (e) {}
    aplicar(document.body);
  }
  function observar() {
    if (typeof MutationObserver === 'undefined' || !document.body || EST.obs) return;
    EST.obs = new MutationObserver(function (M) { if (!activo()) return;
      for (var i = 0; i < M.length; i++) { var m = M[i];
        if (m.type === 'characterData') nodo(m.target); else if (m.type === 'attributes') attrs(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) aplicar(m.addedNodes[j]); } });
    EST.obs.observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['value'])});
  }
  function listoDom(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  function refrescar() { EST.gen++; EST.memo = Object.create(null); EST.pat = null; API.listo = !!X; API.faltan = {}; listoDom(function () { observar(); todo(); }); }
  function jget(u) { return fetch(u, {cache: 'default'}).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function cargarFijo() { var mi = ++EST.pide, l = L; if (l === 'es') return;
    jget(base + l + '.json?v=' + VER).then(function (j) { if (mi !== EST.pide || l !== L) return; X = (j && j.t) || {}; refrescar(); }); }
  function cargarContenido() { var l = L, n = nip; if (l === 'es') return;
    var ps = [jget(DB + 'aft/coach/i18n_global/' + l + '.json')]; if (n) ps.push(jget(DB + 'aft/coach/i18n_alumnos/' + n + '/' + l + '.json'));
    Promise.all(ps).then(function (rr) { if (l !== L || n !== nip) return; var t = {};
      rr.forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (h) { var x = o[h]; if (x && x.s && x.t) t[norm(x.s)] = x.t; }); });
      C = t; refrescar(); }); }
  API.setLang = function (l2) { l2 = limpiaLang(l2); if (l2 === L) return; regresa(); L = API.lang = l2; X = null; C = null; E2 = null; EST.gen++; EST.memo = Object.create(null); EST.pat = null; if (L !== 'es') { cargarFijo(); cargarContenido(); } };
  /* textos que la app ya tiene traducidos en su propia tabla (LANGS de la app completa): si una pantalla los pinta fijos en español, también se traducen */
  API.setExtra = function (o) { E2 = o && typeof o === 'object' ? o : null; EST.gen++; EST.memo = Object.create(null); EST.pat = null; if (L !== 'es' && E2) listoDom(function () { observar(); todo(); }); };
  API.quedan = function (rx) { var out = {}, w, n, R = null; try { R = rx ? new RegExp(rx, 'i') : null; } catch (e) {} if (!document.body) return []; w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) { var p = n.parentNode; if (!p || p.nodeType !== 1 || salta(p)) continue; var c = norm(n.nodeValue); if (!c || !LET.test(c)) continue;
      if (R ? R.test(c) : /[ñ¿¡]|\b(el|los|las|tu|tus|del|una|está|estás|hoy|día|días|semana|muy|también|aquí|cuando|registra|entrenamiento)\b/i.test(c)) out[c] = 1; } return Object.keys(out); };
  API.setNip = function (n2) { n2 = /^\d{4}$/.test(String(n2 || '')) ? String(n2) : null; if (n2 === nip) return; nip = n2; if (L !== 'es') cargarContenido(); };
  /* avisos del navegador (alert/confirm/prompt) en el idioma del alumno */
  ['alert', 'confirm', 'prompt'].forEach(function (f) { var o = window[f]; if (typeof o !== 'function') return;
    window[f] = function (msg) { var a = [].slice.call(arguments); try { if (activo() && typeof msg === 'string') a[0] = String(msg).split('\n').map(function (l) { var c = l.trim(); if (!c) return l; var t = trad(norm(c)); return t == null ? l : l.replace(c, t); }).join('\n'); } catch (e) {} return o.apply(window, a); }; });
  if (L !== 'es') { cargarFijo(); cargarContenido(); }
})();
