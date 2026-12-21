'use strict';
// Freie Trainings neben dem Plan (EMOM, AMRAP, Calisthenics, anderer Sport) und Schritte vom iPhone.

// ---------- Freies Training ----------
const FREE = {
  emom:  { l: 'EMOM', d: '„Every Minute on the Minute“: Zu jeder vollen Minute startet die nächste Übung. Wer schneller fertig ist, pausiert bis zur nächsten Minute.' },
  amrap: { l: 'AMRAP', d: '„As Many Rounds As Possible“: So viele Runden wie möglich in der vorgegebenen Zeit.' },
  sets:  { l: 'Sätze', d: 'Übungen mit Sätzen und Wiederholungen, zum Beispiel Calisthenics im Park.' },
  sport: { l: 'Sport', d: 'Laufen, Fußball, Schwimmen, Wandern … Hier zählen nur Name und Dauer.' },
};
const FREE_EX = ['Klimmzüge', 'Dips', 'Squats ohne Gewicht', 'Liegestütze', 'Burpees', 'Muscle-ups', 'Beinheben hängend', 'Ausfallschritte ohne Gewicht', 'Australian Pull-ups', 'Pike Push-ups', 'Sit-ups', 'Box Jumps'];
const FREE_SPORT = ['Laufen', 'Fußball', 'Schwimmen', 'Radfahren', 'Wandern', 'Bouldern', 'Basketball', 'Volleyball'];
Object.assign(MUSCLE, { 'dips': 'Trizeps', 'squats ohne gewicht': 'Beine', 'liegestütze': 'Brust', 'muscle-ups': 'Rücken', 'beinheben hängend': 'Bauch', 'ausfallschritte ohne gewicht': 'Beine', 'australian pull-ups': 'Rücken', 'pike push-ups': 'Schulter', 'sit-ups': 'Bauch' });

const newFree = (type = 'emom') => ({
  type, name: '', date: isoDate(new Date()), min: type === 'sport' ? 60 : type === 'sets' ? 45 : 20, every: 60, alt: true, rounds: null, note: '',
  ex: type === 'emom' || type === 'amrap' ? [{ n: 'Klimmzüge', r: 5, kg: 0, s: 3 }, { n: 'Dips', r: 10, kg: 0, s: 3 }, { n: 'Squats ohne Gewicht', r: 15, kg: 0, s: 3 }] : type === 'sets' ? [{ n: 'Klimmzüge', r: 8, kg: 0, s: 3 }] : [],
});
const freeSlots = f => Math.max(1, Math.floor((f.min || 0) * 60 / f.every)); // Intervalle eines EMOM
const everyLabel = s => s === 60 ? 'jede Minute' : `alle ${fmt(s / 60, 1)} Min.`;

// Wie viele Sätze wurden von Übung k gemacht?
function freeSets(f, k) {
  if (f.type === 'sets') return f.ex[k].s || 0;
  if (f.type === 'amrap') return f.rounds || 0;
  const done = f.rounds ?? freeSlots(f);
  return f.alt ? Math.ceil(Math.max(0, done - k) / f.ex.length) : done;
}
const freeExercises = f => f.type === 'sport' ? [] : f.ex.map((e, k) => ({ name: e.n.trim(), sets: Array.from({ length: Math.min(200, freeSets(f, k)) }, () => ({ kg: e.kg || 0, reps: e.r || 0 })) }))
  .filter(e => e.name && e.sets.length && e.sets[0].reps > 0);
const sessReps = s => s.exercises.reduce((n, e) => n + e.sets.reduce((a, st) => a + st.reps, 0), 0);

function freeSummary(f) {
  if (f.type === 'emom') return `EMOM ${f.min} Min. · ${everyLabel(f.every)} · ${f.rounds ?? freeSlots(f)} von ${freeSlots(f)} Intervallen`;
  if (f.type === 'amrap') return `AMRAP ${f.min} Min. · ${f.rounds} ${f.rounds === 1 ? 'Runde' : 'Runden'}`;
  return f.type === 'sets' ? 'Freies Training' : 'Sport';
}
// Zeile in der Trainingsliste
function sessMeta(s) {
  const p = [`${durMin(s)} Min.`], v = sessVol(s);
  if (sessSets(s)) p.push(`${sessSets(s)} Sätze`);
  if (v) p.push(`${fmt(v / 1000, 1)} t`); else if (sessReps(s)) p.push(`${fmt(sessReps(s), 0)} Wdh.`);
  return p.join(' · ');
}

function freeCard() {
  return `<h2>Anderes Training</h2><div class="add-row">
      <button class="add-btn" data-action="free-new" data-t="emom"><span>${ico('timer')}</span>EMOM</button>
      <button class="add-btn" data-action="free-new" data-t="sets"><span>${ico('bar')}</span>Calisthenics</button>
      <button class="add-btn" data-action="free-new" data-t="sport"><span>${ico('run')}</span>Sport</button></div>
    <p class="explain">Zählt für deine Streak. Dein Plan wartet solange.</p>`;
}

function viewFree() {
  const f = ui.fr ||= newFree(), T = FREE[f.type], timed = f.type === 'emom' || f.type === 'amrap';
  const segm = (k, o) => `<div class="seg">${o.map(([v, l]) => `<button class="${f[k] === v ? 'on' : ''}" data-action="free-set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  let h = backBtn() + `<h1>${f.id ? 'Training bearbeiten' : 'Anderes Training'}</h1>
    ${segm('type', Object.entries(FREE).map(([k, v]) => [k, v.l]))}
    <p class="explain">${T.d}</p>
    <div class="card">
      <label class="lbl">${f.type === 'sport' ? 'Sportart' : 'Name (optional)'}<input data-fr="name" value="${esc(f.name)}" placeholder="${f.type === 'sport' ? 'z. B. Laufen' : 'z. B. Training mit Freund'}" autocomplete="off"></label>
      ${f.type === 'sport' ? `<div class="chips">${FREE_SPORT.map(n => `<button class="chip${f.name === n ? ' on' : ''}" data-action="free-set" data-k="name" data-v="${n}">${n}</button>`).join('')}</div>` : ''}
      <div class="fr-two"><label class="lbl">Datum<input type="date" data-fr="date" value="${f.date}" max="${isoDate(new Date())}"></label>
        <label class="lbl">${timed ? 'Länge' : 'Dauer'} (Min.)<input inputmode="numeric" data-fr="min" value="${f.min ?? ''}"></label></div>
      ${f.type === 'emom' ? `<label class="lbl">Neues Intervall alle</label>${segm('every', [[60, '1 Min.'], [90, '1,5 Min.'], [120, '2 Min.'], [180, '3 Min.']])}
        <label class="lbl">Pro Intervall</label>${segm('alt', [[true, 'Im Wechsel'], [false, 'Alle Übungen']])}` : ''}
    </div>`;
  if (f.type !== 'sport') {
    h += `<h2>Übungen</h2><div class="card">`;
    f.ex.forEach((e, k) => h += `<div class="fr-ex"><div class="fr-name"><input data-fre="n" data-i="${k}" value="${esc(e.n)}" placeholder="Übung" list="fr-names" autocomplete="off" aria-label="Übung ${k + 1}">
        <button class="icon-btn" data-action="free-del-ex" data-i="${k}" aria-label="Übung entfernen">✕</button></div>
      <div class="fr-nums">${f.type === 'sets' ? `<label>Sätze<input inputmode="numeric" data-fre="s" data-i="${k}" value="${e.s ?? ''}"></label>` : ''}
        <label>${timed ? 'Wdh. pro Runde' : 'Wdh.'}<input inputmode="numeric" data-fre="r" data-i="${k}" value="${e.r ?? ''}"></label>
        <label>Zusatz-kg<input inputmode="decimal" data-fre="kg" data-i="${k}" value="${e.kg ? kgStr(e.kg) : ''}" placeholder="0"></label></div></div>`);
    h += `<datalist id="fr-names">${[...new Set([...FREE_EX, ...allExerciseNames()])].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="chips fr-add">${FREE_EX.filter(n => !f.ex.some(e => exKey(e.n) === exKey(n))).map(n => `<button class="chip" data-action="free-add-ex" data-n="${n}">+ ${n}</button>`).join('')}<button class="chip" data-action="free-add-ex" data-n="">+ Eigene</button></div></div>`;
  }
  if (timed) h += `<div class="card"><label class="lbl">${f.type === 'emom' ? 'Geschaffte Intervalle' : 'Geschaffte Runden'}<input inputmode="numeric" data-fr="rounds" value="${f.rounds ?? ''}" placeholder="${f.type === 'emom' ? `alle ${freeSlots(f)}` : 'z. B. 8'}"></label>
    <div id="fr-sum">${freeTotals(f)}</div></div>`;
  h += `<label class="lbl">Notiz (optional)<input data-fr="note" value="${esc(f.note)}" placeholder="z. B. wie es lief" autocomplete="off"></label>`;
  if (timed && !f.id && !f.live) h += `<button class="btn primary block mt glow" data-action="free-live">${ico('play')} Mit Timer starten</button>
    <button class="btn block mt8" data-action="free-save">Schon gemacht: speichern</button>`;
  else h += `<button class="btn primary block mt" data-action="free-save">Speichern</button>`;
  return h;
}
function freeTotals(f) {
  const x = freeExercises(f);
  return x.length ? `<p class="explain">Ergibt: ${x.map(e => `<b>${e.sets.length * e.sets[0].reps}</b> ${esc(e.name)}`).join(' · ')}</p>` : '';
}

function freeSave() {
  const f = ui.fr;
  f.name = f.name.trim(); f.note = f.note.trim();
  if (!f.min || f.min < 1 || f.min > 600) { toast('Bitte eine Dauer von 1 bis 600 Minuten eingeben'); return; }
  if (!f.date || f.date > isoDate(new Date())) { toast('Bitte ein gültiges Datum wählen'); return; }
  if (f.type === 'sport' && !f.name) { toast('Bitte die Sportart eintragen'); return; }
  if (f.type === 'amrap' && !f.rounds) { toast('Bitte die geschafften Runden eintragen'); return; }
  if (f.type === 'emom' && f.rounds > freeSlots(f)) { toast(`Es sind höchstens ${freeSlots(f)} Intervalle möglich`); return; }
  const exercises = freeExercises(f);
  if (f.type !== 'sport' && !exercises.length) { toast('Bitte mindestens eine Übung mit Wiederholungen eintragen'); return; }
  const old = S.sessions.find(s => s.id === f.id);
  // Bei einem abgebrochenen EMOM zählt nur die tatsächlich trainierte Zeit
  const dur = (f.type === 'emom' && f.rounds ? f.rounds * f.every / 60 : f.min) * 60000;
  const today = f.date === isoDate(new Date());
  const start = old && old.date === f.date ? old.start
    : f.live && isoDate(new Date(f.live)) === f.date ? f.live
    : today ? Date.now() - dur : parseISO(f.date).getTime() + 12 * 36e5;
  const { id, live, ...spec } = f;
  const sess = { id: old?.id || uid(), planId: null, planName: f.name || (f.type === 'sets' ? 'Calisthenics' : FREE[f.type].l), week: null, date: f.date, start, end: start + dur, exercises, free: spec };
  S.sessions = S.sessions.filter(s => s !== old);
  S.sessions.push(sess);
  ui.fr = null; save();
  go('train');
  toast(old ? 'Änderungen gespeichert' : `${sess.planName} gespeichert 💪`);
  if (typeof syncAuto === 'function') setTimeout(() => syncAuto('Training'), 0);
}

// ---------- Live-Timer ----------
// Alles wird aus der Startzeit berechnet. So stimmt der Timer auch nach Sperrbildschirm oder Neustart der App.
let frAudio = null, frLock = null, frLast = null;
function beep(freq, ms) {
  if (!frAudio) return;
  try {
    const o = frAudio.createOscillator(), g = frAudio.createGain(), t = frAudio.currentTime;
    o.frequency.value = freq; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
    o.connect(g).connect(frAudio.destination); o.start(); o.stop(t + ms / 1000);
  } catch { /* Ton ist nur ein Extra */ }
}
function unlockAudio() {
  try { frAudio ||= new (window.AudioContext || window.webkitAudioContext)(); frAudio.resume(); } catch { frAudio = null; }
}
async function keepAwake() {
  try { if (S.emom && !S.emom.paused && !document.hidden) frLock = await navigator.wakeLock?.request('screen'); } catch { /* nicht unterstützt */ }
}
function releaseAwake() { frLock?.release?.().catch(() => {}); frLock = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.emom) { keepAwake(); frAudio?.resume?.(); } });

function liveState() {
  const L = S.emom, f = L.f, el = ((L.paused || Date.now()) - L.start) / 1000, total = f.type === 'emom' ? freeSlots(f) * f.every : f.min * 60;
  if (el < 0) return { pre: true, left: Math.ceil(-el), n: 0, total, el };
  if (el >= total) return { end: true, n: freeSlots(f), left: 0, total, el };
  const n = f.type === 'emom' ? Math.floor(el / f.every) : 0;
  return { n, left: Math.ceil(f.type === 'emom' ? (n + 1) * f.every - el : total - el), total, el };
}
const liveEx = (f, n) => f.type === 'emom' && f.alt ? [f.ex[n % f.ex.length]] : f.ex;
const exLine = e => `<div class="lv-ex"><b>${e.r}×</b> ${esc(e.n)}${e.kg ? ` <small>+${fmt(e.kg, 2)} kg</small>` : ''}</div>`;
const lvTime = st => st.pre ? st.left : `${Math.floor(st.left / 60)}:${pad(st.left % 60)}`;
const lvBar = st => (1 - st.left / (st.pre ? 10 : S.emom.f.type === 'emom' ? S.emom.f.every : st.total)) * 100 + '%';

function viewLive() {
  const L = S.emom, f = L.f, st = liveState(), slots = freeSlots(f), n = Math.min(st.n, slots - 1), nx = f.ex[(n + 1) % f.ex.length];
  return `<div class="lv"><div class="eyebrow">${st.pre ? 'Gleich geht’s los' : f.type === 'emom' ? `Intervall ${n + 1} von ${slots}` : 'AMRAP'}</div>
    <div class="lv-time" id="lv-time">${lvTime(st)}</div>
    <div class="progress"><div id="lv-bar" style="width:${lvBar(st)}"></div></div>
    <div class="card lv-now">${liveEx(f, n).map(exLine).join('')}</div>
    ${f.type === 'emom' && f.alt && f.ex.length > 1 && n + 1 < slots ? `<p class="muted">Danach: ${nx.r}× ${esc(nx.n)}</p>` : ''}
    ${f.type === 'amrap' ? `<button class="btn primary block lv-round" data-action="free-round" data-v="1">Runde geschafft · ${L.rounds}</button>
      ${L.rounds ? `<button class="btn ghost block mt8" data-action="free-round" data-v="-1">− Runde zurücknehmen</button>` : ''}` : ''}
    <div class="row-btns lv-btns"><button class="btn" data-action="free-pause">${L.paused ? 'Weiter' : 'Pause'}</button>
      <button class="btn" data-action="free-stop">Beenden</button></div>
    <button class="btn danger block mt8" data-action="free-cancel">Abbrechen</button>
    <p class="explain">Töne kündigen den Wechsel an. Schalte dafür am iPhone den Stummmodus aus und lass die App geöffnet.</p></div>`;
}

function liveFinish() {
  const L = S.emom, f = L.f, st = liveState();
  const rounds = f.type === 'emom' ? (st.end ? freeSlots(f) : st.n) : L.rounds;
  // Beim EMOM bleibt die geplante Länge stehen, die geschafften Intervalle zeigen den Abbruch
  const min = f.type === 'emom' || st.end ? f.min : Math.max(1, Math.round(st.el / 60));
  ui.fr = { ...f, rounds, min, live: L.start, date: isoDate(new Date(L.start)) };
  S.emom = null; frLast = null; save(); releaseAwake();
  // Sofort speichern, damit nichts verloren geht. Danach lässt es sich noch anpassen.
  if (rounds) {
    freeSave();
    const s = S.sessions.at(-1);
    ui.fr = { ...JSON.parse(JSON.stringify(s.free)), id: s.id };
    toast('Gespeichert 💪 Du kannst es hier noch anpassen.');
  }
  go('train', { type: 'free' });
}
setInterval(() => {
  if (!S.emom || S.emom.paused) return;
  const st = liveState(), key = st.pre ? 'p' + st.left : st.end ? 'end' : st.n + ':' + st.left;
  if (key === frLast) return;
  const prevN = frLast?.includes(':') ? +frLast.split(':')[0] : -1;
  frLast = key;
  if (st.end) { beep(1320, 900); navigator.vibrate?.([300, 100, 300]); liveFinish(); return; }
  if (st.left <= 3) beep(660, 140);
  if (!st.pre && st.n !== prevN) { beep(1100, 450); navigator.vibrate?.(200); if ($('.lv')) render(); return; }
  if ($('#lv-time')) { $('#lv-time').textContent = lvTime(st); $('#lv-bar').style.width = lvBar(st); }
}, 200);

// Details eines freien Trainings
function freeDetail(s) {
  let h = `<p class="muted">${fmtDate(s.date)} · ${sessMeta(s)}</p><div class="card"><b>${freeSummary(s.free)}</b>${s.free.note ? `<p class="muted small" style="margin:6px 0 0">${esc(s.free.note)}</p>` : ''}</div>`;
  s.exercises.forEach(e => h += `<div class="card"><h3>${esc(e.name)}</h3><div class="muted small">${muscleChip(e.name)}${e.sets.length} × ${fmtSet(e.sets[0])} · gesamt <b>${e.sets.length * e.sets[0].reps} Wdh.</b></div></div>`);
  return h + `<button class="btn primary block mt" data-action="free-again" data-id="${s.id}">Nochmal machen</button>
    <button class="btn ghost block mt8" data-action="free-edit" data-id="${s.id}">Bearbeiten</button>`;
}

// ---------- Schritte ----------
const STEP_SC = 'Pumpen Schritte';
function stepsCard() {
  const today = isoDate(new Date()), goal = S.settings.steps || 8000, v = S.steps[today];
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return isoDate(d); });
  const max = Math.max(goal, ...days.map(d => S.steps[d] || 0)), known = days.filter(d => S.steps[d] != null);
  return `<h2>Schritte</h2><div class="card"><div class="cyc-head"><b>Letzte 7 Tage</b><span class="muted small">Ziel ${fmt(goal, 0)}</span></div>
    <div class="st-main"><b>${v != null ? fmt(v, 0) : '–'}</b><span class="muted small">heute${known.length ? ` · Schnitt ${fmt(known.reduce((s, d) => s + S.steps[d], 0) / known.length, 0)}` : ''}</span></div>
    <div class="st-bars">${days.map(d => `<div><i class="${(S.steps[d] || 0) >= goal ? 'ok' : ''}" style="height:${(S.steps[d] || 0) / max * 48}px"></i><span>${WD[parseISO(d).getDay()]}</span></div>`).join('')}</div>
    <div class="row-btns"><button class="btn sm" data-action="step-open">Vom iPhone holen</button><button class="btn ghost sm" data-action="step-edit">Eintragen</button></div></div>`;
}
// Liest „2026-12-21 8432“ oder „21.12.2026: 8.432“, eine Zeile pro Tag
function parseSteps(text) {
  const out = {}, today = isoDate(new Date());
  for (const line of String(text).split(/[\n;]+/)) {
    let m = line.match(/(\d{4})-(\d{2})-(\d{2})(?:T[\d:.+Z-]*)?/), iso = m && `${m[1]}-${m[2]}-${m[3]}`;
    if (!m) { m = line.match(/(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})/); if (m) iso = `${m[3].length === 2 ? '20' + m[3] : m[3]}-${pad(+m[2])}-${pad(+m[1])}`; }
    if (!m) continue;
    const n = line.slice(m.index + m[0].length).match(/\d[\d.,]*/);
    if (!n) continue;
    // Tausenderpunkte entfernen, Nachkommastellen runden
    const v = Math.round(parseFloat(n[0].replace(/[.,](?=\d{3}(?!\d))/g, '').replace(',', '.')));
    if (iso > today || isoDate(parseISO(iso)) !== iso || !(v >= 0 && v <= 150000)) continue;
    out[iso] = (out[iso] || 0) + v;
  }
  return out;
}
function takeSteps(text) {
  const x = parseSteps(text), n = Object.keys(x).length;
  if (!n) return false;
  // Der älteste Tag kann unvollständig sein, deshalb nie einen höheren Wert überschreiben
  for (const [d, v] of Object.entries(x)) S.steps[d] = Math.max(S.steps[d] || 0, v);
  save(); closeModal(); render(); toast(`Schritte für ${n} ${n === 1 ? 'Tag' : 'Tage'} übernommen`);
  return true;
}
function stepSheet() {
  openModal(`<h2 style="margin-top:0">Schritte vom iPhone</h2>
    <p class="small">Eine Web-App darf Apple Health nicht selbst lesen. Ein Kurzbefehl kopiert deine Schritte, danach fügst du sie hier ein.</p>
    <a class="btn block center" href="shortcuts://run-shortcut?name=${encodeURIComponent(STEP_SC)}">1. Kurzbefehl starten</a>
    <button class="btn primary block mt8" data-action="step-paste">2. Zurückkommen und einfügen</button>
    <textarea id="st-text" class="mt8" rows="2" placeholder="Oder Text hier von Hand einfügen" aria-label="Schritte als Text"></textarea>
    <button class="btn ghost block mt8" data-action="step-text">Text übernehmen</button>
    <details class="howto"><summary>Kurzbefehl einmalig anlegen</summary><ol>
      <li>App <b>Kurzbefehle</b> öffnen, auf <b>+</b> tippen und ihn genau <b>${STEP_SC}</b> nennen.</li>
      <li>Aktion zum <b>Suchen von Health-Messungen</b> hinzufügen (nach „Health“ suchen). Typ: <b>Schritte</b>, Startdatum: <b>in den letzten 7 Tagen</b>, Gruppieren nach: <b>Tag</b>.</li>
      <li>Aktion <b>Mit jedem wiederholen</b> hinzufügen, mit den gefundenen Messungen.</li>
      <li>In die Schleife eine Aktion <b>Text</b> legen: zuerst „Wiederholungsobjekt“, darauf tippen und <b>Startdatum</b> wählen, Datumsformat <b>ISO 8601</b>. Dann ein Leerzeichen und noch einmal „Wiederholungsobjekt“, diesmal <b>Wert</b>.</li>
      <li>Nach der Schleife <b>In die Zwischenablage kopieren</b> mit den „Wiederholungsergebnissen“.</li>
      <li>Einmal starten und den Zugriff auf Health erlauben. Vergleiche die Zahlen beim ersten Mal mit der Health-App.</li></ol>
      <p class="small muted">Die Namen der Aktionen können je nach iOS-Version leicht abweichen.</p></details>
    <button class="btn ghost block mt8" data-action="close-modal">Schließen</button>`);
}

// ---------- Aktionen ----------
function freeAction(a, d) {
  const f = ui.fr;
  switch (a) {
    case 'free-new': ui.fr = newFree(d.t); go('train', { type: 'free' }); break;
    case 'free-set': {
      if (d.k === 'type') {
        if (d.v === f.type) return;
        const n = newFree(d.v);
        ui.fr = { ...n, id: f.id, live: f.live, name: f.name, date: f.date, note: f.note, ex: f.ex.length && n.ex.length ? f.ex : n.ex };
      } else f[d.k] = d.k === 'every' ? +d.v : d.k === 'alt' ? d.v === 'true' : d.v;
      render(); break;
    }
    case 'free-add-ex': f.ex.push({ n: d.n, r: 10, kg: 0, s: 3 }); render(); break;
    case 'free-del-ex': f.ex.splice(+d.i, 1); render(); break;
    case 'free-save': freeSave(); break;
    case 'free-live': {
      f.ex = f.ex.filter(e => e.n.trim() && e.r > 0);
      if (!f.ex.length) { render(); toast('Bitte mindestens eine Übung mit Wiederholungen eintragen'); return; }
      if (!f.min || f.min > 600 || (f.type === 'emom' && f.min * 60 < f.every)) { toast('Bitte eine gültige Länge eintragen'); return; }
      unlockAudio(); frLast = null;
      S.emom = { f: { ...f, rounds: null }, start: Date.now() + 10000, paused: null, rounds: 0 };
      save(); keepAwake(); go('train'); break;
    }
    case 'free-round': S.emom.rounds = Math.max(0, S.emom.rounds + +d.v); save(); render(); break;
    case 'free-pause': {
      const L = S.emom; unlockAudio();
      if (L.paused) { L.start += Date.now() - L.paused; L.paused = null; keepAwake(); } else { L.paused = Date.now(); releaseAwake(); }
      save(); render(); break;
    }
    case 'free-stop':
      if (liveState().pre) { ui.fr = S.emom.f; S.emom = null; save(); releaseAwake(); go('train', { type: 'free' }); } else liveFinish();
      break;
    case 'free-cancel':
      if (confirm('Timer abbrechen? Dieses Training wird nicht gespeichert.')) { S.emom = null; save(); releaseAwake(); go('train'); }
      break;
    case 'free-edit': case 'free-again': {
      const s = S.sessions.find(x => x.id === d.id); if (!s) return;
      ui.fr = JSON.parse(JSON.stringify(s.free));
      if (a === 'free-edit') ui.fr.id = s.id; else Object.assign(ui.fr, { date: isoDate(new Date()), rounds: null, note: '' });
      go('train', { type: 'free' }); break;
    }
    case 'step-open': stepSheet(); break;
    case 'step-paste':
      if (!navigator.clipboard?.readText) { toast('Bitte unten von Hand einfügen'); return; }
      navigator.clipboard.readText().then(
        t => { if (!takeSteps(t)) toast('Keine Schritte gefunden. Erst den Kurzbefehl starten.'); },
        () => toast('Einfügen nicht erlaubt. Bitte unten von Hand einfügen.'));
      break;
    case 'step-text': if (!takeSteps($('#st-text').value)) toast('Keine Schritte erkannt'); break;
    case 'step-edit':
      openModal(`<h2 style="margin-top:0">Schritte eintragen</h2>
        <div class="fr-two"><label class="lbl">Datum<input id="st-date" type="date" value="${isoDate(new Date())}" max="${isoDate(new Date())}"></label>
        <label class="lbl">Schritte<input id="st-n" inputmode="numeric" placeholder="z. B. 8432"></label></div>
        <label class="lbl">Tagesziel<input id="st-goal" inputmode="numeric" value="${S.settings.steps || 8000}"></label>
        <button class="btn primary block mt8" data-action="step-save">Speichern</button>
        <button class="btn ghost block mt8" data-action="close-modal">Abbrechen</button>`); break;
    case 'step-save': {
      const int = v => parseInt(String(v).replace(/\D/g, ''), 10), n = int($('#st-n').value), g = int($('#st-goal').value), date = $('#st-date').value;
      if (n > 150000) { toast('Bitte eine gültige Schrittzahl eingeben'); return; }
      if (g >= 500 && g <= 100000) S.settings.steps = g;
      if (Number.isFinite(n) && date && date <= isoDate(new Date())) S.steps[date] = n;
      save(); closeModal(); render(); break;
    }
  }
}
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset, f = ui.fr;
  if (!f || (!d.fr && !d.fre)) return;
  const val = k => {
    if (['n', 'name', 'note', 'date'].includes(k)) return t.value;
    if (k === 'kg') return num(t.value) || 0;
    const n = parseInt(t.value, 10); return Number.isFinite(n) ? n : null;
  };
  if (d.fre) { if (f.ex[+d.i]) f.ex[+d.i][d.fre] = val(d.fre); } else f[d.fr] = val(d.fr);
  if ($('#fr-sum')) $('#fr-sum').innerHTML = freeTotals(f);
  const r = $('[data-fr="rounds"]'); if (r && f.type === 'emom') r.placeholder = `alle ${freeSlots(f)}`;
});
