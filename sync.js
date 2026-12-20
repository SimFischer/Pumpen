'use strict';

/* ============================================================
   Cloud-Sicherung über GitHub: daten.json in einem PRIVATEN Repository.
   Der Zugangsschlüssel (Token) liegt nur hier auf dem Gerät – in einem
   eigenen Speicherplatz, damit er nie in Exporte oder Sicherungen gelangt.
   ============================================================ */

const SYNC_KEY = 'gymtracker-sync';
const SYNC_FILE = 'daten.json';
const SYNC_DEFAULT_REPO = 'SimFischer/Pumpen-Daten';

function syncCfg() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(SYNC_KEY) || '{}'); } catch { /* leer */ }
  c.repo ??= SYNC_DEFAULT_REPO;
  c.auto ??= true;
  return c;
}
function syncSaveCfg(c) { localStorage.setItem(SYNC_KEY, JSON.stringify(c)); }
ui.sync = { busy: false };

const hashStr = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
function b64utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function gh(path, opts = {}, raw = false) {
  const c = syncCfg();
  const r = await fetch(`https://api.github.com/repos/${c.repo}${path}`, {
    ...opts, cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (r.status === 404 && path.includes(SYNC_FILE) && (opts.method || 'GET') === 'GET') return null;
  if (!r.ok) {
    const e = new Error(r.status === 401 ? 'Schlüssel ungültig oder abgelaufen – bitte neu verbinden.'
      : r.status === 403 || r.status === 404 ? 'Kein Zugriff auf das Repository. Hat der Schlüssel „Contents: Read and write“ für genau dieses Repository?'
      : r.status === 409 || r.status === 422 ? 'Die Datei wurde zwischendurch geändert – bitte noch einmal versuchen.'
      : `GitHub-Fehler ${r.status}`);
    e.status = r.status; throw e;
  }
  return raw ? r.text() : r.json();
}

const syncPayload = () => JSON.stringify({ app: 'gymtracker', exported: new Date().toISOString(), ...S }, null, 1);

async function syncUpload(reason = 'manuell') {
  const c = syncCfg();
  if (!c.token || ui.sync.busy) return false;
  ui.sync.busy = true;
  try {
    save();
    const body = syncPayload();
    const h = hashStr(JSON.stringify(S));
    if (reason !== 'manuell' && h === c.hash) return true; // nichts geändert
    const meta = await gh(`/contents/${SYNC_FILE}`);
    const when = new Date().toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
    await gh(`/contents/${SYNC_FILE}`, { method: 'PUT', body: JSON.stringify({
      message: `Sicherung ${when} (${reason})`, content: b64utf8(body), ...(meta?.sha ? { sha: meta.sha } : {}) }) });
    Object.assign(c, { last: Date.now(), hash: h, error: null });
    syncSaveCfg(c);
    return true;
  } catch (e) {
    c.error = navigator.onLine === false || e instanceof TypeError ? 'Keine Verbindung – wird später erneut versucht.' : e.message;
    syncSaveCfg(c);
    if (reason === 'manuell') toast(c.error);
    return false;
  } finally {
    ui.sync.busy = false;
    if (ui.tab === 'more' && !ui.sub) render();
  }
}

async function syncDownload() {
  const c = syncCfg();
  ui.sync.busy = true; render();
  try {
    const txt = await gh(`/contents/${SYNC_FILE}`, {}, true);
    if (txt == null) { toast('Auf GitHub liegt noch keine Sicherung'); return; }
    const d = JSON.parse(txt);
    if (!Array.isArray(d.plans) || !Array.isArray(d.sessions)) throw new Error('Die Datei auf GitHub ist keine gültige Sicherung.');
    const when = d.exported ? new Date(d.exported).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : 'unbekannt';
    if (!confirm(`Sicherung vom ${when} laden (${d.sessions.length} Trainings, ${(d.weights || []).length} Gewichtseinträge)?\n\nDie Daten auf diesem Gerät werden ersetzt.`)) return;
    S = normalize(d); save();
    Object.assign(c, { last: Date.now(), hash: hashStr(JSON.stringify(S)), error: null }); syncSaveCfg(c);
    toast('Sicherung von GitHub geladen');
  } catch (e) {
    toast(e instanceof TypeError ? 'Keine Verbindung zu GitHub' : e.message);
  } finally {
    ui.sync.busy = false; render();
  }
}

async function syncConnect() {
  const token = $('#sync-token')?.value.trim(), repo = ($('#sync-repo')?.value.trim() || SYNC_DEFAULT_REPO).replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
  if (!token) { toast('Bitte den Schlüssel einfügen'); return; }
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { toast('Repository bitte als „Name/Repository“ angeben'); return; }
  const c = syncCfg();
  Object.assign(c, { token, repo, error: null });
  syncSaveCfg(c);
  ui.sync.busy = true; render();
  try {
    const info = await gh('');
    if (!info.private) {
      syncSaveCfg({ ...c, token: null });
      alert(`„${repo}“ ist öffentlich – dort wären deine Daten für alle sichtbar. Bitte ein privates Repository verwenden.`);
      return;
    }
    const remote = await gh(`/contents/${SYNC_FILE}`);
    ui.sync.busy = false;
    toast('Verbunden ✓');
    if (remote && !S.sessions.length && !S.weights.length) {
      if (confirm('Auf GitHub liegt schon eine Sicherung. Jetzt auf dieses Gerät laden?')) { await syncDownload(); return; }
    } else await syncUpload('erste Sicherung');
  } catch (e) {
    syncSaveCfg({ ...c, token: null });
    toast(e instanceof TypeError ? 'Keine Verbindung zu GitHub' : e.message);
  } finally {
    ui.sync.busy = false; render();
  }
}

// Automatisch: nach jedem Training und beim Öffnen, wenn die letzte Sicherung > 12 Std. her ist
function syncAuto(reason) {
  const c = syncCfg();
  if (!c.token || !c.auto) return;
  if (reason === 'start' && c.last && Date.now() - c.last < 12 * 3600e3) return;
  setTimeout(() => syncUpload(reason), reason === 'start' ? 3000 : 500);
}

function viewSync() {
  const c = syncCfg(), busy = ui.sync.busy;
  if (!c.token) return `<h2>Cloud-Sicherung (GitHub)</h2><div class="card">
    <p class="small">Speichert deine Daten als <b>${SYNC_FILE}</b> in deinem <b>privaten</b> Repository – nach jedem Training automatisch. Auf einem neuen iPhone holst du sie mit einem Tipp zurück.</p>
    <details class="howto"><summary>So bekommst du den Schlüssel (einmalig, ca. 2 Minuten)</summary><ol class="small">
      <li>Öffne <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → Fine-grained token erstellen</a> und melde dich an.</li>
      <li><b>Token name:</b> z. B. „Gym-App iPhone“. <b>Expiration:</b> 1 Jahr.</li>
      <li><b>Repository access:</b> „Only select repositories“ → <b>${esc(c.repo)}</b>.</li>
      <li><b>Permissions → Repository permissions → Contents:</b> „Read and write“. Sonst nichts ändern.</li>
      <li>Unten auf <b>„Generate token“</b>, den Schlüssel (beginnt mit <code>github_pat_</code>) kopieren und hier einfügen.</li>
    </ol></details>
    <label class="lbl">Schlüssel (Token)<input id="sync-token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label>
    <label class="lbl" style="margin-top:10px">Privates Repository<input id="sync-repo" autocapitalize="off" spellcheck="false" value="${esc(c.repo)}"></label>
    <button class="btn primary block mt8" data-action="sync-connect" ${busy ? 'disabled' : ''}>${busy ? 'Verbinde …' : 'Verbinden'}</button>
    <p class="explain">Der Schlüssel bleibt nur auf diesem Gerät und kann ausschließlich dieses eine Repository lesen und beschreiben. Verlierst du das Handy, lösch ihn einfach auf GitHub.</p>
  </div>`;
  const last = c.last ? new Date(c.last).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'noch nie';
  return `<h2>Cloud-Sicherung (GitHub)</h2><div class="card">
    <div class="sync-head"><span class="sync-dot${c.error ? ' err' : ''}"></span><div><b>${c.error ? 'Sicherung fehlgeschlagen' : 'Verbunden'}</b>
      <span class="muted small">${esc(c.repo)} · zuletzt gesichert: ${last}</span></div></div>
    ${c.error ? `<p class="small warn-text">${esc(c.error)}</p>` : ''}
    <button class="btn primary block mt8" data-action="sync-up" ${busy ? 'disabled' : ''}>${busy ? 'Moment …' : '☁︎ Jetzt sichern'}</button>
    <button class="btn ghost block mt8" data-action="sync-down" ${busy ? 'disabled' : ''}>Von GitHub laden</button>
    <label class="lbl" style="margin-top:12px">Automatisch sichern (nach jedem Training und täglich)</label>
    <div class="seg"><button class="${c.auto ? 'on' : ''}" data-action="sync-auto" data-v="1">An</button><button class="${!c.auto ? 'on' : ''}" data-action="sync-auto" data-v="0">Aus</button></div>
    <a class="btn ghost block center mt8" href="https://github.com/${esc(c.repo)}/commits/main/${SYNC_FILE}" target="_blank" rel="noopener">Ältere Stände auf GitHub ansehen</a>
    <button class="btn ghost block mt8 danger" data-action="sync-off">Verbindung trennen</button>
  </div>`;
}

function syncAction(a, d) {
  switch (a) {
    case 'sync-connect': syncConnect(); return true;
    case 'sync-up': render(); syncUpload('manuell').then(ok => ok && toast('Gesichert ✓')); return true;
    case 'sync-down': syncDownload(); return true;
    case 'sync-auto': { const c = syncCfg(); c.auto = d.v === '1'; syncSaveCfg(c); render(); return true; }
    case 'sync-off':
      if (!confirm('Verbindung zu GitHub trennen? Der Schlüssel wird von diesem Gerät gelöscht. Deine Sicherung auf GitHub bleibt erhalten.')) return true;
      { const c = syncCfg(); delete c.token; delete c.hash; c.error = null; syncSaveCfg(c); }
      render(); toast('Verbindung getrennt'); return true;
  }
  return false;
}

document.addEventListener('DOMContentLoaded', () => syncAuto('start'));
