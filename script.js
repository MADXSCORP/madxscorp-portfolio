/* Pages, the scrolling project stack, the image carousel and the close-up. */
{
window.PAGE_SOURCE = document.getElementById('site').innerHTML; // kept clean for saving from the page
const body = document.body; let C = JSON.parse(document.getElementById('saved').textContent) || window.CONTENT;
const tidy = () => { C.site ||= 'MADXSCORP'; C.projects.forEach(p => { p.images ||= []; p.moodboard ||= []; }); }; tidy();
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pic = s => window.PREVIEW?.[s] || s || BLANK; // PREVIEW: pictures added in the editor, not saved yet
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 3 4'%3E%3Crect width='3' height='4' fill='%2326221d'/%3E%3C/svg%3E";
const cover = p => pic((p.images[0] || p.moodboard[0] || [])[0]);
const PAGES = ['about', 'fashion', 'makeup', 'cv', 'contact'];
const stage = $('#stage'), byId = id => C.projects.find(p => p.id === id);
let view = 'home', project = null, filter = 'All', zoomed = null;
const pics = () => [...project.images, ...project.moodboard]; // moodboard pictures follow the project's own
const tagOf = (m, k) => m[1] || `${project.title} ${k + 1}`;

/* ================= cards =================
   Every card has a place it is (now) and a place it is heading (to).
   Stack and carousel only differ in where they send the cards. */
const KEYS = ['x', 'y', 'z', 'ry', 'sk', 'a', 'shade'];
let stack = [], shots = [], scroll = 0, scrollTo_ = 0, turn = 0, turnTo = 0, hover = null, unit = 300, px = 0, py = 0, idle = 0;

/* a picture set in frosted glass: a soft copy fills the sheet, the sharp one melts into it at the edges */
const glass = src => `<canvas class="frost" width="18" height="24" data-src="${esc(src)}"></canvas><img class="clear" src="${esc(src)}" alt="" draggable="false">`;
const soft = {}; // the frost is a tiny copy of the picture stretched large: soft, and free to move around
function frost(el) { $$('.frost', el).forEach(c => { const u = c.dataset.src; (soft[u] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; })).then(i => { if (!i) return; const k = Math.max(18 / i.naturalWidth, 24 / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k, x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, (18 - w) / 2, (24 - h) / 2, w, h); }); }); }
/* darkening is a separate layer, so moving a sheet never means repainting it */
function shade(o, v) { v = Math.round(v * 40) / 40; if (o.dim === v) return; o.dim = v; (o.dimEl ||= $('.dim', o.el)).style.opacity = v; }
function makeCard(src, label, cls, clone) {
  const b = document.createElement('button'); b.className = 'card ' + cls; b.setAttribute('aria-label', label);
  if (clone) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.innerHTML = `<span>${glass(src)}<i class="dim"></i></span><img src="${esc(src)}" alt="" draggable="false">`; stage.append(b); frost(b);
  const c = { el: b, now: { x: 0, y: 0, z: -400, ry: -20, sk: 0, a: 0, shade: 0 }, to: {}, s: 0 };
  return c;
}
const repeat = (list, min) => { const o = []; do list.forEach((v, i) => o.push([v, i])); while (o.length < min && list.length); return o; };
const wrap = (v, n) => ((v % n) + n) % n;

function buildStack() {
  stack.forEach(c => c.el.remove());
  const list = C.projects.filter(p => filter === 'All' || p.type === filter);
  stack = repeat(list, 11).map(([p], i) => { const c = makeCard(cover(p), 'Open ' + p.title, 'proj', i >= list.length); c.p = p; c.i = i; return c; });
  scroll = scrollTo_ = 0; stack.forEach(c => { c.s = null; });
}
function buildShots(from) {
  shots.forEach(c => c.el.remove()); const im = pics(); if (!im.length) { shots = []; $('#step p').textContent = 'No images yet'; if (from) from.now.a = 0; return; } const loop = im.length > 2;
  shots = repeat(im, loop ? 7 : 1).map(([m, k], i) => { const c = makeCard(pic(m[0]), 'Look closer: ' + tagOf(m, k), 'img', i >= im.length); const tag = document.createElement('b'); tag.className = 'tag'; tag.textContent = tagOf(m, k); c.el.append(tag); c.k = k; c.i = i; c.s = null; Object.assign(c.now, from ? { ...from.now, a: i ? 0 : 1 } : { z: -500, ry: 0 }); return c; });
  turn = turnTo = 0; if (from) from.now.a = 0;
}
function targets() {
  const W = innerWidth, H = innerHeight, phone = W < 761, cw = stage.firstChild ? stage.firstChild.offsetWidth : 300, ch = cw / .75; unit = cw;
  const inStack = view === 'projects', n = stack.length;
  for (const c of stack) {
    const s = wrap(c.i - scroll + 3, n) - 3, jump = c.s === null || Math.abs(s - c.s) > n / 2; c.s = s;
    const hv = hover === c, h = hover && hover.p ? hover.s : null;
    const t = c.to; t.x = s * cw * (phone ? .40 : .54) - cw * (phone ? .12 : .30); t.y = -s * ch * (phone ? .13 : .115) + H * (phone ? .13 : .12); t.z = -s * cw * .40; t.ry = -36; t.sk = 9; t.shade = Math.max(0, Math.min(.3, s * .045));
    t.a = Math.min(1, Math.max(0, (s + 3) / 1.1)) * Math.min(1, Math.max(0, (Math.min(n - 3.4, 7.6) - s) / 1.2));
    if (h !== null && inStack) { if (hv) { t.y -= ch * .09; t.x += cw * .05; t.ry = -20; t.sk = 5; t.shade = 0; } else if (s < h) { t.x -= cw * .12; t.y += ch * .03; } }
    if (!inStack) { t.a = 0; t.x += (s < 0 ? -1 : 1) * cw * .8; t.z -= 300; }
    if (jump) Object.assign(c.now, t);
  }
  const m = shots.length, inShots = view === 'project', R = cw * 2.75;
  for (const c of shots) {
    const lp = project && pics().length > 2, s = lp ? wrap(c.i - turn + m / 2, m) - m / 2 : c.i - turn, jump = c.s !== null && Math.abs(s - c.s) > m / 2; c.s = s;
    const a = s * .43, t = c.to; t.x = Math.sin(a) * R; t.z = (Math.cos(a) - 1) * R + (hover === c ? 50 : 0); t.y = H * (phone ? .105 : .112) - (hover === c ? 10 : 0); t.ry = a * 57.3 * .9; t.sk = 0;
    t.shade = Math.min(.3, Math.abs(s) * .10); t.a = inShots ? Math.min(1, Math.max(0, 3.1 - Math.abs(s))) : 0; if (!inShots) t.z -= 400;
    if (jump) Object.assign(c.now, t);
  }
}
/* ================= the poster wall =================
   About, fashion, makeup, CV and contact: a curved wall of posters you drag in any direction.
   Fifteen posters (5 by 3) repeat for ever. Every text poster opens the full page as a sheet. */
const wallBox = $('#cards'), COLS = 10, ROWS = 6;
const EVEN = [[0, 0], [1, -1], [-1, 1], [-1, -1], [1, 1], [2, 0], [-2, 0]], ODD = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, -1], [2, -1], [-2, 1]];
let posters = [], at = 0, ox = 0, oy = 0, oxTo = 0, oyTo = 0, vx = 0, vy = 0, sheet = null, near = null;
const big = (t, small = '', cls = '') => ({ html: `<b style="--fs:${Math.min(36, 170 / Math.max(...String(t).split(/\s+/).map(w => w.length), 1)).toFixed(1)}cqw">${esc(t)}</b>${small ? `<p>${esc(small)}</p>` : ''}`, name: t, cls });
const TEXTS = { // what is printed on each page's posters; the first one hangs in the middle
  about: () => { const a = C.about; return [big(a.title, a.bio, 'bone'), ...a.names.map(([k, v], i) => big(v, k, ['black', 'neon', 'taupe'][i % 3])), big('My aesthetic', a.aesthetic, 'black'), big('Fashion', C.fashion.slice(0, 3).join('. ') + '.', 'bone'), big('Makeup', C.makeup.slice(0, 3).join('. ') + '.', 'taupe')]; },
  fashion: () => [big('Fashion', 'Hands on', 'bone'), ...C.fashion.map((t, i) => big(t, '', ['black', 'neon', 'taupe', 'bone'][i % 4]))],
  makeup: () => [big('Makeup', 'Hands on', 'bone'), ...C.makeup.map((t, i) => big(t, '', ['taupe', 'black', 'neon', 'bone'][i % 4]))],
  cv: () => { const S = cvTyped() ? C.cv.sections : [], one = S.length > 3, l = [big('CV', cvTyped() && C.cv.sample ? 'Sample entries, to be replaced.' : 'Open my CV', 'bone')]; S.forEach(([h, it], i) => { if (it.length < 2 || one) l.push(big(h, it.map(x => x[0]).join(', '), ['black', 'neon', 'taupe'][i % 3])); else it.forEach((x, k) => l.push(big(x[0] || h, [x[1], x[2]].filter(Boolean).join('. '), ['neon', 'black', 'taupe', 'bone'][(i + k) % 4]))); }); return l; },
  contact: () => [big(C.contact.title, C.contact.text, 'bone'), ...C.contact.links.map(([k, v], i) => big(v, k, ['neon', 'black', 'taupe'][i % 3])), big((C.about.names[1] || C.about.names[0] || ['', C.about.title])[1], C.line, 'black')]
};
function buildWall() {
  const f = PAGES[at], cells = {}, text = TEXTS[f]().slice(0, 15), spots = [...EVEN, ...ODD], key = (c, r) => wrap(c, 5) + ',' + wrap(r, 3);
  text.forEach((t, i) => { cells[key(...spots[i])] = t; });
  const mine = C.projects.filter(p => f === 'makeup' ? isMakeup(p) : f === 'fashion' ? !isMakeup(p) : true), img = []; // your work fills the rest
  if (f === 'about' && C.about.portrait) cells[key(1, 0)] = { img: C.about.portrait, name: 'Portrait' };
  for (let k = 0; k < 8; k++) mine.forEach(p => { const m = p.images[k]; if (m) img.push({ img: m[0], p, name: p.title }); });
  let n = at * 2; spots.forEach(s => { const k = key(...s); if (!cells[k]) cells[k] = img.length ? img[n++ % img.length] : big(C.site, '', 'black'); });
  posters.forEach(o => o.el.remove()); posters = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = cells[key(c, r)], el = document.createElement('button'); el.className = 'poster ' + (t.cls || 'pic'); el.innerHTML = (t.html || glass(pic(t.img))) + '<i class="dim"></i>';
    el.setAttribute('aria-label', t.p ? 'Open ' + t.name : t.name + ', read more'); if (c > 4 || r > 2) { el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); }
    const o = { el, t, c, r, hv: 0 };
    el.addEventListener('focus', () => { if (tabbing) { oxTo += wrap(c - oxTo + 2.5, 5) - 2.5; oyTo += wrap(r - oyTo + 1.5, 3) - 1.5; } }); wallBox.append(el); if (!t.html) frost(el); posters.push(o); el._o = o;
  }
}
let wallA = 0;
function wallTick(dt, e) {
  const on = view === 'info'; wallA += ((on ? 1 : 0) - wallA) * e; wallBox.style.visibility = wallA < .01 ? 'hidden' : ''; if (wallA < .01 || !posters.length) return;
  if (!drag && on) { oxTo += vx * dt; oyTo += vy * dt; const k = Math.exp(-dt * 3); vx *= k; vy *= k; if (!calm && !near && !sheet && idle > 1.5) { oxTo += dt * .035; oyTo += dt * .012; } }
  ox += (oxTo - ox) * e; oy += (oyTo - oy) * e;
  const W = wallBox.clientWidth, w = posters[0].el.offsetWidth, h = posters[0].el.offsetHeight, gx = w * 1.045, gy = h * 1.04, R = Math.max(W * .92, w * 3.4), intro = 1 - wallA;
  for (const o of posters) {
    const dx = wrap(o.c - ox + COLS / 2, COLS) - COLS / 2, dy = wrap(o.r - oy + ROWS / 2, ROWS) - ROWS / 2, st = o.el.style, far = Math.abs(dx) * gx > W * .5 + w * 1.6 || Math.abs(dy) > 2.35;
    if (far !== o.off) { o.off = far; st.visibility = far ? 'hidden' : ''; } if (far) continue;
    o.hv += ((near === o && !drag ? 1 : 0) - o.hv) * e; const a = dx * gx / R, b = dy * gy / R, d = Math.hypot(dx * .8, dy * .95);
    const x = Math.sin(a) * R * 1.06 - px * 18, y = Math.sin(b) * R * 1.04 - py * 14, z = (Math.cos(a) * Math.cos(b) - 1) * R * .95 + o.hv * 46 - intro * (300 + d * 260);
    st.transform = `perspective(1300px) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(a * 50 + px * 3).toFixed(2)}deg) rotateX(${(-b * 50 - py * 2).toFixed(2)}deg) rotateZ(${(a * b * 26 + a * 5).toFixed(2)}deg)`;
    st.opacity = Math.min(1, wallA * 1.6 - d * intro * .5).toFixed(3); st.zIndex = o.hv > .1 ? 500 : 100 - Math.round(d * 10); shade(o, Math.max(0, Math.min(.72, (d - .9) * .36) * (1 - o.hv)));
  }
}
/* the full page, opened from a poster */
function openSheet(from, keep) {
  const f = PAGES[at], el = $('#sheet'), card = $('#paper'); $('.in', card).innerHTML = PAGE[f](); card.className = f === 'fashion' || f === 'contact' ? 'dark' : ''; if (sheet) return;
  sheet = { back: from }; el.hidden = false; body.classList.add('sheeted'); Room.quiet = true; $('.in', card).scrollTop = 0;
  if (from && !calm) { const a = from.getBoundingClientRect(), b = card.getBoundingClientRect(); card.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width},${a.height / b.height}) rotateY(-14deg)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  if (!keep) $('#shut').focus({ preventScroll: true });
}
function closeSheet() { if (!sheet) return; const b = sheet.back; sheet = null; $('#sheet').hidden = true; body.classList.remove('sheeted'); Room.quiet = body.classList.contains('soft'); b?.isConnected && b.focus({ preventScroll: true }); }
function buildTabs() { $('#tabs').innerHTML = PAGES.map((f, i) => `<button class="pill" data-go="${f}" aria-pressed="${i === at}">${NAMES[i]}</button>`).join(''); }
wallBox.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; idle = 0; vx = vy = 0; });
wallBox.addEventListener('wheel', e => { e.preventDefault(); idle = 0; const k = (e.deltaMode ? 30 : 1) * .0028; if (e.shiftKey) oxTo += e.deltaY * k; else { oxTo += e.deltaX * k; oyTo += e.deltaY * k; } }, { passive: false });
wallBox.addEventListener('click', e => { if (moved > 8) return; const o = posters.find(o => o.el === e.target.closest('.poster')); if (!o) return; if (o.t.p) openProject(o.t.p); else openSheet(o.el); });
$('#read').addEventListener('click', e => openSheet(e.currentTarget)); $('#shut').addEventListener('click', closeSheet); $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });

function place(c, dt, bob) {
  const e = calm ? 1 : 1 - Math.exp(-dt * 7); for (const k of KEYS) c.now[k] += (c.to[k] - c.now[k]) * e;
  const v = c.now, st = c.el.style, off = v.a < .012; if (off !== c.off) { c.off = off; st.visibility = off ? 'hidden' : ''; }
  if (off) return;
  const w = calm ? 0 : Math.sin(bob * .8 + c.i * 1.7) * 4;
  st.transform = `perspective(1500px) translate3d(${(v.x - px * 26).toFixed(1)}px,${(v.y + w - py * 12).toFixed(1)}px,${v.z.toFixed(1)}px) rotateY(${(v.ry + px * 4).toFixed(2)}deg) rotateX(${(-py * 2).toFixed(2)}deg) skewY(${v.sk.toFixed(2)}deg)`;
  st.opacity = v.a.toFixed(3); st.zIndex = Math.round(1000 + v.z); shade(c, v.shade); st.pointerEvents = c.to.a > .4 ? 'auto' : 'none';
}
let tabbing = false; addEventListener('keydown', e => { tabbing = e.key === 'Tab'; }, true); addEventListener('pointerdown', () => { tabbing = false; }, true);
/* the sheet under the cursor lifts, but only while the cursor itself moves: scrolling lets go of it */
const letGo = () => { hover = near = null; };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || drag) return letGo(); const el = e.target.closest?.('.card,.poster'); near = el?._o || null; const h = el && (stack.find(c => c.el === el) || shots.find(c => c.el === el)) || null; if (h !== hover) { hover = h; label_(); } });
for (const n of ['wheel', 'pointerleave']) document.documentElement.addEventListener(n, letGo, { passive: true });
let heavy = 0;
let mx = 0, my = 0, last = 0, clock = 0;
function tick(dt) {
  clock += dt; idle += dt; const e = calm ? 1 : 1 - Math.exp(-dt * 6);
  if (idle > .25 && !drag) { scrollTo_ += (Math.round(scrollTo_) - scrollTo_) * e; turnTo += (Math.round(turnTo) - turnTo) * e; }
  scroll += (scrollTo_ - scroll) * e; turn += (turnTo - turn) * e; px += (mx - px) * e * .5; py += (my - py) * e * .5;
  targets(); stack.forEach(c => place(c, dt, clock)); shots.forEach(c => place(c, dt, clock)); wallTick(dt, e); label_();
  if (zoomed && !calm) $('img', $('#zoom figure')).style.transform = `rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg)`;
}
(function loop(now) { if (!window.__still) requestAnimationFrame(loop); const dt = Math.min(.06, (now - last) / 1000 || .016); last = now; if (document.hidden || window.__still || !stack.length) return; if (view !== 'home') { heavy = dt > .030 ? heavy + 1 : Math.max(0, heavy - 1); if (heavy > 45) { heavy = 0; body.classList.add('lite'); } } /* slow device: glass without live blur */ tick(dt); })(0);

/* title beside the stack, counter under the carousel */
let shown = '';
const front = list => list.reduce((a, c) => c.s !== null && (!a || Math.abs(c.s) < Math.abs(a.s)) ? c : a, null);
function label_() {
  if (view === 'projects') { const c = (hover && hover.p ? hover : front(stack)); if (!c || shown === c.p.id) return; shown = c.p.id; $('#now h2').textContent = c.p.title; $('#now p').textContent = [c.p.type, c.p.year].filter(Boolean).join(', '); $('#step p').textContent = 'Scroll or drag'; }
  else if (view === 'project' && shots.length) { const c = front(shots), k = 'i' + c.k; if (shown === k) return; shown = k; $('#step p').textContent = `${c.k + 1} of ${pics().length}`; }
}
const caption = k => { const m = pics()[k]; return `${tagOf(m, k)}, ${k + 1} of ${pics().length}`; };
function move(d) { idle = 0; if (view === 'projects') scrollTo_ = Math.round(scrollTo_) + d; else if (view === 'project') turnTo = clampTurn(Math.round(turnTo) + d); }
const clampTurn = v => project && !pics().length ? 0 : project && pics().length < 3 ? Math.max(0, Math.min(pics().length - 1, v)) : v;

/* scroll, drag, click */
let drag = null, moved = 0;
stage.addEventListener('wheel', e => { e.preventDefault(); idle = 0; const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (view === 'projects') scrollTo_ += d * .0042; else turnTo = clampTurn(turnTo + d * .0038); }, { passive: false });
stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; idle = 0; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }
  if (Room.ready) Room.point(e.clientX, e.clientY, view === 'home');
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; const now = performance.now(), took = Math.max(8, now - (drag.t || now - 16)) / 1000; drag = { x: e.clientX, y: e.clientY, t: now }; moved += Math.abs(dx) + Math.abs(dy); idle = 0;
  if (view === 'info') { const w = posters[0]?.el.offsetWidth || 250, h = w * 1.25, gx = -dx / w, gy = -dy / h; oxTo += gx; oyTo += gy; const cap = v => Math.max(-3.5, Math.min(3.5, v)); vx = cap(vx * .6 + gx / took * .4); vy = cap(vy * .6 + gy / took * .4); return; }
  if (view === 'projects') scrollTo_ -= (dx - dy) / (unit * .7); else turnTo = clampTurn(turnTo - dx / (unit * 1.1));
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (drag && performance.now() - (drag.t || 0) > 70) vx = vy = 0; drag = null; });
stage.addEventListener('click', e => {
  if (moved > 8) return; const el = e.target.closest('.card'); if (!el) return; const s = shots.find(c => c.el === el), p = stack.find(c => c.el === el);
  if (p && view === 'projects') openProject(p.p, p); else if (s && view === 'project') { turnTo += s.s; openZoom(s.k, s.el); }
});

/* ================= close-up ================= */
const zoom = $('#zoom'), fig = $('#zoom figure');
function fit(img) { const W = innerWidth, H = innerHeight, w = W - (W < 761 ? 24 : 150), h = H - 150, a = (img.naturalWidth || 3) / (img.naturalHeight || 4), k = Math.min(w, h * a); return { left: (W - k) / 2, top: (H - 6 - k / a) / 2 - 4, width: k, height: k / a }; }
const pxs = b => ({ left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
async function openZoom(k, el) {
  if (zoomed) return; const img = new Image(); img.src = pic(pics()[k][0]); img.alt = pics()[k][1] || ''; fig.replaceChildren(img); try { await img.decode(); } catch {}
  const from = el.getBoundingClientRect(), to = fit(img); zoomed = { k, el }; zoom.hidden = false; body.classList.add('zoomed'); Room.quiet = true; el.style.opacity = 0; Object.assign(fig.style, pxs(to)); $('#zbar p').textContent = caption(k);
  if (!calm) { fig.animate([pxs(from), pxs(to)], { duration: 720, easing: 'cubic-bezier(.2,.8,.2,1)' }); $$('.smoke,.tile,#zbar p', zoom).forEach(x => x.animate([{ opacity: 0 }, {}], { duration: 700 })); }
  $('#close').focus({ preventScroll: true });
}
async function stepZoom(d) {
  if (!zoomed || zoomed.busy) return; const n = pics().length, k = wrap(zoomed.k + d, n); if (n < 2) return; zoomed.busy = true;
  const img = new Image(); img.src = pic(pics()[k][0]); img.alt = pics()[k][1] || ''; try { await img.decode(); } catch {}
  if (!zoomed) return; if (!calm) await fig.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 90}px) rotateY(${d * 28}deg) scale(.92)`, opacity: 0 }], { duration: 230, easing: 'ease-in' }).finished;
  if (!zoomed) return; fig.replaceChildren(img); Object.assign(fig.style, pxs(fit(img))); turnTo = clampTurn(Math.round(turnTo) + (n > 2 ? d : k - zoomed.k)); zoomed.k = k; zoomed.el = null; zoomed.busy = false; $('#zbar p').textContent = caption(k);
  if (!calm) fig.animate([{ transform: `translateX(${d * 110}px) rotateY(${-d * 28}deg) scale(.92)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
async function closeZoom(now) {
  if (!zoomed) return; const z = zoomed; zoomed = null; body.classList.remove('zoomed'); Room.quiet = body.classList.contains('soft'); const c = front(shots);
  if (!now && !calm && c) { const b = fig.getBoundingClientRect(); await fig.animate([pxs(b), pxs(c.el.getBoundingClientRect())], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' }).finished; }
  if (zoomed) return; zoom.hidden = true; fig.replaceChildren(); c?.el.focus({ preventScroll: true });
}
$('#close').addEventListener('click', () => closeZoom());
zoom.addEventListener('click', e => { if (!e.target.closest('figure,button,#zbar') && !swiped) closeZoom(); });
let sx = 0, swiped = false; zoom.addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; }); zoom.addEventListener('pointerup', e => { const d = e.clientX - sx; if (Math.abs(d) > 45) { swiped = true; stepZoom(d < 0 ? 1 : -1); } });

/* ================= pages ================= */
function filters() {
  const n = {}; C.projects.forEach(p => n[p.type] = (n[p.type] || 0) + 1);
  $('#filters').innerHTML = [['All', C.projects.length], ...Object.entries(n)].map(([k, v]) => `<button class="pill" data-filter="${esc(k)}" aria-pressed="${k === filter}">${esc(k)} <sup>${v}</sup></button>`).join('');
}
const thumbs = l => l.length ? `<h2>Projects</h2><div class="thumbs">${l.map(p => `<button data-project="${esc(p.id)}"><img src="${esc(cover(p))}" alt="">${esc(p.title)}</button>`).join('')}</div>` : '';
const items = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, isMakeup = p => /make/i.test(p.type);
const cvTyped = () => C.cv.typed !== false || !C.cv.pdf;
function cvFile() { // a PDF opens in a new tab, a picture of the CV is shown on the page
  const f = C.cv.pdf; if (!f) return ''; const u = esc(pic(f)), img = C.cv.kind === 'image' || /\.(jpe?g|png|webp|gif)$/i.test(f), extra = window.SHARED ? ` download="${esc(C.about.title)} CV.${img ? 'jpg' : 'pdf'}"` : ' target="_blank" rel="noopener"';
  return `<a class="btn" href="${u}"${extra}>${window.SHARED ? 'Download my CV' : 'Open my CV'}</a>${img ? `<img class="cvimg" src="${u}" alt="CV of ${esc(C.about.title)}">` : ''}`;
}
const PAGE = {
  about: () => { const a = C.about; return `<h1>${esc(a.title)}</h1><div class="me"><p class="lead">${esc(a.bio)}</p>${a.portrait ? `<img src="${esc(pic(a.portrait))}" alt="Portrait of ${esc(a.title)}">` : ''}</div><dl class="names">${a.names.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><h2>My aesthetic</h2><p class="lead">${esc(a.aesthetic)}</p>`; },
  fashion: () => `<h1>Fashion</h1>${items(C.fashion)}${thumbs(C.projects.filter(p => !isMakeup(p)))}`,
  makeup: () => `<h1>Makeup</h1>${items(C.makeup)}${thumbs(C.projects.filter(isMakeup))}`,
  cv: () => `<h1>CV</h1>${cvTyped() && C.cv.sample ? '<p style="margin-top:14px">Sample entries, to be replaced.</p>' : ''}${cvFile()}${(cvTyped() ? C.cv.sections : []).map(([h, l]) => `<h2>${esc(h)}</h2>${l.map(([t, d, n]) => `<div class="job"><b>${esc(t)}</b><span>${esc(d)}</span><span>${esc(n)}</span></div>`).join('')}`).join('')}`,
  contact: () => `<h1>${esc(C.contact.title)}</h1><p class="lead" style="margin-top:22px">${esc(C.contact.text)}</p><div class="ways">${C.contact.links.map(([k, v, u]) => `<div><span>${esc(k)}</span>${/^(https:\/\/|mailto:|tel:)/.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(v)}</a>` : `<b>${esc(v)}</b>`}</div>`).join('')}</div>`
};
const NAMES = ['About', 'Fashion', 'Makeup', 'CV', 'Contact'];
const buildList = () => { $('#list').innerHTML = `<h1>Index</h1>${C.projects.map(p => `<button data-project="${esc(p.id)}"><img src="${esc(cover(p))}" alt=""><h2>${esc(p.title)}</h2><span>${esc(p.type)}</span></button>`).join('')}`; };

function heading() { const p = project; $('#head h2').textContent = p.title; $('#head .text').textContent = p.text; $('#head .meta').textContent = [p.type, p.year, p.role, p.medium].filter(Boolean).join(', '); }
function show(name, p, from) {
  closeZoom(true); closeSheet(); const k = PAGES.indexOf(name), v = k >= 0 ? 'info' : name, soft = v === 'index' || (v !== 'home' && body.classList.contains('nogl')); hover = null; shown = '';
  if (v === 'project') { project = p; heading(); buildShots(from); }
  if (k >= 0) { at = k; letGo(); buildWall(); buildTabs(); ox = oxTo = -.35; oy = oyTo = .12; oxTo = oyTo = vx = vy = 0; wallA = Math.min(wallA, .15); $('#read').textContent = ['Read about me', 'Read as a page', 'Read as a page', 'Read full CV', 'Contact details'][k]; }
  view = v; body.dataset.view = v; body.classList.toggle('soft', soft); Room.quiet = soft; $('#list').hidden = v !== 'index';
  const tab = v === 'project' || v === 'index' ? 'projects' : k === 1 || k === 2 ? 'about' : name;
  $$('#nav [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === tab)); $$('#mode [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === v));
  Room.view(v);
}
let ours = null;
function go(v, p, from) { show(v, p, from); const h = v === 'project' ? 'p-' + p.id : v; if (location.hash.slice(1) !== h) { ours = h; location.hash = h; } }
const openProject = (p, from) => go('project', p, from);
function route() { const h = location.hash.slice(1); if (h === ours) { ours = null; return; } ours = null; const p = h.startsWith('p-') && byId(h.slice(2)); if (p) show('project', p); else show([...PAGES, 'projects', 'index'].includes(h) ? h : 'home'); }
addEventListener('hashchange', route);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-project],[data-filter],[data-step]'); if (!b) return; const d = b.dataset;
  if (d.go) go(d.go); else if (d.project) openProject(byId(d.project)); else if (d.filter) { filter = d.filter; filters(); buildStack(); shown = ''; } else if (d.step) zoomed ? stepZoom(+d.step) : move(+d.step);
});
$('#now .go').addEventListener('click', () => { const c = front(stack); if (c) openProject(c.p, c); });
$('#next').addEventListener('click', () => openProject(C.projects[(C.projects.indexOf(project) + 1) % C.projects.length]));
document.addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea,select,#editor')) return;
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (zoomed) { if (e.key === 'Escape') closeZoom(); else if (d) stepZoom(d); else if (e.key === 'Tab') { e.preventDefault(); const f = $$('button', zoom), i = f.indexOf(document.activeElement); f[wrap(i + (e.shiftKey ? -1 : 1), f.length)].focus(); } return; }
  if (sheet) { if (e.key === 'Escape') closeSheet(); else if (e.key === 'Tab') { const f = $$('button,a', $('#sheet')), i = f.indexOf(document.activeElement); e.preventDefault(); f[wrap(i + (e.shiftKey ? -1 : 1), f.length)].focus(); } return; }
  if (e.key === 'Escape' && view !== 'home') go(view === 'project' ? 'projects' : 'home'); else if (view === 'info' && d) { e.preventDefault(); idle = 0; if (/Left|Right/.test(e.key)) oxTo += d; else oyTo += d; } else if (d && (view === 'projects' || view === 'project')) { e.preventDefault(); move(d); }
});
addEventListener('resize', () => { if (zoomed) Object.assign(fig.style, pxs(fit($('img', fig)))); });

/* ================= the room: click the sign or the water ================= */
$('#room').addEventListener('click', e => { if (view !== 'home' || !Room.ready) return; const h = Room.onWall(e.clientX, e.clientY); if (h.floor) Room.ripple(h.x, h.z, 2.4); else if (Math.abs(h.x) < 5.2 && h.y > .6 && h.y < 4.6) go('projects'); });

/* ================= sound ================= */
const track = $('#track'), snd = $('#sound'), LOUD = .3; let playing = false, fader = 0;
function fade(to, end) { clearInterval(fader); fader = setInterval(() => { const d = to - track.volume; if (Math.abs(d) < .012) { track.volume = to; clearInterval(fader); end?.(); } else track.volume += Math.sign(d) * .01; }, 40); }
snd.addEventListener('click', async () => {
  playing = !playing;
  if (playing) { if (track.paused) track.volume = 0; try { await track.play(); } catch { playing = false; snd.textContent = 'Sound unavailable'; return; } if (playing) fade(LOUD); } else fade(0, () => track.pause());
  snd.textContent = playing ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', playing);
});

/* ================= start ================= */
function refresh() { // also called by the editor after every change
  tidy(); $('#line').textContent = C.line; $('#brand').textContent = document.title = C.site; if (filter !== 'All' && !C.projects.some(p => p.type === filter)) filter = 'All';
  filters(); const keep = scrollTo_; buildStack(); scroll = scrollTo_ = keep; buildTabs(); if (view === 'info') { buildWall(); if (sheet) openSheet(null, true); } buildList(); shown = '';
  if (view === 'project') { project = byId(project.id); if (!project) return go('projects'); const k = turnTo; heading(); buildShots(); turn = turnTo = clampTurn(k); }
}
window.Site = { get content() { return C; }, set content(v) { C = v; }, refresh, go: (v, id) => { if (id) return openProject(byId(id)); go(v); if (PAGES.includes(v)) openSheet(null, true); }, closeSheet, last(kind) { if (project) turnTo = clampTurn((kind === 'images' ? project.images.length : pics().length) - 1); }, get now() { return { view, id: project?.id, page: PAGES[at] }; } };
refresh(); route();
const done = () => { $('#load').style.width = '100%'; $('#load').style.opacity = 0; };
Room.start(v => { $('#load').style.width = v * 100 + '%'; }).then(done, e => { console.warn(e); body.classList.add('nogl'); done(); });
}
