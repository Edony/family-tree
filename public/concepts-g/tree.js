/* Family Tree. One family, drawn three ways. No position is written by hand, so the
   trees keep working as people are added.
   1 Generations: everyone, row by row; branches fold away
      and a person opens in a small pop-up beside them
   2 Family book: a book that opens; every family has its own two pages and
      pressing a child turns the page to theirs
   3 Circles: the whole family in one picture, circles inside circles; pressing one
      moves the camera into it, and a person's photograph grows until it fills the view */
(function () {
'use strict';
const PHOTOS = 'assets/photos/', STORE = 'family-tree-added-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const ME = window.FAMILY.me;

let fam, size = 'today', view = '1', sel = ME, at = null, focus = null, lone = null, opened = false, zoom = 1, fitted = true, base = {w: 800, h: 600};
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
  at = focus = lone = null;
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
const tint = p => [...p.n].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 4;
const face = p => p.photo || p.img ? `<img src="${esc(p.photo || PHOTOS + p.img + '.jpg')}" alt="">` : `<span class="ini t${tint(p)}">${esc(initials(p))}</span>`;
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

/* ---------- views 2 and 3 ---------- */
function tops() { return fam.couples.filter(c => c.k.length && ![c.a, c.b].some(x => x && fam.up[x])); }
function branchOf(id) { const s = new Set(), w = x => { if (s.has(x)) return; s.add(x); kin(x).partners.forEach(p => s.add(p)); kin(x).children.forEach(w); }; w(id); return s; }
const byAge = l => l.slice().sort((a, b) => yearOf(fam.people[a]) - yearOf(fam.people[b]));
const couple = id => [id].concat(kin(id).partners).map(x => first(fam.people[x])).join(' & ');
/* from the oldest couple down to this person; someone who married in stands beside their partner */
function lineage(id) {
  let x = fam.up[id] ? id : kin(id).partners.find(p => fam.up[p]) || id;
  if (!fam.up[x] && (fam.of[x] || [])[0]) x = fam.of[x][0].a;
  const l = [x];
  for (let c = fam.up[x]; c && l.length < 40; c = fam.up[x]) { x = fam.up[c.a] || !(c.b && fam.up[c.b]) ? c.a : c.b; l.unshift(x); }
  return l;
}
const people = n => n + (n === 1 ? ' person' : ' people');


/* 2: the family book */
const TOC = 11, KIDS = 6;
let leaves = [], openBook = false, turning = 0;
function chapters() {
  const list = [], seen = new Set();
  const walk = (id, d) => { if (seen.has(id)) return; seen.add(id); kin(id).partners.forEach(x => seen.add(x)); const k = byAge(kin(id).children); if (!k.length) return; list.push({id, d}); k.forEach(x => walk(x, d + 1)); };
  const roots = tops().map(c => c.a), mine = lineage(ME)[0]; roots.sort((a, b) => (b === mine) - (a === mine));
  roots.forEach(r => walk(r, 0)); return list;
}
/* the order of the pages: contents, then each family, then the families of its children */
function bind() {
  const ch = chapters(); leaves = [];
  // the first contents page faces the title; the rest fill both sides
  for (let i = 0, n = 0; n === 0 || i < ch.length; n++) { leaves.push('toc:' + n); i += n ? TOC * 2 : TOC; }
  ch.forEach(c => { const k = kin(c.id).children.length; leaves.push('fam:' + c.id + ':0'); for (let p = 1, left = k - KIDS; left > 0; p++, left -= KIDS * 2) leaves.push('fam:' + c.id + ':' + p); });
  return ch;
}
const pageNo = key => leaves.indexOf(key) * 2 + 1;
const famPage = id => 'fam:' + id + ':0';
const chapterOf = id => [id].concat(kin(id).partners).find(x => leaves.includes(famPage(x)));
const hasFam = id => !!chapterOf(id);
/* the pages a person's family is told on */
const homePage = id => { const l = lineage(id).slice().reverse().find(hasFam); return l ? famPage(chapterOf(l)) : 'toc:0'; };
const snap = (id, cls) => { const p = fam.people[id]; return `<span class="snap${p.bw ? ' bw' : ''}${cls || ''}">${face(p)}</span>`; };
function spread(key) {
  const [kind, id, part] = key.split(':'), no = pageNo(key), folio = n => n > 0 ? `<span class="folio">${n}</span>` : '';
  if (kind === 'toc') {
    const ch = bind(), n = +id, row = c => `<button type="button" class="toc" data-pg="${famPage(c.id)}" style="--d:${Math.min(c.d, 6)}"><span>${esc(couple(c.id))}</span><i></i><b>${pageNo(famPage(c.id)) + 1}</b></button>`;
    const from = n ? TOC + (n - 1) * TOC * 2 : 0;
    const left = n ? `<div class="tocs">${ch.slice(from, from + TOC).map(row).join('')}</div>` : `<div class="title-pg"><span class="snap wide"><img src="${PHOTOS}porch-family.jpg" alt=""></span><h2>The <em>Bennetts</em></h2><p>${Object.keys(fam.people).length} people, ${chapters().length} families</p></div>`;
    const right = n ? `<div class="tocs">${ch.slice(from + TOC, from + TOC * 2).map(row).join('')}</div>` : `<h3>Families in this book</h3><div class="tocs">${ch.slice(0, TOC).map(row).join('')}</div>`;
    return [left + folio(no), right + folio(no + 1)];
  }
  if (kind === 'one') {
    const p = fam.people[id], own = chapterOf(id), up = fam.up[id] && chapterOf(fam.up[id].a);
    return [`<div class="full${p.bw ? ' bw' : ''}">${face(p)}</div>`, `<div class="life">${heading(id)}${story(id, true)}</div><div class="foot">${own ? `<button type="button" data-pg="${famPage(own)}">Their family</button>` : ''}${up ? `<button type="button" data-pg="${famPage(up)}">Back to ${esc(couple(up))}</button>` : ''}</div>`];
  }
  const k = kin(id), both = [id].concat(k.partners), kids = byAge(k.children), p = +part;
  const tile = (x, i) => { const n = hasFam(x) ? branchOf(x).size : 0; return `<button type="button" class="kid${x === ME || kin(x).partners.includes(ME) ? ' me' : ''}" data-pg="${n ? famPage(chapterOf(x)) : 'one:' + esc(x)}" style="--r:${[-2, 1.4, -1, 2, -1.6, 1][i % 6]}deg" aria-label="${esc(couple(x) + ', ' + fam.people[x].d + (n ? ', a family of ' + n : ''))}">${snap(x)}<b>${esc(couple(x))}</b><small>${n ? 'A family of ' + n : esc(fam.people[x].d)}</small></button>`; };
  const grid = l => `<div class="kids n${Math.min(l.length, 6)}">${l.map(tile).join('')}</div>`;
  if (p) { const a = KIDS + (p - 1) * KIDS * 2; return [grid(kids.slice(a, a + KIDS)) + folio(no), grid(kids.slice(a + KIDS, a + KIDS * 2)) + folio(no + 1)]; }
  const ups = both.map(x => fam.up[x] && chapterOf(fam.up[x].a)).filter(Boolean);
  return [`<div class="pair">${both.slice(0, 3).map((x, i) => `<button type="button" class="kid" data-pg="one:${esc(x)}" style="--r:${i % 2 ? 1.6 : -1.8}deg" aria-label="${esc(fam.people[x].n)}">${snap(x)}<small>${esc(fam.people[x].d)}</small></button>`).join('')}</div><h2>${esc(couple(id))}</h2>${k.m ? `<p class="wed">Married ${esc(k.m)}</p>` : ''}${both.map(x => fam.people[x].bio).filter(Boolean).slice(0, 2).map(t => `<p class="line">${esc(t)}</p>`).join('')}<div class="foot">${ups.map(x => `<button type="button" data-pg="${famPage(x)}">Back to ${esc(couple(x))}</button>`).join('')}</div>${folio(no)}`,
    `<h3>${kids.length === 1 ? 'Their child' : 'Their children'}</h3>${grid(kids.slice(0, KIDS))}<div class="foot">${kids.length > KIDS ? `<button type="button" data-pg="fam:${esc(id)}:1">${kids.length - KIDS} more</button>` : ''}<button type="button" data-add="child" data-to="${esc(id)}">+ Add a child</button></div>${folio(no + 1)}`];
}
function drawBook() {
  bind();
  if (at && at.startsWith('one:') ? !fam.people[at.slice(4)] : at && !leaves.includes(at)) at = null;
  const fresh = !openBook; if (!at) at = 'toc:0';
  const [l, r] = spread(at), root = lineage(ME)[0];
  // ribbons: the contents, then the branches of the oldest couple, then the other side of the family
  const tabs = [['toc:0', 'Contents'], [famPage(root), couple(root)]].concat(byAge(kin(root).children).filter(hasFam).slice(0, 6).map(x => [famPage(chapterOf(x)), couple(x)]), tops().map(c => c.a).filter(a => a !== root && hasFam(a)).slice(0, 2).map(x => [famPage(x), couple(x)]));
  $('ft-close').innerHTML = `<div class="bk${fresh && smooth === 'smooth' ? ' shut' : ''}"><div class="bk-in"><div class="pg l" id="bk-l">${l}</div><div class="pg r" id="bk-r">${r}</div><button type="button" class="cover" data-do="book" aria-label="Open the book" hidden><span class="cloth"><b>The Bennetts</b><i>Family book</i></span></button></div><nav class="ribs" aria-label="Parts of the book">${tabs.map(t => `<button type="button" data-pg="${esc(t[0])}">${esc(t[1])}</button>`).join('')}</nav><button type="button" class="turn prev" data-do="prev" aria-label="Page before"></button><button type="button" class="turn next" data-do="next" aria-label="Next page"></button></div>`;
  openBook = true; marks(); strip(''); note('');
  const bk = document.querySelector('.bk');
  if (bk.classList.contains('shut')) { const c = bk.querySelector('.cover'); c.hidden = false; setTimeout(() => lift(bk), 1100); }
}
function lift(bk) { if (!bk.isConnected || !bk.classList.contains('shut') || bk.classList.contains('lift')) return; bk.classList.add('lift'); setTimeout(() => { bk.classList.remove('shut', 'lift'); bk.classList.add('set'); const c = bk.querySelector('.cover'); if (c) c.remove(); }, 1000); }
function marks() {
  const near = at.startsWith('one:') ? homePage(at.slice(4)) : at, line = near.startsWith('fam:') ? lineage(near.split(':')[1]) : [];
  let best = null; document.querySelectorAll('.ribs button').forEach(b => { const k = b.dataset.pg, id = k.split(':')[1]; if (k.startsWith('toc') ? at.startsWith('toc') : line.includes(id)) best = b; });
  document.querySelectorAll('.ribs button').forEach(b => b.setAttribute('aria-current', b === best));
  const i = leaves.indexOf(near), p = document.querySelector('.turn.prev'), n = document.querySelector('.turn.next'); p.hidden = i <= 0 && !at.startsWith('one:'); n.hidden = i >= leaves.length - 1;
}
function turnTo(key) {
  if (view !== '2' || key === at || !document.querySelector('.bk')) return;
  const pos = k => { if (!k.startsWith('one:')) return leaves.indexOf(k); return leaves.indexOf(homePage(k.slice(4))) + .5; };
  const fwd = pos(key) >= pos(at), [l, r] = spread(key), L = $('bk-l'), R = $('bk-r'), old = [L.innerHTML, R.innerHTML];
  document.querySelectorAll('.leaf').forEach(x => x.remove()); at = key; opened = false;
  const kind = key.split(':'); if (kind[0] !== 'toc') sel = kind[1];
  try { history.replaceState(null, '', '#2-' + sel); } catch {}
  const settle = () => { L.innerHTML = l; R.innerHTML = r; L.scrollTop = R.scrollTop = 0; };
  if (smooth !== 'smooth' || innerWidth <= 860) { settle(); marks(); if (innerWidth <= 860) document.querySelector('.bk').scrollIntoView({block: 'start'}); return; }
  const leaf = document.createElement('div'), mine = ++turning; leaf.className = 'leaf ' + (fwd ? 'fwd' : 'bwd'); leaf.setAttribute('aria-hidden', 'true');
  leaf.innerHTML = fwd ? `<div class="pg r front">${old[1]}</div><div class="pg l back">${l}</div>` : `<div class="pg l front">${old[0]}</div><div class="pg r back">${r}</div>`;
  if (fwd) R.innerHTML = r; else L.innerHTML = l;
  document.querySelector('.bk-in').append(leaf); leaf.getBoundingClientRect(); leaf.classList.add('go'); marks();
  setTimeout(() => { if (mine !== turning) return; settle(); leaf.remove(); }, 760);
}
function nextLeaf(step) {
  if (at.startsWith('one:') && step < 0) return turnTo(homePage(at.slice(4)));
  const i = leaves.indexOf(at.startsWith('one:') ? homePage(at.slice(4)) : at) + step; if (leaves[i]) turnTo(leaves[i]);
}

/* 3: circles inside circles */
let nodes = [], world = null;
/* puts circles side by side, the biggest near the middle, and returns the radius around them */
function pack(list, gap) {
  const done = [];
  list.forEach(c => {
    if (!done.length) { c.x = c.y = 0; done.push(c); return; }
    let best = null;
    const tryAt = (x, y) => { if (done.some(d => Math.hypot(d.x - x, d.y - y) < d.r + c.r + gap - .01)) return; const all = done.concat({x, y, r: c.r}); let w = 0, gx = 0, gy = 0; all.forEach(d => { const q = d.r * d.r; w += q; gx += d.x * q; gy += d.y * q; }); gx /= w; gy /= w; let s = 0; all.forEach(d => s = Math.max(s, Math.hypot(d.x - gx, d.y - gy) + d.r)); if (!best || s < best.s) best = {x, y, s}; };
    done.forEach((a, i) => {
      const ra = a.r + c.r + gap;
      for (let t = 0; t < 12; t++) tryAt(a.x + ra * Math.cos(t * Math.PI / 6), a.y + ra * Math.sin(t * Math.PI / 6));
      for (let j = i + 1; j < done.length; j++) {
        const b = done[j], rb = b.r + c.r + gap, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > ra + rb || d < 1e-6) continue;
        const m = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - m * m));
        [1, -1].forEach(q => tryAt(a.x + m * dx / d - q * h * dy / d, a.y + m * dy / d + q * h * dx / d));
      }
    });
    c.x = best.x; c.y = best.y; done.push(c);
  });
  // the smallest circle around them, found by walking towards whatever is furthest out
  let cx = 0, cy = 0, step = 1;
  for (let i = 0; i < 400; i++) { let f = null, fd = -1; done.forEach(d => { const v = Math.hypot(d.x - cx, d.y - cy) + d.r; if (v > fd) { fd = v; f = d; } }); cx += (f.x - cx) * step * .12; cy += (f.y - cy) * step * .12; step *= .988; }
  let R = 0; done.forEach(d => { d.x -= cx; d.y -= cy; R = Math.max(R, Math.hypot(d.x, d.y) + d.r); });
  return R;
}
function circles() {
  nodes = []; const seen = new Set(), add = n => { n.i = nodes.length; nodes.push(n); return n; };
  const disc = (id, r, up) => add({id, one: true, r, up, in: []});
  const make = (id, up) => {
    seen.add(id); const k = kin(id), m = k.partners.filter(x => !seen.has(x)); m.forEach(x => seen.add(x));
    const kids = byAge(k.children).filter(x => !seen.has(x));
    if (!kids.length && !m.length) return disc(id, 40, up);
    const n = add({id, up, in: []});
    kids.forEach(x => seen.add(x));
    const sub = kids.map(x => make(x, n)).sort((a, b) => b.r - a.r);
    // parents grow with the family they began, so a face can be seen at every distance
    const big = kids.length ? Math.max(48, Math.sqrt(sub.reduce((t, q) => t + q.r * q.r, 0)) * .42) : 40;
    const own = [id].concat(m).map(x => disc(x, big, n));
    n.in = own.concat(sub).sort((a, b) => b.r - a.r); n.r = pack(n.in, 5 + big * .08); n.r += kids.length ? 8 + n.r * .035 : 9; n.away = k.children.filter(x => !sub.some(q => q.id === x)); n.all = n.in.reduce((t, q) => t + (q.one ? 1 : q.all), 0);
    return n;
  };
  world = add({id: null, up: null, in: []});
  const mine = lineage(ME)[0], roots = tops().map(c => c.a).sort((a, b) => (b === mine) - (a === mine));
  world.in = roots.filter(r => !seen.has(r)).map(r => make(r, world)).sort((a, b) => b.r - a.r);
  world.r = pack(world.in, 22) + 10; world.all = Object.keys(fam.people).length;
  const put = (n, x, y, d) => { n.cx = x; n.cy = y; n.d = d; n.in.forEach(q => put(q, x + q.x, y + q.y, d + 1)); }; put(world, 0, 0, 0);
}
const nodeOf = id => nodes.find(n => n.one && n.id === id);
function drawCircles() {
  circles();
  const keep = focus && nodes.find(n => !n.one && n.id === focus.id); focus = keep || (world.in.length === 1 ? world.in[0] : world); if (lone && !nodeOf(lone)) lone = null;
  const TINT = ['', '#DDE2D0', '#C8D1BC', '#F1EBDD', '#D9E0CE', '#EDE3D0', '#CBD4C0', '#F4EFE4'];
  const shape = n => n.one ? `<g class="cd${fam.people[n.id].bw ? ' bw' : ''}${n.id === ME ? ' me' : ''}" data-n="${n.i}" tabindex="0" role="button" aria-label="${esc(fam.people[n.id].n + ', ' + fam.people[n.id].d)}">${disk(n)}</g>` : (n.id ? `<circle class="cg" data-n="${n.i}" cx="${n.cx.toFixed(1)}" cy="${n.cy.toFixed(1)}" r="${n.r.toFixed(1)}" fill="${TINT[Math.min(n.d, 7)]}" tabindex="0" role="button" aria-label="${esc('The family of ' + couple(n.id) + ', ' + n.all + ' people')}"/>` : '') + n.in.map(shape).join('');
  const disk = n => { const p = fam.people[n.id], x = n.cx.toFixed(1), y = n.cy.toFixed(1), r = n.r; return p.photo || p.img ? `<image href="${esc(p.photo || PHOTOS + p.img + '.jpg')}" x="${(n.cx - r).toFixed(1)}" y="${(n.cy - r).toFixed(1)}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMin slice" clip-path="url(#cc)"/><circle class="ring" cx="${x}" cy="${y}" r="${r}"/>` : `<circle class="blank t${tint(p)}" cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${(n.cy + r * .24).toFixed(1)}" font-size="${r * .68}">${esc(initials(p))}</text>`; };
  $('ft-close').innerHTML = `<div class="ci"><svg class="ci-s"><defs><clipPath id="cc" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs><g id="cam">${shape(world)}</g></svg><div class="ci-l" id="ci-l"></div><div class="ci-t" id="ci-t"></div></div>`;
  strip(''); note(''); camera(true);
}
let rest;
function camera(now) {
  const box = document.querySelector('.ci'); if (!box) return;
  const small = innerWidth <= 860, W = box.clientWidth, H = small ? 440 : box.clientHeight, n = lone ? nodeOf(lone) : focus;
  const mx = small ? W / 2 : lone ? W * .7 : W * .62, my = H / 2, fit = lone ? (small ? .36 : .42) : (small ? .46 : .455);
  const k = Math.min(small ? W : W * .74, H) * fit / n.r, tx = mx - n.cx * k, ty = my - n.cy * k, cam = $('cam');
  cam.style.transition = now || smooth !== 'smooth' ? 'none' : ''; cam.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
  box.classList.toggle('lone', !!lone);
  document.querySelectorAll('.cd.on').forEach(e => e.classList.remove('on')); if (lone) document.querySelector('.cd[data-n="' + n.i + '"]').classList.add('on');
  // names, kept at one readable size whatever the zoom
  const out = [], taken = [], lab = (q, deep) => { const x = tx + q.cx * k, r = q.r * k, y = ty + q.cy * k + r; if (r < (q.one ? 26 : 34) || x < -40 || x > W + 40 || y < 0 || y > H + 30) return; const hw = (q.one ? first(fam.people[q.id]) : couple(q.id) + '  00').length * 4.4 + 14, hit = taken.some(t => Math.abs(t.x - x) < t.hw + hw && Math.abs(t.y - y) < 27); if (hit && !deep) return; taken.push({x, y, hw}); out.push(`<button type="button" class="${q.one ? 'p' : 'g'}" data-n="${q.i}" tabindex="-1" style="left:${x.toFixed(1)}px;top:${(y + (q.one ? 5 : -2)).toFixed(1)}px">${esc(q.one ? first(fam.people[q.id]) : couple(q.id))}${q.one ? (q.id === ME ? ' <i>you</i>' : '') : ` <i>${q.all}</i>`}</button>`); };
  // the families in view come first; a name that would cover another waits until you are closer
  if (!lone) { focus.in.forEach(q => lab(q, true)); focus.in.forEach(q => { if (!q.one) q.in.forEach(z => { if (!z.one && z.r * k > 62) lab(z, false); }); }); }
  const L = $('ci-l'); L.innerHTML = out.join(''); L.classList.remove('in'); L.getBoundingClientRect(); L.classList.add('in');
  const back = `<button type="button" class="ci-b" data-do="out">‹ ${esc(lone ? (focus.id ? couple(focus.id) : 'Everyone') : focus.up && focus.up.id ? couple(focus.up.id) : 'Everyone')}</button>`;
  const T = $('ci-t');
  if (lone) T.innerHTML = back + `<div class="life">${heading(lone)}${story(lone, true)}</div>`;
  else if (!focus.id) T.innerHTML = `<h2>Everyone</h2><p>${world.all} people in one picture. Press a circle to go inside.</p>`;
  else {
    const c = focus, kd = kin(c.id), from = [c.id].concat(kd.partners).map(x => ({x, u: lineage(x)})).filter(e => fam.up[e.x] && c.up === world === false && nodeOf(e.x) && !lineage(c.id).includes(e.u[0]));
    T.innerHTML = back + `<h2>${esc(couple(c.id))}</h2><p>${kd.children.length === 1 ? 'One child' : kd.children.length + ' children'}, ${people(branchOf(c.id).size)}${kd.m ? '<br>Married ' + esc(kd.m) : ''}</p>${c.away.map(x => `<button type="button" class="ci-a" data-id="${esc(x)}">Their child ${esc(first(fam.people[x]))} is with ${esc(kin(x).partners.map(q => first(fam.people[q])).join(' & ') || 'another family')}</button>`).join('')}${from.map(e => `<button type="button" class="ci-a" data-in="${esc(e.u[0])}">See the family ${esc(first(fam.people[e.x]))} came from</button>`).join('')}<button type="button" class="ci-a" data-add="child" data-to="${esc(c.id)}">+ Add a child</button>`;
  }
  // whatever happens to the animation, it ends in the right place
  box.classList.remove('set'); clearTimeout(rest); rest = setTimeout(() => box.classList.add('set'), 1100);
  T.scrollTop = 0; T.classList.remove('in'); T.getBoundingClientRect(); T.classList.add('in');
}
function into(n) { if (!n) return; if (n.one) { lone = sel = n.id; focus = n.up; opened = true; } else { focus = n; lone = null; opened = false; if (n.id) sel = n.id; } try { history.replaceState(null, '', '#3-' + sel); } catch {} camera(); }
function out() { if (lone) into(focus); else if (focus.up) into(focus.up); }
function tapCircle(i, label) {
  let n = nodes[i]; if (lone) { if (n.one && n.id === lone) return; if (!label) return into(focus); }
  if (label) return into(n);
  // a press goes one step in, or out when it lands outside the family in view
  let q = n; while (q && q.up !== focus) q = q.up;
  if (q) into(q); else if (n !== focus) out();
}

/* ---------- shared ---------- */
const strip = h => $('ft-strip').innerHTML = h, note = t => $('ft-note').textContent = t;
function draw(keep) {
  document.querySelector('.ft').dataset.kind = view;
  ['ft-scroll', 'ft-strip'].forEach(x => $(x).hidden = view !== '1'); $('ft-close').hidden = view === '1';
  if (view !== '2') openBook = false;
  if (view === '1') $('ft-close').innerHTML = '';
  ({1: drawGenerations, 2: drawBook, 3: drawCircles})[view]();
  const count = Object.keys(fam.people).length, gens = rows(new Set(Object.keys(fam.people)), {w: 1, pair: 0, gap: 0, left: 0, right: 0}).layers.length;
  $('ft-facts').textContent = count + ' people, ' + gens + ' generations' + (size === 'future' ? ' (an example of the family years from now)' : '');
  const c = document.querySelector('#nav-tree .count'); if (c) c.textContent = count;
  document.querySelectorAll('.ft-kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('.ft-size button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size));
  if (view === '1') { if (keep) scale(zoom); else fit(); }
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
  if (view !== '1') return;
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
  if (view === '2') { openBook = true; sel = id; return turnTo('one:' + id); }
  if (view === '3') return into(nodeOf(id));
  const again = from === 'tree' && id === sel && opened; sel = id; opened = !again;
  reveal(id); draw(true); show(id); place();
}
/* the small pop-up of view 1; the book and the circles tell a person's story in place */
function details() {
  const pop = $('ft-pop'); pop.hidden = !(opened && view === '1'); if (pop.hidden) return;
  const p = fam.people[sel];
  pop.setAttribute('aria-label', p.n);
  pop.innerHTML = `<button type="button" class="ft-x" data-do="shut" aria-label="Close">&times;</button><div class="top"><span class="pic${p.bw ? ' bw' : ''}">${face(p)}</span><div>${heading(sel)}</div></div>${story(sel, true)}`;
  pop.scrollTop = 0; place();
}
function place() {
  const pop = $('ft-pop'); if (pop.hidden) return;
  if (innerWidth <= 860) { pop.style.left = pop.style.top = ''; return; }
  const el = spot(sel); if (!el) { pop.hidden = true; return; }
  const c = document.querySelector('.ft-canvas').getBoundingClientRect(), a = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, g = 16;
  const right = a.right + g + w < c.right - 8, left = a.left - g - w > c.left + 8;
  const x = right ? a.right + g : left ? a.left - g - w : Math.max(c.left + 10, Math.min(c.right - w - 10, a.left + a.width / 2 - w / 2));
  const y = right || left ? a.top - 20 : a.bottom + 10;
  pop.style.left = x - c.left + 'px'; pop.style.top = Math.max(10, Math.min(c.height - h - 10, y - c.top)) + 'px';
}
function shutBox(back) { opened = false; details(); if (back) { const el = spot(sel); if (el) el.focus({preventScroll: true}); } }
function heading(id) { const p = fam.people[id]; return `<h2>${esc(p.full || p.n)}</h2>${p.nee ? `<p class="nee">${esc(p.nee)}</p>` : ''}<p class="dates">${esc(p.d)}${id === ME ? ' · you' : ''}</p>`; }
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
document.querySelectorAll('.ft-kinds button').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; opened = false; at = focus = lone = null; openBook = false; reveal(sel); draw(); }));
document.querySelectorAll('.ft-size button').forEach(b => b.addEventListener('click', () => { size = b.dataset.size; opened = false; openBook = true; build(); foldFar(); reveal(sel); draw(); }));
$('z-in').addEventListener('click', () => { fitted = false; scale(zoom * 1.2); });
$('z-out').addEventListener('click', () => { fitted = false; scale(zoom / 1.2); });
$('z-fit').addEventListener('click', fit);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (view === '3') camera(true); else if (view === '2') return; else if (fitted) fit(); else place(); }, 120); });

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
  } else if (opened && view === '1') shutBox();
});
$('ft-scroll').addEventListener('click', e => { if (!moved && e.target === e.currentTarget && opened && view === '1') shutBox(); });
$('ft-scroll').addEventListener('scroll', place, {passive: true});
document.addEventListener('keydown', e => { if (!$('addrel').hidden) return; if (view === '3' && e.key === 'Escape') return out(); if (view === '2' && !/INPUT|SELECT/.test(document.activeElement.tagName)) { if (e.key === 'ArrowRight') return nextLeaf(1); if (e.key === 'ArrowLeft') return nextLeaf(-1); } if (e.key === 'Escape' && opened && view === '1') shutBox(!!(document.activeElement && document.activeElement.closest('.ft-canvas'))); });
function lineOnly() {
  shut = new Set(fam.couples.filter(c => c.k.length).map(c => c.id));
  const line = new Set([ME]); ancestors(ME, line); kin(ME).partners.forEach(p => { line.add(p); ancestors(p, line); });
  fam.couples.forEach(c => { if (line.has(c.a) || line.has(c.b)) shut.delete(c.id); });
}
function press(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.pg) turnTo(d.pg);
  else if (d.n) tapCircle(+d.n, true);
  else if (d.in) into(nodes.find(n => !n.one && n.id === d.in));
  else if (d.id) choose(d.id, 'link');
  else if (d.add) openAdd(d.to || sel, d.add);
  else if (d.do === 'next' || d.do === 'prev') nextLeaf(d.do === 'next' ? 1 : -1);
  else if (d.do === 'book') lift(b.closest('.bk'));
  else if (d.do === 'out') out();
  else if (d.do === 'open') { shut = new Set(); draw(); }
  else if (d.do === 'close') { lineOnly(); if (!unfolded().has(sel)) sel = ME; opened = false; draw(); }
  else if (d.do === 'me') choose(ME);
  else if (d.do === 'shut') shutBox(true);
  else if (d.do === 'add') openAdd(sel);
  else if (d.do === 'remove') {
    // no one else may lose their place in the tree
    const all = added, me = sel, near = kin(sel);
    added = all.filter(o => o.id !== me);
    const held = new Set(added.filter(o => o.to === me).concat(build()).map(o => o.p.n));
    if (held.size) { added = all; build(); sel = me; note('Remove ' + [...held].join(' and ') + ' first. Their place in the tree depends on ' + fam.people[me].n + '.'); return; }
    sel = near.parents.concat(near.partners, near.children).find(x => fam.people[x]) || ME; opened = false; save(); build(); openBook = true; draw(); if (view === '2') turnTo(homePage(sel)); if (view === '3') into(nodeOf(sel));
  }
}
['ft-strip', 'ft-close', 'ft-pop'].forEach(id => $(id).addEventListener('click', press));
$('ft-close').addEventListener('click', e => { if (view !== '3' || e.target.closest('button,a')) return; const g = e.target.closest('[data-n]'); if (g) tapCircle(+g.dataset.n); else if (e.target.closest('svg')) out(); });
$('ft-close').addEventListener('keydown', e => { const g = e.target.closest('svg [data-n]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapCircle(+g.dataset.n, true); } });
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
  added.push(op); const kept = save(); build(); sel = op.id; reveal(sel); opened = false; openBook = true; closeAdd(); draw(); if (view === '2') { bind(); turnTo(hasFam(sel) ? famPage(chapterOf(sel)) : 'one:' + sel); } if (view === '3') into(nodeOf(sel));
  note(name + ' is in the tree.' + (kept ? '' : ' This browser could not save it, so it will be gone when you close the page.'));
});

/* ---------- start ---------- */
const h = /^#(?:([123])-)?([\w-]+)$/.exec(location.hash);
if (/[?&]size=future/.test(location.search)) size = 'future';
build(); foldFar();
if (h) { if (h[1]) view = h[1]; if (fam.people[h[2]]) sel = h[2]; }
reveal(sel);
draw();
if (view === '2' && sel !== ME) { openBook = true; turnTo('one:' + sel); }
if (view === '3' && sel !== ME) into(nodeOf(sel));
})();
