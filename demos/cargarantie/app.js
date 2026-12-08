'use strict';
// Cargarantie Fraud-Prüfung · Prototyp 2 – schlanke Prüfliste

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eur = (x) => x == null ? '–' : x.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const VERDICTS = ['Treffer', 'Teil-Treffer', 'Kein Treffer'];
let PAGE = 100;
// Einstellungen aus config.json (-> oberflaeche), Standardwerte falls der Server keine liefert
let UI = { score_stufen: { kritisch: 85, erhoeht: 65 }, auffaelligkeiten: {
  rep: 'Wiederholte Reparatur', cost: 'Hohe Kosten', labor: 'Hohe Lohnkosten', susp: 'Viele Verdachtsfälle', conc: 'Bauteil-Häufung' } };

let DATA = null, FB = {}, filter = 'open', query = '', shown = PAGE, openIdx = -1;
const SEL = new Set(), DSEL = new Set();
const CATS = new Set(); let SORTS = [['score', false]];
const R = { eMin: null, eMax: null, sMin: null };
let dFilter = 'flag', dQuery = '', dShown = PAGE, dOpen = null, dSort = 'flags', dAsc = false;

function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800);
}
const api = (url, body, headers) => fetch(url, body === undefined ? {} : { method: 'POST', body, headers })
  .then((r) => r.json());

// ---------------------------------------------------------------- Start
async function loadFiles() {
  const files = await api('/api/files');
  $('#fileList').innerHTML = files.length ? files.map((f) =>
    `<button class="file" data-name="${esc(f.name)}"><b>${esc(f.name)}</b><span>${f.mb} MB</span></button>`).join('')
    : '<p class="muted">Keine Reports gefunden.</p>';
}
$('#fileList').addEventListener('click', async (e) => {
  const b = e.target.closest('.file'); if (!b) return;
  await api('/api/analyze', JSON.stringify({ name: b.dataset.name }), { 'Content-Type': 'application/json' });
  waitForResult(b.dataset.name);
});
async function uploadFile(file) {
  if (!file || !file.name.toLowerCase().endsWith('.xlsx')) return toast('Bitte eine .xlsx-Datei wählen');
  await api('/api/upload', file, { 'X-Filename': encodeURIComponent(file.name) });
  waitForResult(file.name);
}
$('#upload').addEventListener('change', (e) => uploadFile(e.target.files[0]));
const drop = $('#drop');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); uploadFile(e.dataTransfer.files[0]); });
$('#home').addEventListener('click', () => { show('screen-start'); $('#tabs').hidden = true; updateSelBar(); $('#fileChip').textContent = ''; loadFiles(); });

// ---------------------------------------------------------------- Laden
async function waitForResult(name) {
  show('screen-load');
  $('#loadFile').textContent = name; $('#loadErr').textContent = '';
  for (;;) {
    const s = await api('/api/status');
    $('#elapsed').textContent = Math.round(s.elapsed || 0);
    $('#loadStage').textContent = s.stage === 'analyze' ? 'Engine prüft die Schadenpositionen' : 'Report wird eingelesen';
    if (s.status === 'error') { $('#loadErr').textContent = s.error; return; }
    if (s.status === 'done') break;
    await new Promise((r) => setTimeout(r, 700));
  }
  [DATA, FB] = await Promise.all([api('/api/result'), api('/api/feedback')]);
  DATA.cases.forEach((c, i) => { c.i = i; c.ts = c.date ? +c.date.split('.').reverse().join('') : 0; c.text = `${c.vin} ${c.gp} ${c.bt} ${c.hd}`.toLowerCase(); });
  $('#fileChip').textContent = DATA.meta.file;
  shown = PAGE; openIdx = -1;
  SEL.clear(); DSEL.clear(); dOpen = null; dShown = PAGE;
  fillBauteile();
  fillCategories(); SORTS = [['score', false]]; CATS.clear(); resetRanges();
  $('#tabs').hidden = false;
  setTab('list'); render(); renderDealers();
}

// ---------------------------------------------------------------- Liste
let CAT_N = {};
function fillCategories() {
  CAT_N = {};
  DATA.cases.forEach((c) => c.kat.split(' | ').filter(Boolean).forEach((k) => { CAT_N[k] = (CAT_N[k] || 0) + 1; }));
  renderCats();
}
function renderCats() {
  $('#cats').innerHTML = Object.entries(CAT_N).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
    `<button class="cat${CATS.has(k) ? ' on' : ''}" data-k="${esc(k)}">${esc(k)}<i>${v.toLocaleString('de-DE')}</i></button>`).join('');
}
$('#cats').addEventListener('click', (e) => {
  const b = e.target.closest('.cat'); if (!b) return;
  CATS.has(b.dataset.k) ? CATS.delete(b.dataset.k) : CATS.add(b.dataset.k);
  shown = PAGE; openIdx = -1; renderCats(); render();
});
const num = (v) => v === '' || isNaN(+v) ? null : +v;
function resetRanges() { ['eMin', 'eMax', 'sMin'].forEach((k) => { R[k] = null; $('#' + k).value = ''; }); }
['eMin', 'eMax', 'sMin'].forEach((k) => $('#' + k).addEventListener('input', (e) => { R[k] = num(e.target.value); shown = PAGE; openIdx = -1; render(); }));
$('#fReset').addEventListener('click', () => { CATS.clear(); resetRanges(); query = ''; $('#q').value = ''; shown = PAGE; renderCats(); render(); });
function visible() {
  return DATA.cases.filter((c) => {
    const done = !!FB[c.vin];
    if (filter === 'open' && done) return false;
    if (filter === 'done' && !done) return false;
    if (CATS.size && !c.kat.split(' | ').some((k) => CATS.has(k))) return false;
    if (R.eMin != null && (c.eur ?? 0) < R.eMin) return false;
    if (R.eMax != null && (c.eur ?? 0) > R.eMax) return false;
    if (R.sMin != null && c.score < R.sMin) return false;
    return !query || c.text.includes(query);
  }).sort(sortCases);
}
const TEXT_SORT = new Set(['vin', 'bt', 'hd', 'v']);
function sortCases(a, b) {
  const val = (c, s) => s === 'v' ? (FB[c.vin]?.v || '~') : c[s] ?? (TEXT_SORT.has(s) ? '' : 0);
  for (const [s, asc] of SORTS) {
    const x = val(a, s), y = val(b, s);
    const r = TEXT_SORT.has(s) ? String(x).localeCompare(String(y), 'de', { numeric: true }) : x - y;
    if (r) return asc ? r : -r;
  }
  return b.score - a.score || a.i - b.i;
}
function markSort() {
  document.querySelectorAll('#cHead [data-s]').forEach((s) => {
    const n = SORTS.findIndex(([k]) => k === s.dataset.s);
    s.classList.toggle('sorted', n >= 0); s.classList.toggle('asc', n >= 0 && SORTS[n][1]);
    s.querySelector('sup')?.remove();
    if (n >= 0 && SORTS.length > 1) s.insertAdjacentHTML('beforeend', `<sup>${n + 1}</sup>`);
  });
}
$('#cHead').addEventListener('click', (e) => {
  const s = e.target.closest('[data-s]'); if (!s) return;
  const k = s.dataset.s, n = SORTS.findIndex(([x]) => x === k);
  if (e.shiftKey) {                       // zusätzliche Sortierebene: Klick = anhängen / umdrehen, bei Umkehr zuletzt entfernen
    if (n < 0) SORTS.push([k, TEXT_SORT.has(k)]);
    else if (SORTS.length > 1 && SORTS[n][1] !== TEXT_SORT.has(k)) SORTS.splice(n, 1);
    else SORTS[n][1] = !SORTS[n][1];
  } else {
    SORTS = [[k, n === 0 ? !SORTS[0][1] : TEXT_SORT.has(k)]];   // Text erst A→Z, Zahlen erst groß→klein
  }
  shown = PAGE; openIdx = -1; render();
});
const level = (s) => s >= UI.score_stufen.kritisch ? 'hi' : s >= UI.score_stufen.erhoeht ? 'mid' : 'lo';
function verdictTag(vin) {
  const v = FB[vin]?.v; if (!v) return '<span class="muted">offen</span>';
  return `<span class="tag ${v === 'Treffer' ? 'hit' : v === 'Kein Treffer' ? 'no' : 'part'}">${esc(v)}</span>`;
}

function renderSummary() {
  const m = DATA.meta, cs = DATA.cases;
  const vins = new Set(cs.map((c) => c.vin));
  const done = [...vins].filter((v) => FB[v]).length;
  const hi = cs.filter((c) => c.score >= UI.score_stufen.kritisch).length;
  $('#summary').innerHTML = [
    ['Schadenpositionen', m.schd.toLocaleString('de-DE')],
    ['Verdachtsfälle', cs.length.toLocaleString('de-DE')],
    [`davon kritisch (Score ≥ ${UI.score_stufen.kritisch})`, hi.toLocaleString('de-DE')],
    ['Fahrzeuge geprüft', `${done} / ${vins.size.toLocaleString('de-DE')}`],
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
}

function render() {
  renderSummary();
  markSort();
  $('#fReset').hidden = !(CATS.size || query || R.eMin != null || R.eMax != null || R.sMin != null);
  const list = visible();
  const rows = list.slice(0, shown).map((c) => {
    const head = `<div class="row case${c.i === openIdx ? ' open' : ''}${SEL.has(c.i) ? ' sel' : ''}" data-i="${c.i}">
      <span><input type="checkbox" class="pick" ${SEL.has(c.i) ? 'checked' : ''}></span>
      <span><i class="score ${level(c.score)}">${c.score}</i></span>
      <span class="mono">${esc(c.vin)}</span>
      <span title="${esc(c.bt)}">${esc(c.bt)}</span>
      <span class="mono">${esc(c.hd) || '–'}</span>
      <span>${c.date || '–'}</span>
      <span class="r">${eur(c.eur)}</span>
      <span>${verdictTag(c.vin)}</span></div>`;
    return c.i === openIdx ? head + detail(c) : head;
  });
  $('#rows').innerHTML = rows.join('') || '<p class="empty">Keine Fälle für diese Auswahl.</p>';
  $('#more').hidden = list.length <= shown;
  const allSel = list.length > 0 && list.every((c) => SEL.has(c.i));
  $('#selAll').checked = allSel;
  updateSelBar();
  $('#more').textContent = `Weitere anzeigen (${(list.length - shown).toLocaleString('de-DE')} übrig)`;
}

function detail(c) {
  const reasons = c.why.split(' | ').filter(Boolean);
  const fb = FB[c.vin] || {};
  return `<div class="detail">
    <div class="d-main">
      <div class="d-kat">${esc(c.kat.split(' | ').join(' · '))}</div>
      <ul>${reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <div class="d-meta">GPNR <b class="mono">${esc(c.gp)}</b></div>
    </div>
    <div class="d-verdict">
      <div class="label">Urteil für dieses Fahrzeug</div>
      <div class="btns">${VERDICTS.map((v) =>
        `<button class="vbtn${fb.v === v ? ' on' : ''}" data-v="${v}">${v}</button>`).join('')}</div>
      <input id="note" class="note" placeholder="Notiz (optional)" value="${esc(fb.n || '')}">
      ${fb.v ? '<button class="link" data-v="">Urteil zurücknehmen</button>' : ''}
    </div>
  </div>`;
}

async function setVerdict(c, v) {
  const note = $('#note')?.value || '';
  await api('/api/feedback', JSON.stringify({ vin: c.vin, verdict: v, note }), { 'Content-Type': 'application/json' });
  if (v) FB[c.vin] = { v, n: note }; else delete FB[c.vin];
  toast(v ? `${c.vin}: ${v}` : 'Urteil entfernt');
  openIdx = -1; render();
}

$('#rows').addEventListener('click', (e) => {
  if (e.target.closest('.pick')) {
    const i = +e.target.closest('.case').dataset.i;
    SEL.has(i) ? SEL.delete(i) : SEL.add(i);
    e.target.closest('.case').classList.toggle('sel', SEL.has(i));
    $('#selAll').checked = visible().every((c) => SEL.has(c.i));
    return updateSelBar();
  }
  const vb = e.target.closest('[data-v]');
  if (vb) return setVerdict(DATA.cases[openIdx], vb.dataset.v);
  if (e.target.closest('.detail')) return;
  const row = e.target.closest('.case'); if (!row) return;
  const i = +row.dataset.i;
  openIdx = openIdx === i ? -1 : i; render();
});
$('#q').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); shown = PAGE; openIdx = -1; render(); });
$('#seg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  filter = b.dataset.f; shown = PAGE; openIdx = -1;
  document.querySelectorAll('#seg button').forEach((x) => x.classList.toggle('on', x === b));
  render();
});
$('#more').addEventListener('click', () => { shown += PAGE; render(); });

// ---------------------------------------------------------------- Auswahl & Excel-Export
function updateSelBar() {
  $('#selCount').textContent = SEL.size;
  $('#selbar').hidden = SEL.size === 0 || !$('#screen-list').classList.contains('active');
  $('#dselCount').textContent = DSEL.size;
  $('#dselbar').hidden = DSEL.size === 0 || !$('#screen-dealers').classList.contains('active');
}
$('#selAll').addEventListener('change', (e) => {
  const list = visible();
  list.forEach((c) => e.target.checked ? SEL.add(c.i) : SEL.delete(c.i));
  render();
});
$('#selClear').addEventListener('click', () => { SEL.clear(); render(); });
$('#export').addEventListener('click', async () => {
  const btn = $('#export'); btn.disabled = true; btn.textContent = 'Erstelle Excel …';
  try {
    const r = await fetch('/api/export', { method: 'POST', body: JSON.stringify({ ids: [...SEL] }), headers: { 'Content-Type': 'application/json' } });
    if (!r.ok) throw new Error((await r.json()).error || 'Export fehlgeschlagen');
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement('a');
    a.href = url; a.download = `Verdachtsfaelle_${SEL.size}.xlsx`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(`${SEL.size} Fälle exportiert`);
  } catch (err) { toast(err.message); }
  btn.disabled = false; btn.textContent = 'Als Excel exportieren';
});

// ---------------------------------------------------------------- Tabs
function setTab(t) {
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  show(t === 'dealers' ? 'screen-dealers' : 'screen-list');
  updateSelBar();
}
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

// ---------------------------------------------------------------- Händler
const DCOLS = [
  ['n', 'Positionen'], ['avg', 'Ø Betrag'], ['flr', 'Verdacht-Quote'], ['rep', 'Wiederh. Bauteile'],
  ['ratio', 'Kosten vs. Median'], ['lratio', 'Lohn vs. Median'], ['flags', 'Auffälligkeiten'],
];
const pct = (x) => (x * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' %';
const x2 = (x) => x == null ? '–' : x.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '×';

function dealerList() {
  const key = (d) => dSort === 'flags' ? d.flags.length + d.flr / 10 : d[dSort] ?? 0;
  return (DATA.dealers || []).filter((d) => {
    if (dFilter === 'flag' && !d.flags.length) return false;
    return !dQuery || d.id.includes(dQuery);
  }).sort((a, b) => (dAsc ? 1 : -1) * (key(a) - key(b)));
}

function renderDealers() {
  const F = DATA.fleet || {}, all = DATA.dealers || [];
  const flagged = all.filter((d) => d.flags.length);
  $('#dSummary').innerHTML = [
    ['Händler verglichen', (F.dealers || 0).toLocaleString('de-DE')],
    ['davon auffällig', flagged.length.toLocaleString('de-DE')],
    ['mit wiederholten Reparaturen', flagged.filter((d) => d.flags.some((f) => f.k === 'rep')).length.toLocaleString('de-DE')],
    ['Ø Betrag je Position', eur(F.avg)],
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  $('#dHead').innerHTML = '<span><input type="checkbox" id="dSelAll" title="Alle sichtbaren auswählen"></span><span>Händler</span>' + DCOLS.map(([k, t]) =>
    `<span data-s="${k}" class="${dSort === k ? 'sorted' + (dAsc ? ' asc' : '') : ''} ${k === 'flags' ? '' : ''}">${t}</span>`).join('');
  const list = dealerList();
  $('#dRows').innerHTML = list.slice(0, dShown).map((d) => {
    const head = `<div class="row dealer${d.id === dOpen ? ' open' : ''}${DSEL.has(d.id) ? ' sel' : ''}" data-id="${esc(d.id)}">
      <span><input type="checkbox" class="dpick" ${DSEL.has(d.id) ? 'checked' : ''}></span><span class="mono">${esc(d.id)}</span><span>${d.n.toLocaleString('de-DE')}</span><span>${eur(d.avg)}</span>
      <span class="${d.fl && d.flr >= Math.max(3 * F.flr, .05) ? 'hot' : ''}">${pct(d.flr)}</span>
      <span class="${d.flags.some((f) => f.k === 'rep') ? 'hot' : ''}">${d.rep}</span>
      <span>${x2(d.ratio)}</span><span>${x2(d.lratio)}</span>
      <span class="flags">${d.flags.map((f) => `<i class="chip ${f.k === 'rep' ? 'rep' : ''}">${esc(UI.auffaelligkeiten[f.k] || f.k)}</i>`).join('') || '<span class="muted">–</span>'}</span></div>`;
    return d.id === dOpen ? head + dealerDetail(d) : head;
  }).join('') || `<p class="empty">${DATA.dealers ? 'Keine Händler für diese Auswahl.' : 'Keine Händlerdaten im Ergebnis – der Server läuft noch mit altem Code. Bitte server.py bzw. start.command neu starten und den Report erneut analysieren.'}</p>`;
  $('#dSelAll').checked = list.length > 0 && list.every((d) => DSEL.has(d.id));
  updateSelBar();
  $('#dMore').hidden = list.length <= dShown;
  $('#dMore').textContent = `Weitere anzeigen (${(list.length - dShown).toLocaleString('de-DE')} übrig)`;
}

function dealerDetail(d) {
  const F = DATA.fleet;
  const cases = DATA.cases.filter((c) => c.hd === d.id).length;
  return `<div class="ddetail">
    <div>
      <h4>Auffälligkeiten im Vergleich zu allen Händlern</h4>
      ${d.flags.length ? `<ul>${d.flags.map((f) => `<li>${esc(f.t)}</li>`).join('')}</ul>` : '<span class="ok">Keine Auffälligkeiten.</span>'}
    </div>
    <div>
      ${d.reps.length ? `<h4>Mehrfach reparierte Bauteile (am selben Fahrzeug)</h4>
        <table>${d.reps.map((r) => `<tr><td>${esc(r.bt)}</td><td>${r.veh} Fzg. · bis ${r.mx}×</td></tr>`).join('')}</table>` : ''}
      <h4>Kennzahlen</h4>
      <table>
        <tr><td>Fahrzeuge</td><td>${d.veh.toLocaleString('de-DE')}</td></tr>
        <tr><td>Summe Schäden</td><td>${eur(d.eur)}</td></tr>
        <tr><td>Verdachtsfälle</td><td>${d.fl} (alle Händler ${pct(F.flr)})</td></tr>
      </table>
      ${cases ? `<button class="vbtn" id="dCases" data-hd="${esc(d.id)}">${cases} Verdachtsfälle anzeigen</button>` : ''}
    </div>
  </div>`;
}

$('#dRows').addEventListener('click', (e) => {
  if (e.target.closest('.dpick')) {
    const row = e.target.closest('.dealer'), id = row.dataset.id;
    DSEL.has(id) ? DSEL.delete(id) : DSEL.add(id);
    row.classList.toggle('sel', DSEL.has(id));
    $('#dSelAll').checked = dealerList().every((d) => DSEL.has(d.id));
    return updateSelBar();
  }
  const b = e.target.closest('#dCases');
  if (b) {
    query = b.dataset.hd; $('#q').value = query; filter = 'all'; shown = PAGE; openIdx = -1;
    document.querySelectorAll('#seg button').forEach((x) => x.classList.toggle('on', x.dataset.f === 'all'));
    setTab('list'); return render();
  }
  if (e.target.closest('.ddetail')) return;
  const row = e.target.closest('.dealer'); if (!row) return;
  dOpen = dOpen === row.dataset.id ? null : row.dataset.id; renderDealers();
});
$('#dHead').addEventListener('change', (e) => {
  if (e.target.id !== 'dSelAll') return;
  dealerList().forEach((d) => e.target.checked ? DSEL.add(d.id) : DSEL.delete(d.id));
  renderDealers();
});
$('#dAllFlag').addEventListener('click', () => { DATA.dealers.filter((d) => d.flags.length).forEach((d) => DSEL.add(d.id)); renderDealers(); });
$('#dselClear').addEventListener('click', () => { DSEL.clear(); renderDealers(); });
$('#dexport').addEventListener('click', async () => {
  const btn = $('#dexport'); btn.disabled = true; btn.textContent = 'Erstelle Excel …';
  try {
    const r = await fetch('/api/export-dealers', { method: 'POST', body: JSON.stringify({ ids: [...DSEL] }), headers: { 'Content-Type': 'application/json' } });
    if (!r.ok) throw new Error((await r.json()).error || 'Export fehlgeschlagen');
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement('a');
    a.href = url; a.download = `Haendlerprofile_${DSEL.size}.xlsx`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(`${DSEL.size} Händlerprofile exportiert`);
  } catch (err) { toast(err.message); }
  btn.disabled = false; btn.textContent = 'Profile als Excel exportieren';
});
$('#dHead').addEventListener('click', (e) => {
  const s = e.target.closest('[data-s]'); if (!s) return;
  dAsc = dSort === s.dataset.s ? !dAsc : false; dSort = s.dataset.s; renderDealers();
});
$('#dq').addEventListener('input', (e) => { dQuery = e.target.value.trim(); dShown = PAGE; dOpen = null; renderDealers(); });
$('#dseg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  dFilter = b.dataset.f; dShown = PAGE; dOpen = null;
  document.querySelectorAll('#dseg button').forEach((x) => x.classList.toggle('on', x === b));
  renderDealers();
});
$('#dMore').addEventListener('click', () => { dShown += PAGE; renderDealers(); });

// ---------------------------------------------------------------- Händler-Check nach Bauteil
let btSel = '';
function fillBauteile() {
  btSel = '';
  const bc = DATA.bauteil_check || {};
  $('#dBt').innerHTML = '<option value="">Händler nach Bauteil prüfen …</option>' + Object.entries(bc)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(k)} (${v.n.toLocaleString('de-DE')})</option>`).join('');
  showBt();
}
function showBt() {
  const bt = (DATA.bauteil_check || {})[btSel];
  $('#btCheck').hidden = !bt; $('#dTable').hidden = !!bt; $('#dMore').hidden = !!bt || $('#dMore').hidden;
  if (!bt) return renderDealers();
  const fleet = pct(bt.share);
  $('#btRows').innerHTML = `<p class="bt-note">Händler, die <b>${esc(btSel)}</b> überdurchschnittlich oft abrechnen. Im Schnitt aller Händler macht das Bauteil ${fleet} der Positionen aus.</p>`
    + bt.dealers.map((d) => `<div class="row btrow">
      <span class="mono">${esc(d.id)}</span><span>${d.c}×</span><span>${pct(d.share)}</span>
      <span class="${d.lift >= 3 ? 'hot' : ''}">${d.lift.toLocaleString('de-DE')}× Schnitt</span>
      <span>${eur(d.avg)}</span><span>${d.fl}</span><span class="${d.rep ? 'hot' : ''}">${d.rep}</span>
      <span><button class="link" data-hd="${esc(d.id)}">Händler öffnen</button></span></div>`).join('')
    || '<p class="empty">Keine auffälligen Händler für dieses Bauteil.</p>';
}
$('#dBt').addEventListener('change', (e) => { btSel = e.target.value; showBt(); });
$('#btRows').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hd]'); if (!b) return;
  $('#dBt').value = ''; btSel = ''; dFilter = 'all'; dQuery = b.dataset.hd; $('#dq').value = dQuery; dOpen = b.dataset.hd;
  document.querySelectorAll('#dseg button').forEach((x) => x.classList.toggle('on', x.dataset.f === 'all'));
  showBt();
});

// Liegt schon ein Ergebnis auf dem Server (z. B. nach Neuladen der Seite), direkt anzeigen.
(async () => {
  try {
    const c = await api('/api/config');
    UI = { ...UI, ...c.oberflaeche, score_stufen: { ...UI.score_stufen, ...(c.oberflaeche?.score_stufen || {}) },
      auffaelligkeiten: { ...UI.auffaelligkeiten, ...(c.oberflaeche?.auffaelligkeiten || {}) } };
    PAGE = c.oberflaeche?.seitengroesse || PAGE; shown = dShown = PAGE;
  } catch (e) { /* Standardwerte */ }
  const s = await api('/api/status');
  if (s.status === 'running' || s.status === 'done') waitForResult(s.file);
  else loadFiles();
})();
