/* GTA 6 Collectibles Tracker (unofficial fan project). No build step, no dependencies. */
(() => {
  'use strict';
  const KEY = 'gta6-collectibles-tracker:v1';
  const PAGE = 60;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('en-US');

  let DATA = null, CATS = {}, state = load(), shown = PAGE;
  const filters = { q: '', cat: 'all', area: 'all', status: 'todo', miss: false, need: false };

  function blank() { return { v: 1, found: {}, notes: {}, extra: {}, custom: { cats: [], items: [] }, chapter: 1 }; }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(blank(), s); } catch (e) { /* ignore */ }
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save in this browser'); } }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200); }

  // ---------- data helpers ----------
  const allCats = () => [...DATA.categories, ...state.custom.cats.map((c) => ({ ...c, group: 'My categories', custom: true, listed: 0, need: null, needLabel: 'Your own category', why: 'Added by you.', countStatus: c.total ? 'yours' : 'unknown', unit: 'items' }))];
  const allItems = () => [...DATA.items, ...state.custom.items.map((i) => ({ ...i, custom: true }))];
  const isFound = (id) => !!state.found[id];
  function catFound(cid) {
    const c = CATS[cid]; let n = 0;
    for (const it of allItems()) if (it.cat === cid && isFound(it.id)) n++;
    n += state.extra[cid] || 0;
    const tot = catTotal(cid);
    return tot ? Math.min(n, tot) : n;
  }
  function catTotal(cid) {
    const c = CATS[cid]; if (!c) return 0;
    if (c.custom) return c.total || allItems().filter((i) => i.cat === cid).length;
    return c.total;
  }
  function cardSets() {
    const sets = {};
    for (const it of DATA.items) if (it.cat === 'cards') { const s = (sets[it.set] ||= { name: it.set, total: 0, found: 0, areas: {} }); s.total++; if (isFound(it.id)) s.found++; else s.areas[it.area] = (s.areas[it.area] || 0) + 1; }
    return Object.values(sets);
  }
  function targets() {
    const sum = (ids) => ids.reduce((a, id) => a + catFound(id), 0);
    const wa = ['waink-landmarks', 'waink-curiosities', 'waink-sculptures', 'waink-peewees', 'waink-noflusher'];
    const sets = cardSets();
    const kentonUW = DATA.items.filter((i) => i.cat === 'kenton' && i.alsoUnderwater && isFound(i.id)).length;
    const uw = Math.min(33, (state.extra.underwater || 0) + kentonUW + allItems().filter((i) => i.cat === 'underwater' && isFound(i.id)).length);
    return [
      { id: 'cards', label: 'Collectible card sets', have: sets.filter((s) => s.found === s.total).length, need: 15, total: 18, unit: 'full sets', cats: ['cards'] },
      { id: 'waink', label: 'WAiNK scans (all types)', have: sum(wa), need: 100, total: 108, unit: 'scans', cats: wa },
      { id: 'underwater', label: 'Underwater discoveries', have: uw, need: 33, total: 33, unit: 'found', cats: ['underwater', 'kenton'], noMargin: true },
      { id: 'reading', label: 'Magazines, books & book swaps', have: sum(['magazines', 'bookswaps']), need: 30, total: 34, unit: 'read', cats: ['magazines', 'bookswaps'] },
      { id: 'meditations', label: 'Meditations', have: catFound('meditations'), need: 15, total: 18, unit: 'done', cats: ['meditations'] },
      { id: 'flamingos', label: 'Cocaine flamingos', have: catFound('flamingos'), need: 100, total: 125, unit: 'destroyed', cats: ['flamingos'] },
      { id: 'playlists', label: 'Unique playlists (5 posters)', have: catFound('playlists'), need: 5, total: 5, unit: 'posters', cats: ['playlists'], noMargin: true },
      { id: 'styles', label: 'Discovered styles', have: catFound('styles'), need: 70, total: 79, unit: 'styles', cats: ['styles'] },
      { id: 'kenton', label: "Kenton's treasure sets", have: catFound('kenton'), need: 5, total: 7, unit: 'sets', cats: ['kenton'] },
    ];
  }
  function countsFor100(it) {
    const t = targets().find((t) => t.cats.includes(it.cat));
    if (!t) return false;
    if (it.cat === 'kenton' && t.id === 'underwater') return true;
    return true;
  }
  const openTargetCats = () => new Set(targets().filter((t) => t.have < t.need).flatMap((t) => t.cats));

  // ---------- rings ----------
  function ring(pct, text, label) {
    const r = 40, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}"><circle class="bg" cx="50" cy="50" r="${r}"/><circle class="fg" cx="50" cy="50" r="${r}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">${esc(text)}</text></svg>`;
  }

  // ---------- next best grab ----------
  function nextBest() {
    const out = []; const ch = Number(state.chapter) || 1;
    const items = allItems();
    // 1. missables still reachable
    const live = items.filter((i) => i.missable && !isFound(i.id) && i.goneAfter && i.goneAfter >= ch && ch <= 5);
    if (live.length) {
      const soon = Math.min(...live.map((i) => i.goneAfter));
      const batch = live.filter((i) => i.goneAfter === soon);
      const areas = [...new Set(batch.map((i) => i.area))];
      out.push({ urgent: true, title: `Grab ${batch.length} missable ${batch.length === 1 ? 'item' : 'items'} before Chapter ${soon} ends`, why: `${batch.map((i) => i.name).slice(0, 3).join(', ')}${batch.length > 3 ? '…' : ''} · ${areas.join(', ')}`, act: { miss: true, area: areas.length === 1 ? areas[0] : 'all', status: 'todo', cat: 'all' } });
    }
    const gone = items.filter((i) => i.missable && !isFound(i.id) && i.goneAfter && i.goneAfter < ch);
    const murals = items.filter((i) => i.cat === 'murals' && !isFound(i.id));
    if (murals.length && ch <= 5) out.push({ urgent: !live.length, title: `Check the ${murals.length} remaining 1010 murals`, why: 'One guide flags these as missable. They are not needed for 100%, so only if you want the full set.', act: { cat: 'murals', status: 'todo', area: 'all', miss: false } });
    // 2. no-margin targets
    const T = targets();
    for (const t of T.filter((t) => t.noMargin && t.have < t.need)) {
      if (t.id === 'playlists') {
        const left = items.filter((i) => i.cat === 'playlists' && !isFound(i.id));
        out.push({ title: `Scan ${left.length} playlist ${left.length === 1 ? 'poster' : 'posters'}`, why: `Needs all 5 for 100%. Left in: ${[...new Set(left.map((i) => i.area))].join(', ')}.`, act: { cat: 'playlists', status: 'todo', area: 'all', miss: false } });
      } else if (t.id === 'underwater') {
        const sites = items.filter((i) => i.cat === 'kenton' && i.alsoUnderwater && !isFound(i.id));
        out.push({ title: `${t.need - t.have} underwater discoveries to go (all 33 needed)`, why: sites.length ? `${sites.length} Kenton wreck dives near Key Lento count here too. The rest aren't mapped yet, so log them on the counter.` : 'Locations are not fully mapped yet: log finds on the counter in My items.', act: sites.length ? { cat: 'kenton', status: 'todo', area: 'all', miss: false } : { tab: 'mine' } });
      }
    }
    // 3. nearly-finished card sets
    const ct = T.find((t) => t.id === 'cards');
    if (ct.have < ct.need) {
      const sets = cardSets().filter((s) => s.found < s.total).sort((a, b) => (a.total - a.found) - (b.total - b.found) || b.found - a.found);
      const s = sets[0];
      if (s) {
        const topArea = Object.entries(s.areas).sort((a, b) => b[1] - a[1])[0];
        out.push({ title: s.found ? `Finish ${s.name}: ${s.total - s.found} ${s.total - s.found === 1 ? 'card' : 'cards'} left` : `Start a short set: ${s.name} (${s.total} cards)`, why: `Card sets only count when complete (${ct.have}/15 done). Most of the rest are in ${topArea[0]} (${topArea[1]}).`, act: { q: s.name, cat: 'cards', status: 'todo', area: 'all', miss: false } });
      }
    }
    // 4. area sweep
    const open = openTargetCats();
    const byArea = {};
    for (const i of items) if (!isFound(i.id) && open.has(i.cat) && i.area && i.area !== 'Unsorted') { const a = (byArea[i.area] ||= { n: 0, cats: {} }); a.n++; const nm = (CATS[i.cat] || {}).name || i.cat; a.cats[nm] = (a.cats[nm] || 0) + 1; }
    const best = Object.entries(byArea).sort((a, b) => b[1].n - a[1].n)[0];
    if (best) out.push({ title: `Sweep ${best[0]}: ${best[1].n} unfound items that count`, why: Object.entries(best[1].cats).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v} ${k}`).join(' · '), act: { area: best[0], need: true, status: 'todo', cat: 'all', miss: false } });
    // 5. WAiNK gap
    const w = T.find((t) => t.id === 'waink');
    if (w.have < w.need) out.push({ title: `${w.need - w.have} more WAiNK scans for 100%`, why: 'Any mix of landmarks, curiosities, sculptures, billboards and tags. 8 of 108 can be skipped.', act: { cat: 'g:WAiNK Scans', status: 'todo', area: 'all', miss: false } });
    if (gone.length) out.push({ title: `${gone.length} missable copies may be gone`, why: 'You are past the chapter they disappear in. The source notes some titles have other copies, so check anyway.', act: { miss: true, status: 'todo', cat: 'all', area: 'all' } });
    if (!out.length) out.push({ title: 'Every 100% collectible target is met', why: 'Nice work. Ahol street art and the remaining sets are pure bragging rights now.', act: { cat: 'ahol', status: 'todo', area: 'all' } });
    return out.slice(0, 5);
  }

  // ---------- render: overview ----------
  function renderOverview() {
    const cats = allCats().filter((c) => !c.custom || catTotal(c.id));
    let have = 0, tot = 0;
    for (const c of DATA.categories) { if (c.countStatus === 'disputed') continue; have += catFound(c.id); tot += c.total; }
    $('#bigRing').innerHTML = ring(have / tot, Math.floor((have / tot) * 100) + '%', `Overall collections progress ${Math.floor((have / tot) * 100)} percent`);
    $('#bigStat').textContent = `${fmt(have)} / ${fmt(tot)}`;
    const T = targets(); const met = T.filter((t) => t.have >= t.need).length;
    $('#bigSub').textContent = `${met} of ${T.length} collectible 100% targets met`;
    $('#chapter').value = String(state.chapter);
    $('#nextList').innerHTML = nextBest().map((n, k) => `<li class="${n.urgent ? 'urgent' : ''}"><div><b>${esc(n.title)}</b><span>${esc(n.why)}</span></div><button class="btn small" data-next="${k}">Show me</button></li>`).join('');
    $('#nextList').onclick = (e) => { const b = e.target.closest('[data-next]'); if (!b) return; applyAct(nextBest()[+b.dataset.next].act); };
    $('#targets').innerHTML = T.map((t) => {
      const pct = Math.min(1, t.have / t.total), mark = (t.need / t.total) * 100, done = t.have >= t.need;
      return `<div class="card tgt"><div class="row"><b>${esc(t.label)}</b><span class="num">${fmt(t.have)} / ${fmt(t.need)}${t.need !== t.total ? ` <span class="dim">of ${fmt(t.total)}</span>` : ''}</span></div>
        <div class="bar" role="progressbar" aria-label="${esc(t.label)}" aria-valuemin="0" aria-valuemax="${t.need}" aria-valuenow="${Math.min(t.have, t.need)}"><i style="width:${(pct * 100).toFixed(1)}%"></i>${t.need !== t.total ? `<span class="mark" style="left:calc(${mark.toFixed(1)}% - 1px)" title="100% target"></span>` : ''}</div>
        <div class="row"><span class="dim small">${done ? 'Target met' : `${fmt(t.need - t.have)} more ${esc(t.unit)} needed`}</span>${done ? '<span class="pill ok">Done</span>' : t.noMargin ? '<span class="pill warn">Needs every one</span>' : ''}</div></div>`;
    }).join('');
    $('#rings').innerHTML = cats.map((c) => {
      const f = catFound(c.id), t = catTotal(c.id) || 1;
      const pills = [];
      if (c.need === 0) pills.push('<span class="pill">Not for 100%</span>');
      if (c.countStatus === 'disputed') pills.push('<span class="pill unc">Count disputed</span>');
      else if (c.listed < c.total && !c.custom) pills.push(`<span class="pill unc">${c.listed ? `${c.listed} of ${c.total} mapped` : 'Locations unconfirmed'}</span>`);
      if (c.custom && !c.total) pills.push('<span class="pill unc">Count unconfirmed</span>');
      if (c.missableCat || DATA.items.some((i) => i.cat === c.id && i.missable)) pills.push('<span class="pill miss">Has missables</span>');
      if (c.edition) pills.push(`<span class="pill info">${esc(c.edition)}</span>`);
      return `<button class="card ringcard" data-cat="${esc(c.id)}" aria-label="${esc(c.name)}: ${f} of ${t} found. Open in checklist">${ring(f / t, Math.floor((f / t) * 100) + '%', '')}<span class="meta"><b>${esc(c.name)}</b><span class="muted small">${fmt(f)} / ${fmt(t)} ${esc(c.unit || 'items')}</span><span class="pills">${pills.join('')}</span></span></button>`;
    }).join('');
    $('#rings').onclick = (e) => { const b = e.target.closest('[data-cat]'); if (b) applyAct({ cat: b.dataset.cat, status: 'all', area: 'all', q: '', miss: false, need: false }); };
  }

  function applyAct(act) {
    if (act.tab) { go(act.tab); return; }
    Object.assign(filters, { q: '', cat: 'all', area: 'all', status: 'todo', miss: false, need: false }, act);
    syncFilterUI(); shown = PAGE; go('checklist');
  }

  // ---------- render: checklist ----------
  function fillSelects() {
    const groups = {};
    for (const c of allCats()) (groups[c.group] ||= []).push(c);
    $('#fCat').innerHTML = '<option value="all">All categories</option>' + Object.entries(groups).map(([g, cs]) => `<optgroup label="${esc(g)}">${cs.length > 1 ? `<option value="g:${esc(g)}">All ${esc(g)}</option>` : ''}${cs.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
    const ac = {}; for (const i of allItems()) ac[i.area || 'Unsorted'] = (ac[i.area || 'Unsorted'] || 0) + 1;
    const areas = Object.keys(ac).sort((a, b) => a.localeCompare(b));
    $('#fArea').innerHTML = '<option value="all">All areas</option>' + areas.map((a) => `<option value="${esc(a)}">${esc(a)} (${ac[a]})</option>`).join('');
    $('#areaList').innerHTML = areas.map((a) => `<option value="${esc(a)}">`).join('');
    $('#ciCat').innerHTML = allCats().map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  }
  function syncFilterUI() {
    $('#q').value = filters.q; $('#fCat').value = filters.cat; if ($('#fCat').value !== filters.cat) $('#fCat').value = 'all';
    $('#fArea').value = filters.area; if ($('#fArea').value !== filters.area) { filters.area = 'all'; $('#fArea').value = 'all'; }
    $('#fStatus').value = filters.status; $('#fMiss').checked = filters.miss; $('#fNeed').checked = filters.need;
  }
  function matches(it) {
    if (filters.cat !== 'all') {
      if (filters.cat.startsWith('g:')) { if ((CATS[it.cat] || {}).group !== filters.cat.slice(2)) return false; }
      else if (it.cat !== filters.cat) return false;
    }
    if (filters.area !== 'all' && it.area !== filters.area) return false;
    if (filters.status === 'todo' && isFound(it.id)) return false;
    if (filters.status === 'done' && !isFound(it.id)) return false;
    if (filters.miss && !it.missable) return false;
    if (filters.need && !countsFor100(it)) return false;
    if (filters.q) { const q = filters.q.toLowerCase(); if (!`${it.name} ${it.set || ''} ${it.area} ${(CATS[it.cat] || {}).name}`.toLowerCase().includes(q)) return false; }
    return true;
  }
  function itemRow(it) {
    const c = CATS[it.cat] || {}; const f = isFound(it.id); const note = state.notes[it.id];
    const pills = [];
    if (filters.cat === 'all' || filters.cat.startsWith('g:')) pills.push(`<span class="pill">${esc(c.name)}</span>`);
    if (it.set && it.cat !== 'ahol') pills.push(`<span class="pill info">${esc(it.set)}</span>`);
    if (it.area) pills.push(`<span class="pill">📍 ${esc(it.area)}</span>`);
    if (it.missable) pills.push(`<span class="pill miss" title="${esc(it.note || 'Missable')}">Missable</span>`);
    if (it.custom) pills.push('<span class="pill unc">Your item</span>');
    return `<li class="item ${f ? 'done' : ''}" data-id="${esc(it.id)}">
      <button class="tick" aria-pressed="${f}" aria-label="${f ? 'Unmark' : 'Mark'} ${esc(it.name)} as found" data-act="tick">✓</button>
      <div><div class="nm">${esc(it.name)}</div><div class="sub">${pills.join('')}${it.note ? `<span class="dim small">${esc(it.note)}</span>` : ''}</div></div>
      <button class="notebtn ${note ? 'has' : ''}" data-act="note" aria-expanded="false" aria-label="${note ? 'Edit' : 'Add'} note for ${esc(it.name)}">${note ? '✎ Note' : '+ Note'}</button>
      ${note ? `<div class="notetext">${esc(note)}</div>` : ''}
    </li>`;
  }
  function renderCatInfo() {
    const box = $('#catInfo');
    const c = CATS[filters.cat];
    if (!c) { box.innerHTML = ''; return; }
    const bits = [`<div class="card catinfo"><h3>${esc(c.name)}</h3><p class="muted" style="margin:0">${esc(c.why || '')}</p><div class="sub"><span class="pill ${c.need === 0 ? '' : 'info'}">100%: ${esc(c.needLabel || '')}</span>`];
    if (c.countStatus === 'disputed') bits.push('<span class="pill unc">Count disputed</span>');
    if (c.listed < c.total && !c.custom) bits.push(`<span class="pill unc">${c.listed} of ${c.total} mapped · rest unconfirmed</span>`);
    bits.push('</div>');
    if (c.listNote) bits.push(`<p class="dim small" style="margin:0">${esc(c.listNote)}</p>`);
    if (c.id === 'cards') bits.push('<div class="sub">' + cardSets().map((s) => `<button class="pill ${s.found === s.total ? 'ok' : ''}" data-set="${esc(s.name)}" style="cursor:pointer">${esc(s.name)} ${s.found}/${s.total}</button>`).join('') + '</div>');
    if (c.listed < c.total && !c.custom) bits.push(`<p class="small" style="margin:0"><a href="#mine">Log unmapped finds on the counter →</a></p>`);
    bits.push('</div>');
    box.innerHTML = bits.join('');
    box.onclick = (e) => { const b = e.target.closest('[data-set]'); if (b) { filters.q = b.dataset.set; $('#q').value = filters.q; shown = PAGE; renderList(); } };
  }
  function renderList() {
    renderCatInfo();
    const res = allItems().filter(matches);
    const list = $('#list');
    $('#count').textContent = `${fmt(res.length)} ${res.length === 1 ? 'item' : 'items'}`;
    list.innerHTML = res.length ? res.slice(0, shown).map(itemRow).join('') : '<li class="empty">Nothing matches. Try clearing a filter, or add your own item in My items.</li>';
    $('#moreBtn').hidden = res.length <= shown;
    $('#moreBtn').textContent = `Show more (${fmt(res.length - shown)} left)`;
  }
  function onListClick(e) {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const li = btn.closest('[data-id]'); const id = li.dataset.id;
    if (btn.dataset.act === 'tick') {
      if (state.found[id]) delete state.found[id]; else state.found[id] = Date.now();
      save();
      const f = !!state.found[id]; btn.setAttribute('aria-pressed', f); li.classList.toggle('done', f);
      btn.setAttribute('aria-label', `${f ? 'Unmark' : 'Mark'} ${li.querySelector('.nm').textContent} as found`);
      if (CATS[filters.cat]) renderCatInfo();
      toast(f ? 'Marked found' : 'Marked not found');
    } else if (btn.dataset.act === 'note') {
      let box = li.querySelector('.note');
      if (box) { box.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
      box = document.createElement('div'); box.className = 'note';
      box.innerHTML = `<label class="sr" for="n-${esc(id)}">Note</label><textarea id="n-${esc(id)}" maxlength="500" placeholder="Your note (saved automatically)">${esc(state.notes[id] || '')}</textarea>`;
      li.appendChild(box); btn.setAttribute('aria-expanded', 'true');
      const ta = box.querySelector('textarea'); ta.focus();
      ta.addEventListener('input', () => { const v = ta.value.trim(); if (v) state.notes[id] = v; else delete state.notes[id]; save(); btn.classList.toggle('has', !!v); btn.textContent = v ? '✎ Note' : '+ Note'; const nt = li.querySelector('.notetext'); if (nt) nt.textContent = v; });
    } else if (btn.dataset.act === 'del') {
      state.custom.items = state.custom.items.filter((i) => i.id !== id); delete state.found[id]; delete state.notes[id]; save(); refreshAll(); toast('Removed');
    }
  }

  // ---------- render: mine ----------
  function renderMine() {
    const cs = DATA.categories.filter((c) => c.listed < c.total || c.id === 'underwater');
    $('#counters').innerHTML = cs.map((c) => {
      const listedFound = allItems().filter((i) => i.cat === c.id && isFound(i.id)).length;
      return `<div class="counter"><div><b>${esc(c.name)}</b><div class="dim small">${listedFound} ticked in the list · ${c.listed ? `${c.listed} of ${c.total} mapped` : `${c.total} total, locations unconfirmed`}</div></div>
      <div class="stepper"><button data-step="-1" data-c="${esc(c.id)}" aria-label="One fewer ${esc(c.name)}">−</button><output aria-live="polite">${state.extra[c.id] || 0}</output><button data-step="1" data-c="${esc(c.id)}" aria-label="One more ${esc(c.name)}">+</button></div></div>`;
    }).join('');
    const ci = state.custom.items;
    $('#customList').innerHTML = ci.length ? ci.map((it) => `<li class="item ${isFound(it.id) ? 'done' : ''}" data-id="${esc(it.id)}"><button class="tick" aria-pressed="${isFound(it.id)}" aria-label="Mark ${esc(it.name)} as found" data-act="tick">✓</button><div><div class="nm">${esc(it.name)}</div><div class="sub"><span class="pill">${esc((CATS[it.cat] || {}).name || it.cat)}</span>${it.area ? `<span class="pill">📍 ${esc(it.area)}</span>` : ''}${it.missable ? '<span class="pill miss">Missable</span>' : ''}</div></div><button class="notebtn" data-act="del" aria-label="Delete ${esc(it.name)}">Delete</button></li>`).join('') : '<li class="empty">No custom items yet.</li>';
  }
  function maxExtra(cid) { const c = CATS[cid]; return Math.max(0, c.total - (cid === 'underwater' ? 0 : c.listed)); }

  // ---------- render: about ----------
  function renderAbout() {
    $('#sourceList').innerHTML = DATA.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a><br><span class="dim small">${esc(s.checked)}</span></li>`).join('');
    const C = DATA.categories;
    const full = C.filter((c) => c.listed === c.total).map((c) => c.name);
    const part = C.filter((c) => c.listed < c.total).map((c) => `${c.name} (${c.listed ? c.listed + ' of ' + c.total + ' mapped' : 'count only'})`);
    $('#confirmList').innerHTML = `<li><b>Counts:</b> every category total comes from the in-game Progress menu as reported by two guides that agree.</li>
      <li><b>Fully listed by name and area:</b> ${esc(full.join(', '))}.</li>
      <li><b>Partly listed, the rest unconfirmed:</b> ${esc(part.join(', '))}. Use the counters or add your own items.</li>
      <li><b>Disputed:</b> Kenton's Treasures. The checklist shows 7 sets, guides name 6 to 8 dive sites.</li>
      <li><b>Missable flags</b> come straight from the source notes (copies that vanish after a chapter, one Chapter 1 meditation, and the 1010 murals that PowerPyx marks missable).</li>`;
    $('#metaNote').textContent = DATA.meta.note;
  }

  function refreshAll() { CATS = Object.fromEntries(allCats().map((c) => [c.id, c])); fillSelects(); syncFilterUI(); renderOverview(); renderList(); renderMine(); }

  // ---------- tabs ----------
  function go(tab) {
    if (!['overview', 'checklist', 'mine', 'about'].includes(tab)) tab = 'overview';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
    document.querySelectorAll('[role=tabpanel]').forEach((p) => { p.hidden = p.id !== 'tab-' + tab; });
    if (tab === 'overview') renderOverview();
    if (tab === 'checklist') renderList();
    if (tab === 'mine') renderMine();
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
    window.scrollTo(0, 0);
  }

  function bind() {
    document.querySelectorAll('[role=tab]').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
    window.addEventListener('hashchange', () => go(location.hash.slice(1)));
    $('#chapter').addEventListener('change', (e) => { state.chapter = Number(e.target.value); save(); renderOverview(); });
    let qt; $('#q').addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { filters.q = e.target.value.trim(); shown = PAGE; renderList(); }, 120); });
    $('#fCat').addEventListener('change', (e) => { filters.cat = e.target.value; shown = PAGE; renderList(); });
    $('#fArea').addEventListener('change', (e) => { filters.area = e.target.value; shown = PAGE; renderList(); });
    $('#fStatus').addEventListener('change', (e) => { filters.status = e.target.value; shown = PAGE; renderList(); });
    $('#fMiss').addEventListener('change', (e) => { filters.miss = e.target.checked; shown = PAGE; renderList(); });
    $('#fNeed').addEventListener('change', (e) => { filters.need = e.target.checked; shown = PAGE; renderList(); });
    $('#clearF').addEventListener('click', () => { Object.assign(filters, { q: '', cat: 'all', area: 'all', status: 'all', miss: false, need: false }); syncFilterUI(); shown = PAGE; renderList(); });
    $('#moreBtn').addEventListener('click', () => { shown += PAGE; renderList(); });
    $('#list').addEventListener('click', onListClick);
    $('#customList').addEventListener('click', (e) => { onListClick(e); renderMine(); });
    $('#counters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-step]'); if (!b) return; const c = b.dataset.c;
      state.extra[c] = Math.max(0, Math.min(maxExtra(c), (state.extra[c] || 0) + Number(b.dataset.step)));
      save(); b.parentElement.querySelector('output').textContent = state.extra[c];
    });
    $('#addItem').addEventListener('submit', (e) => {
      e.preventDefault(); const name = $('#ciName').value.trim(); if (!name) return;
      state.custom.items.push({ id: 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), cat: $('#ciCat').value, name, area: $('#ciArea').value.trim() || 'Unsorted', missable: $('#ciMiss').checked || undefined });
      save(); e.target.reset(); refreshAll(); toast('Item added');
    });
    $('#addCat').addEventListener('submit', (e) => {
      e.preventDefault(); const name = $('#ccName').value.trim(); if (!name) return;
      const total = parseInt($('#ccTotal').value, 10);
      state.custom.cats.push({ id: 'ccat-' + Date.now().toString(36), name, total: total > 0 ? total : null });
      save(); e.target.reset(); refreshAll(); toast('Category added');
    });
    $('#exportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ app: 'gta6-collectibles-tracker', exported: new Date().toISOString(), ...state }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gta6-collectibles-progress.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Progress exported');
    });
    $('#importFile').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (!d || typeof d.found !== 'object') throw new Error('bad');
        state = Object.assign(blank(), { found: d.found || {}, notes: d.notes || {}, extra: d.extra || {}, custom: d.custom || { cats: [], items: [] }, chapter: d.chapter || 1 });
        save(); refreshAll(); toast('Progress imported');
      } catch (err) { toast('That file is not a tracker export'); }
      e.target.value = '';
    });
    $('#resetBtn').addEventListener('click', () => { if (confirm('Reset every tick, note, counter and custom item?')) { state = blank(); save(); refreshAll(); toast('Progress reset'); } });
  }

  fetch('data/collectibles.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => {
    DATA = d; $('#loading').remove(); $('#updated').textContent = d.meta.updated;
    CATS = Object.fromEntries(allCats().map((c) => [c.id, c]));
    bind(); fillSelects(); syncFilterUI(); renderAbout(); go(location.hash.slice(1) || 'overview');
  }).catch(() => { $('#loading').textContent = 'Could not load the collectibles data. Refresh to try again.'; });
})();
