/* The owner's editor: names, projects, moodboards, about, CV and contact, all changed inside the page.
   "Share" makes one HTML file with everything inside it.
   On claude.ai the owner sees "Edit site" and saves straight to the page.
   On your own computer (index.html opened from the folder) it saves into the website folder. */
{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const copy = o => JSON.parse(JSON.stringify(o)), START = copy(Site.content);
const KEY = 'madxscorp-draft', mem = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} } };
window.PREVIEW = {}; const files = {};             // new pictures: path -> file, until they are saved
let tab = 'names', sel = null, dirty = false, ask = '', cloud = null, box = null, timer = 0;
const at = k => k.split('.').reduce((a, b) => a?.[b], Site.content);
const put = (k, v) => { const p = k.split('.'), l = p.pop(); p.reduce((a, b) => a[b], Site.content)[l] = v; };

/* ---------- form pieces ---------- */
const text = (k, label, area) => { const id = 'e-' + k.replace(/\W/g, '-'), v = at(k); return `<label for="${id}">${label}${area ? `<textarea id="${id}" data-k="${k}"${area === 'lines' ? ' data-lines' : ''}>${esc(area === 'lines' ? v.join('\n') : v)}</textarea>` : `<input type="text" id="${id}" data-k="${k}" value="${esc(v)}">`}</label>`; };
const btn = (a, label, full) => `<button class="mini" data-a="${a}"${full ? ` aria-label="${esc(full)}"` : ''}>${label}</button>`;
const drop = (id, label, accept, many) => `<label class="edrop" for="${id}">${label}<input class="sr" type="file" id="${id}" accept="${accept}"${many ? ' multiple' : ''}></label>`;
const img = s => `<img src="${esc(PREVIEW[s] || s)}" alt="">`;
const pictures = (p, set, k) => `${drop('add-' + set, set === 'images' ? 'Add project images' : 'Add moodboard images', 'image/*', true)}${p[set].map((m, j) => `<div class="epic">${img(m[0])}<div><label for="cap-${set}-${j}">Name tag (shown under the image)<input type="text" id="cap-${set}-${j}" data-k="${k}${set}.${j}.1" value="${esc(m[1])}"></label><div class="erow">${j ? btn(`up:${set}:${j}`, 'Up') : ''}${j < p[set].length - 1 ? btn(`down:${set}:${j}`, 'Down') : ''}${btn(`cut:${set}:${j}`, 'Remove')}</div></div></div>`).join('')}`;
const FORM = {
  projects() {
    const P = Site.content.projects, p = P[sel];
    if (!p) return `<button class="main" data-a="new">Add project</button><div style="height:14px"></div>${P.map((p, i) => `<div class="eit">${p.images[0] ? img(p.images[0][0]) : ''}<button data-a="open:${i}">${esc(p.title)}${p.sample ? ' (sample)' : ''}</button>${i ? btn('pup:' + i, 'Up', `Move ${p.title} up`) : ''}</div>`).join('')}`;
    const k = `projects.${sel}.`;
    return `${btn('list', 'All projects')}<div style="height:14px"></div>${text(k + 'title', 'Title')}${text(k + 'type', 'Type (visitors filter by this: Makeup, Garments, Moodboard…)')}${text(k + 'text', 'About this project', true)}${text(k + 'year', 'Year')}${text(k + 'role', 'Your role')}${text(k + 'medium', 'Materials, products or tools')}
    <h3>Images</h3><p class="note">The first one is what people see in the scrolling stack.</p>${pictures(p, 'images', k)}<h3>Moodboard</h3><p class="note">These come after the project images.</p>${pictures(p, 'moodboard', k)}<div style="height:18px"></div>${ask === 'delete' ? `<button class="main" data-a="kill">Yes, delete this project</button> ${btn('no', 'Keep it')}` : btn('ask:delete', 'Delete project')}`;
  },
  names: () => `<p class="note">These change everywhere on the site as you type.</p>${text('about.title', 'Your name (big, at the top of About)')}${text('site', 'Site name (in the menu and the browser tab)')}${text('line', 'Line on the home page', true)}<h3>Names on your About page</h3>${Site.content.about.names.map((n, i) => `<div class="ebox">${text(`about.names.${i}.0`, 'Label')}${text(`about.names.${i}.1`, 'Name')}${btn('xname:' + i, 'Remove', 'Remove ' + n[1])}</div>`).join('')}<button class="main" data-a="name">Add a name</button><p class="note" style="margin-top:20px">Project names are under Projects. The sprayed name on the wall is part of your artwork, so it stays as it is.</p>`,
  share: () => { const C = Site.content, todo = [], n = C.projects.filter(p => p.sample).length; if (n) todo.push(`${n} sample project${n > 1 ? 's' : ''} still to replace or delete`); if (C.cv.sample && (C.cv.typed !== false || !C.cv.pdf)) todo.push('The CV still has sample entries'); if (C.contact.links.some(l => /^add your/i.test(l[1]))) todo.push('Your email is missing under Contact'); if (C.contact.links.some(l => l[1] && !l[2] && !/^add your/i.test(l[1]))) todo.push('Some contact entries have no link yet');
    return `${todo.length ? `<h3 style="margin-top:0">Before you share</h3><ul class="etodo">${todo.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}<h3>Send a file</h3><p class="note">One HTML file with your pictures, CV and music inside. It opens in any browser, even offline, and nobody can edit it. It includes changes you haven't saved yet.</p>${location.protocol === 'file:' ? '<p class="note">This works from your portfolio page on Claude, not from the folder.</p>' : '<button class="main" data-a="export">Download as one HTML file</button>'}<h3>Send a link</h3><p class="note">Save your changes first. Then use the Share button above this page on claude.ai, choose Anyone with the link, and copy the link. Visitors never see Edit site.</p>`; },
  about: () => `${text('about.bio', 'About you', true)}${text('about.aesthetic', 'My aesthetic', true)}<h3>Portrait</h3>${Site.content.about.portrait ? `<div class="epic">${img(Site.content.about.portrait)}<div>${btn('noface', 'Remove')}</div></div>` : ''}${drop('portrait', 'Choose a portrait', 'image/*')}`,
  skills: () => `<p class="note">One per line.</p>${text('fashion', 'Hands on in fashion', 'lines')}${text('makeup', 'Hands on in makeup', 'lines')}`,
  cv: () => `<h3 style="margin-top:0">Your CV file</h3>${Site.content.cv.pdf ? `<p class="note">Attached: <b>${esc(Site.content.cv.file || Site.content.cv.pdf.split('/').pop())}</b></p><p style="margin-bottom:12px"><a class="main elink" href="${esc(PREVIEW[Site.content.cv.pdf] || Site.content.cv.pdf)}" target="_blank" rel="noopener">Check it</a> ${btn('nopdf', 'Remove')}</p>` : ''}${drop('pdf', (Site.content.cv.pdf ? 'Choose a different file' : 'Add your CV') + '<br>PDF, JPG or PNG', 'application/pdf,image/*')}${Site.content.cv.pdf ? `<label class="echeck"><input type="checkbox" id="e-typed" ${Site.content.cv.typed !== false ? 'checked' : ''}> Also show the typed CV below</label>` : ''}<h3>Typed CV</h3>${Site.content.cv.sections.map(([h, l], i) => `<div class="ebox" style="margin-top:16px">${text(`cv.sections.${i}.0`, 'Section')}${l.map((x, j) => `<div class="ebox">${text(`cv.sections.${i}.1.${j}.0`, 'Title')}${text(`cv.sections.${i}.1.${j}.1`, 'Dates')}${text(`cv.sections.${i}.1.${j}.2`, 'Details', true)}${btn(`xitem:${i}:${j}`, 'Remove entry')}</div>`).join('')}${btn('item:' + i, 'Add entry')} ${btn('xsec:' + i, 'Remove section')}</div>`).join('')}<button class="main" data-a="sec">Add section</button>`,
  contact: () => `${text('contact.title', 'Heading')}${text('contact.text', 'Text', true)}${Site.content.contact.links.map((l, i) => `<div class="ebox">${text(`contact.links.${i}.0`, 'Label')}${text(`contact.links.${i}.1`, 'What people see')}${text(`contact.links.${i}.2`, 'Link (https://… or mailto:you@mail.com)')}${btn('xlink:' + i, 'Remove')}</div>`).join('')}<button class="main" data-a="link">Add link</button>`
};
function draw() {
  const y = $('#eform')?.scrollTop || 0, names = { names: 'Names', projects: 'Projects', about: 'About', skills: 'Skills', cv: 'CV', contact: 'Contact', share: 'Share' };
  box.innerHTML = `<header><b>Edit site</b><button class="mini" data-a="close">Close</button></header><div id="etabs">${Object.entries(names).map(([k, v]) => `<button class="pill" data-a="tab:${k}" aria-pressed="${k === tab}">${v}</button>`).join('')}</div><div id="eform">${FORM[tab]()}</div><footer><p id="esay" role="status">${note()}</p><button class="main" data-a="save"${dirty ? '' : ' disabled'}>${cloud ? 'Save to the page' : 'Save to my website folder'}</button>${dirty ? (ask === 'undo' ? btn('undo', 'Yes, discard') : btn('ask:undo', 'Discard changes')) : ''}</footer>`;
  $('#eform').scrollTop = y;
}
const note = () => dirty ? 'You have changes that are not saved yet.' : 'Everything is saved.';
const say = t => { const e = $('#esay'); if (e) e.textContent = t; };
function changed(redraw) {
  dirty = true; if (redraw) { ask = ''; draw(); } else { say(note()); $('[data-a=save]', box).disabled = false; }
  mem.set({ base: START, content: Site.content }); clearTimeout(timer); timer = setTimeout(Site.refresh, redraw ? 0 : 400);
}

/* ---------- pictures and PDFs ---------- */
async function shrink(f) { // big photos become fast ones: at most 2000 px
  if (f.type === 'image/gif' || f.type === 'image/svg+xml') return f; const i = new Image(); i.src = URL.createObjectURL(f); await i.decode();
  const k = Math.min(1, 2000 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); return new Promise(r => c.toBlob(r, 'image/jpeg', .88));
}
async function take(list, done) {
  const bad = []; let n = 0; list = [...list];
  for (const f of list) {
    say(`Adding ${++n} of ${list.length}: ${f.name}`);
    try { const pdf = f.type === 'application/pdf', b = pdf ? f : await shrink(f); if (b.size > 30e6) throw 0; const ext = pdf ? 'pdf' : { 'image/gif': 'gif', 'image/svg+xml': 'svg' }[b.type] || 'jpg';
      const path = `work/${f.name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'}-${Date.now().toString(36)}${n}.${ext}`;
      files[path] = b; PREVIEW[path] = URL.createObjectURL(b); done(path, f); } catch { bad.push(f.name); }
  }
  if (bad.length < list.length) changed(true); if (bad.length) say(`Couldn't read ${bad.join(', ')}. Save it as JPG or PNG and try again.`);
}
function picked(id, list) {
  if (!list.length) return; const C = Site.content, p = C.projects[sel], set = id.slice(4);
  if (id.startsWith('add-')) { if (p.sample) { p.images = []; p.moodboard = []; delete p.sample; if (/^Placeholder/.test(p.text)) p.text = ''; } take(list, path => p[set].push([path, ''])).then(() => { Site.go('project', p.id); Site.last(set); }); }
  else if (id === 'portrait') take([list[0]], path => { C.about.portrait = path; }); else if (id === 'pdf') { const f = list[0]; if (f.type !== 'application/pdf' && !f.type.startsWith('image/')) return say('Save your CV as a PDF first, then add it here.'); take([f], path => { C.cv.pdf = path; C.cv.file = f.name; C.cv.kind = f.type.startsWith('image/') ? 'image' : 'pdf'; if (C.cv.sample) C.cv.typed = false; }); }
}

/* ---------- saving ---------- */
const used = () => { const s = JSON.stringify(Site.content); return Object.keys(files).filter(p => s.includes(p)); };
async function save() {
  try {
    if (cloud) {
      for (const k of ['artifact', 'assets']) cloud[k] ||= await window.claude.use(k).catch(() => null); if (!cloud.artifact || (used().length && !cloud.assets)) return say('Saving isn\'t available here. Open your portfolio on claude.ai in a browser and try again. Your words are kept as a draft.');
      let s = JSON.stringify(Site.content); const l = used(); let n = 0;
      for (const p of l) { say(`Uploading ${++n} of ${l.length}…`); const r = await cloud.assets.upload(files[p]); const to = '/_blob/' + r.id; s = s.replaceAll(JSON.stringify(p), JSON.stringify(to)); PREVIEW[to] = PREVIEW[p]; Site.content = JSON.parse(s); delete files[p]; }
      say('Saving…'); const head = document.head.querySelector('meta[name="claude:search"]').content, X = '<' + '/script>';
      const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${esc(Site.content.site)}</title>\n<meta name="claude:search" content="${esc(head)}">\n<meta name="description" content="${esc(Site.content.line)}">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="edit.css">\n</head>\n<body data-view="home">\n<div id="site">${PAGE_SOURCE}</div>\n\n<script src="content.js">${X}\n<script type="application/json" id="saved">${s.replace(/</g, '\\u003c')}${X}\n<script src="room.js">${X}\n<script src="script.js">${X}\n<script src="edit.js">${X}\n</body>\n</html>\n`;
      await cloud.artifact.publish(html); mem.set(null); dirty = false; say('Saved. The page is reloading.');
    } else {
      const js = `/* MADXSCORP: all your words and pictures. Written by "Edit site"; you can also change it by hand. */\nwindow.CONTENT = ${JSON.stringify(Site.content, null, 2)};\n`, l = used();
      if (window.showDirectoryPicker) {
        say('Choose your website folder, the one with index.html in it.'); const d = await showDirectoryPicker({ mode: 'readwrite' });
        try { await d.getFileHandle('index.html'); } catch { return say('That folder has no index.html. Press save again and choose the website folder itself.'); }
        const write = async (dir, name, data) => { const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); await w.write(data); await w.close(); }, work = await d.getDirectoryHandle('work', { create: true });
        for (const p of l) { await write(work, p.slice(5), files[p]); delete files[p]; } await write(d, 'content.js', js); mem.set(null); dirty = false; draw(); say('Saved into your website folder.');
      } else {
        const get = (b, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); }; get(new Blob([js], { type: 'text/javascript' }), 'content.js'); for (const p of l) { await new Promise(r => setTimeout(r, 350)); get(files[p], p.slice(5)); }
        say(`Downloaded content.js${l.length ? ` and ${l.length} file(s)` : ''}. Put content.js in the website folder${l.length ? ' and the others in its "work" folder' : ''}. Chrome or Edge can save there directly.`);
      }
    }
  } catch (e) {
    if (e?.name === 'AbortError') return say(note());
    say({ conflict: 'The page was changed somewhere else. It will reload, and your words are kept as a draft.', rate_limited: 'Too many saves in a row. Wait a minute and try again.', too_large: 'That is too much for one page. Remove a few things and try again.', not_writer: 'Only the owner can save this page.', not_granted: 'Only the owner can save this page.' }[e?.code] || 'Saving failed. Your changes are still here, so try again.');
  }
}

/* ---------- one HTML file with everything inside, to send to people ---------- */
async function exportFile(b) {
  b.disabled = true;
  try {
    const C = copy(Site.content), text = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.text(); };
    const data = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); const x = await r.blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(x); }); };
    say('Packing the room and the music…');
    let css = await text('style.css'); for (const u of new Set([...css.matchAll(/url\((assets\/[^)]+)\)/g)].map(m => m[1]))) css = css.replaceAll(`url(${u})`, `url(${await data(u)})`);
    const tex = {}; for (const n of ['concrete', 'artwork', 'smoke', 'ink-wide', 'ink-tall']) tex[n] = await data(`assets/${n}.jpg`);
    const body = PAGE_SOURCE.replace('src="assets/track.mp3"', `src="${await data('assets/track.mp3')}"`), room = await text('room.js'), main = await text('script.js');
    const all = new Set([C.about.portrait, C.cv.pdf, ...C.projects.flatMap(p => [...p.images, ...p.moodboard].map(m => m[0]))].filter(Boolean)), box = {}; let n = 0, lost = 0;
    for (const p of all) { say(`Packing file ${++n} of ${all.size}…`); try { box[p] = await data(PREVIEW[p] || p); } catch { lost++; } }
    const js = s => s.replace(/<\/(script)/gi, '<\\/$1'), json = o => JSON.stringify(o).replace(/</g, '\\u003c'), S = '<script', E = '<' + '/script>';
    const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${esc(C.site)}</title>\n<meta name="description" content="${esc(C.line)}">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>${css}</style>\n</head>\n<body data-view="home">\n<div id="site">${body}</div>\n${S} type="application/json" id="saved">${json(C)}${E}\n${S} type="application/json" id="files">${json(box)}${E}\n${S}>window.SHARED = true; window.PREVIEW = {}; for (const [k, v] of Object.entries(JSON.parse(document.getElementById('files').textContent))) { const [h, d] = v.split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); PREVIEW[k] = URL.createObjectURL(new Blob([a], { type: h.slice(5).split(';')[0] })); } window.OFFLINE_TEXTURES = ${json(tex)};${E}\n${S}>${js(room)}${E}\n${S}>${js(main)}${E}\n</body>\n</html>\n`;
    const file = new Blob([html], { type: 'text/html' }), name = `${C.site.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'My'} portfolio.html`, d = await window.claude?.use?.('downloads').catch(() => null);
    if (d) { say('Your file is ready. Confirm the download.'); await d.save({ filename: name, data: file }); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); }
    say(`Done: ${name}, ${(file.size / 1048576).toFixed(1)} MB.${lost ? ` ${lost} picture(s) could not be packed.` : ''}`);
  } catch (e) { say(e?.code === 'declined' ? 'Download cancelled.' : e?.code === 'host_unavailable' ? 'This app can\'t save files. Open the page on a computer and try there.' : 'That didn\'t work. Reload the page and try again.'); }
  b.disabled = false;
}

/* ---------- buttons ---------- */
function press(e) {
  const b = e.target.closest('[data-a]'); if (!b) return; const [a, x, y] = b.dataset.a.split(':'), C = Site.content, P = C.projects, p = P[sel], i = +x, j = +y, swap = (l, m, n) => { [l[m], l[n]] = [l[n], l[m]]; };
  if (a === 'close') return close(); if (a === 'save') return save(); if (a === 'export') return exportFile(b);
  if (a === 'tab') { tab = x; sel = null; ask = ''; draw(); $('#eform').scrollTop = 0; return Site.go({ names: 'about', projects: 'projects', skills: 'fashion', share: 'home' }[x] || x); }
  if (a === 'open') { sel = i; draw(); $('#eform').scrollTop = 0; return Site.go('project', P[i].id); }
  if (a === 'list') { sel = null; draw(); return Site.go('projects'); }
  if (a === 'ask') { ask = x; return draw(); } if (a === 'no') { ask = ''; return draw(); }
  if (a === 'undo') { Site.content = copy(START); mem.set(null); dirty = false; ask = ''; sel = null; Site.refresh(); return draw(); }
  if (a === 'new') { P.unshift({ id: 'p' + Date.now().toString(36), title: 'New project', type: P[0]?.type || 'Garments', year: String(new Date().getFullYear()), role: '', medium: '', text: '', images: [], moodboard: [] }); sel = 0; changed(true); $('#eform').scrollTop = 0; setTimeout(() => Site.go('project', P[0].id), 30); return; }
  if (a === 'kill') { P.splice(sel, 1); sel = null; Site.go('projects'); } if (a === 'pup') swap(P, i, i - 1);
  if (a === 'up') swap(p[x], j, j - 1); if (a === 'down') swap(p[x], j, j + 1); if (a === 'cut') p[x].splice(j, 1);
  if (a === 'noface') C.about.portrait = ''; if (a === 'nopdf') { C.cv.pdf = ''; delete C.cv.file; delete C.cv.kind; C.cv.typed = true; }
  if (a === 'name') C.about.names.push(['Also known as', '']); if (a === 'xname') C.about.names.splice(i, 1);
  if (a === 'item') C.cv.sections[i][1].push(['', '', '']); if (a === 'xitem') C.cv.sections[i][1].splice(j, 1); if (a === 'sec') C.cv.sections.push(['New section', [['', '', '']]]); if (a === 'xsec') C.cv.sections.splice(i, 1);
  if (a === 'link') C.contact.links.push(['', '', '']); if (a === 'xlink') C.contact.links.splice(i, 1);
  changed(true);
}
function open() {
  if (!box) { box = document.createElement('aside'); box.id = 'editor'; box.setAttribute('aria-label', 'Edit site'); document.body.append(box); box.addEventListener('click', press);
    box.addEventListener('input', e => { const t = e.target, k = t.dataset.k; if (!k) return; put(k, 'lines' in t.dataset ? t.value.split('\n').map(s => s.trim()).filter(Boolean) : t.value); if (k.startsWith('projects.')) delete Site.content.projects[sel].sample; if (k.startsWith('cv.')) delete Site.content.cv.sample; changed(false); });
    box.addEventListener('change', e => { if (e.target.id === 'e-typed') { Site.content.cv.typed = e.target.checked; changed(false); } if (e.target.type === 'file') { picked(e.target.id, [...e.target.files]); e.target.value = ''; } });
    for (const n of ['dragover', 'dragleave', 'drop']) box.addEventListener(n, e => { e.preventDefault(); const d = e.target.closest('.edrop'); if (!d) return; d.classList.toggle('on', n === 'dragover'); if (n === 'drop') picked($('input', d).id, [...e.dataTransfer.files]); }); }
  const w = Site.now; if (w.view === 'projects') { tab = 'projects'; sel = null; } else if (w.view === 'project') { tab = 'projects'; sel = Site.content.projects.findIndex(p => p.id === w.id); } else if (w.view === 'info') { tab = { fashion: 'skills', makeup: 'skills' }[w.page] || w.page; sel = null; }
  box.hidden = false; document.body.classList.add('editing'); draw(); dispatchEvent(new Event('resize'));
}
function close() { box.hidden = true; document.body.classList.remove('editing'); $('#edit').focus(); }
addEventListener('beforeunload', e => { if (dirty && used().length) e.preventDefault(); });

/* ---------- who sees the button ---------- */
function allow() {
  document.querySelectorAll('#edit,.owner').forEach(b => { b.hidden = false; }); document.querySelectorAll('.owner').forEach(b => { b.onclick = open; }); $('#edit').onclick = () => box && !box.hidden ? close() : open(); const d = mem.get();
  if (d && JSON.stringify(d.base) === JSON.stringify(START)) { // unsaved words from last time; pictures that were never saved are dropped
    const lost = s => /^work\/.*-[a-z0-9]{9,}\.\w+$/.test(s) && !JSON.stringify(START).includes(s); for (const p of d.content.projects) for (const k of ['images', 'moodboard']) p[k] = (p[k] || []).filter(m => !lost(m[0]));
    if (lost(d.content.about.portrait)) d.content.about.portrait = ''; if (lost(d.content.cv.pdf)) d.content.cv.pdf = ''; Site.content = d.content; dirty = true; Site.refresh(); $('#edit').textContent = 'Edit site (draft)'; }
}
(async () => {
  if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.hash === '#edit') return allow();
  const c = window.claude; if (!c?.use) return;
  for (let n = 0; n < 4; n++) { // ask a few times: the page can load before Claude has said who is looking
    const u = await c.use('user').catch(() => null), yes = await Promise.all([u?.isOwner?.(), u?.canEdit?.(), u?.can?.('files.write')].map(p => Promise.resolve(p).catch(() => false)));
    if (yes.includes(true)) { cloud = {}; allow(); for (const k of ['artifact', 'assets']) cloud[k] = await c.use(k).catch(() => null); return; }
    await new Promise(r => setTimeout(r, 1500 * (n + 1)));
  }
})();
}
