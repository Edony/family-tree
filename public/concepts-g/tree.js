/* Family Tree. One family, drawn as three trees. No position is written by hand, so the
   trees keep working as people are added; branches fold away in all three.
   1 Generations: arches and straight gold lines, the oldest at the top;
      a person opens in a small pop-up beside them
   2 Portraits: round photographs, partners linked, curved lines on soft bands;
      a person opens as a large portrait in the middle of the page
   3 Growing tree: the oldest at the foot of the tree, wooden branches growing up;
      a person opens in a low strip along the bottom */
(function () {
'use strict';
const PHOTOS = 'assets/photos/', STORE = 'family-tree-added-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const ME = window.FAMILY.me;

let fam, size = 'today', view = '1', sel = ME, opened = false, zoom = 1, fitted = true, base = {w: 800, h: 600};
let shut = new Set();
let added = read();

/* ---------- the family ---------- */
function read() { try { const v = JSON.parse(localStorage.getItem(STORE)); return Array.isArray(v) ? v : []; } catch { return []; } }
function save() { try { localStorage.setItem(STORE, JSON.stringify(added)); return true; } catch { return false; } }
const yearOf = p => { const m = /\d{4}/.exec(p.d || ''); return m ? +m[0] : 9999; };
const first = p => p.n.split(' ')[0];
const initials = p => p.n.split(/\s+/).filter(Boolean).map(w => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();

function build() {
  fam = {people: {}, couples: []};
  Object.entries(window.FAMILY.people).forEach(([id, p]) => fam.people[id] = Object.assign({}, p));
  fam.couples = window.FAMILY.couples.map((c, i) => ({id: 'c' + i, a: c.a, b: c.b, m: c.m, k: c.k.slice()}));
  if (size === 'future') grow();
  const lost = added.filter(op => fam.people[op.to] && attach(op));
  index();
  if (!fam.people[sel]) sel = ME;
  return lost;
}
function index() {
  fam.up = {}; fam.of = {};
  fam.couples.forEach(c => { [c.a, c.b].forEach(x => { if (x) (fam.of[x] = fam.of[x] || []).push(c); }); c.k.forEach(k => fam.up[k] = c); });
}
function kin(id) {
  const c = fam.up[id], of = fam.of[id] || [];
  return {
    parents: c ? [c.a, c.b].filter(Boolean) : [],
    siblings: c ? c.k.filter(k => k !== id) : [],
    partners: of.map(x => x.a === id ? x.b : x.a).filter(Boolean),
    children: of.reduce((l, x) => l.concat(x.k), []),
    m: (of.find(x => x.b && x.m) || {}).m
  };
}
/* adds one person; returns a message when it cannot be done */
function attach(op) {
  const id = op.id, to = op.to, cs = fam.couples, mine = cs.filter(c => c.a === to || c.b === to), up = cs.find(c => c.k.includes(to));
  const couple = c => cs.push(Object.assign({id: 'x' + id, m: '', k: []}, c));
  if (op.rel === 'child') { const c = mine[0]; if (c) c.k.push(id); else couple({a: to, b: null, k: [id]}); }
  else if (op.rel === 'partner') { const c = mine.find(x => !x.b); if (c) c.b = id; else couple({a: to, b: id}); }
  else if (op.rel === 'parent') { if (!up) couple({a: id, b: null, k: [to]}); else if (!up.b) up.b = id; else return first(fam.people[to]) + ' already has two parents in the tree.'; }
  else { if (!up) return 'Add a parent of ' + first(fam.people[to]) + ' first. Brothers and sisters hang from the parents.'; up.k.push(id); }
  fam.people[id] = Object.assign({}, op.p);
  return '';
}
/* an example of the same family, years from now */
function grow() {
  let seed = 11, n = 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const names = 'James Alice Henry Grace Samira Peter Nora Louis Emma Adam Iris Felix Maya Hugo Clare Simon Elsie Joel Anna Marcus Ivy Leo Freya Owen Zara Max Edith Kai Nina Ralph Lena Otto Vera Finn Cora Amir Tess Jonah Wren Luca Ada Miles Ines Rory Beth Elias June Arlo Kira Dylan'.split(' ');
  const last = 'Cole Marsh Okoro Lind Weber Shah Reid Novak Costa Hale Ito Byrne'.split(' ');
  const total = () => Object.keys(fam.people).length;
  const make = (surname, y) => { const id = 'f' + n, nm = names[n % names.length]; n++; fam.people[id] = {n: nm + ' ' + surname, d: 'b. ' + y, born: String(y), bio: ''}; return id; };
  const sur = id => fam.people[id].n.split(' ').pop();
  const family = (id, kids) => {
    const y = yearOf(fam.people[id]), p = make(last[Math.floor(rnd() * last.length)], y + Math.floor(rnd() * 5) - 2);
    const nm = first(fam.people[p]); fam.people[p].n = (nm === first(fam.people[id]) ? names[(n + 7) % names.length] : nm) + ' ' + sur(id);
    const c = {id: 'g' + id, a: id, b: p, m: String(y + 25), k: []};
    for (let i = 0; i < kids; i++) c.k.push(make(sur(id), y + 27 + i * 3));
    fam.couples.push(c); return c.k;
  };
  let layer = [];
  [[0, [1947, 1956]], [1, [1949, 1955]]].forEach(([i, ys]) => ys.forEach(y => { const id = make(sur(fam.couples[i].a), y); fam.couples[i].k.push(id); layer.push(id); }));
  for (let g = 0; g < 5 && total() < 260; g++) {
    let next = [];
    layer.forEach(id => { if (total() < 260 && yearOf(fam.people[id]) < 2050) next = next.concat(family(id, 2 + Math.floor(rnd() * 2))); });
    if (g === 1) next = next.concat(['theo', 'lucy', 'oliver']);
    layer = next;
  }
}

/* ---------- rows: who stands where ---------- */
/* closest positions to the wished ones that keep their order and do not overlap */
function settle(wish, w, gap) {
  const s = [0]; for (let i = 1; i < w.length; i++) s[i] = s[i - 1] + (w[i - 1] + w[i]) / 2 + gap;
  const b = [];
  wish.forEach((d, i) => { b.push({sum: d - s[i], n: 1}); while (b.length > 1 && b[b.length - 2].sum / b[b.length - 2].n > b[b.length - 1].sum / b[b.length - 1].n) { const t = b.pop(), q = b[b.length - 1]; q.sum += t.sum; q.n += t.n; } });
  const x = []; b.forEach(q => { for (let i = 0; i < q.n; i++) x.push(q.sum / q.n); });
  return x.map((v, i) => v + s[i]);
}
function rows(ids, o) {
  const unit = {}, units = [];
  const list = [...ids], links = id => (fam.of[id] || []).map(c => c.a === id ? c.b : c.a).filter(x => x && ids.has(x));
  list.forEach(id => {
    if (unit[id]) return;
    const u = {m: [], i: units.length}, todo = [id]; units.push(u);
    while (todo.length) { const q = todo.pop(); if (unit[q]) continue; unit[q] = u; u.m.push(q); links(q).forEach(x => todo.push(x)); }
    if (u.m.length === 2) { const c = (fam.of[u.m[0]] || []).find(x => u.m.includes(x.a) && u.m.includes(x.b)); if (c) u.m = [c.a, c.b]; }
    if (u.m.length > 2) { const hub = u.m.slice().sort((p, q) => links(q).length - links(p).length)[0], rest = u.m.filter(x => x !== hub), h = Math.ceil(rest.length / 2); u.m = rest.slice(0, h).concat(hub, rest.slice(h)); }
    u.w = u.m.length * o.w + (u.m.length - 1) * o.pair; u.y = Math.min(...u.m.map(x => yearOf(fam.people[x])));
  });
  const shown = c => (c.a && ids.has(c.a)) || (c.b && ids.has(c.b));
  const couples = fam.couples.filter(shown), unitOf = c => unit[ids.has(c.a) ? c.a : c.b];
  units.forEach(u => { u.ups = u.m.map(x => ({x, c: fam.up[x]})).filter(e => e.c && shown(e.c) && unitOf(e.c) !== u); u.downs = []; });
  units.forEach(u => u.ups.forEach(e => unitOf(e.c).downs.push({x: e.x, u})));
  units.forEach(u => u.g = 0);
  const sink = () => { for (let t = 0, go = true; go && t < units.length + 2; t++) { go = false; units.forEach(u => u.ups.forEach(e => { const g = unitOf(e.c).g + 1; if (u.g < g) { u.g = g; go = true; } })); } };
  sink();
  // the oldest couple of a side stands just above the child who married in, so brothers and sisters share a row
  units.forEach(u => { if (u.ups.length || !u.downs.length) return; const tied = u.downs.filter(d => d.u.ups.some(e => unitOf(e.c) !== u)); u.g = Math.max(u.g, Math.min(...(tied.length ? tied : u.downs).map(d => d.u.g)) - 1); });
  sink();
  const low = Math.min(...units.map(u => u.g)); units.forEach(u => u.g -= low);
  const layers = []; units.forEach(u => (layers[u.g] = layers[u.g] || []).push(u));
  for (let i = 0; i < layers.length; i++) layers[i] = layers[i] || [];
  layers.forEach(l => { let x = 0; l.forEach(u => { u.x = x + u.w / 2; x += u.w + o.gap; }); });
  const off = (u, id) => (u.m.indexOf(id) - (u.m.length - 1) / 2) * (o.w + o.pair);
  const at = id => unit[id].x + off(unit[id], id);
  const mid = c => { const a = ids.has(c.a), b = c.b && ids.has(c.b); return a && b ? (at(c.a) + at(c.b)) / 2 : at(a ? c.a : c.b); };
  const avg = l => l.reduce((s, v) => s + v, 0) / l.length;
  const pass = (l, t, down) => {
    if (t < 14) {
      l.forEach(u => { if (u.m.length === 2 && u.ups.length === 2) { const a = mid(u.ups[0].c), b = mid(u.ups[1].c); if (a > b + 1) { u.m.reverse(); u.ups.reverse(); } } });
      l.forEach(u => u.key = u.ups.length ? avg(u.ups.map(e => mid(e.c))) : u.downs.length ? avg(u.downs.map(d => at(d.x))) : u.x);
      l.sort((p, q) => Math.abs(p.key - q.key) > .5 ? p.key - q.key : p.y - q.y || p.i - q.i);
    }
    const wish = l.map(u => {
      const a = u.ups.map(e => mid(e.c) - off(u, e.x));
      const b = []; const by = new Map(); u.downs.forEach(d => { const c = fam.up[d.x]; by.set(c, (by.get(c) || []).concat(at(d.x))); });
      by.forEach((xs, c) => b.push((Math.min(...xs) + Math.max(...xs)) / 2 - (mid(c) - u.x)));
      return down ? (a.length ? avg(a) : b.length ? avg(b) : u.x) : (b.length ? avg(b) : a.length ? avg(a) : u.x);
    });
    settle(wish, l.map(u => u.w), o.gap).forEach((x, i) => l[i].x = x);
  };
  for (let t = 0; t < 44; t++) { layers.forEach(l => pass(l, t, true)); layers.slice().reverse().forEach(l => pass(l, t, false)); }
  const left = Math.min(...units.map(u => u.x - u.w / 2)), right = Math.max(...units.map(u => u.x + u.w / 2));
  units.forEach(u => u.x += o.left - left);
  const pos = {}; list.forEach(id => pos[id] = {x: at(id), g: unit[id].g});
  return {pos, couples, mid, layers, width: right - left + o.left + o.right};
}

/* ---------- drawing ---------- */
const roman = n => ['I','II','III','IV','V','VI','VII','VIII','IX','X'][n] || String(n + 1);
function paint(ids, o, extra) {
  const L = rows(ids, o), one = view === '1', up = view === '3';
  const arch = one ? (o.w - 10) * 4 / 3 + 10 : up ? Math.round(o.w * 1.12) : o.w, card = arch + o.text, gapY = o.lane0 + 34;
  // a couple's line to its children: straight lines that would touch get their own height
  const kidsOf = c => c.k.filter(k => ids.has(k));
  const lanes = {}; const lane = {};
  L.couples.filter(c => kidsOf(c).length).map(c => { const xs = kidsOf(c).map(k => L.pos[k].x).concat(L.mid(c)); return {c, g: L.pos[ids.has(c.a) ? c.a : c.b].g, lo: Math.min(...xs), hi: Math.max(...xs)}; })
    .sort((p, q) => p.lo - q.lo).forEach(e => { const row = lanes[e.g] = lanes[e.g] || []; let i = row.findIndex(end => end < e.lo - 10); if (i < 0) { i = row.length; row.push(0); } row[i] = e.hi; lane[e.c.id] = i; });
  const ys = []; let y = o.top; L.layers.forEach((l, g) => { ys[g] = y; y += card + gapY + (lanes[g] ? Math.min((lanes[g].length - 1) * 10, one ? 1e9 : 30) : 0); });
  const H = y - gapY + (up ? 96 : 40), W = Math.max(L.width, 300);
  // the growing tree stands on its feet
  const T = g => up ? H - ys[g] - card - 46 : ys[g];
  let wires = '', html = '', leaves = '', f = v => v.toFixed(1);
  const leaf = (x, y, a, k, c) => { leaves += `<path transform="translate(${f(x)} ${f(y)}) rotate(${a}) scale(${k})" d="M0 0C9 -13 27 -14 42 -3C29 9 11 11 0 0Z" fill="${c}"/>`; };
  const limbs = [];
  L.couples.forEach(c => {
    const a = ids.has(c.a), b = c.b && ids.has(c.b), g = L.pos[a ? c.a : c.b].g, top = T(g), m = L.mid(c), kids = kidsOf(c);
    const hidden = c.k.length > kids.length, by = up ? top - 22 : top + card + (one ? 14 : 12);
    if (one) {
      if (a && b) { const x1 = Math.min(L.pos[c.a].x, L.pos[c.b].x) + o.w / 2, x2 = Math.max(L.pos[c.a].x, L.pos[c.b].x) - o.w / 2; wires += `<path d="M${x1} ${top + arch / 2}H${x2}"/>`; }
      const from = a && b ? top + arch / 2 : top + card;
      if (kids.length) {
        const ly = top + card + o.lane0 + lane[c.id] * 10;
        wires += `<path d="M${m} ${from}V${ly}"/>`;
        const xs = kids.map(k => L.pos[k].x).concat(m); wires += `<path d="M${Math.min(...xs)} ${ly}H${Math.max(...xs)}"/>`;
        kids.forEach(k => wires += `<path d="M${L.pos[k].x} ${ly}V${ys[L.pos[k].g] - 4}"/>`);
      } else if (hidden) wires += `<path d="M${m} ${from}V${top + card + 14}"/>`;
    } else if (up) {
      const y0 = top - 4;
      kids.forEach(k => { const x = L.pos[k].x, y1 = T(L.pos[k].g) + card + 6, d = (y0 - y1) * .55, n = 1 + (fam.of[k] || []).reduce((t, q) => t + below(q), 0); limbs.push({n, d: `M${f(m)} ${f(y0)}C${f(m)} ${f(y0 - d)} ${f(x)} ${f(y1 + d)} ${f(x)} ${f(y1)}`}); });
      if (!kids.length && hidden) { limbs.push({n: 4, d: `M${f(m)} ${f(y0)}V${f(y0 - 46)}`}); leaf(m, y0 - 42, -125, .8, '#7F9480'); leaf(m, y0 - 42, -55, .8, '#4E6B57'); leaf(m, y0 - 46, -90, .95, '#A9B49E'); }
    } else {
      const y0 = top + card + 6;
      kids.forEach(k => { const x = L.pos[k].x, y1 = T(L.pos[k].g) - 6, d = (y1 - y0) * .55; wires += `<path d="M${f(m)} ${f(y0)}C${f(m)} ${f(y0 + d)} ${f(x)} ${f(y1 - d)} ${f(x)} ${f(y1)}"/>`; });
    }
    if (c.k.length) html += `<button type="button" class="fold${hidden ? ' shut' : ''}" data-fold="${c.id}" style="left:${m}px;top:${by}px" aria-expanded="${!hidden}" aria-label="${hidden ? 'Show' : 'Hide'} the family of ${esc([c.a, c.b].filter(Boolean).map(x => first(fam.people[x])).join(' and '))}">${hidden ? '+' + extra.fold(c) : '&minus;'}</button>`;
  });
  let under = '';
  L.layers.forEach((l, g) => {
    const yr = l.reduce((t, u) => t.concat(u.m.map(x => yearOf(fam.people[x]))), []).filter(v => v < 9000);
    if (view === '2') under += `<div class="band${g % 2 ? ' odd' : ''}" style="top:${T(g) - 22}px;width:${W}px;height:${card + 34}px"></div>`;
    if (yr.length) html += `<p class="ft-gen" style="top:${T(g) + 6}px">${roman(g)}<small>${Math.min(...yr)}${Math.max(...yr) > Math.min(...yr) ? '–' + Math.max(...yr) : ''}</small></p>`;
    if (up) l.forEach(u => {
      const y0 = T(g), kids = u.m.some(x => kin(x).children.length);
      under += `<div class="tw" style="left:${f(u.x - u.w / 2 - 9)}px;top:${y0 - 9}px;width:${f(u.w + 18)}px;height:${card + 14}px"></div>`;
      if (!kids) { leaf(u.x - 2, y0 - 6, -142, .62, '#A9B49E'); leaf(u.x + 2, y0 - 6, -42, .7, '#4E6B57'); }
      if (!u.ups.length) { const b = y0 + card + 4, w = 9 + 1.5 * Math.sqrt(branchSize(u.m)); leaves += `<path d="M${f(u.x - w)} ${b}C${f(u.x - w)} ${b + 30} ${f(u.x - w * 1.3)} ${H - 22} ${f(u.x - w * 2.6)} ${H - 12}H${f(u.x + w * 2.6)}C${f(u.x + w * 1.3)} ${H - 22} ${f(u.x + w)} ${b + 30} ${f(u.x + w)} ${b}Z" fill="#7B5A3E"/>`; }
    });
  });
  if (up) { limbs.sort((p, q) => q.n - p.n).forEach(e => wires += `<path d="${e.d}" stroke-width="${f(Math.min(22, 2.6 + 1.7 * Math.sqrt(e.n)))}"/>`); leaves = `<path d="M0 ${H - 11}H${W}" stroke="#A9B49E" stroke-width="2" class="ground"/>` + leaves; }
  ids.forEach(id => { html += person(id, L.pos[id].x - o.w / 2, T(L.pos[id].g), o); });
  const pen = one ? 'stroke="rgba(176,138,98,.9)" stroke-width="1.4"' : up ? 'stroke="#8A6748" stroke-linecap="round"' : 'stroke="#5F7A67" stroke-width="1.8"';
  $('ft-stage').innerHTML = `${under}<svg class="wires" width="${W}" height="${H}" aria-hidden="true"><g fill="none" ${pen}>${wires}</g>${leaves}</svg>${html}`;
  base = {w: W, h: H};
}
const branchSize = m => { const t = new Set(m); m.forEach(x => (fam.of[x] || []).forEach(c => { for (let i = below(c); i > 0; i--) t.add(c.id + i); })); return t.size; };
const tint = p => [...p.n].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 4;
const face = p => p.photo || p.img ? `<img src="${esc(p.photo || PHOTOS + p.img + '.jpg')}" alt="">` : `<span class="ini t${tint(p)}">${esc(initials(p))}</span>`;
function person(id, x, y, o) {
  const p = fam.people[id];
  return `<button type="button" class="pn${p.bw ? ' bw' : ''}${id === sel ? ' sel' : ''}" data-id="${esc(id)}" style="left:${x}px;top:${y}px;width:${o.w}px;font-size:${o.font}px" aria-label="${esc(p.n + ', ' + p.d)}">` +
    (id === ME ? '<span class="you">You</span>' : '') +
    `<span class="ar">${face(p)}</span><b>${esc(first(p))}</b><small>${esc(p.d)}</small></button>`;
}
/* everyone below a folded couple is out of sight */
function unfolded() {
  const out = new Set(), todo = [];
  fam.couples.forEach(c => { if (shut.has(c.id)) todo.push(...c.k); });
  while (todo.length) { const id = todo.pop(); if (out.has(id)) continue; out.add(id); (fam.of[id] || []).forEach(c => { const o = c.a === id ? c.b : c.a; if (o && !out.has(o)) { out.add(o); (fam.of[o] || []).forEach(d => todo.push(...d.k)); } todo.push(...c.k); }); }
  return new Set(Object.keys(fam.people).filter(id => !out.has(id)));
}
function below(c) { const s = new Set(), todo = c.k.slice(); while (todo.length) { const id = todo.pop(); if (s.has(id)) continue; s.add(id); kin(id).partners.forEach(p => s.add(p)); todo.push(...kin(id).children); } return s.size; }
function ancestors(id, s = new Set()) { kin(id).parents.forEach(p => { if (!s.has(p)) { s.add(p); ancestors(p, s); } }); return s; }
/* in a big family, start with the reader's own line open */
function foldFar() {
  shut = new Set(); if (Object.keys(fam.people).length <= 40) return;
  const line = new Set([ME]); ancestors(ME, line); kin(ME).partners.forEach(p => { line.add(p); ancestors(p, line); });
  fam.couples.forEach(c => { if (c.k.length && !line.has(c.a) && !line.has(c.b)) shut.add(c.id); });
}
function reveal(id) { const a = ancestors(id); a.add(id); kin(id).partners.forEach(p => { a.add(p); ancestors(p, a); }); fam.couples.forEach(c => { if (c.k.some(k => a.has(k))) shut.delete(c.id); }); }

/* sizes: a little smaller once many people are on show */
const SIZES = {
  1: [{w: 92, font: 18, text: 58, gap: 34, pair: 26, lane0: 32, top: 24, left: 112, right: 36}, {w: 80, font: 16, text: 54, gap: 22, pair: 14, lane0: 32, top: 24, left: 104, right: 30}],
  2: [{w: 104, font: 18.5, text: 54, gap: 54, pair: -14, lane0: 40, top: 34, left: 120, right: 50}, {w: 86, font: 16.5, text: 50, gap: 36, pair: -8, lane0: 40, top: 34, left: 110, right: 40}],
  3: [{w: 98, font: 18, text: 52, gap: 58, pair: 8, lane0: 46, top: 60, left: 120, right: 50}, {w: 84, font: 16, text: 48, gap: 44, pair: 6, lane0: 46, top: 60, left: 110, right: 40}]
};
function drawTree() {
  const ids = unfolded(), n = ids.size, total = Object.keys(fam.people).length;
  paint(ids, SIZES[view][n > 34 ? 1 : 0], {fold: below});
  strip(`<span>${n === total ? 'Everyone is shown' : n + ' of ' + total + ' people shown'}</span><span class="end"><button type="button" data-do="open">Open all</button><button type="button" data-do="close">Fold branches</button></span>`);
  note('Press − to fold a branch away and + to open it. Drag to move around.');
}

/* ---------- shared ---------- */
const strip = h => $('ft-strip').innerHTML = h, note = t => $('ft-note').textContent = t;
function draw(keep) {
  document.querySelector('.ft').dataset.kind = view;
  drawTree();
  const count = Object.keys(fam.people).length, gens = rows(new Set(Object.keys(fam.people)), {w: 1, pair: 0, gap: 0, left: 0, right: 0}).layers.length;
  $('ft-facts').textContent = count + ' people, ' + gens + ' generations' + (size === 'future' ? ' (an example of the family years from now)' : '');
  const c = document.querySelector('#nav-tree .count'); if (c) c.textContent = count;
  document.querySelectorAll('.ft-kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('.ft-size button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size));
  if (keep) scale(zoom); else fit();
  details();
  try { history.replaceState(null, '', '#' + view + '-' + sel); } catch {}
}
function scale(z, about) {
  const s = $('ft-scroll'), old = zoom; zoom = Math.max(.15, Math.min(2.5, z));
  const ax = about ? about.x : s.clientWidth / 2, ay = about ? about.y : s.clientHeight / 2;
  const px = (s.scrollLeft + ax) / old, py = (s.scrollTop + ay) / old;
  $('ft-stage').style.transform = 'scale(' + zoom + ')';
  const z2 = $('ft-sizer').style; z2.width = base.w * zoom + 'px'; z2.height = base.h * zoom + 'px';
  z2.marginTop = Math.max(0, (s.clientHeight - base.h * zoom) / 2) + 'px';
  s.scrollLeft = px * zoom - ax; s.scrollTop = py * zoom - ay;
  $('z-now').textContent = Math.round(zoom * 100) + '%';
}
function fit() {
  const s = $('ft-scroll'), small = innerWidth <= 860, tall = small ? 560 : 780;
  const all = Math.min((s.clientWidth - 4) / base.w, (tall - 4) / base.h, 1.15);
  // never so small that names cannot be read; scroll instead
  const z = Math.max(all, .68);
  s.style.height = Math.round(Math.max(440, Math.min(tall, base.h * z + 18))) + 'px';
  fitted = true; scale(z); show(sel, true); place();
}
const spot = id => $('ft-stage').querySelector('.pn[data-id="' + CSS.escape(id) + '"]');
/* brings a person into sight; stays still when they already are */
function show(id, middle) {
  const s = $('ft-scroll'), el = spot(id); if (!el) return;
  const a = el.getBoundingClientRect(), b = s.getBoundingClientRect(), m = 20;
  if (!middle && a.left > b.left + m && a.right < b.right - m && a.top > b.top + m && a.bottom < b.bottom - m) return;
  s.scrollTo({left: s.scrollLeft + a.left - b.left - (b.width - a.width) / 2, top: s.scrollTop + a.top - b.top - (b.height - a.height) / 2, behavior: middle ? 'auto' : smooth});
}
function choose(id, from) {
  if (!fam.people[id]) return;
  const again = from === 'tree' && id === sel && opened; sel = id; opened = !again;
  reveal(id); draw(true); show(id); place();
  if (view === '3' && opened) clear(id);
}
/* the strip along the bottom must not cover the person it tells about */
function clear(id) {
  const el = spot(id), s = $('ft-scroll'); if (!el) return;
  const over = () => el.getBoundingClientRect().bottom + 24 - $('ft-pop').getBoundingClientRect().top;
  s.style.scrollBehavior = 'auto'; if (over() > 0) s.scrollTop += over();
  if (over() > 0) scrollBy({top: over(), behavior: 'instant'});
  const t = el.getBoundingClientRect().top - 90; if (t < 0) scrollBy({top: t, behavior: 'instant'});
}
/* where a person opens: a small pop-up in 1, a large portrait in 2, a low strip in 3 */
function details() {
  const pop = $('ft-pop'); pop.hidden = !opened; document.querySelector('.ft').classList.toggle('roomy', opened && view === '3'); $('ft-dim').hidden = !(opened && view === '2'); if (pop.hidden) return;
  const p = fam.people[sel], x = '<button type="button" class="ft-x" data-do="shut" aria-label="Close">&times;</button>', pic = `<span class="pic${p.bw ? ' bw' : ''}">${face(p)}</span>`;
  pop.className = 'ft-box ft-pop' + (view === '2' ? ' big' : view === '3' ? ' low' : '');
  pop.setAttribute('aria-label', p.n); pop.setAttribute('aria-modal', view === '2');
  pop.style.left = pop.style.top = '';
  pop.innerHTML = view === '1' ? `${x}<div class="top">${pic}<div>${heading(sel)}</div></div>${story(sel, true)}` : `${x}${pic}<div class="tell">${heading(sel)}${story(sel, true)}</div>`;
  pop.scrollTop = 0; place();
}
function place() {
  const pop = $('ft-pop'); if (pop.hidden) return;
  if (innerWidth <= 860 || view !== '1') { pop.style.left = pop.style.top = ''; return; }
  const el = spot(sel); if (!el) { pop.hidden = true; return; }
  const c = document.querySelector('.ft-canvas').getBoundingClientRect(), a = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, g = 16;
  const right = a.right + g + w < c.right - 8, left = a.left - g - w > c.left + 8;
  const x = right ? a.right + g : left ? a.left - g - w : Math.max(c.left + 10, Math.min(c.right - w - 10, a.left + a.width / 2 - w / 2));
  const y = right || left ? a.top - 20 : a.bottom + 10;
  pop.style.left = x - c.left + 'px'; pop.style.top = Math.max(10, Math.min(c.height - h - 10, y - c.top)) + 'px';
}
function shutBox(back) { opened = false; details(); if (back) { const el = spot(sel); if (el) el.focus({preventScroll: true}); } }
function heading(id) { const p = fam.people[id]; return `<h2>${esc(p.full || p.n)}</h2>${p.nee ? `<p class="nee">${esc(p.nee)}</p>` : ''}${id === ME ? '<p class="dates">You</p>' : ''}`; } /* the years are in Born and Died below */
function story(id, kinToo) {
  const p = fam.people[id], r = kin(id), mem = (window.FAMILY.memories[id] || []).slice(0, 3), lt = window.FAMILY.letters[id];
  const b = x => `<button type="button" data-id="${esc(x)}">${esc(first(fam.people[x]))}</button>`, row = (t, l) => kinToo && l.length ? `<dt>${t}</dt><dd>${l.map(b).join('')}</dd>` : '';
  let h = kinToo ? '' : heading(id);
  if (p.bio) h += `<p class="bio">${esc(p.bio)}</p>`;
  h += '<dl>' + (p.born ? `<dt>Born</dt><dd>${esc(p.born)}</dd>` : '') + (p.died ? `<dt>Died</dt><dd>${esc(p.died)}</dd>` : '') + (p.job ? `<dt>Work</dt><dd>${esc(p.job)}</dd>` : '') + (kinToo && r.partners.length ? `<dt>Partner</dt><dd>${r.partners.map(b).join('')}${r.m ? `<span>${esc(r.m)}</span>` : ''}</dd>` : r.m ? `<dt>Married</dt><dd>${esc(r.m)}</dd>` : '') + row('Parents', r.parents) + row('Children', r.children) + row('Siblings', r.siblings) + '</dl>';
  if (mem.length) h += '<div class="mems">' + mem.map(m => `<a href="timeline.html"><img src="${PHOTOS + m[0]}.jpg" alt=""><span>${esc(m[1])}, ${esc(m[2])}</span></a>`).join('') + '</div>';
  if (lt) h += `<div class="letter"><b>${esc(lt[0])}</b><span>${esc(lt[1])}</span></div>`;
  h += `<div class="acts"><button type="button" data-do="add">+ Add a relative</button>${added.some(o => o.id === id) ? '<button type="button" data-do="remove">Remove from the tree</button>' : ''}</div>`;
  return h;
}

/* ---------- controls ---------- */
document.querySelectorAll('.ft-kinds button').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; opened = false; reveal(sel); draw(); }));
document.querySelectorAll('.ft-size button').forEach(b => b.addEventListener('click', () => { size = b.dataset.size; opened = false; build(); foldFar(); reveal(sel); draw(); }));
$('z-in').addEventListener('click', () => { fitted = false; scale(zoom * 1.2); });
$('z-out').addEventListener('click', () => { fitted = false; scale(zoom / 1.2); });
$('z-fit').addEventListener('click', fit);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (fitted) fit(); else place(); }, 120); });

let moved = false;
$('ft-stage').addEventListener('click', e => {
  if (moved) { moved = false; return; }
  const fold = e.target.closest('[data-fold]');
  if (fold) {
    const c = fam.couples.find(x => x.id === fold.dataset.fold), ids = unfolded();
    if (c.k.some(k => !ids.has(k))) { shut.delete(c.id); c.k.forEach(reveal); } else shut.add(c.id);
    if (!unfolded().has(sel)) { sel = c.a; opened = false; }
    draw(true); return;
  }
  const el = e.target.closest('[data-id]');
  if (el) {
    choose(el.dataset.id, 'tree');
    // opened with the keyboard: go to the box that has just opened
    if (e.detail === 0 && opened) { const x = $('ft-pop').querySelector('.ft-x'); if (x) x.focus({preventScroll: true}); }
  } else if (opened) shutBox();
});
$('ft-scroll').addEventListener('click', e => { if (!moved && e.target === e.currentTarget && opened) shutBox(); });
$('ft-scroll').addEventListener('scroll', place, {passive: true});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened && $('addrel').hidden) shutBox(!!(document.activeElement && document.activeElement.closest('.ft-canvas'))); });
/* "Fold branches": every family is folded, so only the oldest couples are left, each with its + to open it again */
function foldAll() { shut = new Set(fam.couples.filter(c => c.k.length).map(c => c.id)); }
function press(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.id) choose(d.id, 'link');
  else if (d.add) openAdd(d.to || sel, d.add);
  else if (d.do === 'open') { shut = new Set(); draw(); }
  else if (d.do === 'close') { foldAll(); const ids = unfolded(); if (!ids.has(sel)) sel = [...ids][0]; opened = false; draw(); }
  else if (d.do === 'me') choose(ME);
  else if (d.do === 'shut') shutBox(true);
  else if (d.do === 'add') openAdd(sel);
  else if (d.do === 'remove') {
    // no one else may lose their place in the tree
    const all = added, me = sel, near = kin(sel);
    added = all.filter(o => o.id !== me);
    const held = new Set(added.filter(o => o.to === me).concat(build()).map(o => o.p.n));
    if (held.size) { added = all; build(); sel = me; note('Remove ' + [...held].join(' and ') + ' first. Their place in the tree depends on ' + fam.people[me].n + '.'); return; }
    sel = near.parents.concat(near.partners, near.children).find(x => fam.people[x]) || ME; opened = false; save(); draw();
  }
}
['ft-strip', 'ft-pop'].forEach(id => $(id).addEventListener('click', press));
$('ft-dim').addEventListener('click', () => shutBox(true));
/* drag to move; a finger scrolls by itself */
(function () {
  const s = $('ft-scroll'); let d = null;
  s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; moved = false; d = {x: e.clientX, y: e.clientY, l: s.scrollLeft, t: s.scrollTop}; });
  addEventListener('pointermove', e => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (!moved && Math.abs(x) + Math.abs(y) < 6) return; moved = true; s.classList.add('drag'); s.scrollLeft = d.l - x; s.scrollTop = d.t - y; });
  addEventListener('pointerup', () => { if (d) { d = null; s.classList.remove('drag'); setTimeout(() => moved = false, 0); } });
  s.addEventListener('dragstart', e => e.preventDefault());
  s.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); fitted = false; const b = s.getBoundingClientRect(); scale(zoom * Math.exp(-e.deltaY * .002), {x: e.clientX - b.left, y: e.clientY - b.top}); }, {passive: false});
})();
/* find */
(function () {
  const q = $('ft-q'), ul = $('ft-hits'); let hits = [], on = 0;
  const close = () => { ul.hidden = true; q.setAttribute('aria-expanded', 'false'); };
  const list = () => {
    const v = q.value.trim().toLowerCase(); if (!v) return close();
    hits = Object.keys(fam.people).filter(id => { const p = fam.people[id]; return (p.n + ' ' + (p.full || '') + ' ' + (p.nee || '')).toLowerCase().includes(v); }).slice(0, 8); on = 0; paintHits();
  };
  const paintHits = () => { ul.innerHTML = hits.length ? hits.map((id, i) => `<li role="option" data-id="${esc(id)}" aria-selected="${i === on}">${esc(fam.people[id].n)}<small>${esc(fam.people[id].d)}</small></li>`).join('') : '<li class="none">No one by that name yet</li>'; ul.hidden = false; q.setAttribute('aria-expanded', 'true'); };
  const pick = id => { q.value = ''; close(); choose(id, 'find'); };
  q.addEventListener('input', list);
  q.addEventListener('keydown', e => { if (ul.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { on = (on + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; paintHits(); } } else if (e.key === 'Enter') { e.preventDefault(); if (hits[on]) pick(hits[on]); } else if (e.key === 'Escape') close(); });
  ul.addEventListener('mousedown', e => { const li = e.target.closest('[data-id]'); if (li) { e.preventDefault(); pick(li.dataset.id); } });
  q.addEventListener('blur', () => setTimeout(close, 120));
})();

/* ---------- add a relative ---------- */
const back = $('addrel'), form = $('add-form'), msg = form.querySelector('.inv-msg'); let lastFocus = null;
function openAdd(to, rel) {
  $('add-rel').value = rel || 'child';
  $('add-to').innerHTML = Object.keys(fam.people).sort((a, b) => fam.people[a].n.localeCompare(fam.people[b].n)).map(id => `<option value="${esc(id)}"${id === to ? ' selected' : ''}>${esc(fam.people[id].n)}</option>`).join('');
  form.querySelectorAll('input,textarea').forEach(i => i.value = ''); msg.textContent = ''; msg.className = 'inv-msg';
  showFace(''); showStep(0);
  lastFocus = document.activeElement; back.hidden = false; covered(true); setTimeout(() => $('add-name').focus(), 30);
}
/* the chosen photograph, shown in its round place (only where the page has one) */
function showFace(url) {
  const face = $('add-face'); if (!face) return;
  face.style.backgroundImage = url ? `url("${url}")` : ''; face.classList.toggle('has', !!url);
  $('add-photo-t').textContent = url ? 'Change photo' : 'Add a photo';
}
$('add-photo').addEventListener('change', e => { const f = e.target.files[0]; showFace(f ? URL.createObjectURL(f) : ''); });
function closeAdd() { back.hidden = true; covered(false); if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
$('ft-add').addEventListener('click', () => openAdd(sel));
/* inside the app, the page around the tree is covered and blurred too; a click there closes the window */
function covered(on) { if (parent !== window) parent.postMessage({type: 'tree-modal', open: on}, location.origin); }
addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.type === 'tree-modal-close' && !back.hidden) closeAdd(); });
back.querySelector('.inv-x').addEventListener('click', closeAdd);
back.querySelector('.inv-cancel').addEventListener('click', () => step ? showStep(step - 1) : closeAdd());
/* the window asks in steps (where the page has them): the name first, then the dates, then their story */
const steps = [...form.querySelectorAll('.add-step')]; let step = 0;
function showStep(n) {
  if (!steps.length) return;
  step = n; steps.forEach((el, i) => el.hidden = i !== n);
  back.querySelectorAll('.add-steps i').forEach((el, i) => el.classList.toggle('on', i <= n));
  $('add-lead').textContent = steps[n].dataset.lead;
  back.querySelector('.inv-cancel').textContent = n ? 'Back' : 'Cancel';
  back.querySelector('.inv-send').textContent = n === steps.length - 1 ? 'Add to the tree' : 'Next';
  msg.textContent = ''; msg.className = 'inv-msg';
  back.querySelector('.inv').scrollTop = 0;
}
back.addEventListener('mousedown', e => { if (e.target === back) closeAdd(); });
document.addEventListener('keydown', e => {
  if (back.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeAdd(); }
  if (e.key === 'Tab') { const f = [...back.querySelectorAll('button,input,select')].filter(x => x.offsetParent), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
/* keep only a small copy of the photograph */
const shrink = file => new Promise(done => { if (!file) return done(''); const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const k = Math.min(1, 320 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); done(c.toDataURL('image/jpeg', .8)); }; i.onerror = () => { URL.revokeObjectURL(u); done(null); }; i.src = u; });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const fail = (t, el) => { const at = el && steps.indexOf(el.closest('.add-step')); if (at >= 0 && at !== step) showStep(at); msg.className = 'inv-msg err'; msg.textContent = t; if (el) el.focus(); };
  const val = id => $(id).value.trim().replace(/\s+/g, ' '), name = val('add-name'), born = val('add-born'), died = val('add-died'), place = val('add-place'), nee = val('add-nee');
  if (!name) return fail('Write their name.', $('add-name'));
  for (const [v, el] of [[born, $('add-born')], [died, $('add-died')]]) if (v && !/^\d{4}$/.test(v)) return fail('Write the year with four digits, like 1984.', el);
  if (born && died && +died < +born) return fail('The year they died is before the year they were born.', $('add-died'));
  if (step < steps.length - 1) { showStep(step + 1); steps[step].querySelector('input,textarea').focus(); return; }
  const photo = await shrink($('add-photo').files[0]);
  if (photo === null) return fail('That photograph could not be opened. Try a JPG or PNG.', $('add-photo'));
  const p = {n: name, d: born && died ? born + '–' + died : born ? 'b. ' + born : died ? 'd. ' + died : '', born: [born, place].filter(Boolean).join(', '), died, job: val('add-job'), bio: $('add-bio').value.trim()};
  if (nee) p.nee = 'born ' + nee; if (photo) p.photo = photo;
  const op = {id: 'n' + Date.now().toString(36), to: $('add-to').value, rel: $('add-rel').value, p};
  const no = attach(op); if (no) return fail(no);
  added.push(op); const kept = save(); build(); sel = op.id; reveal(sel); opened = false; closeAdd(); draw();
  note(name + ' is in the tree.' + (kept ? '' : ' This browser could not save it, so it will be gone when you close the page.'));
});

/* ---------- start ---------- */
const h = /^#(?:([123])-)?([\w-]+)$/.exec(location.hash);
if (/[?&]size=future/.test(location.search)) size = 'future';
build(); foldFar();
if (h) { if (h[1]) view = h[1]; if (fam.people[h[2]]) sel = h[2]; }
reveal(sel);
draw();
})();
