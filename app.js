'use strict';

/* ============================================================
   Gym Tracker – Trainingspläne, Sätze, Verlauf, Körpergewicht.
   Alle Daten bleiben lokal auf dem Gerät (localStorage).
   ============================================================ */

const KEY = 'gymtracker-v1';
const DAY = 864e5;

// ---------- Helfer ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.').trim()); return Number.isFinite(n) ? n : null; };
const fmt = (n, d = 1) => n == null || !Number.isFinite(n) ? '–' : n.toLocaleString('de-DE', { maximumFractionDigits: d });
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtDate = (s, wd = true) => { const d = parseISO(s); return (wd ? WD[d.getDay()] + ', ' : '') + `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`; };
const exKey = name => String(name).trim().toLowerCase();
// Geschätztes Maximum (1RM): Brzycki bis 10 Wdh. (wie im Trainingsplan), darüber Epley.
const e1rm = (kg, reps) => reps <= 0 ? 0 : reps <= 10 ? kg * 36 / (37 - reps) : kg * (1 + reps / 30);
const mround = (x, m = 2.5) => Math.round(x / m) * m;
const fmtSet = st => st.kg ? `${fmt(st.kg, 2)} kg × ${st.reps}` : `${st.reps} Wdh.`;
const kgStr = n => String(n).replace('.', ',');
const monthStartISO = () => { const n = new Date(); return isoDate(new Date(n.getFullYear(), n.getMonth(), 1)); };
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const durMin = s => Math.max(1, Math.round((s.end - s.start) / 60000));
const sessVol = s => s.exercises.reduce((v, e) => v + e.sets.reduce((a, st) => a + st.kg * st.reps, 0), 0);
const sessSets = s => s.exercises.reduce((n, e) => n + e.sets.length, 0);
const deltaKg = d => (d > 0 ? '+' : d < 0 ? '−' : '±') + fmt(Math.abs(d)) + ' kg';

// ---------- Daten ----------
const ex = (name, sets, min, max) => ({ id: uid(), name, sets, min, max });

// Trainingszyklus aus „OK UK 4mal fortgeschritten“: 5 Wochen, 4 Einheiten pro Woche.
const CYCLE_WEEKS = ['Intro Week', 'Akkumulation 1', 'Akkumulation 2', 'Overreaching', 'Deload'];
const RIR = [2, 2, 1, 0, 4];
const P8 = [.71, .73, .74, .75, .4752];       // % vom Maximalkraftwert bei 8 Wdh.
const P10 = [.655, .675, .685, .695, .43989]; // % vom Maximalkraftwert bei 10 Wdh.
const cxP = (name, reps, sets, pcts) => ({ id: uid(), name, weeks: sets.map((s, w) => ({ sets: s, reps, pct: pcts[w] })) });
const cxR = (name, reps, sets) => ({ id: uid(), name, weeks: sets.map((s, w) => ({ sets: s, reps, rir: RIR[w] })) });
const isCycle = p => p.exercises.some(e => Array.isArray(e.weeks));

function defaultPlans() {
  return [
    { id: uid(), name: 'Oberkörper 1', exercises: [
      cxP('LH Bankdrücken', 8, [3, 4, 4, 4, 3], P8), cxP('Rudern zur Brust', 8, [4, 4, 4, 4, 3], P8),
      cxP('Latzug', 8, [3, 4, 4, 4, 3], P8), cxR('Butterfly', 8, [3, 4, 4, 5, 3]), cxR('Seitheben', 8, [5, 6, 6, 7, 3]),
      cxR('Facepulls', 8, [5, 6, 6, 6, 3]), cxR('Trizepsstrecken', 8, [4, 5, 5, 6, 3]),
      cxR('Bizeps Curls', 8, [4, 5, 5, 6, 3]), cxR('Shrugs', 8, [4, 5, 5, 6, 3]),
    ] },
    { id: uid(), name: 'Unterkörper 1', exercises: [
      cxP('Kniebeuge', 8, [3, 4, 4, 4, 3], P8), cxP('Beinpresse', 8, [3, 4, 4, 5, 3], P8),
      cxP('Rumänisches Kreuzheben', 8, [3, 4, 4, 4, 3], P8), cxR('Beinbeuger', 8, [3, 4, 4, 5, 3]),
      cxR('Wadenheben', 10, [4, 5, 5, 6, 3]), cxR('Crunches', 10, [4, 5, 5, 6, 3]),
    ] },
    { id: uid(), name: 'Oberkörper 2', exercises: [
      cxP('LH Bankdrücken', 10, [3, 4, 4, 4, 3], P10), cxP('Rudern zum Bauch', 10, [4, 4, 4, 5, 3], P10),
      cxP('LH Schrägbankdrücken', 10, [3, 3, 3, 4, 3], P10), cxP('Latzug', 10, [3, 4, 4, 5, 3], P10),
      cxR('Butterfly reverse', 10, [5, 5, 5, 6, 3]), cxR('Bizeps Curls', 10, [4, 5, 5, 6, 3]),
      cxR('Trizepsstrecken Überkopf', 10, [4, 5, 5, 6, 3]), cxR('Seitheben', 10, [5, 6, 6, 7, 3]), cxR('Shrugs', 10, [4, 5, 5, 6, 3]),
    ] },
    { id: uid(), name: 'Unterkörper 2', exercises: [
      cxP('Kniebeuge', 10, [3, 3, 3, 4, 3], P10), cxP('Beinpresse', 10, [3, 4, 4, 4, 3], P10),
      cxP('Rumänisches Kreuzheben', 10, [3, 3, 3, 4, 3], P10), cxR('Beinbeuger', 10, [3, 4, 4, 4, 3]),
      cxR('Wadenheben', 12, [4, 5, 5, 6, 3]), cxR('Crunches', 12, [4, 5, 5, 6, 3]),
    ] },
  ];
}
function defaultState() {
  return {
    v: 1,
    plans: defaultPlans(),
    cycle: { week: 0, done: [], round: 1 },
    maxes: {},
    sessions: [],
    weights: [],
    active: null,
    emom: null,
    steps: {},
    food: null,
    settings: { rest: 90, name: 'Simon' },
  };
}
function normalize(d) {
  const base = defaultState();
  return {
    v: 1,
    plans: Array.isArray(d.plans) ? d.plans : base.plans,
    cycle: { ...base.cycle, ...(d.cycle || {}) },
    maxes: d.maxes && typeof d.maxes === 'object' ? d.maxes : {},
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
    weights: Array.isArray(d.weights) ? d.weights : [],
    active: d.active || null,
    emom: d.emom || null,
    steps: d.steps && typeof d.steps === 'object' ? d.steps : {},
    food: d.food || null,
    settings: { ...base.settings, ...(d.settings || {}) },
  };
}

let S;
try { const raw = localStorage.getItem(KEY); S = raw ? normalize(JSON.parse(raw)) : defaultState(); }
catch { S = defaultState(); }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('Speichern fehlgeschlagen – Speicher voll?'); }
}
let saveTimer;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); };
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ---------- Auswertungen ----------
const sessionsDesc = () => [...S.sessions].sort((a, b) => b.start - a.start);
const sessionsAsc = () => [...S.sessions].sort((a, b) => a.start - b.start);

function setStats(sets) {
  let best = null, maxKg = 0, vol = 0, maxReps = 0, sumReps = 0;
  for (const st of sets) {
    const v = e1rm(st.kg, st.reps);
    vol += st.kg * st.reps; sumReps += st.reps; maxKg = Math.max(maxKg, st.kg); maxReps = Math.max(maxReps, st.reps);
    if (!best || v > best.v || (v === best.v && st.reps > best.reps)) best = { ...st, v };
  }
  return { best, e1rm: best ? best.v : 0, maxKg, vol, maxReps, sumReps };
}

// Verlauf einer Übung (älteste zuerst), über alle Pläne hinweg – gleiche Übung = gleicher Name.
function exerciseHistory(name) {
  const k = exKey(name), out = [];
  for (const s of sessionsAsc()) {
    const e = s.exercises.find(x => exKey(x.name) === k);
    if (e && e.sets.length) out.push({ s, sets: e.sets, ...setStats(e.sets) });
  }
  return out;
}
function lastSetsFor(name) {
  const k = exKey(name);
  for (const s of sessionsDesc()) {
    const e = s.exercises.find(x => exKey(x.name) === k);
    if (e && e.sets.length) return e.sets;
  }
  return [];
}
function exercisesWithHistory() {
  const m = new Map();
  for (const s of S.sessions) for (const e of s.exercises) {
    const k = exKey(e.name);
    if (!m.has(k)) m.set(k, { name: e.name, count: 0 });
    m.get(k).count++;
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
function allExerciseNames() {
  const m = new Map();
  S.plans.forEach(p => p.exercises.forEach(e => m.set(exKey(e.name), e.name)));
  S.sessions.forEach(s => s.exercises.forEach(e => m.set(exKey(e.name), e.name)));
  return [...m.values()].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
const cyclePlans = () => S.plans.filter(isCycle);
function nextPlan() {
  if (!S.plans.length) return null;
  const cp = cyclePlans();
  if (cp.length) return cp.find(p => !S.cycle.done.includes(p.id)) || cp[0];
  const last = sessionsDesc().find(s => S.plans.some(p => p.id === s.planId)); // freie Trainings verschieben den Plan nicht
  if (!last) return S.plans[0];
  const i = S.plans.findIndex(p => p.id === last.planId);
  return i < 0 ? S.plans[0] : S.plans[(i + 1) % S.plans.length];
}
const weightsAsc = () => [...S.weights].sort((a, b) => a.date.localeCompare(b.date));

// Maximalkraftwerte: selbst eingetragen, sonst aus dem bisherigen Training geschätzt.
function estimatedMax(name) {
  const hist = exerciseHistory(name).filter(x => x.maxKg > 0);
  return hist.length ? mround(Math.max(...hist.map(x => x.e1rm))) : null;
}
function maxFor(name) {
  const manual = S.maxes[exKey(name)];
  if (manual) return { kg: manual, est: false };
  const est = estimatedMax(name);
  return est ? { kg: est, est: true } : null;
}
// Alle Übungen, deren Gewicht sich aus % vom Maximalkraftwert ergibt
function pctExerciseNames() {
  const m = new Map();
  S.plans.forEach(p => p.exercises.forEach(e => { if (e.weeks?.some(w => w.pct)) m.set(exKey(e.name), e.name); }));
  return [...m.values()];
}
const weekLabel = w => `Woche ${w + 1} · ${CYCLE_WEEKS[w] || ''}`;
const fmtTarget = t => t.pct ? fmt(t.pct * 100, 1) + '%' : t.rir != null ? 'RIR ' + t.rir : '';
const rirText = r => r === 0 ? 'RIR 0 – bis kurz vors Muskelversagen' : `RIR ${r} – ${r} Wdh. in Reserve lassen`;

// ---------- UI-Zustand & Rendering ----------
const ui = { tab: 'train', sub: null, statEx: null, metric: 'e1rm', wRange: 90, rest: null };

function render() {
  const y = window.scrollY;
  $('#app').innerHTML = view();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  renderRest();
  window.scrollTo(0, y);
  const chip = $('.chip.on');
  if (chip) chip.parentElement.scrollLeft = chip.offsetLeft - 16;
}
function go(tab, sub = null) {
  ui.tab = tab; ui.sub = sub; render(); window.scrollTo(0, 0);
  const m = $('#app'); m.classList.remove('enter'); void m.offsetWidth; m.classList.add('enter');
}

function view() {
  if (ui.sub?.type === 'session') return viewSession(ui.sub.id);
  if (ui.sub?.type === 'plan') return viewPlanEdit(ui.sub.id);
  if (ui.sub?.type === 'free') return viewFree();
  if (ui.sub?.type === 'recipe') return viewRecipe(ui.sub.id, ui.sub.f, ui.sub.di, ui.sub.mi);
  if (ui.sub?.type === 'recipe-edit') return viewRecipeEdit();
  switch (ui.tab) {
    case 'stats': return viewStats();
    case 'weight': return viewWeight();
    case 'food': return viewFood();
    case 'more': return viewMore();
    default: return S.emom ? viewLive() : S.active ? viewWorkout() : viewHome();
  }
}

// Einheitliche Linien-Icons statt Emojis
const ICONS = {
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-1.8.800-3 1.8-4 .3 1.3 1 2 1.7 2.300C10.3 8.5 10.5 5.5 12 3z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.500v4l2.5 1.500M9.5 2.500h5M12 2.500V6"/>',
  bar: '<path d="M3 5h18M7 5v3M17 5v3M12 11.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 6.500l2.5 7.500v7M17 6.500L14.5 14v7M9.5 14h5"/>',
  run: '<circle cx="15" cy="4.5" r="1.8"/><path d="M5 11l3.5-3.500L13 9l-2.5 5 3.5 2.500V21M10.5 14L8 18H4M13 9l2.5 3H19"/>',
  dumbbell: '<path d="M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  barcode: '<path d="M4 6v12M8 6v12M11 6v12M15 6v12M20 6v12"/>',
  edit: '<path d="M4 20l1-4.500L16 4.500l3.5 3.500L8.5 19 4 20zM13.5 7l3.5 3.5"/>',
  cart: '<path d="M3 4h2.500l2.2 11h10.500L20.5 7.500H6.3"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-12 14M5 19c2-5 5-7.5 9-9"/>',
  pin: '<path d="M9 4h6l-1 6 3 3H7l3-3-1-6zM12 13v7"/>',
  swap: '<path d="M4 9h14l-3.5-3.500M20 15H6l3.5 3.5"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H4.500c0 3 1.2 5 3.7 5M16 6h3.500c0 3-1.2 5-3.7 5M12 14v5M8.5 20h7"/>',
  play: '<path d="M8 5.500v13l10.5-6.500L8 5.500z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9.5 6l6 6-6 6"/>',
  chevL: '<path d="M14.5 6l-6 6 6 6"/>',
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

const backBtn = () => `<button class="back" data-action="back">${ico('chevL')}Zurück</button>`;

// ---------- Startseite ----------
const greeting = () => `Moin${S.settings.name ? ' ' + esc(S.settings.name) : ''}`;

// Wie viele Wochen in Folge mindestens einmal trainiert (die laufende Woche zählt, wenn schon trainiert)
function weekStreak() {
  const days = new Set(S.sessions.map(s => isoDate(mondayOf(parseISO(s.date)))));
  const d = mondayOf(new Date());
  if (!days.has(isoDate(d))) d.setDate(d.getDate() - 7);
  let n = 0;
  while (days.has(isoDate(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}

// Muskelgruppen der Übungen (aus der Übungsauswahl im Trainingsplan)
const MUSCLE = {
  'lh bankdrücken': 'Brust', 'lh schrägbankdrücken': 'Brust', 'butterfly': 'Brust', 'kh bankdrücken': 'Brust', 'brustpresse': 'Brust',
  'rudern zur brust': 'Rücken', 'rudern zum bauch': 'Rücken', 'latzug': 'Rücken', 'klimmzüge': 'Rücken',
  'seitheben': 'Schulter', 'military press': 'Schulter', 'facepulls': 'Hint. Schulter', 'butterfly reverse': 'Hint. Schulter',
  'trizepsstrecken': 'Trizeps', 'trizepsstrecken überkopf': 'Trizeps', 'bizeps curls': 'Bizeps', 'shrugs': 'Nacken',
  'kniebeuge': 'Beine', 'beinpresse': 'Beine', 'ausfallschritte': 'Beine', 'rumänisches kreuzheben': 'Beinbeuger',
  'beinbeuger': 'Beinbeuger', 'wadenheben': 'Waden', 'crunches': 'Bauch',
};
const MUSCLE_CLS = { 'Brust': 'm1', 'Rücken': 'm2', 'Schulter': 'm3', 'Hint. Schulter': 'm3', 'Trizeps': 'm4', 'Bizeps': 'm4', 'Nacken': 'm5', 'Beine': 'm6', 'Beinbeuger': 'm6', 'Waden': 'm5', 'Bauch': 'm7' };
const muscleChip = name => { const m = MUSCLE[exKey(name)]; return m ? `<span class="mchip ${MUSCLE_CLS[m]}">${m}</span>` : ''; };

function viewHome() {
  const sess = sessionsDesc();
  const next = nextPlan();
  const weekStart = isoDate(mondayOf(new Date()));
  const now = new Date();
  const streak = weekStreak();
  let h = `<div class="page-head"><div class="eyebrow">${['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][now.getDay()]}, ${now.getDate()}. ${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][now.getMonth()]}</div>
    <div class="head-row"><h1>${greeting()}</h1>${streak > 1 ? `<span class="streak">${ico('flame')}${streak} Wochen</span>` : ''}</div></div>`;

  if (next) {
    const names = next.exercises.map(e => esc(e.name));
    const img = /unter/i.test(next.name) ? 'unterkoerper' : /ober/i.test(next.name) ? 'oberkoerper' : 'training';
    h += `<section class="card hero hero-train">
      <img class="hero-img" src="img/training/${img}.jpg" alt="" onerror="this.remove()">
      <div class="hero-body">
        <div class="eyebrow">Als Nächstes${cyclePlans().length ? ' · ' + weekLabel(S.cycle.week) : ''}</div>
        <div class="hero-title">${esc(next.name)}</div>
        <div class="muted small">${next.exercises.length} Übungen · ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' …' : ''}</div>
        <button class="btn primary block glow" data-action="start" data-id="${next.id}">Training starten</button>
      </div>
    </section>`;
  } else {
    h += `<div class="card"><p>Du hast noch keinen Trainingsplan.</p><button class="btn primary block" data-action="tab" data-tab="more">Plan anlegen</button></div>`;
  }

  h += weekCard(sess);

  // Ringe: Zykluswoche, Kalorien und Schritte
  const cp = cyclePlans(), T = targets(), todayK = dayTotals(isoDate(now)).k;
  const doneW = cp.filter(p => S.cycle.done.includes(p.id)).length;
  const inWeek = sess.filter(s => s.date >= weekStart).length;
  const steps = S.steps[isoDate(now)] || 0, goal = S.settings.steps || 8000;
  h += `<div class="card rings">
    <button class="ring-box" data-action="tab" data-tab="more">
      ${ring(cp.length ? doneW : inWeek, cp.length || 4, 84, 8, `<b>${cp.length ? doneW : inWeek}/${cp.length || 4}</b>`)}
      <b>Einheiten</b><span class="muted small">${cp.length ? 'Zykluswoche' : 'diese Woche'}</span></button>
    <button class="ring-box" data-action="food-tab" data-t="today">
      ${ring(todayK, T?.kcal || 1, 84, 8, `<b>${fmt(todayK, 0)}</b>`)}
      <b>Kalorien</b><span class="muted small">${T ? `von ${fmt(T.kcal, 0)}` : 'heute'}</span></button>
    <button class="ring-box" data-action="step-open">
      ${ring(Math.min(steps, goal), goal, 84, 8, `<b>${fmt(steps, 0)}</b>`)}
      <b>Schritte</b><span class="muted small">von ${fmt(goal, 0)}</span></button>
  </div>`;
  if (cp.length) {
    const wk = S.cycle.week;
    h += `<div class="card">
      <div class="cyc-head"><b>${weekLabel(wk)}</b><span class="muted small">Zyklus ${S.cycle.round}</span></div>
      <div class="cyc-weeks">${CYCLE_WEEKS.map((n, i) => `<div class="${i < wk ? 'past' : i === wk ? 'now' : ''}"></div>`).join('')}</div>
      <div class="cyc-plans">${cp.map(p => { const ok = S.cycle.done.includes(p.id); return `<span class="${ok ? 'ok' : ''}">${ok ? '✓ ' : ''}${esc(p.name)}</span>`; }).join('')}</div>
    </div>`;
  }
  h += freeCard();
  const others = S.plans.filter(p => p !== next);
  if (others.length) {
    h += `<h2>${others.length > 1 ? 'Weitere Einheiten' : 'Anderer Plan'}</h2><div class="list">${others.map(p => `<button class="row-link" data-action="start" data-id="${p.id}">
      <span class="row-ico">${ico('dumbbell')}</span><div><h3>${esc(p.name)}</h3><div class="muted small">${p.exercises.length} Übungen</div></div><span class="chev">${ico('chev')}</span></button>`).join('')}</div>`;
  }
  h += stepsCard();
  h += `<h2>Letzte Trainings</h2>`;
  h += sess.length ? `<div class="list">${sess.slice(0, 5).map(sessionRow).join('')}</div>` : `<div class="card muted">Noch keine Trainings gespeichert. Starte oben dein erstes!</div>`;
  return h;
}

// Laufende Woche: an welchen Tagen wurde trainiert?
function weekCard(sess) {
  const days = new Set(sess.map(s => s.date)), mon = mondayOf(new Date()), today = isoDate(new Date());
  const wk = Array.from({ length: 7 }, (_, i) => isoDate(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)));
  const n = sess.filter(s => s.date >= wk[0]).length;
  return `<div class="card"><div class="cyc-head"><b>Diese Woche</b><span class="muted small">${n} ${n === 1 ? 'Training' : 'Trainings'}</span></div>
    <div class="week">${wk.map(d => `<div class="${days.has(d) ? 'on' : ''}${d === today ? ' today' : ''}"><span>${WD[parseISO(d).getDay()]}</span><i>${days.has(d) ? '✓' : parseISO(d).getDate()}</i></div>`).join('')}</div></div>`;
}

function sessionRow(s) {
  return `<button class="row-link" data-action="open-session" data-id="${s.id}">
    <span class="row-ico">${ico(!s.free ? 'dumbbell' : s.free.type === 'sport' ? 'run' : s.free.type === 'sets' ? 'bar' : 'timer')}</span><div><h3>${esc(s.planName)}</h3><div class="muted small">${fmtDate(s.date)} · ${sessMeta(s)}</div></div>
    <span class="chev">${ico('chev')}</span></button>`;
}

function calendar(sess) {
  const days = new Set(sess.map(s => s.date));
  const today = isoDate(new Date());
  const start = mondayOf(new Date());
  start.setDate(start.getDate() - 21);
  let h = '<div class="cal">' + ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<div class="wd">${d}</div>`).join('');
  for (let i = 0; i < 28; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const iso = isoDate(d);
    h += `<div class="d${days.has(iso) ? ' on' : ''}${iso === today ? ' today' : ''}${iso > today ? ' future' : ''}">${d.getDate()}</div>`;
  }
  return h + '</div>';
}

// ---------- Laufendes Training ----------
// Übung für das laufende Training anlegen. Bei Zyklus-Übungen gelten die Vorgaben der aktuellen Woche.
function mkActiveEx(pe, week) {
  const a = { id: uid(), name: pe.name, prev: lastSetsFor(pe.name) };
  let sets = pe.sets;
  const t = Array.isArray(pe.weeks) ? pe.weeks[week] || pe.weeks.at(-1) : null;
  if (t) {
    a.cycle = true; sets = t.sets; a.min = a.max = t.reps;
    if (t.pct) {
      a.pct = t.pct;
      const m = maxFor(pe.name);
      if (m) { a.targetKg = mround(t.pct * m.kg); a.maxEst = m.est; }
    } else if (t.rir != null) a.rir = t.rir;
  } else { a.min = pe.min; a.max = pe.max; }
  a.sets = Array.from({ length: Math.max(1, sets || 3) }, () => ({ kg: '', reps: '', done: false }));
  return a;
}

function startWorkout(planId) {
  const p = S.plans.find(x => x.id === planId);
  if (!p) return;
  if (!p.exercises.length) { toast('Der Plan hat noch keine Übungen'); return; }
  const week = isCycle(p) ? S.cycle.week : null;
  S.active = { planId: p.id, planName: p.name, week, start: Date.now(), exercises: p.exercises.map(e => mkActiveEx(e, week)) };
  save();
  go('train');
}

// Vorschlag für einen Satz (Platzhalter; wird beim Abhaken übernommen, wenn das Feld leer ist).
function suggestion(e, j) {
  const c = e.sets[j - 1];
  const today = c && num(c.reps) != null ? { kg: num(c.kg) ?? 0, reps: num(c.reps) } : null;
  if (e.cycle) {
    const kg = e.targetKg ?? today?.kg ?? e.prev[j]?.kg ?? e.prev.at(-1)?.kg ?? null;
    return { kg, reps: e.max };
  }
  return e.prev[j] || today || e.prev.at(-1) || null;
}

function elapsed(start) {
  const s = Math.floor((Date.now() - start) / 1000);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60);
}

function viewWorkout() {
  const A = S.active;
  const total = A.exercises.reduce((n, e) => n + e.sets.length, 0);
  const done = A.exercises.reduce((n, e) => n + e.sets.filter(s => s.done).length, 0);
  let h = `<div class="wk-head"><div><div class="eyebrow">${A.week != null ? weekLabel(A.week) : 'Training läuft'}</div><h1>${esc(A.planName)}</h1></div>
    <div class="timer" id="elapsed">${elapsed(A.start)}</div></div>
    <div class="progress"><div style="width:${total ? done / total * 100 : 0}%"></div></div>
    <div class="muted small">${done} von ${total} Sätzen erledigt</div>`;

  A.exercises.forEach((e, i) => {
    const target = e.min ? `${e.sets.length} × ${e.min}${e.max && e.max !== e.min ? '–' + e.max : ''} Wdh.` : `${e.sets.length} Sätze`;
    const last = e.prev.length ? 'Letztes Mal: ' + e.prev.map(fmtSet).join(', ') : 'Zum ersten Mal – viel Erfolg!';
    const levelUp = !e.cycle && e.prev.length && e.max && e.prev.every(s => s.reps >= e.max);
    let goal = '';
    if (e.pct) {
      goal = e.targetKg
        ? `<div class="goal"><b>${fmt(e.targetKg, 2)} kg</b> · ${fmt(e.pct * 100, 1)} % vom Max${e.maxEst ? ' (geschätzt)' : ''}</div>`
        : `<div class="hint">Ziel: ${fmt(e.pct * 100, 1)} % vom Maximalkraftwert – trag ihn unter „Mehr → Maximalkraft“ ein, dann rechnet die App das Gewicht aus.</div>`;
    } else if (e.rir != null) goal = `<div class="goal">${rirText(e.rir)}</div>`;
    h += `<section class="card">
      <div class="ex-head"><div><h3>${esc(e.name)}</h3><div class="muted small">${muscleChip(e.name)}${target}</div></div>
        <button class="icon-btn" data-action="ex-del" data-i="${i}" aria-label="Übung entfernen">✕</button></div>
      ${goal}
      <div class="muted small">${esc(last)}</div>
      ${levelUp ? `<div class="hint">↑ Letztes Mal alle Sätze mit ${e.max}+ Wdh. – Zeit, das Gewicht zu erhöhen!</div>` : ''}
      <div class="set-row head"><span>#</span><span>Vorher</span><span>kg</span><span>Wdh.</span><span></span></div>`;
    e.sets.forEach((st, j) => {
      const sug = suggestion(e, j);
      const pv = e.prev[j];
      h += `<div class="set-row${st.done ? ' done' : ''}">
        <span class="set-no">${j + 1}</span>
        <span class="prev">${pv ? (pv.kg ? fmt(pv.kg, 2) + '×' + pv.reps : pv.reps + ' Wdh.') : '–'}</span>
        <input inputmode="decimal" enterkeyhint="next" data-field="kg" data-i="${i}" data-j="${j}" value="${esc(st.kg)}" placeholder="${sug?.kg != null ? fmt(sug.kg, 2) : 'kg'}" aria-label="Kilo Satz ${j + 1}">
        <input inputmode="numeric" enterkeyhint="done" data-field="reps" data-i="${i}" data-j="${j}" value="${esc(st.reps)}" placeholder="${sug ? sug.reps : 'Wdh'}" aria-label="Wiederholungen Satz ${j + 1}">
        <button class="check" data-action="toggle-set" data-i="${i}" data-j="${j}" aria-label="Satz abhaken">✓</button>
      </div>`;
    });
    h += `<div class="row-btns"><button class="btn ghost sm" data-action="add-set" data-i="${i}">+ Satz</button>
      ${e.sets.length > 1 ? `<button class="btn ghost sm" data-action="del-set" data-i="${i}">− Satz</button>` : ''}</div>
    </section>`;
  });

  h += `<button class="btn ghost block" data-action="add-ex">+ Übung hinzufügen</button>
    <button class="btn primary block mt" data-action="finish">Training beenden & speichern</button>
    <button class="btn danger block mt8" data-action="cancel-workout">Training abbrechen</button>`;
  return h;
}

function toggleSet(i, j) {
  const e = S.active.exercises[i], st = e?.sets[j];
  if (!st) return;
  if (st.done) { st.done = false; save(); render(); return; }
  const sug = suggestion(e, j);
  let kg = num(st.kg), reps = num(st.reps);
  if (kg == null) kg = sug?.kg ?? null;
  if (reps == null) reps = sug?.reps ?? null;
  if (kg == null) {
    toast('Bitte Gewicht eintragen (0 bei Körpergewicht)');
    $(`input[data-field="kg"][data-i="${i}"][data-j="${j}"]`)?.focus();
    return;
  }
  if (reps == null || reps <= 0) {
    toast('Bitte Wiederholungen eintragen');
    $(`input[data-field="reps"][data-i="${i}"][data-j="${j}"]`)?.focus();
    return;
  }
  st.kg = kgStr(kg); st.reps = String(Math.round(reps)); st.done = true;
  save(); render();
  startRest();
}

function finishWorkout() {
  const A = S.active;
  const pending = A.exercises.reduce((n, e) => n + e.sets.filter(s => !s.done && num(s.reps) > 0).length, 0);
  const includePending = pending > 0 && confirm(`${pending} Satz/Sätze sind eingetragen, aber nicht abgehakt. Mitspeichern?`);
  const exercises = A.exercises.map(e => ({
    name: e.name,
    sets: e.sets.filter(s => s.done || (includePending && num(s.reps) > 0))
      .map(s => ({ kg: num(s.kg) ?? 0, reps: Math.round(num(s.reps) ?? 0) }))
      .filter(s => s.reps > 0),
  })).filter(e => e.sets.length);

  if (!exercises.length) {
    if (confirm('Es wurden noch keine Sätze abgehakt. Training ohne Speichern beenden?')) { S.active = null; ui.rest = null; save(); go('train'); }
    return;
  }
  // Neue Rekorde (geschätztes Maximum) gegenüber allen bisherigen Trainings
  const prs = [];
  for (const e of exercises) {
    const hist = exerciseHistory(e.name);
    if (!hist.length) continue;
    const prevBest = Math.max(...hist.map(x => x.e1rm));
    const st = setStats(e.sets);
    if (st.e1rm > prevBest + 1e-9) prs.push({ name: e.name, best: st.best });
  }
  const sess = { id: uid(), planId: A.planId, planName: A.planName, week: A.week, date: isoDate(new Date(A.start)), start: A.start, end: Date.now(), exercises };
  S.sessions.push(sess);
  S.active = null;
  ui.rest = null;
  setTimeout(() => typeof syncAuto === 'function' && syncAuto('Training'), 0);

  // Zyklus weiterschalten, sobald alle Einheiten der Woche erledigt sind
  let cycleMsg = '';
  if (A.week != null && A.week === S.cycle.week) {
    if (!S.cycle.done.includes(A.planId)) S.cycle.done.push(A.planId);
    const cp = cyclePlans();
    if (cp.length && cp.every(p => S.cycle.done.includes(p.id))) {
      S.cycle.done = [];
      if (S.cycle.week < CYCLE_WEEKS.length - 1) {
        S.cycle.week++;
        cycleMsg = `Woche ${A.week + 1} geschafft! Weiter geht’s mit ${weekLabel(S.cycle.week)}.`;
      } else {
        S.cycle.week = 0; S.cycle.round++;
        cycleMsg = `Zyklus komplett! 🎉 Zyklus ${S.cycle.round} startet. Prüfe unter „Mehr → Maximalkraft“, ob du deine Maximalkraftwerte erhöhen kannst.`;
      }
    }
  }
  save();
  go('train');
  openModal(`<div class="confetti">${Array.from({ length: 28 }, (_, k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 7) * 0.08}s;--r:${(k * 53) % 360}deg"></i>`).join('')}</div><div class="center"><div class="big-emoji">💪</div><h1>Stark!</h1><p class="muted">${esc(sess.planName)} ist gespeichert.</p></div>
    ${cycleMsg ? `<div class="pr">${cycleMsg}</div>` : ''}
    <div class="tiles">
      <div class="tile"><span>Dauer</span><b>${durMin(sess)}</b><span>Minuten</span></div>
      <div class="tile"><span>Sätze</span><b>${sessSets(sess)}</b><span>erledigt</span></div>
      <div class="tile"><span>Volumen</span><b>${fmt(sessVol(sess) / 1000, 1)}</b><span>Tonnen</span></div>
    </div>
    ${prs.length ? `<h2>Neue Rekorde</h2>${prs.map(p => `<div class="pr">${ico('trophy')} ${esc(p.name)} · <b>${fmtSet(p.best)}</b></div>`).join('')}` : ''}
    <button class="btn primary block mt" data-action="close-modal">Fertig</button>`);
}

// ---------- Pause-Timer ----------
function startRest() {
  const sec = S.settings.rest;
  if (!sec) return;
  ui.rest = { end: Date.now() + sec * 1000, total: sec * 1000, done: false };
  renderRest();
}
function renderRest() {
  const el = $('#rest');
  if (!ui.rest) { el.innerHTML = ''; return; }
  if (!el.firstChild) {
    el.innerHTML = `<div class="rest-bar"><div class="rest-fill"></div><span class="rest-lbl">Pause</span><b class="rest-time"></b>
      <button data-action="rest-add" data-v="-15">−15</button><button data-action="rest-add" data-v="15">+15</button>
      <button data-action="rest-stop" aria-label="Pause beenden">✕</button></div>`;
  }
  const left = Math.max(0, ui.rest.end - Date.now());
  const s = Math.ceil(left / 1000);
  $('.rest-fill', el).style.width = (1 - left / ui.rest.total) * 100 + '%';
  $('.rest-bar', el).classList.toggle('done', left === 0);
  $('.rest-time', el).textContent = left === 0 ? 'Weiter geht’s!' : `${Math.floor(s / 60)}:${pad(s % 60)}`;
  if (left === 0 && !ui.rest.done) {
    ui.rest.done = true;
    navigator.vibrate?.([200, 100, 200]);
    const r = ui.rest;
    setTimeout(() => { if (ui.rest === r) { ui.rest = null; renderRest(); } }, 6000);
  }
}
setInterval(() => {
  const el = $('#elapsed');
  if (el && S.active) el.textContent = elapsed(S.active.start);
  if (ui.rest) renderRest();
}, 500);

// ---------- Einzelnes Training ----------
function viewSession(id) {
  const s = S.sessions.find(x => x.id === id);
  if (!s) { ui.sub = null; return view(); }
  if (s.free) return backBtn() + `<h1>${esc(s.planName)}</h1>` + freeDetail(s) + `<button class="btn danger block mt8" data-action="del-session" data-id="${s.id}">Training löschen</button>`;
  let h = backBtn() + `<h1>${esc(s.planName)}</h1>
    <p class="muted">${fmtDate(s.date)} · ${durMin(s)} Min. · ${sessSets(s)} Sätze · Volumen ${fmt(sessVol(s), 0)} kg</p>`;
  s.exercises.forEach(e => {
    h += `<div class="card"><h3>${esc(e.name)}</h3>
      ${e.sets.map((st, i) => `<div class="sl"><span class="muted">${i + 1}</span><span>${fmtSet(st)}</span></div>`).join('')}</div>`;
  });
  h += `<button class="btn danger block mt" data-action="del-session" data-id="${s.id}">Training löschen</button>`;
  return h;
}

// ---------- Diagramm ----------
function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}
function lineChart(series, opts = {}) {
  const W = 340, H = 200, L = 40, R = 12, T = 12, B = 24;
  const all = series.flatMap(s => s.pts);
  if (!all.length) return `<div class="chart-empty">${opts.empty || 'Noch keine Daten'}</div>`;
  let xmin = Math.min(...all.map(p => p.x)), xmax = Math.max(...all.map(p => p.x));
  if (xmin === xmax) { xmin -= 3 * DAY; xmax += 3 * DAY; }
  let ymin = Math.min(...all.map(p => p.y)), ymax = Math.max(...all.map(p => p.y));
  if (ymin === ymax) { ymin -= Math.max(1, Math.abs(ymin) * .05); ymax += Math.max(1, Math.abs(ymax) * .05); }
  const step = niceStep((ymax - ymin) / 4);
  ymin = Math.floor(ymin / step) * step;
  ymax = Math.ceil(ymax / step) * step;
  const X = x => L + (x - xmin) / (xmax - xmin) * (W - L - R);
  const Y = y => T + (1 - (y - ymin) / (ymax - ymin)) * (H - T - B);
  let g = `<defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c8f442" stop-opacity=".28"/><stop offset="1" stop-color="#c8f442" stop-opacity="0"/></linearGradient></defs>`;
  const n = Math.round((ymax - ymin) / step);
  for (let k = 0; k <= n; k++) {
    const v = ymin + k * step, y = Y(v).toFixed(1);
    g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/>
      <text x="${L - 6}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end">${fmt(v, step < 1 ? 1 : 0)}</text>`;
  }
  [xmin, (xmin + xmax) / 2, xmax].forEach((x, i) => {
    const d = new Date(x);
    g += `<text x="${X(x).toFixed(1)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}">${pad(d.getDate())}.${pad(d.getMonth() + 1)}.</text>`;
  });
  for (const s of series) {
    if (s.pts.length > 1) {
      const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
      if (s.area) g += `<path class="area" d="${d}L${X(s.pts.at(-1).x).toFixed(1)},${Y(ymin).toFixed(1)}L${X(s.pts[0].x).toFixed(1)},${Y(ymin).toFixed(1)}Z"/>`;
      g += `<path class="${s.cls}" d="${d}"/>`;
    }
    if (s.dots) {
      const r = s.pts.length > 40 ? 2 : 3.5;
      s.pts.forEach(p => g += `<circle class="${s.cls}-dot" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${r}"/>`);
    }
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || 'Verlauf')}">${g}</svg>`;
}

// ---------- Statistik ----------
const METRICS = {
  e1rm: { label: 'Max (1RM)', unit: 'kg', info: 'Aus Gewicht und Wiederholungen geschätztes Maximalgewicht für 1 Wiederholung. So lassen sich z. B. 80 kg × 10 und 85 kg × 6 fair vergleichen.' },
  maxKg: { label: 'Top-Gewicht', unit: 'kg', info: 'Das höchste Gewicht, das du im Training bewegt hast.' },
  vol: { label: 'Volumen', unit: 'kg', info: 'Summe aus Gewicht × Wiederholungen aller Sätze dieser Übung.' },
  sumReps: { label: 'Gesamt-Wdh.', unit: 'Wdh.', info: 'Alle Wiederholungen dieser Übung in einem Training. Gut für EMOM und Calisthenics.' },
  maxReps: { label: 'Max. Wdh.', unit: 'Wdh.', info: 'Die meisten Wiederholungen in einem Satz (Übung ohne Zusatzgewicht).' },
};

function compareSinceMonthStart(hist, metric) {
  const ms = monthStartISO();
  const inMonth = hist.filter(x => x.s.date >= ms);
  if (!inMonth.length) return { text: '–', detail: 'diesen Monat noch nicht trainiert', cls: '' };
  const before = hist.filter(x => x.s.date < ms).at(-1);
  const base = before || inMonth[0], cur = inMonth.at(-1);
  if (base === cur) return { text: '–', detail: 'erst 1 Training diesen Monat', cls: '' };
  const a = base[metric], b = cur[metric];
  const pct = a ? (b - a) / a * 100 : 0;
  return {
    text: `${pct > 0 ? '+' : pct < 0 ? '−' : '±'}${fmt(Math.abs(pct), 1)} %`,
    detail: `${fmt(a, 1)} → ${fmt(b, 1)} ${METRICS[metric].unit}`,
    cls: pct > 0 ? 'up' : pct < 0 ? 'down' : '',
  };
}

function viewStats() {
  const ms = monthStartISO();
  const month = S.sessions.filter(s => s.date >= ms);
  let h = `<h1>Statistik</h1><div class="tiles">
    <div class="tile"><span>Gesamt</span><b>${S.sessions.length}</b><span>Trainings</span></div>
    <div class="tile"><span>Diesen Monat</span><b>${month.length}</b><span>Trainings</span></div>
    <div class="tile"><span>Volumen</span><b>${fmt(month.reduce((v, s) => v + sessVol(s), 0) / 1000, 1)}</b><span>t im Monat</span></div>
  </div><h2>Letzte 4 Wochen</h2><div class="card">${calendar(S.sessions)}</div>`;
  const names = exercisesWithHistory();
  if (!names.length) return h + `<div class="card muted">Noch keine Daten. Nach deinem ersten Training siehst du hier deinen Fortschritt pro Übung.</div>`;
  if (!ui.statEx || !names.some(n => exKey(n.name) === exKey(ui.statEx))) ui.statEx = names[0].name;

  h += `<h2>Fortschritt pro Übung</h2><div class="chips">${names.map(n =>
    `<button class="chip${exKey(n.name) === exKey(ui.statEx) ? ' on' : ''}" data-action="stat-ex" data-name="${esc(n.name)}">${esc(n.name)}</button>`).join('')}</div>`;

  const hist = exerciseHistory(ui.statEx);
  const bodyweight = hist.every(x => x.maxKg === 0);
  const avail = bodyweight ? ['maxReps', 'sumReps'] : ['e1rm', 'maxKg', 'vol'];
  const metric = avail.includes(ui.metric) ? ui.metric : avail[0];
  const M = METRICS[metric];

  h += `<div class="card"><div class="seg">${avail.map(k =>
    `<button class="${k === metric ? 'on' : ''}" data-action="metric" data-m="${k}">${METRICS[k].label}</button>`).join('')}</div>
    ${lineChart([{ pts: hist.map(x => ({ x: x.s.start, y: x[metric] })), cls: 'line-main', dots: true, area: true }], { label: `${ui.statEx}: ${M.label}` })}
    <p class="explain">${M.info}</p></div>`;

  const rank = bodyweight ? 'maxReps' : 'e1rm';
  const best = hist.reduce((b, x) => !b || x[rank] > b[rank] ? x : b, null);
  const cmp = compareSinceMonthStart(hist, metric);
  h += `<div class="tiles two">
    <div class="tile"><span>Bester Satz</span><b>${fmtSet(best.best)}</b><span>${fmtDate(best.s.date, false)}</span></div>
    <div class="tile"><span>Seit Monatsanfang</span><b class="${cmp.cls}">${cmp.text}</b><span>${cmp.detail}</span></div>
  </div>`;

  h += `<h2>Verlauf ${esc(ui.statEx)}</h2><div class="list">${[...hist].reverse().slice(0, 20).map(x => `<button class="row-link" data-action="open-session" data-id="${x.s.id}"><div>
      <h3>${fmtDate(x.s.date)}</h3>
      <div class="muted small">${x.s.free ? `${esc(x.s.planName)}: ${x.sets.length} × ${fmtSet(x.sets[0])}` : x.sets.map(fmtSet).join(' · ')}</div></div><span class="chev">${ico('chev')}</span></button>`).join('')}</div>`;
  return h;
}

// ---------- Körpergewicht & Körperanalyse ----------
// Zusatzwerte einer Körperanalyse-Waage (alle optional). Fett- und Magermasse werden aus Gewicht und Körperfett berechnet.
const BODY = {
  kg:     { l: 'Gewicht', u: 'kg', d: 1, min: 25, max: 350 },
  fat:    { l: 'Körperfett', u: '%', d: 1, min: 3, max: 60, good: -1 },
  muscle: { l: 'Muskelmasse', u: 'kg', d: 1, min: 10, max: 120, good: 1 },
  water:  { l: 'Körperwasser', u: '%', d: 1, min: 30, max: 80, good: 1 },
  visc:   { l: 'Viszeralfett', u: '', d: 0, min: 1, max: 59, good: -1, hint: 'Stufe 1–12 ist gesund' },
  bone:   { l: 'Knochenmasse', u: 'kg', d: 1, min: 0.5, max: 8 },
};
const DERIVED = {
  fatkg: { l: 'Fettmasse', u: 'kg', d: 1, good: -1, f: w => w.fat != null ? w.kg * w.fat / 100 : null },
  lbm:   { l: 'Magermasse', u: 'kg', d: 1, good: 1, f: w => w.fat != null ? w.kg * (1 - w.fat / 100) : null },
};
const bodyVal = (w, k) => DERIVED[k] ? DERIVED[k].f(w) : w[k] ?? null;
const bodyDef = k => BODY[k] || DERIVED[k];
const fmtBody = (k, v) => `${fmt(v, bodyDef(k).d)}${bodyDef(k).u ? (bodyDef(k).u === '%' ? ' %' : ' ' + bodyDef(k).u) : ''}`;
function deltaBody(k, d) {
  const def = bodyDef(k), sign = d > 0 ? '+' : d < 0 ? '−' : '±';
  const cls = !def.good || Math.abs(d) < 0.05 ? '' : (d * def.good > 0 ? 'up' : 'down');
  return `<span class="${cls}">${sign}${fmt(Math.abs(d), def.d)}${def.u === '%' ? ' %-Pkt.' : def.u ? ' ' + def.u : ''}</span>`;
}

const bodyExtra = Object.entries(BODY).filter(([k]) => k !== 'kg');
function weightSheet() {
  const W = weightsAsc(), last = W.at(-1), today = isoDate(new Date());
  const comp = [...W].reverse().find(w => bodyExtra.some(([k]) => w[k] != null));
  openModal(`<h2 style="margin-top:0">Messung eintragen</h2>
    <label class="lbl">Gewicht<span class="in-unit big"><input id="w-kg" inputmode="decimal" placeholder="${last ? fmt(last.kg) : 'z. B. 80,5'}"><em>kg</em></span></label>
    <label class="lbl">Datum<input id="w-date" type="date" value="${today}" max="${today}"></label>
    <details class="body-more"${ui.bodyOpen ?? comp ? ' open' : ''}><summary>Werte der Körperanalyse-Waage</summary>
      <div class="body-grid">${bodyExtra.map(([k, def]) => `<label>${def.l}<span class="in-unit"><input id="w-${k}" inputmode="decimal" placeholder="${comp?.[k] != null ? fmt(comp[k], def.d) : '–'}"><em>${def.u}</em></span></label>`).join('')}</div>
      <p class="explain">Alle Felder sind freiwillig. Miss am besten immer gleich: morgens, nüchtern und barfuß.</p>
    </details>
    <button class="btn primary block mt" data-action="add-weight">Speichern</button>
    <button class="btn ghost block mt8" data-action="close-modal">Abbrechen</button>`);
}

function viewWeight() {
  const W = weightsAsc();
  let h = `<div class="head-row page-head"><h1>Körper</h1><button class="btn primary sm" data-action="weight-open">${ico('plus')} Messung</button></div>`;
  if (!W.length) return h + `<div class="card"><h3>Noch keine Messung</h3><p class="muted small" style="margin:6px 0 0">Trag dein Gewicht regelmäßig ein, am besten morgens nüchtern. Dann siehst du hier deinen Verlauf.</p></div>`;

  const keys = ['kg', ...['fat', 'muscle', 'fatkg', 'lbm', 'water', 'visc', 'bone'].filter(k => W.some(w => bodyVal(w, k) != null))];
  const series = k => W.filter(w => bodyVal(w, k) != null);
  const ms = monthStartISO();

  // Diagramm für den gewählten Wert
  const key = keys.includes(ui.bodyKey) ? ui.bodyKey : 'kg', def = bodyDef(key);
  const ranges = [[30, '1 Monat'], [90, '3 Monate'], [365, '1 Jahr'], [0, 'Alles']];
  const cutoff = ui.wRange ? isoDate(new Date(Date.now() - ui.wRange * DAY)) : '';
  const ser = series(key), vis = ser.filter(w => w.date >= cutoff);
  const pts = vis.map(w => ({ x: parseISO(w.date).getTime(), y: bodyVal(w, key) }));
  const avg = vis.map(w => {
    const from = isoDate(new Date(parseISO(w.date).getTime() - 6 * DAY));
    const win = ser.filter(x => x.date >= from && x.date <= w.date);
    return { x: parseISO(w.date).getTime(), y: win.reduce((s, x) => s + bodyVal(x, key), 0) / win.length };
  });
  const notes = {
    kg: 'Das Gewicht schwankt täglich um 1–2 kg (Wasser, Essen). Achte vor allem auf den Schnitt.',
    fat: 'Beim Muskelaufbau ist gut: Gewicht steigt langsam, Körperfett bleibt etwa gleich. Steigt der Anteil deutlich, ist der Überschuss zu groß.',
    muscle: 'Muskelmasse von Waagen ist eine Schätzung über den Strom durch den Körper – sie schwankt mit dem Wasserhaushalt. Wichtig ist der Trend.',
    fatkg: 'Fettmasse = Gewicht × Körperfett. So siehst du, ob zugenommenes Gewicht eher Fett oder eher Magermasse ist.',
    lbm: 'Magermasse = alles außer Fett: Muskeln, Wasser, Knochen, Organe. Steigt sie, baust du auf.',
    water: 'Wenig getrunken, viel Salz oder Sport am Vortag verändern den Wert – auch Fett- und Muskelwerte hängen davon ab.',
    visc: 'Bauchfett um die Organe. Werte bis etwa 12 gelten als gesund.',
    bone: 'Ändert sich kaum – kleine Schwankungen sind Messungenauigkeit.',
  };
  const cur = ser.at(-1), curV = bodyVal(cur, key);
  const mBase = ser.filter(w => w.date < ms).at(-1) || ser.find(w => w.date >= ms);
  h += `<div class="card"><div class="bd-head"><div><span class="muted small">${def.l} · ${fmtDate(cur.date)}</span>
      <div class="bd-num">${fmt(curV, def.d)}<small>${def.u}</small></div></div>
      ${ser.length > 1 ? `<div class="bd-delta"><div>${deltaBody(key, curV - bodyVal(ser[0], key))}<small>seit Start</small></div>${mBase && mBase !== cur ? `<div>${deltaBody(key, curV - bodyVal(mBase, key))}<small>diesen Monat</small></div>` : ''}</div>` : ''}</div>
    <div class="seg">${ranges.map(([d, l]) =>
    `<button class="${ui.wRange === d ? 'on' : ''}" data-action="wrange" data-d="${d}">${l}</button>`).join('')}</div>
    ${lineChart([{ pts, cls: 'line-soft', dots: true }, { pts: avg, cls: 'line-main' }], { empty: 'Keine Einträge in diesem Zeitraum', label: def.l + '-Verlauf' })}
    <div class="legend"><span><i></i>7-Tage-Schnitt</span><span><i class="soft"></i>Messwerte</span></div>
    <p class="explain">${notes[key]}</p></div>`;

  if (keys.length > 1) h += `<h2>Alle Werte</h2><div class="list">${keys.map(k => {
    const s = series(k), v = bodyVal(s.at(-1), k);
    return `<button class="row-link${k === key ? ' on' : ''}" data-action="body-key" data-k="${k}"><div><h3>${bodyDef(k).l}</h3></div>
      <span class="bd-row">${s.length > 1 ? `<small>${deltaBody(k, v - bodyVal(s[0], k))}</small>` : ''}<b>${fmtBody(k, v)}</b></span></button>`;
  }).join('')}</div>`;

  // Bilanz: Wie setzt sich die Veränderung zusammen?
  const comp = W.filter(w => w.fat != null);
  if (comp.length > 1) {
    const f0 = comp[0], f1 = comp.at(-1);
    const dKg = f1.kg - f0.kg, dFat = bodyVal(f1, 'fatkg') - bodyVal(f0, 'fatkg'), dLbm = dKg - dFat;
    h += `<div class="card"><div class="cyc-head" style="margin-bottom:10px"><b>Bilanz</b><span class="muted small">seit ${fmtDate(f0.date, false).slice(0, 6)}</span></div>
      <div class="comp"><div><b>${deltaKg(dKg)}</b><span>Gewicht</span></div><div>${deltaBody('lbm', dLbm)}<span>Magermasse</span></div><div>${deltaBody('fatkg', dFat)}<span>Fett</span></div></div>
      <p class="explain">${dKg > 0.5 ? (dLbm >= dFat ? 'Der größere Teil deiner Zunahme ist Magermasse – so soll Aufbau aussehen.' : 'Ein großer Teil der Zunahme ist Fett. Wenn das so bleibt, den Kalorienüberschuss etwas senken.') : dKg < -0.5 ? (dFat <= dLbm ? 'Du verlierst vor allem Fett – gut so.' : 'Du verlierst auch Magermasse: genug Eiweiß essen und schwer trainieren.') : 'Dein Gewicht ist stabil.'}</p></div>`;
  }

  h += `<h2>Einträge</h2><div class="card">${[...W].reverse().slice(0, ui.wAll ? undefined : 7).map(w => {
    const more = bodyExtra.filter(([k]) => w[k] != null).map(([k]) => `${({ fat: 'Fett', muscle: 'Muskeln', water: 'Wasser', visc: 'Viszeral', bone: 'Knochen' })[k]} ${fmtBody(k, w[k])}`).join(' · ');
    return `<div class="w-row"><span>${fmtDate(w.date)}${more ? `<small class="muted w-more">${more}</small>` : ''}</span><b>${fmt(w.kg)} kg</b>
      <button class="icon-btn" data-action="del-weight" data-date="${w.date}" aria-label="Eintrag löschen">✕</button></div>`; }).join('')}
    ${W.length > 7 && !ui.wAll ? `<button class="btn ghost block mt8" data-action="w-all">Alle ${W.length} Einträge zeigen</button>` : ''}</div>`;
  return h;
}

// ---------- Mehr / Einstellungen ----------
function viewMore() {
  let h = `<h1>Mehr</h1><h2>Trainingspläne</h2>`;
  if (S.plans.length) h += `<div class="list">${S.plans.map(p => `<button class="row-link" data-action="edit-plan" data-id="${p.id}">
    <span class="row-ico">${ico('dumbbell')}</span><div><h3>${esc(p.name)}</h3><div class="muted small one-line">${p.exercises.map(e => esc(e.name)).join(', ') || 'keine Übungen'}</div></div>
    <span class="chev">${ico('chev')}</span></button>`).join('')}</div>`;
  h += `<button class="btn ghost block" data-action="new-plan">+ Neuer Plan</button>`;

  if (cyclePlans().length) {
    h += `<h2>Trainingszyklus</h2><div class="card">
      <p class="small muted">Aktuell: <b style="color:var(--text)">${weekLabel(S.cycle.week)}</b> · Zyklus ${S.cycle.round}. Die Woche schaltet automatisch weiter, sobald alle ${cyclePlans().length} Einheiten erledigt sind.</p>
      <div class="seg">${CYCLE_WEEKS.map((n, i) => `<button class="${i === S.cycle.week ? 'on' : ''}" data-action="set-week" data-w="${i}">W${i + 1}</button>`).join('')}</div>
      <p class="explain">${CYCLE_WEEKS.map((n, i) => `W${i + 1} ${n}`).join(' · ')}</p></div>`;
  }

  const pctNames = pctExerciseNames();
  if (pctNames.length) {
    h += `<h2>Maximalkraft (1RM)</h2><div class="card">
      <p class="small muted">Daraus berechnet die App die Zielgewichte der Grundübungen. Ohne Eintrag schätzt sie den Wert aus deinen Trainings.</p>`;
    pctNames.forEach(n => {
      const k = exKey(n), est = estimatedMax(n);
      h += `<div class="max-row"><div class="max-name">${esc(n)}${est ? `<span class="muted small">geschätzt: ${fmt(est, 1)} kg${S.maxes[k] !== est ? ` · <button class="link" data-action="use-est" data-k="${esc(k)}" data-v="${est}">übernehmen</button>` : ''}</span>` : ''}</div>
        <input inputmode="decimal" data-max="${esc(k)}" value="${S.maxes[k] ? kgStr(S.maxes[k]) : ''}" placeholder="kg" aria-label="Maximalkraft ${esc(n)}"></div>`;
    });
    h += `</div><div class="card"><h3>1RM-Rechner</h3>
      <p class="small muted">Gewicht und Wiederholungen eines schweren Satzes (max. 10 Wdh.) eingeben:</p>
      <div class="pe-row"><label>Gewicht kg<input id="calc-kg" inputmode="decimal"></label><label>Wdh.<input id="calc-reps" inputmode="numeric"></label><label>1RM<input id="calc-out" readonly tabindex="-1"></label></div></div>`;
  }

  const rests = [[0, 'Aus'], [60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']];
  h += `<h2>Pause-Timer nach jedem Satz</h2><div class="seg">${rests.map(([v, l]) =>
    `<button class="${S.settings.rest === v ? 'on' : ''}" data-action="set-rest" data-v="${v}">${l}</button>`).join('')}</div>`;

  h += `<h2>Dein Name</h2><div class="card"><input data-set="name" value="${esc(S.settings.name)}" placeholder="Vorname" autocomplete="off" aria-label="Dein Name"><p class="explain">Steht in der Begrüßung auf der Startseite.</p></div>`;

  if (typeof viewSync === 'function') h += viewSync();
  h += `<h2>Sicherung als Datei</h2><div class="card">
    <p class="muted small">Deine Daten liegen auf diesem Gerät. Zusätzlich zur Cloud-Sicherung kannst du sie als Datei exportieren, z. B. über „In Dateien sichern“ in iCloud Drive.</p>
    <button class="btn block" data-action="export">Sicherung exportieren</button>
    <button class="btn ghost block mt8" data-action="import">Sicherung importieren</button>
    <input type="file" id="import-file" accept=".json,application/json" hidden></div>`;

  h += `<h2>Auf dem iPhone installieren</h2><div class="card small muted">
    <ol><li>Diese Seite in <b>Safari</b> öffnen</li><li>Auf das Teilen-Symbol tippen</li><li>„Zum Home-Bildschirm“ wählen</li></ol>
    Öffne die App danach immer über das Icon: Safari und die Home-Bildschirm-App haben getrennte Speicher.</div>`;

  h += `<button class="btn danger block mt" data-action="reset">Alle Daten löschen</button>
    <p class="muted small center mt">Gym Tracker · Version 1.0</p>`;
  return h;
}

function viewPlanEdit(id) {
  const p = S.plans.find(x => x.id === id);
  if (!p) { ui.sub = null; return view(); }
  let h = backBtn() + `<h1>Plan bearbeiten</h1>
    <label class="lbl">Name des Plans</label><input data-plan-field="name" value="${esc(p.name)}" placeholder="z. B. Oberkörper">
    <h2>Übungen</h2>`;
  p.exercises.forEach((e, i) => {
    h += `<div class="card">
      <input data-pex="${i}" data-f="name" value="${esc(e.name)}" placeholder="Name der Übung" list="exnames" aria-label="Übung">
      ${Array.isArray(e.weeks) ? `<div class="wk-grid">
        <span></span>${e.weeks.map((t, w) => `<span class="wk-h${w === S.cycle.week ? ' now' : ''}">W${w + 1}</span>`).join('')}
        <span class="wk-l">Sätze</span>${e.weeks.map((t, w) => `<input inputmode="numeric" data-pex="${i}" data-w="${w}" data-f="sets" value="${t.sets ?? ''}">`).join('')}
        <span class="wk-l">Wdh.</span>${e.weeks.map((t, w) => `<input inputmode="numeric" data-pex="${i}" data-w="${w}" data-f="reps" value="${t.reps ?? ''}">`).join('')}
        <span class="wk-l">Ziel</span>${e.weeks.map((t, w) => `<input data-pex="${i}" data-w="${w}" data-f="target" value="${fmtTarget(t)}">`).join('')}
      </div>` : `<div class="pe-row">
        <label>Sätze<input inputmode="numeric" data-pex="${i}" data-f="sets" value="${e.sets ?? ''}"></label>
        <label>Wdh. von<input inputmode="numeric" data-pex="${i}" data-f="min" value="${e.min ?? ''}"></label>
        <label>bis<input inputmode="numeric" data-pex="${i}" data-f="max" value="${e.max ?? ''}"></label>
      </div>`}
      <div class="pe-actions">
        <button class="btn ghost sm" data-action="pex-move" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="nach oben">↑</button>
        <button class="btn ghost sm" data-action="pex-move" data-i="${i}" data-d="1" ${i === p.exercises.length - 1 ? 'disabled' : ''} aria-label="nach unten">↓</button>
        <button class="btn danger sm" data-action="pex-del" data-i="${i}">Entfernen</button>
      </div></div>`;
  });
  h += `<datalist id="exnames">${allExerciseNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <button class="btn ghost block" data-action="pex-add">+ Übung hinzufügen</button>
    <p class="explain">Tipp: Gleich benannte Übungen werden in der Statistik zusammengefasst – auch über verschiedene Pläne hinweg.${isCycle(p) ? ' „Ziel“ ist entweder ein Prozentwert vom Maximalkraftwert (z. B. 71%) oder eine RIR-Angabe (z. B. RIR 2).' : ''}</p>
    <button class="btn danger block mt" data-action="plan-del">Plan löschen</button>`;
  return h;
}

function cleanPlans() {
  S.plans.forEach(p => {
    p.name = p.name.trim() || 'Ohne Namen';
    p.exercises = p.exercises.filter(e => e.name.trim());
    p.exercises.forEach(e => {
      e.name = e.name.trim();
      if (Array.isArray(e.weeks)) {
        e.weeks.forEach(t => { t.sets = Math.min(10, Math.max(1, t.sets || 3)); t.reps = t.reps || 8; if (!t.pct && t.rir == null) t.rir = 2; });
        return;
      }
      e.sets = Math.min(10, Math.max(1, e.sets || 3));
      if (e.min && e.max && e.min > e.max) [e.min, e.max] = [e.max, e.min];
    });
  });
}

// ---------- Sicherung ----------
async function exportData() {
  save();
  const name = `gym-sicherung-${isoDate(new Date())}.json`;
  const file = new File([JSON.stringify({ app: 'gymtracker', exported: new Date().toISOString(), ...S })], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function importData(file) {
  try {
    const d = JSON.parse(await file.text());
    if (!Array.isArray(d.plans) || !Array.isArray(d.sessions)) throw new Error();
    if (!confirm(`Sicherung mit ${d.sessions.length} Trainings und ${(d.weights || []).length} Gewichtseinträgen laden? Die aktuellen Daten werden ersetzt.`)) return;
    S = normalize(d); save(); ui.statEx = null; go('train'); toast('Sicherung geladen');
  } catch { toast('Datei konnte nicht gelesen werden'); }
}

// ---------- Modal & Toast ----------
function openModal(html) {
  $('#modal').innerHTML = `<div class="backdrop" data-action="close-modal"></div><div class="sheet">${html}</div>`;
  $('#modal').classList.add('open');
}
function closeModal() { if (typeof stopScanner === 'function') stopScanner(); $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; }
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- Ereignisse ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b || b.disabled) return;
  const d = b.dataset, i = +d.i, j = +d.j;
  const plan = ui.sub?.type === 'plan' ? S.plans.find(p => p.id === ui.sub.id) : null;

  switch (d.action) {
    case 'tab':
      if (ui.sub?.type === 'plan') { cleanPlans(); save(); }
      go(d.tab); break;
    case 'back':
      if (ui.sub?.type === 'plan') { cleanPlans(); save(); }
      ui.sub = null; render(); window.scrollTo(0, 0); break;
    case 'start': startWorkout(d.id); break;
    case 'open-session': go(ui.tab, { type: 'session', id: d.id }); break;
    case 'del-session':
      if (confirm('Dieses Training wirklich löschen?')) { S.sessions = S.sessions.filter(s => s.id !== d.id); save(); ui.sub = null; render(); toast('Training gelöscht'); }
      break;

    // Training
    case 'toggle-set': toggleSet(i, j); break;
    case 'add-set': {
      const e2 = S.active.exercises[i];
      e2.sets.push({ kg: '', reps: '', done: false }); save(); render(); break;
    }
    case 'del-set': {
      const e2 = S.active.exercises[i];
      if (e2.sets.length > 1) { e2.sets.pop(); save(); render(); }
      break;
    }
    case 'ex-del':
      if (confirm(`„${S.active.exercises[i].name}“ aus diesem Training entfernen?`)) { S.active.exercises.splice(i, 1); save(); render(); }
      break;
    case 'add-ex':
      openModal(`<h2 style="margin-top:0">Übung hinzufügen</h2>
        <input id="new-ex" list="exnames2" placeholder="z. B. Dips" autocomplete="off">
        <datalist id="exnames2">${allExerciseNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <button class="btn primary block mt8" data-action="add-ex-ok">Hinzufügen</button>`);
      setTimeout(() => $('#new-ex')?.focus(), 50);
      break;
    case 'add-ex-ok': {
      const name = $('#new-ex').value.trim();
      if (!name) { toast('Bitte einen Namen eingeben'); return; }
      S.active.exercises.push(mkActiveEx({ name, sets: 3, min: 8, max: 12 })); save(); closeModal(); render();
      window.scrollTo(0, document.body.scrollHeight);
      break;
    }
    case 'finish': finishWorkout(); break;
    case 'cancel-workout':
      if (confirm('Training abbrechen? Die Eingaben dieses Trainings gehen verloren.')) { S.active = null; ui.rest = null; save(); go('train'); }
      break;
    case 'rest-add':
      if (ui.rest) { ui.rest.end = Math.max(Date.now(), ui.rest.end) + +d.v * 1000; ui.rest.total = Math.max(1000, ui.rest.total + +d.v * 1000); ui.rest.done = false; renderRest(); }
      break;
    case 'rest-stop': ui.rest = null; renderRest(); break;

    // Statistik & Gewicht
    case 'stat-ex': ui.statEx = d.name; render(); break;
    case 'metric': ui.metric = d.m; render(); break;
    case 'wrange': ui.wRange = +d.d; render(); break;
    case 'body-key': ui.bodyKey = d.k; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'weight-open': weightSheet(); break;
    case 'w-all': ui.wAll = true; render(); break;
    case 'add-weight': {
      const kg = num($('#w-kg').value);
      const date = $('#w-date').value || isoDate(new Date());
      if (!kg || kg < 25 || kg > 350) { toast('Bitte ein gültiges Gewicht eingeben'); return; }
      const entry = { date, kg: Math.round(kg * 10) / 10 };
      for (const [k, def] of Object.entries(BODY)) {
        if (k === 'kg') continue;
        const v = num($('#w-' + k)?.value);
        if (v == null) continue;
        if (v < def.min || v > def.max) { toast(`${def.l}: bitte einen Wert zwischen ${def.min} und ${def.max} eingeben`); return; }
        entry[k] = Math.round(v * 10) / 10;
      }
      ui.bodyOpen = !!$('.body-more')?.open;
      S.weights = S.weights.filter(w => w.date !== date);
      S.weights.push(entry);
      save(); closeModal(); render(); toast('Messung gespeichert');
      break;
    }
    case 'del-weight':
      if (confirm(`Eintrag vom ${fmtDate(d.date)} löschen?`)) { S.weights = S.weights.filter(w => w.date !== d.date); save(); render(); }
      break;

    // Pläne & Einstellungen
    case 'edit-plan': go('more', { type: 'plan', id: d.id }); break;
    case 'new-plan': {
      const p = { id: uid(), name: 'Neuer Plan', exercises: [ex('', 3, 8, 12)] };
      S.plans.push(p); save(); go('more', { type: 'plan', id: p.id });
      break;
    }
    case 'set-week':
      if (+d.w !== S.cycle.week && confirm(`Zu ${weekLabel(+d.w)} wechseln? Der Fortschritt der aktuellen Woche wird zurückgesetzt.`)) {
        S.cycle.week = +d.w; S.cycle.done = []; save(); render();
      }
      break;
    case 'use-est': S.maxes[d.k] = +d.v; save(); render(); toast('Maximalkraftwert übernommen'); break;
    case 'pex-add': plan.exercises.push(isCycle(plan) ? cxR('', 10, [3, 4, 4, 5, 3]) : ex('', 3, 8, 12)); save(); render(); window.scrollTo(0, document.body.scrollHeight); break;
    case 'pex-del':
      if (!plan.exercises[i].name || confirm(`„${plan.exercises[i].name}“ aus dem Plan entfernen?`)) { plan.exercises.splice(i, 1); save(); render(); }
      break;
    case 'pex-move': {
      const k = i + +d.d;
      if (k >= 0 && k < plan.exercises.length) { [plan.exercises[i], plan.exercises[k]] = [plan.exercises[k], plan.exercises[i]]; save(); render(); }
      break;
    }
    case 'plan-del':
      if (confirm(`Plan „${plan.name}“ löschen? Bereits gespeicherte Trainings bleiben erhalten.`)) { S.plans = S.plans.filter(p => p !== plan); save(); go('more'); }
      break;
    case 'set-rest': S.settings.rest = +d.v; save(); render(); break;
    case 'export': exportData(); break;
    case 'import': $('#import-file').click(); break;
    case 'reset':
      if (confirm('Wirklich ALLE Daten löschen (Trainings, Gewicht, Pläne)? Das kann nicht rückgängig gemacht werden.') &&
          confirm('Letzte Rückfrage: Hast du eine Sicherung? Jetzt endgültig löschen?')) {
        S = defaultState(); save(); ui.rest = null; go('train'); toast('Alle Daten gelöscht');
      }
      break;
    case 'close-modal': closeModal(); break;
    default:
      if (d.action.startsWith('sync-') && typeof syncAction === 'function') syncAction(d.action, d);
      else if (/^(free|step)-/.test(d.action)) freeAction(d.action, d);
      else if (typeof foodAction === 'function') foodAction(d.action, d);
  }
});

document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.field && S.active) {
    const st = S.active.exercises[+d.i]?.sets[+d.j];
    if (st) { st[d.field] = t.value; saveSoon(); }
    return;
  }
  if (d.set === 'name') { S.settings.name = t.value.trim().slice(0, 20); saveSoon(); return; }
  if (d.max != null) {
    const v = num(t.value);
    if (v && v > 0) S.maxes[d.max] = v; else delete S.maxes[d.max];
    saveSoon(); return;
  }
  if (t.id === 'calc-kg' || t.id === 'calc-reps') {
    const kg = num($('#calc-kg').value), reps = num($('#calc-reps').value);
    $('#calc-out').value = kg && reps > 0 && reps <= 10 ? fmt(mround(e1rm(kg, Math.round(reps))), 1) + ' kg' : '';
    return;
  }
  const plan = ui.sub?.type === 'plan' ? S.plans.find(p => p.id === ui.sub.id) : null;
  if (!plan) return;
  if (d.planField === 'name') { plan.name = t.value; saveSoon(); }
  if (d.pex != null) {
    const e2 = plan.exercises[+d.pex];
    if (!e2) return;
    if (d.f === 'name') e2.name = t.value;
    else if (d.w != null) {
      const wk = e2.weeks[+d.w];
      if (d.f === 'target') {
        const v = t.value.trim().toLowerCase();
        if (v.includes('rir')) { const r = parseInt(v.replace(/\D/g, ''), 10); if (Number.isFinite(r)) { wk.rir = r; delete wk.pct; } }
        else { const p = num(v.replace('%', '')); if (p && p > 0) { wk.pct = p > 1 ? p / 100 : p; delete wk.rir; } }
      } else { const n = parseInt(t.value, 10); if (Number.isFinite(n) && n > 0) wk[d.f] = n; }
    }
    else { const n = parseInt(t.value, 10); e2[d.f] = Number.isFinite(n) && n > 0 ? n : null; }
    saveSoon();
  }
});

document.addEventListener('change', e => {
  if (e.target.id === 'import-file' && e.target.files[0]) importData(e.target.files[0]);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'new-ex') $('[data-action="add-ex-ok"]')?.click();
  if (e.target.id === 'w-kg') $('[data-action="add-weight"]')?.click();
  if (e.target.dataset.field === 'kg') $(`input[data-field="reps"][data-i="${e.target.dataset.i}"][data-j="${e.target.dataset.j}"]`)?.focus();
});

// ---------- Start ----------
// Erst rendern, wenn auch food.js und diary.js geladen sind
document.addEventListener('DOMContentLoaded', render);
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
