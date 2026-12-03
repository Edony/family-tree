/* Family Tree. One family, drawn three ways. No position is written by hand, so the
   trees keep working as people are added.
   1 Generations: everyone, row by row; branches fold away
   2 Close family: one person and the people around them
   3 Rings: the descendants of one couple, a ring for each generation */
(function () {
'use strict';
const PHOTOS = 'assets/photos/', STORE = 'family-tree-added-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const ME = window.FAMILY.me;

let fam, size = 'today', view = '1', sel = ME, centre = null, zoom = 1, fitted = true, base = {w: 800, h: 600};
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
  if (centre && !fam.people[centre]) centre = null;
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
    fam.people[p].n = first(fam.people[p]) + ' ' + sur(id);
    const c = {id: 'g' + id, a: id, b: p, m: String(y + 25), k: []};
    for (let i = 0; i < kids; i++) c.k.push(make(sur(id), y + 27 + i * 3));
    fam.couples.push(c); return c.k;
  };
  let layer = [];
  [[0, [1947, 1956]], [1, [1949, 1955]]].forEach(([i, ys]) => ys.forEach(y => { const id = make(sur(fam.couples[i].a), y); fam.couples[i].k.push(id); layer.push(id); }));
  for (let g = 0; g < 4 && total() < 118; g++) {
    let next = [];
    layer.forEach(id => { if (total() < 118 && yearOf(fam.people[id]) < 2020) next = next.concat(family(id, 2 + Math.floor(rnd() * 2))); });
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

/* ---------- views 1 and 2 ---------- */
const roman = n => ['I','II','III','IV','V','VI','VII','VIII','IX','X'][n] || String(n + 1);
function paint(ids, o, extra) {
  const L = rows(ids, o), arch = (o.w - 10) * 4 / 3 + 10, card = arch + o.text, gapY = o.lane0 + 34;
  // a couple's line to its children: lines that would touch get their own height
  const kidsOf = c => c.k.filter(k => ids.has(k));
  const lanes = {}; const lane = {};
  L.couples.filter(c => kidsOf(c).length).map(c => { const xs = kidsOf(c).map(k => L.pos[k].x).concat(L.mid(c)); return {c, g: L.pos[ids.has(c.a) ? c.a : c.b].g, lo: Math.min(...xs), hi: Math.max(...xs)}; })
    .sort((p, q) => p.lo - q.lo).forEach(e => { const row = lanes[e.g] = lanes[e.g] || []; let i = row.findIndex(end => end < e.lo - 10); if (i < 0) { i = row.length; row.push(0); } row[i] = e.hi; lane[e.c.id] = i; });
  const ys = []; let y = o.top; L.layers.forEach((l, g) => { ys[g] = y; y += card + gapY + (lanes[g] ? (lanes[g].length - 1) * 10 : 0); });
  const H = y - gapY + 40, W = Math.max(L.width, 300);
  let wires = '', html = '';
  L.couples.forEach(c => {
    const a = ids.has(c.a), b = c.b && ids.has(c.b), g = L.pos[a ? c.a : c.b].g, top = ys[g], m = L.mid(c), kids = kidsOf(c);
    if (a && b) { const x1 = Math.min(L.pos[c.a].x, L.pos[c.b].x) + o.w / 2, x2 = Math.max(L.pos[c.a].x, L.pos[c.b].x) - o.w / 2; wires += `<path d="M${x1} ${top + arch / 2}H${x2}"/>`; }
    const from = a && b ? top + arch / 2 : top + card;
    const hidden = extra.fold && c.k.length > kids.length;
    if (kids.length) {
      const by = top + card + o.lane0 + lane[c.id] * 10;
      wires += `<path d="M${m} ${from}V${by}"/>`;
      const xs = kids.map(k => L.pos[k].x).concat(m); wires += `<path d="M${Math.min(...xs)} ${by}H${Math.max(...xs)}"/>`;
      kids.forEach(k => wires += `<path d="M${L.pos[k].x} ${by}V${ys[L.pos[k].g] - 4}"/>`);
    } else if (hidden) wires += `<path d="M${m} ${from}V${top + card + 14}"/>`;
    if (extra.fold && c.k.length) html += `<button type="button" class="fold${hidden ? ' shut' : ''}" data-fold="${c.id}" style="left:${m}px;top:${top + card + 14}px" aria-expanded="${!hidden}" aria-label="${hidden ? 'Show' : 'Hide'} the family of ${esc([c.a, c.b].filter(Boolean).map(x => first(fam.people[x])).join(' and '))}">${hidden ? '+' + extra.fold(c) : '&minus;'}</button>`;
  });
  if (extra.gens) L.layers.forEach((l, g) => { const yr = l.reduce((s, u) => s.concat(u.m.map(x => yearOf(fam.people[x]))), []).filter(v => v < 9000); if (yr.length) html += `<p class="ft-gen" style="top:${ys[g] + 6}px">${roman(g)}<small>${Math.min(...yr)}${Math.max(...yr) > Math.min(...yr) ? '–' + Math.max(...yr) : ''}</small></p>`; });
  ids.forEach(id => { html += person(id, L.pos[id].x - o.w / 2, ys[L.pos[id].g], o, extra); });
  $('ft-stage').innerHTML = `<svg class="wires" width="${W}" height="${H}" fill="none" stroke="rgba(176,138,98,.9)" stroke-width="1.4" aria-hidden="true">${wires}</svg>${html}`;
  base = {w: W, h: H};
}
const face = p => p.photo || p.img ? `<img src="${esc(p.photo || PHOTOS + p.img + '.jpg')}" alt="">` : `<span class="ini">${esc(initials(p))}</span>`;
function person(id, x, y, o, extra) {
  const p = fam.people[id], more = extra.more ? extra.more(id) : 0;
  return `<button type="button" class="pn${p.bw ? ' bw' : ''}${id === sel ? ' sel' : ''}${extra.far && extra.far(id) ? ' far' : ''}" data-id="${esc(id)}" style="left:${x}px;top:${y}px;width:${o.w}px;font-size:${o.font}px" aria-label="${esc(p.n + ', ' + p.d)}">` +
    (id === ME ? '<span class="you">You</span>' : '') + (more ? `<span class="more" title="${more} more relatives">+${more}</span>` : '') +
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

function drawGenerations() {
  const ids = unfolded(), n = ids.size;
  const o = n > 34 ? {w: 80, font: 16, text: 54, gap: 22, pair: 14, lane0: 32, top: 24, left: 104, right: 30} : {w: 92, font: 18, text: 58, gap: 34, pair: 26, lane0: 32, top: 24, left: 112, right: 36};
  paint(ids, o, {fold: below, gens: true});
  const total = Object.keys(fam.people).length;
  strip(`<span>${n === total ? 'Everyone is shown' : n + ' of ' + total + ' people shown'}</span><span class="end"><button type="button" data-do="open">Open all</button><button type="button" data-do="close">Fold branches</button></span>`);
  note('Press − to fold a branch away and + to open it. Drag to move around.');
}
function drawFocus() {
  const k = kin(sel), ids = new Set([sel]), core = new Set([sel]);
  k.partners.concat(k.children, k.parents).forEach(x => { ids.add(x); core.add(x); });
  k.siblings.forEach(x => ids.add(x));
  k.partners.forEach(p => kin(p).parents.forEach(x => { ids.add(x); core.add(x); }));
  const o = {w: 106, font: 18, text: 60, gap: 34, pair: 28, lane0: 30, top: 26, left: 50, right: 50};
  paint(ids, o, {far: id => !core.has(id), more: id => { const q = kin(id); return new Set(q.partners.concat(q.children, q.parents, q.siblings).filter(x => !ids.has(x))).size; }});
  // the way here, from the oldest ancestor down
  const path = [sel]; for (let c = fam.up[sel]; c && path.length < 12; c = fam.up[c.a] || (c.b && fam.up[c.b])) path.unshift(fam.up[c.a] || !c.b ? c.a : fam.up[c.b] ? c.b : c.a);
  strip(path.map((id, i) => i === path.length - 1 ? `<b>${esc(first(fam.people[id]))}</b>` : `<button type="button" data-id="${esc(id)}">${esc(first(fam.people[id]))}</button><span aria-hidden="true">›</span>`).join(' ') + (sel !== ME ? '<span class="end"><button type="button" data-do="me">Back to you</button></span>' : ''));
  note('Press anyone to put them in the middle. A gold number means they have more relatives.');
}

/* ---------- view 3 ---------- */
function tops() { return fam.couples.filter(c => c.k.length && ![c.a, c.b].some(x => x && fam.up[x])); }
function topOf(id) { let t = id; for (let i = 0; i < 30; i++) { const c = fam.up[t]; if (!c) break; t = c.a; } return t; }
function drawRings() {
  if (!centre) centre = topOf(fam.up[sel] ? sel : (kin(sel).partners.find(p => fam.up[p]) || sel));
  const seen = new Set();
  const node = (id, d) => { seen.add(id); const k = kin(id), kids = k.children.filter(x => !seen.has(x)).sort((a, b) => yearOf(fam.people[a]) - yearOf(fam.people[b])).map(x => node(x, d + 1)); return {id, d, mates: k.partners, kids, n: kids.reduce((s, x) => s + x.n, 0) || 1, deep: kids.reduce((s, x) => Math.max(s, x.deep), d)}; };
  const root = node(centre, 0), depth = Math.max(1, Math.min(root.deep, 5)), S = 1000, C = S / 2, r0 = 128, th = (C - 8 - r0) / depth;
  let defs = '', out = '', n = 0;
  const pt = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
  const f = v => v.toFixed(1);
  const disc = (id, x, y, r) => { const p = fam.people[id], k = 'cl' + n++; if (p.photo || p.img) { defs += `<clipPath id="${k}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/></clipPath>`; return `<circle class="fr" cx="${f(x)}" cy="${f(y)}" r="${f(r + 2.5)}"/><image href="${esc(p.photo || PHOTOS + p.img + '.jpg')}" x="${f(x - r)}" y="${f(y - r * 1.12)}" width="${f(2 * r)}" height="${f(r * 2.5)}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${k})"${p.bw ? ' style="filter:grayscale(1) sepia(.18)"' : ''}/>`; } return `<circle class="fr" cx="${f(x)}" cy="${f(y)}" r="${f(r + 2.5)}" style="fill:var(--sage-light)"/><text class="mono" x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" style="font-size:${f(r * .82)}px">${esc(initials(p))}</text>`; };
  const sector = (t, a0, a1, i) => {
    const r1 = r0 + (t.d - 1) * th, r2 = r1 + th - 2, a = (a0 + a1) / 2, rm = (r1 + r2) / 2, arc = (a1 - a0) * rm, p = fam.people[t.id];
    const big = a1 - a0 > Math.PI ? 1 : 0, whole = a1 - a0 > 2 * Math.PI - .001, e = whole ? a1 - .0005 : a1;
    const [x1, y1] = pt(r2, a0), [x2, y2] = pt(r2, e), [x3, y3] = pt(r1, e), [x4, y4] = pt(r1, a0);
    let g = `<path d="M${f(x1)} ${f(y1)}A${f(r2)} ${f(r2)} 0 ${big} 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${f(r1)} ${f(r1)} 0 ${big} 0 ${f(x4)} ${f(y4)}Z"/>`;
    let faces = [t.id].concat(t.mates.slice(0, 1));
    // faces, name and year form a level box; shrink it until it fits inside the slanted wedge
    const sn = Math.abs(Math.sin(a)), cs = Math.abs(Math.cos(a));
    const tryBox = (who, full, stack) => {
      const names = who.map(id => first(fam.people[id])), name = names.join(' & '), w = stack ? Math.max(92, ...names.map(q => q.length * 11.5)) : Math.max(who.length * 92 + (who.length - 1) * 8, name.length * 11.5), h = stack ? 2 * 124 : 92 + 30 + (full ? 20 : 0);
      const k = Math.min(1, th * .93 / (w * cs + h * sn), arc * .93 / (w * sn + h * cs));
      return {who, full, name, names, stack, h, k};
    };
    const tries = (faces.length > 1 ? [tryBox(faces, true), tryBox(faces, false), tryBox(faces, false, true)] : []).concat(tryBox([t.id], true), tryBox([t.id], false));
    const box = tries.find(q => q.k * 23 >= 11.5) || (tries[tries.length - 1].k * 23 >= 10.5 ? tries[tries.length - 1] : null);
    if (box) {
      const [cx, cy] = pt(rm, a), k = box.k, r = 44 * k, fs = 23 * k, y0 = cy - box.h * k / 2 + r + 2, step = 100 * k, sx = cx - (box.who.length - 1) * step / 2;
      if (box.stack) box.who.forEach((id, q) => { const y = y0 + q * 124 * k; g += disc(id, cx, y, r) + `<text x="${f(cx)}" y="${f(y + r + 3 + fs * .85)}" text-anchor="middle" style="font-size:${f(fs)}px">${esc(box.names[q])}</text>`; });
      else box.who.forEach((id, q) => g += disc(id, sx + q * step, y0, r));
      if (!box.stack) g += `<text x="${f(cx)}" y="${f(y0 + r + 4 + fs * .9)}" text-anchor="middle" style="font-size:${f(fs)}px">${esc(box.name)}</text>` + (box.full ? `<text class="yr" x="${f(cx)}" y="${f(y0 + r + 5 + fs * .9 + 19 * k)}" text-anchor="middle" style="font-size:${f(Math.max(10, 16 * k))}px">${esc(p.d)}</text>` : '');
    } else if (arc > 17) {
      const r = Math.max(7, Math.min(arc * .36, th * .2, 24)), flip = Math.cos(a) < 0, deg = a * 180 / Math.PI + (flip ? 180 : 0), [px, py] = pt(r1 + r + 9, a), [tx, ty] = pt(r1 + 2 * r + 17, a);
      const name = first(p), fs = Math.min(20, arc * .66, (th - 2 * r - 22) / Math.max(3, name.length) * 2.1);
      g += disc(t.id, px, py, r);
      if (fs > 7) g += `<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(deg)} ${f(tx)} ${f(ty)})" text-anchor="${flip ? 'end' : 'start'}" dominant-baseline="central" style="font-size:${f(fs)}px">${esc(name)}</text>`;
    }
    out += `<g class="rg${i % 2 ? ' alt' : ''}${t.id === sel || t.mates.includes(sel) ? ' sel' : ''}" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(p.n + ', ' + p.d)}"><title>${esc([t.id].concat(t.mates).map(id => fam.people[id].n).join(' & '))}</title>${g}</g>`;
    if (t.d < depth) spread(t, a0, a1);
  };
  const spread = (t, a0, a1) => { let a = a0; t.kids.forEach((k, i) => { const w = (a1 - a0) * k.n / t.n; sector(k, a, a + w, i); a += w; }); };
  spread(root, -Math.PI / 2, Math.PI * 1.5);
  const two = [root.id].concat(root.mates.slice(0, 1));
  out += `<g class="rg${two.includes(sel) ? ' sel' : ''}" data-id="${esc(root.id)}" tabindex="0" role="button" aria-label="${esc(fam.people[root.id].n)}, in the centre"><path d="M${C - r0 + 3} ${C}a${r0 - 3} ${r0 - 3} 0 1 1 ${2 * r0 - 6} 0a${r0 - 3} ${r0 - 3} 0 1 1 ${6 - 2 * r0} 0Z"/>${two.map((id, q) => disc(id, C + (two.length > 1 ? (q ? 50 : -50) : 0), C - 18, 42)).join('')}<text x="${C}" y="${C + 52}" text-anchor="middle" style="font-size:26px">${esc(two.map(id => first(fam.people[id])).join(' & '))}</text></g>`;
  $('ft-stage').innerHTML = `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="group" aria-label="Rings of the family"><defs>${defs}</defs>${out}</svg>`;
  base = {w: S, h: S};
  const up = fam.up[centre], list = tops();
  strip('<span>From</span>' + list.slice(0, 5).map(c => `<button type="button" class="chip" data-centre="${esc(c.a)}" aria-pressed="${centre === c.a || centre === c.b}">${esc([c.a, c.b].filter(Boolean).map(x => first(fam.people[x])).join(' & '))}</button>`).join('') + (up ? `<span class="end"><button type="button" data-centre="${esc(up.a)}">Out to ${esc(first(fam.people[up.a]))}</button></span>` : ''));
  note(root.deep > 5 ? 'Five rings are shown. Press a person twice to go further in.' : 'Each ring is a generation. Press a person twice to put them in the centre.');
}

/* ---------- shared ---------- */
const strip = h => $('ft-strip').innerHTML = h, note = t => $('ft-note').textContent = t;
function draw(keep) {
  ({1: drawGenerations, 2: drawFocus, 3: drawRings})[view]();
  const people = Object.keys(fam.people).length, gens = rows(new Set(Object.keys(fam.people)), {w: 1, pair: 0, gap: 0, left: 0, right: 0}).layers.length;
  $('ft-facts').textContent = people + ' people, ' + gens + ' generations' + (size === 'future' ? ' (an example of the family years from now)' : '');
  const c = document.querySelector('#nav-tree .count'); if (c) c.textContent = people;
  document.querySelectorAll('.ft-kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('.ft-size button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size));
  if (!keep || fitted) fit(); else scale(zoom);
  cardFor(sel);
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
  const s = $('ft-scroll'), small = innerWidth <= 860;
  const tall = small ? 560 : 780, all = Math.min((s.clientWidth - 4) / base.w, (tall - 4) / base.h, 1.15);
  // never so small that names cannot be read; scroll instead
  const least = view === '3' ? (small ? .7 : .55) : .68, z = Math.max(all, least);
  s.style.height = Math.round(Math.max(440, Math.min(tall, base.h * z + 18))) + 'px';
  fitted = true; scale(z); show(sel, 'auto');
}
function show(id, how) {
  const s = $('ft-scroll'), el = $('ft-stage').querySelector('.pn[data-id="' + CSS.escape(id) + '"],.rg.sel'); if (!el) return;
  const a = el.getBoundingClientRect(), b = s.getBoundingClientRect();
  s.scrollTo({left: s.scrollLeft + a.left - b.left - (b.width - a.width) / 2, top: s.scrollTop + a.top - b.top - (b.height - a.height) / 2, behavior: how || smooth});
}
function choose(id, from) {
  if (!fam.people[id]) return;
  const again = id === sel; sel = id;
  if (view === '1') { reveal(id); draw(true); show(id); }
  else if (view === '2') draw();
  else {
    if (from === 'ring' && again && id !== centre && kin(id).children.length) centre = id;
    else if (from !== 'ring') { const s = new Set(), w = x => { if (s.has(x)) return; s.add(x); kin(x).partners.forEach(p => s.add(p)); kin(x).children.forEach(w); }; w(centre); if (!s.has(id)) centre = null; }
    draw(true);
  }
  if (from && innerWidth <= 1240 && from !== 'find') note(fam.people[id].n + ' is below the tree.');
}
function cardFor(id) {
  const p = fam.people[id], r = kin(id), mem = (window.FAMILY.memories[id] || []).slice(0, 3), lt = window.FAMILY.letters[id];
  const b = x => `<button type="button" data-id="${esc(x)}">${esc(first(fam.people[x]))}</button>`, row = (t, l) => l.length ? `<dt>${t}</dt><dd>${l.map(b).join('')}</dd>` : '';
  let h = `<div class="top"><span class="pic${p.bw ? ' bw' : ''}">${face(p)}</span><div><h2>${esc(p.full || p.n)}</h2>${p.nee ? `<p class="nee">${esc(p.nee)}</p>` : ''}<p class="dates">${esc(p.d)}${id === ME ? ' · you' : ''}</p></div></div>`;
  if (p.bio) h += `<p class="bio">${esc(p.bio)}</p>`;
  h += '<dl>' + (p.born ? `<dt>Born</dt><dd>${esc(p.born)}</dd>` : '') + (p.died ? `<dt>Died</dt><dd>${esc(p.died)}</dd>` : '') + (p.job ? `<dt>Work</dt><dd>${esc(p.job)}</dd>` : '') + (r.partners.length ? `<dt>Partner</dt><dd>${r.partners.map(b).join('')}${r.m ? `<span style="color:var(--ink-soft)">${esc(r.m)}</span>` : ''}</dd>` : '') + row('Parents', r.parents) + row('Children', r.children) + row('Siblings', r.siblings) + '</dl>';
  h += `<div class="acts"><button type="button" data-do="add">+ Add a relative of ${esc(first(p))}</button>${view === '3' && id !== centre && r.children.length ? '<button type="button" data-do="centre">Put in the centre</button>' : ''}${added.some(o => o.id === id) ? '<button type="button" data-do="remove">Remove from the tree</button>' : ''}</div>`;
  if (mem.length) h += '<h3>Memories <a href="timeline.html">See all</a></h3><div class="mems">' + mem.map(m => `<figure><img src="${PHOTOS + m[0]}.jpg" alt=""><figcaption>${esc(m[1])}, ${esc(m[2])}</figcaption></figure>`).join('') + '</div>';
  if (lt) h += `<div class="letter"><div><b>${esc(lt[0])}</b><span>${esc(lt[1])}</span></div></div>`;
  const c = $('gtcard'); c.innerHTML = h; c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap');
}

/* ---------- controls ---------- */
document.querySelectorAll('.ft-kinds button').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; if (view === '1') reveal(sel); draw(); }));
document.querySelectorAll('.ft-size button').forEach(b => b.addEventListener('click', () => { size = b.dataset.size; centre = null; build(); foldFar(); if (view === '1') reveal(sel); draw(); }));
$('z-in').addEventListener('click', () => { fitted = false; scale(zoom * 1.2); });
$('z-out').addEventListener('click', () => { fitted = false; scale(zoom / 1.2); });
$('z-fit').addEventListener('click', fit);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (fitted) fit(); }, 120); });

let moved = false;
$('ft-stage').addEventListener('click', e => {
  if (moved) { moved = false; return; }
  const fold = e.target.closest('[data-fold]');
  if (fold) {
    const c = fam.couples.find(x => x.id === fold.dataset.fold), ids = unfolded();
    if (c.k.some(k => !ids.has(k))) { shut.delete(c.id); c.k.forEach(reveal); } else shut.add(c.id);
    if (!unfolded().has(sel)) sel = c.a;
    draw(true); return;
  }
  const el = e.target.closest('[data-id]'); if (el) choose(el.dataset.id, view === '3' ? 'ring' : 'tree');
});
$('ft-stage').addEventListener('keydown', e => { const g = e.target.closest('.rg'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = g.dataset.id; choose(id, 'ring'); const n = $('ft-stage').querySelector('.rg[data-id="' + CSS.escape(id) + '"]'); if (n) n.focus(); } });
$('ft-strip').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.id) choose(b.dataset.id);
  else if (b.dataset.centre) { centre = b.dataset.centre; sel = centre; draw(); }
  else if (b.dataset.do === 'open') { shut = new Set(); draw(); }
  else if (b.dataset.do === 'close') { shut = new Set(fam.couples.filter(c => c.k.length).map(c => c.id)); const line = new Set([ME]); ancestors(ME, line); kin(ME).partners.forEach(p => { line.add(p); ancestors(p, line); }); fam.couples.forEach(c => { if (line.has(c.a) || line.has(c.b)) shut.delete(c.id); }); if (!unfolded().has(sel)) sel = ME; draw(); }
  else if (b.dataset.do === 'me') choose(ME);
});
$('gtcard').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.id) choose(b.dataset.id);
  else if (b.dataset.do === 'add') openAdd(sel);
  else if (b.dataset.do === 'centre') { centre = sel; draw(); }
  else if (b.dataset.do === 'remove') {
    // no one else may lose their place in the tree
    const all = added, me = sel, near = kin(sel);
    added = all.filter(o => o.id !== me);
    const held = new Set(added.filter(o => o.to === me).concat(build()).map(o => o.p.n));
    if (held.size) { added = all; build(); sel = me; note('Remove ' + [...held].join(' and ') + ' first. Their place in the tree depends on ' + fam.people[me].n + '.'); return; }
    sel = near.parents.concat(near.partners, near.children).find(x => fam.people[x]) || ME; save(); centre = null; draw();
  }
});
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
function openAdd(to) {
  $('add-to').innerHTML = Object.keys(fam.people).sort((a, b) => fam.people[a].n.localeCompare(fam.people[b].n)).map(id => `<option value="${esc(id)}"${id === to ? ' selected' : ''}>${esc(fam.people[id].n)}</option>`).join('');
  form.querySelectorAll('input').forEach(i => i.value = ''); msg.textContent = ''; msg.className = 'inv-msg';
  lastFocus = document.activeElement; back.hidden = false; setTimeout(() => $('add-name').focus(), 30);
}
function closeAdd() { back.hidden = true; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
$('ft-add').addEventListener('click', () => openAdd(sel));
back.querySelector('.inv-x').addEventListener('click', closeAdd);
back.querySelector('.inv-cancel').addEventListener('click', closeAdd);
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
  const fail = (t, el) => { msg.className = 'inv-msg err'; msg.textContent = t; if (el) el.focus(); };
  const name = $('add-name').value.trim().replace(/\s+/g, ' '), born = $('add-born').value.trim(), died = $('add-died').value.trim();
  if (!name) return fail('Write their name.', $('add-name'));
  for (const [v, el] of [[born, $('add-born')], [died, $('add-died')]]) if (v && !/^\d{4}$/.test(v)) return fail('Write the year with four digits, like 1984.', el);
  if (born && died && +died < +born) return fail('The year they died is before the year they were born.', $('add-died'));
  const photo = await shrink($('add-photo').files[0]);
  if (photo === null) return fail('That photograph could not be opened. Try a JPG or PNG.', $('add-photo'));
  const p = {n: name, d: born && died ? born + '–' + died : born ? 'b. ' + born : died ? 'd. ' + died : '', born, died, bio: ''}; if (photo) p.photo = photo;
  const op = {id: 'n' + Date.now().toString(36), to: $('add-to').value, rel: $('add-rel').value, p};
  const no = attach(op); if (no) return fail(no);
  added.push(op); const kept = save(); build(); sel = op.id; centre = null; if (view === '1') reveal(sel); closeAdd(); draw();
  note(name + ' is in the tree.' + (kept ? '' : ' This browser could not save it, so it will be gone when you close the page.'));
});

/* ---------- start ---------- */
const h = /^#(?:([123])-)?([\w-]+)$/.exec(location.hash);
if (/[?&]size=future/.test(location.search)) size = 'future';
build(); foldFar();
if (h) { if (h[1]) view = h[1]; if (fam.people[h[2]]) sel = h[2]; }
if (view === '1') reveal(sel);
draw();
})();
