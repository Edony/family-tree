/* Family Tree. One family, drawn three ways. No position is written by hand, so the
   trees keep working as people are added.
   1 Generations: everyone, row by row; branches fold away
      and a person opens in a small pop-up beside them
   2 Step by step: a column for each generation; press a couple and their children
      open in the next column. A slim bar at the bottom tells who is chosen
   3 Photo wall: one family on the wall at a time; press a frame to go inside it,
      and a person opens as a large portrait in the middle of the page */
(function () {
'use strict';
const PHOTOS = 'assets/photos/', STORE = 'family-tree-added-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const ME = window.FAMILY.me;

let fam, size = 'today', view = '1', sel = ME, centre = null, trail = null, opened = false, zoom = 1, fitted = true, base = {w: 800, h: 600};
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
  if (trail && !trail.every(x => fam.people[x])) trail = null;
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
const face = p => p.photo || p.img ? `<img src="${esc(p.photo || PHOTOS + p.img + '.jpg')}" alt="">` : `<span class="ini t${[...p.n].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 4}">${esc(initials(p))}</span>`;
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

/* 2: a column for each generation */
function drawSteps() {
  if (!trail || !trail.some(x => x === sel || kin(x).partners.includes(sel))) trail = lineage(sel);
  const old = [...document.querySelectorAll('.st-col .st-list')].map(e => e.scrollTop), was = document.querySelector('.st');
  const left = was ? was.scrollLeft : 0;
  const roots = tops().map(c => c.a); if (!roots.includes(trail[0])) roots.unshift(trail[0]);
  const cols = [{t: 'The oldest', l: roots}];
  trail.forEach(id => { const l = byAge(kin(id).children); if (l.length) cols.push({t: 'Children of ' + couple(id), l}); });
  const row = (id, i) => {
    const p = fam.people[id], m = kin(id).partners, n = branchOf(id).size - 1 - m.length, mine = id === ME || m.includes(ME);
    return `<button type="button" class="st-p${trail[i] === id ? ' on' : ''}${p.bw ? ' bw' : ''}" data-id="${esc(id)}" data-step="${i}" aria-pressed="${trail[i] === id}" aria-label="${esc(couple(id) + ', ' + p.d + (n ? ', ' + n + ' descendants' : ''))}"><span class="st-f">${face(p)}</span>${m[0] ? `<span class="st-f mate${fam.people[m[0]].bw ? ' bw' : ''}">${face(fam.people[m[0]])}</span>` : ''}<span class="st-n"><b>${esc(couple(id))}</b><small>${esc(p.d)}${mine ? '<em>You</em>' : ''}</small></span>${n ? `<span class="st-c">${n}<i aria-hidden="true">›</i></span>` : ''}</button>`;
  };
  $('ft-close').innerHTML = `<div class="st" tabindex="-1"><svg class="st-w" aria-hidden="true"></svg>${cols.map((c, i) => `<section class="st-col" aria-label="${esc(c.t)}"><h2>${esc(c.t)}<small>${c.l.length}</small></h2><div class="st-list"><div>${c.l.map(id => row(id, i)).join('')}</div></div></section>`).join('')}</div>`;
  const st = document.querySelector('.st'), lists = [...st.querySelectorAll('.st-list')];
  lists.forEach((e, i) => {
    if (i < old.length) e.scrollTop = old[i];
    const on = e.querySelector('.on'); if (on && (on.offsetTop < e.scrollTop || on.offsetTop + on.offsetHeight > e.scrollTop + e.clientHeight)) e.scrollTop = on.offsetTop - (e.clientHeight - on.offsetHeight) / 2;
    e.addEventListener('scroll', wires, {passive: true});
  });
  st.scrollLeft = left; st.scrollTo({left: st.scrollWidth, behavior: was ? smooth : 'auto'});
  wires();
  strip(`<span>Press a couple to see their children in the next column</span>${sel !== ME ? '<span class="end"><button type="button" data-do="me">Back to you</button></span>' : ''}`);
  note('');
}
/* lines from the chosen couple to each child that is in sight */
function wires() {
  const st = document.querySelector('.st'); if (!st) return;
  const svg = st.querySelector('.st-w'), o = st.getBoundingClientRect(), cols = [...st.querySelectorAll('.st-col')]; let d = '';
  svg.setAttribute('width', 0); const W = st.scrollWidth, H = st.clientHeight; svg.setAttribute('width', W); svg.setAttribute('height', H);
  const inside = (r, b) => r.top + r.height / 2 > b.top && r.top + r.height / 2 < b.bottom;
  cols.forEach((c, i) => {
    const next = cols[i + 1], on = c.querySelector('.on'); if (!next || !on) return;
    const a = on.getBoundingClientRect(), box = next.querySelector('.st-list').getBoundingClientRect(), own = c.querySelector('.st-list').getBoundingClientRect();
    if (!inside(a, own)) return;
    const x1 = a.right - o.left + st.scrollLeft, y1 = a.top + a.height / 2 - o.top;
    let late = '';
    next.querySelectorAll('.st-p').forEach(k => {
      const r = k.getBoundingClientRect(); if (!inside(r, box)) return;
      const x2 = r.left - o.left + st.scrollLeft, y2 = r.top + r.height / 2 - o.top, m = (x1 + x2) / 2, hot = k.classList.contains('on');
      const path = `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}"${hot ? ' stroke="#1F3A2E" stroke-width="2.4"' : ''}/>`;
      if (hot) late += path; else d += path;
    });
    d += late;
  });
  svg.innerHTML = `<g fill="none" stroke="#B08A62" stroke-width="1.4">${d}</g>`;
}

/* 3: one family on the wall at a time */
function wallFor(id) { const l = lineage(id); centre = l.length > 1 ? l[l.length - 2] : l[0]; }
function onWall(id) { const k = kin(centre); return [centre].concat(k.partners, k.children, ...k.children.map(x => kin(x).partners)).includes(id); }
function drawWall() {
  if (!centre) centre = lineage(sel)[0];
  const k = kin(centre), kids = byAge(k.children), line = lineage(centre), both = [centre].concat(k.partners);
  const pic = id => `<span class="wl-ph${fam.people[id].bw ? ' bw' : ''}">${face(fam.people[id])}</span>`;
  const frame = id => {
    const m = kin(id).partners, b = branchOf(id), n = b.size - 1 - m.length, p = fam.people[id];
    const rest = n ? [...b].filter(x => x !== id && !m.includes(x)) : [];
    const small = rest.slice(0, rest.length > 7 ? 5 : 7);
    return `<button type="button" class="wl-f${m.length ? ' two' : ''}${b.has(sel) && sel !== ME ? ' sel' : ''}" ${n ? `data-go="${esc(id)}"` : `data-id="${esc(id)}"`} aria-label="${esc(couple(id) + ', ' + p.d + (n ? ', open their family of ' + b.size : ''))}">${b.has(ME) ? `<span class="you">${id === ME || m.includes(ME) ? 'You' : 'Your family'}</span>` : ''}<span class="wl-in"><span class="wl-pics">${pic(id)}${m.slice(0, 1).map(pic).join('')}</span><b>${esc(couple(id))}</b><small>${n ? 'A family of ' + b.size : esc(p.d)}</small>${n ? `<span class="wl-mini">${small.map(pic).join('')}${rest.length > small.length ? `<i>+${rest.length - small.length}</i>` : ''}</span>` : ''}</span></button>`;
  };
  const inlaws = both.filter(x => fam.up[x] && !line.includes(x));
  $('ft-close').innerHTML = `<div class="wl"><header class="wl-top"><div class="wl-pair">${both.map(id => `<button type="button" class="wl-f" data-id="${esc(id)}" aria-label="${esc(fam.people[id].n)}"><span class="wl-in">${pic(id)}</span></button>`).join('')}</div><div class="wl-t"><h2>${esc(couple(centre))}</h2><p>${kids.length ? (kids.length === 1 ? 'One child' : kids.length + ' children') + ', ' + people(branchOf(centre).size) + ' in this family' : 'No children in the tree yet'}</p>${inlaws.map(x => `<button type="button" data-go="${esc(lineage(x).slice(-2)[0])}">See the family ${esc(first(fam.people[x]))} came from</button>`).join('')}</div></header>
    <div class="wl-grid">${kids.map(frame).join('')}<button type="button" class="wl-add" data-add="child" data-to="${esc(centre)}"><span aria-hidden="true">+</span>Add a child</button></div></div>`;
  strip(line.map((id, i) => i === line.length - 1 ? `<b>${esc(couple(id))}</b>` : `<button type="button" data-go="${esc(id)}">${esc(couple(id))}</button><span aria-hidden="true">›</span>`).join(' ') +
    `<span class="end">${line.length > 1 ? `<button type="button" data-go="${esc(line[line.length - 2])}">Go up</button>` : ''}${tops().filter(c => c.a !== line[0]).slice(0, 3).map(c => `<button type="button" class="chip" data-go="${esc(c.a)}">${esc(couple(c.a))}</button>`).join('')}</span>`);
  note('Press a frame to go inside that family.');
}
/* step into a frame, or back out of it */
function go(id, from) {
  const up = lineage(centre || sel).includes(id), r = from && from.getBoundingClientRect();
  centre = id; opened = false; draw(true);
  const w = document.querySelector('.wl'), b = w.getBoundingClientRect();
  if (smooth === 'smooth' && w.animate) { w.style.transformOrigin = r ? (r.left + r.width / 2 - b.left) + 'px ' + (r.top + r.height / 2 - b.top) + 'px' : '50% 0'; w.animate([{opacity: 0, transform: up ? 'scale(1.12)' : 'scale(.62)'}, {opacity: 1, transform: 'none'}], {duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)'}); }
  const c = document.querySelector('.ft-canvas').getBoundingClientRect(); if (c.top < 0) scrollBy({top: c.top - 70, behavior: smooth});
}

/* ---------- shared ---------- */
const strip = h => $('ft-strip').innerHTML = h, note = t => $('ft-note').textContent = t;
function draw(keep) {
  document.querySelector('.ft').dataset.kind = view;
  $('ft-scroll').hidden = view !== '1'; $('ft-close').hidden = view === '1';
  if (view === '1') $('ft-close').innerHTML = '';
  ({1: drawGenerations, 2: drawSteps, 3: drawWall})[view]();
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
const spot = id => $('ft-stage').querySelector('.pn[data-id="' + CSS.escape(id) + '"]') || $('ft-close').querySelector('[data-id="' + CSS.escape(id) + '"]');
/* brings a person into sight; stays still when they already are */
function show(id, middle) {
  const s = $('ft-scroll'), el = spot(id); if (!el) return;
  const a = el.getBoundingClientRect(), b = s.getBoundingClientRect(), m = 20;
  if (!middle && a.left > b.left + m && a.right < b.right - m && a.top > b.top + m && a.bottom < b.bottom - m) return;
  s.scrollTo({left: s.scrollLeft + a.left - b.left - (b.width - a.width) / 2, top: s.scrollTop + a.top - b.top - (b.height - a.height) / 2, behavior: middle ? 'auto' : smooth});
}
function choose(id, from, step) {
  if (!fam.people[id]) return;
  const again = from === 'tree' && id === sel && opened; sel = id; opened = !again;
  if (view === '2') {
    opened = false;
    if (step != null) trail = trail.slice(0, step).concat(id);
    draw(true); return;
  }
  if (view === '3') { if (!centre || !onWall(id)) wallFor(id); draw(true); return; }
  reveal(id); draw(true); show(id); place();
}
/* where a person's story opens: a pop-up in 1, a bar along the bottom in 2, a large portrait in 3 */
function details() {
  const pop = $('ft-pop'), dr = $('ft-drawer'); pop.hidden = !(opened && view !== '2'); dr.hidden = view !== '2'; $('ft-dim').hidden = !(opened && view === '3');
  pop.classList.toggle('big', view === '3'); pop.setAttribute('aria-modal', view === '3');
  const p = fam.people[sel], pic = `<span class="pic${p.bw ? ' bw' : ''}">${face(p)}</span>`;
  if (view === '2') {
    const m = kin(sel).partners;
    dr.setAttribute('aria-label', p.n); dr.classList.toggle('full', opened);
    dr.innerHTML = `<div class="sb">${pic}<div class="sb-n">${heading(sel)}</div>${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : '<span class="bio"></span>'}<div class="sb-b">${m.map(x => `<button type="button" data-id="${esc(x)}">${esc(first(fam.people[x]))}</button>`).join('')}<button type="button" class="main" data-do="more" aria-expanded="${opened}">${opened ? 'Less' : 'Read more'}</button></div></div>${opened ? `<div class="sb-m">${story(sel, true)}</div>` : ''}`;
    return;
  }
  if (pop.hidden) return;
  pop.setAttribute('aria-label', p.n);
  const x = '<button type="button" class="ft-x" data-do="shut" aria-label="Close">&times;</button>';
  pop.innerHTML = view === '3' ? `${x}<div class="wl-f"><span class="wl-in">${pic}</span></div><div class="big-t">${heading(sel)}${story(sel, true)}</div>` : `${x}<div class="top">${pic}<div>${heading(sel)}</div></div>${story(sel, true)}`;
  pop.scrollTop = 0; place();
}
function place() {
  const pop = $('ft-pop'); if (pop.hidden) return;
  if (innerWidth <= 860 || view === '3') { pop.style.left = pop.style.top = ''; return; }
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
document.querySelectorAll('.ft-kinds button').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; opened = false; centre = trail = null; reveal(sel); draw(); }));
document.querySelectorAll('.ft-size button').forEach(b => b.addEventListener('click', () => { size = b.dataset.size; centre = trail = null; opened = false; build(); foldFar(); reveal(sel); draw(); }));
$('z-in').addEventListener('click', () => { fitted = false; scale(zoom * 1.2); });
$('z-out').addEventListener('click', () => { fitted = false; scale(zoom / 1.2); });
$('z-fit').addEventListener('click', fit);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (view === '2') wires(); else if (fitted) fit(); else place(); }, 120); });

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
document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened && $('addrel').hidden) shutBox(!!(document.activeElement && document.activeElement.closest('.ft-canvas'))); });
function lineOnly() {
  shut = new Set(fam.couples.filter(c => c.k.length).map(c => c.id));
  const line = new Set([ME]); ancestors(ME, line); kin(ME).partners.forEach(p => { line.add(p); ancestors(p, line); });
  fam.couples.forEach(c => { if (line.has(c.a) || line.has(c.b)) shut.delete(c.id); });
}
function press(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.step) { choose(d.id, 'step', +d.step); const n = $('ft-close').querySelector('.st-p[data-step="' + d.step + '"].on'); if (n) n.focus({preventScroll: true}); }
  else if (d.id) { choose(d.id, 'link'); if (e.detail === 0 && opened && view === '3') { const x = $('ft-pop').querySelector('.ft-x'); if (x) x.focus(); } }
  else if (d.go) go(d.go, b);
  else if (d.add) openAdd(d.to || sel, d.add);
  else if (d.do === 'more') { opened = !opened; details(); const n = $('ft-drawer').querySelector('.main'); n.focus({preventScroll: true}); if (opened) $('ft-drawer').scrollIntoView({block: 'nearest', behavior: smooth}); }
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
    sel = near.parents.concat(near.partners, near.children).find(x => fam.people[x]) || ME; opened = false; save(); trail = null; if (view === '3') wallFor(sel); draw();
  }
}
['ft-strip', 'ft-close', 'ft-pop', 'ft-drawer'].forEach(id => $(id).addEventListener('click', press));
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
  added.push(op); const kept = save(); build(); sel = op.id; trail = null; wallFor(sel); reveal(sel); opened = false; closeAdd(); draw();
  note(name + ' is in the tree.' + (kept ? '' : ' This browser could not save it, so it will be gone when you close the page.'));
});

/* ---------- start ---------- */
const h = /^#(?:([123])-)?([\w-]+)$/.exec(location.hash);
if (/[?&]size=future/.test(location.search)) size = 'future';
build(); foldFar();
if (h) { if (h[1]) view = h[1]; if (fam.people[h[2]]) sel = h[2]; }
reveal(sel);
draw();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(wires);
})();
