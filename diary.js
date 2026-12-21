'use strict';

/* ============================================================
   Ernährungstagebuch: Was wurde wirklich gegessen?
   Plan-Mahlzeiten abhaken, Essen suchen (eigene Liste + Open Food Facts),
   Barcode scannen oder frei eintragen.
   ============================================================ */

// Typische Portionen (Schätzwerte): [Emoji, Name, Portion, kcal, Eiweiß, Kohlenhydrate, Fett, Suchwörter]
const FOOD_DB = [
  ['🫓', 'Langos mit Knoblauch & Schmand', '1 Stück', 620, 12, 62, 36, 'weihnachtsmarkt langosch langos'],
  ['🫓', 'Langos mit Käse & Schmand', '1 Stück', 750, 22, 62, 45, 'weihnachtsmarkt langosch langos'],
  ['🌭', 'Bratwurst im Brötchen', '1 Stück', 480, 18, 35, 30, 'weihnachtsmarkt grillwurst rostbratwurst'],
  ['🌭', 'Currywurst mit Pommes', '1 Portion', 850, 25, 80, 47, 'imbiss fritten'],
  ['🌭', 'Currywurst (ohne Pommes)', '1 Portion', 420, 15, 20, 31, 'imbiss'],
  ['🥞', 'Crêpe mit Nutella', '1 Stück', 480, 8, 62, 22, 'weihnachtsmarkt crepe nutella schoko'],
  ['🥞', 'Crêpe mit Zucker & Zimt', '1 Stück', 300, 7, 45, 9, 'weihnachtsmarkt crepe'],
  ['🍷', 'Glühwein', '1 Becher (200 ml)', 200, 0, 25, 0, 'weihnachtsmarkt alkohol punsch'],
  ['🥜', 'Gebrannte Mandeln', '100-g-Tüte', 510, 15, 45, 30, 'weihnachtsmarkt nüsse'],
  ['🥔', 'Reibekuchen mit Apfelmus', '3 Stück', 520, 7, 55, 30, 'weihnachtsmarkt kartoffelpuffer reibeplätzchen'],
  ['🍕', 'Flammkuchen', '1 Stück', 750, 24, 70, 40, 'weihnachtsmarkt'],
  ['🍝', 'Schupfnudeln mit Sauerkraut', '1 Portion', 620, 18, 70, 28, 'weihnachtsmarkt'],
  ['🍄', 'Champignons mit Knoblauchsoße', '1 Schale', 380, 7, 12, 34, 'weihnachtsmarkt pilze'],
  ['🧇', 'Waffel mit Puderzucker', '1 Stück', 330, 6, 40, 16, 'weihnachtsmarkt'],
  ['🍓', 'Schokofrüchte', '1 Spieß', 250, 3, 35, 11, 'weihnachtsmarkt'],
  ['🥙', 'Döner Kebab', '1 Stück', 700, 35, 70, 30, 'imbiss doener'],
  ['🌯', 'Dürüm', '1 Stück', 800, 40, 75, 37, 'imbiss durum yufka'],
  ['🍕', 'Pizza Margherita', 'ganze Pizza', 850, 35, 110, 30, 'italiener'],
  ['🍕', 'Pizza Salami', 'ganze Pizza', 1000, 42, 110, 44, 'italiener'],
  ['🍔', 'Burger (Restaurant)', '1 Stück', 750, 38, 50, 42, 'hamburger'],
  ['🍔', 'Cheeseburger (Fast Food)', '1 Stück', 300, 16, 32, 12, 'mcdonalds burger king'],
  ['🍟', 'Pommes', 'mittlere Portion', 340, 4, 42, 17, 'fritten imbiss'],
  ['🍗', 'Chicken Nuggets', '9 Stück', 420, 24, 26, 24, 'mcdonalds fast food'],
  ['🥩', 'Schnitzel mit Pommes', '1 Portion', 1050, 40, 85, 60, 'restaurant'],
  ['🍝', 'Spaghetti Bolognese', '1 Teller', 700, 32, 85, 24, 'nudeln pasta'],
  ['🍣', 'Sushi', '8 Stück', 350, 14, 60, 5, 'asiatisch'],
  ['🥗', 'Caesar Salad mit Hähnchen', '1 Schale', 450, 35, 15, 28, 'salat'],
  ['🥖', 'Brötchen', '1 Stück', 140, 5, 28, 1, 'bäcker semmel'],
  ['🥐', 'Croissant', '1 Stück', 230, 5, 25, 12, 'bäcker'],
  ['🥨', 'Laugenbrezel', '1 Stück', 220, 6, 44, 2, 'bäcker brezel breze'],
  ['🥨', 'Butterbrezel', '1 Stück', 330, 7, 45, 13, 'bäcker'],
  ['🥪', 'Belegtes Brötchen (Käse)', '1 Stück', 330, 15, 30, 16, 'bäcker'],
  ['🍰', 'Kuchen', '1 Stück', 350, 5, 45, 16, 'torte bäcker'],
  ['🍩', 'Berliner', '1 Stück', 300, 5, 40, 13, 'krapfen pfannkuchen bäcker'],
  ['🌭', 'Cabanossi', '1 Stange (≈ 75 g)', 330, 18, 1, 28, 'wurst snack'],
  ['🥓', 'Salami', '50 g', 190, 10, 0.5, 17, 'wurst aufschnitt'],
  ['🍫', 'Schokoriegel', '1 Riegel (50 g)', 245, 4.5, 30, 12, 'snickers mars twix süßes'],
  ['🍫', 'Schokolade', '½ Tafel (50 g)', 270, 3.5, 28, 16, 'süßes'],
  ['🥔', 'Chips', '½ Tüte (85 g)', 455, 5, 45, 28, 'snack'],
  ['🐻', 'Gummibärchen', '100 g', 340, 7, 77, 0.5, 'haribo süßes'],
  ['🍦', 'Eis', '1 Kugel', 120, 2, 16, 5, 'eisdiele'],
  ['💪', 'Proteinriegel', '1 Riegel (60 g)', 210, 20, 15, 8, 'protein riegel'],
  ['💪', 'Proteinshake (Whey mit Wasser)', '1 Shake (30 g Pulver)', 120, 24, 3, 2, 'protein whey'],
  ['🥜', 'Nüsse gemischt', 'Handvoll (30 g)', 185, 5, 4, 16, 'studentenfutter'],
  ['🍺', 'Bier', '0,5 l', 210, 2, 16, 0, 'alkohol pils'],
  ['🥤', 'Cola', '0,33 l', 140, 0, 35, 0, 'softdrink limo'],
  ['🧃', 'Apfelschorle', '0,5 l', 120, 0, 28, 0, 'saft'],
  ['☕', 'Latte Macchiato', '1 Glas', 140, 7, 11, 7, 'kaffee'],
  ['☕', 'Cappuccino', '1 Tasse', 90, 5, 7, 4.5, 'kaffee'],
  ['⚡', 'Energy Drink', '0,25 l', 115, 0, 28, 0, 'red bull monster'],
  ['🍷', 'Wein', '0,2 l', 160, 0, 5, 0, 'alkohol'],
  ['🍖', 'Frikadelle', '1 Stück', 250, 15, 8, 18, 'bulette fleischpflanzerl'],
  ['🍞', 'Käsebrot', '1 Scheibe', 250, 11, 20, 13, 'brot'],
  ['🍳', 'Spiegelei', '1 Stück', 100, 7, 0.4, 8, 'ei'],
  ['🍌', 'Banane', '1 Stück', 105, 1.3, 24, 0.4, 'obst'],
  ['🍎', 'Apfel', '1 Stück', 80, 0.4, 18, 0.3, 'obst'],
].map(([emoji, name, unit, k, p, c, f, tags]) => ({ emoji, name, unitLabel: unit, mode: 'portion', per: { k, p, c, f }, tags, src: 'db' }));

ui.logDate = null;
let pending = null;   // Lebensmittel, dessen Menge gerade gewählt wird
let results = [];     // aktuelle Suchtreffer
let scanner = null;

const logDate = () => ui.logDate || isoDate(new Date());
const dayLog = date => (F().log[date] ||= []);
const planDay = date => F().plan?.days.find(d => d.date === date) || null;
const addM = (a, b, f = 1) => { a.k += b.k * f; a.p += b.p * f; a.c += b.c * f; a.f += b.f * f; return a; };

function dayTotals(date) {
  const t = { k: 0, p: 0, c: 0, f: 0 };
  planDay(date)?.meals.forEach(m => { if (m.eaten) addM(t, recipeMacros(R(m.id), m.f)); });
  (F().log[date] || []).forEach(e => addM(t, e));
  return t;
}

// ---------- Ring-Diagramm ----------
function ring(value, max, size = 180, stroke = 14, inner = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  const over = max && value > max;
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg${over ? ' over' : ''}" stroke-width="${stroke}"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>
    <div class="ring-in">${inner}</div></div>`;
}

// ---------- Ansicht „Heute“ ----------
function viewToday(T) {
  const date = logDate(), today = isoDate(new Date());
  const t = dayTotals(date);
  const shift = n => { const d = parseISO(date); d.setDate(d.getDate() + n); return isoDate(d); };
  const label = date === today ? 'Heute' : fmtDate(date);
  let h = `<div class="day-nav"><button class="icon-btn" data-action="diary-day" data-d="${shift(-1)}" aria-label="Vortag">${ico('chevL')}</button>
    <b>${label}${date === today ? `<span class="muted small"> · ${fmtDate(date)}</span>` : ''}</b>
    <button class="icon-btn" data-action="diary-day" data-d="${shift(1)}" ${date >= today ? 'disabled' : ''} aria-label="Nächster Tag">${ico('chev')}</button></div>`;

  const left = T ? T.kcal - t.k : null;
  h += `<div class="card today-card">
    ${ring(t.k, T?.kcal || 1, 172, 15, T
      ? `<b class="ring-num">${fmt(Math.abs(left), 0)}</b><span>${left >= 0 ? 'kcal übrig' : 'kcal drüber'}</span>`
      : `<b class="ring-num">${fmt(t.k, 0)}</b><span>kcal</span>`)}
    <div class="today-side">
      <div><span class="muted small">Gegessen</span><b>${fmt(t.k, 0)}</b></div>
      <div><span class="muted small">Ziel</span><b>${T ? fmt(T.kcal, 0) : '–'}</b></div>
    </div>
    ${T ? `<div class="macro3">
      ${[['Eiweiß', t.p, T.p, 'mp'], ['Kohlenh.', t.c, T.c, 'mc'], ['Fett', t.f, T.f, 'mf']].map(([l, v, m, c]) => `<div>
        <span class="muted small">${l}</span><b>${fmt(v, 0)}<small> / ${m} g</small></b>
        <div class="progress"><div class="${c}" style="width:${Math.min(100, v / m * 100)}%"></div></div></div>`).join('')}
    </div>` : `<p class="explain">Unter „Bedarf“ dein Ziel berechnen, dann siehst du hier, wie viel noch fehlt.</p>`}
  </div>
  <div class="add-row">
    <button class="add-btn" data-action="diary-search"><span>${ico('search')}</span>Suchen</button>
    <button class="add-btn" data-action="diary-scan"><span>${ico('barcode')}</span>Barcode</button>
    <button class="add-btn" data-action="diary-manual"><span>${ico('edit')}</span>Eigener</button>
  </div>`;

  const pd = planDay(date);
  if (pd) {
    h += `<h2>Aus deinem Plan</h2><div class="card">`;
    const di = F().plan.days.indexOf(pd);
    pd.meals.forEach((m, mi) => {
      const r = R(m.id), x = recipeMacros(r, m.f);
      h += `<div class="meal">
        <button class="chk${m.eaten ? ' on' : ''}" data-action="diary-eat" data-d="${di}" data-m="${mi}" aria-label="gegessen">${m.eaten ? '✓' : ''}</button>
        ${cover(r, 'thumb')}
        <button class="meal-main" data-action="food-recipe" data-id="${r.id}" data-f="${m.f}">
          <span class="meal-slot">${m.slot}</span><b class="${m.eaten ? '' : 'dim'}">${esc(r.name)}</b>
          <span class="muted small">${fmt(x.k, 0)} kcal · ${fmt(x.p, 0)} g Eiweiß</span></button></div>`;
    });
    h += `<p class="explain">Abhaken, was du wirklich gegessen hast. Anderes einfach über „Suchen“ oder „Barcode“ dazu.</p></div>`;
  }

  const log = F().log[date] || [];
  h += `<h2>${pd ? 'Zusätzlich gegessen' : 'Gegessen'}</h2>`;
  if (!log.length) h += `<div class="card muted small">Noch nichts eingetragen.</div>`;
  else {
    h += `<div class="card">`;
    log.forEach(e => {
      h += `<div class="log-row"><span class="log-emoji">${e.emoji || '🍽️'}${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>
        <div class="log-main"><b>${esc(e.name)}</b><span class="muted small">${esc(e.amountLabel)} · ${fmt(e.p, 0)} g Eiweiß</span></div>
        <b class="log-k">${fmt(e.k, 0)}</b>
        <button class="icon-btn" data-action="diary-del" data-id="${e.id}" aria-label="löschen">✕</button></div>`;
    });
    h += `</div>`;
  }

  // 7-Tage-Übersicht
  if (T) {
    const days = Array.from({ length: 7 }, (_, i) => shift(i - 6));
    const max = Math.max(T.kcal * 1.2, ...days.map(d => dayTotals(d).k));
    h += `<h2>Letzte 7 Tage</h2><div class="card"><div class="bars">
      <div class="bars-goal" style="bottom:${T.kcal / max * 100}%"><span>Ziel</span></div>
      ${days.map(d => { const k = dayTotals(d).k; return `<button class="bar${d === date ? ' sel' : ''}" data-action="diary-day" data-d="${d}">
        <div class="bar-fill${k > T.kcal * 1.05 ? ' over' : ''}" style="height:${k / max * 100}%"></div>
        <span>${WD[parseISO(d).getDay()]}</span></button>`; }).join('')}
    </div></div>`;
  }
  return h;
}

// ---------- Hinzufügen ----------
function entryFrom(item, amount) {
  const f = item.mode === 'grams' ? amount / 100 : amount;
  const unit = item.mode === 'grams' ? `${fmt(amount, 0)} g` : `${fmt(amount, 2)} × ${item.unitLabel}`;
  return { id: uid(), name: item.name, emoji: item.emoji || '', img: item.img || '', amountLabel: unit,
    k: item.per.k * f, p: item.per.p * f, c: item.per.c * f, f: item.per.f * f, item, amount };
}

function amountSheet(item) {
  pending = item;
  const grams = item.mode === 'grams';
  const def = item.lastAmount ?? (grams ? (item.serving || 100) : 1);
  const quick = grams ? [...new Set([item.serving, 50, 100, 150, 200].filter(Boolean))].slice(0, 5) : [0.5, 1, 1.5, 2];
  openModal(`<div class="sheet-head">${item.img ? `<img class="sheet-img" src="${esc(item.img)}" alt="">` : `<span class="sheet-emoji">${item.emoji || '🍽️'}</span>`}
      <div><h2 style="margin:0">${grams ? 'pro 100 g' : esc(item.unitLabel)}</h2><h3>${esc(item.name)}</h3></div></div>
    <div class="chips" style="margin-top:12px">${quick.map(v => `<button class="chip" data-action="diary-amt" data-v="${v}">${grams ? fmt(v, 0) + ' g' : fmt(v, 1) + '×'}</button>`).join('')}</div>
    <label class="lbl">${grams ? 'Menge in Gramm' : 'Anzahl Portionen'}</label>
    <input id="amt" inputmode="decimal" value="${kgStr(def)}">
    <div id="amt-prev" class="amt-prev"></div>
    <button class="btn primary block mt8" data-action="diary-add">Eintragen</button>
    ${item.src === 'off' ? '<p class="explain center">Daten: Open Food Facts (offene Produktdatenbank)</p>' : item.src === 'db' ? '<p class="explain center">Schätzwert für eine typische Portion</p>' : ''}`);
  updateAmtPreview();
}
function updateAmtPreview() {
  const el = $('#amt-prev'); if (!el || !pending) return;
  const a = num($('#amt').value) || 0;
  const e = entryFrom(pending, a);
  el.innerHTML = `<div><b>${fmt(e.k, 0)}</b><span>kcal</span></div><div><b>${fmt(e.p, 0)} g</b><span>Eiweiß</span></div>
    <div><b>${fmt(e.c, 0)} g</b><span>Kohlenh.</span></div><div><b>${fmt(e.f, 0)} g</b><span>Fett</span></div>`;
}

function localItems(q) {
  const fd = F(), s = q.trim().toLowerCase();
  const recent = [];
  const seen = new Set();
  Object.keys(fd.log).sort().reverse().forEach(d => [...fd.log[d]].reverse().forEach(e => {
    if (e.item && !seen.has(e.item.name)) { seen.add(e.item.name); recent.push({ ...e.item, lastAmount: e.amount, recent: true }); }
  }));
  const custom = fd.custom.map(c => ({ ...c, mode: 'portion', src: 'custom' }));
  const recipes = ALL().map(r => ({ emoji: r.emoji, name: r.name, unitLabel: 'Portion (Rezept)', mode: 'portion', per: recipeMacros(r), src: 'recipe' }));
  const ings = Object.values(ING).map(i => ({ emoji: '', name: i.n, mode: 'grams', per: { k: i.k, p: i.p, c: i.c, f: i.f }, serving: i.piece || 100, src: 'ing' }));
  if (!s) return recent.slice(0, 12);
  const match = it => (it.name + ' ' + (it.tags || '')).toLowerCase().includes(s);
  const all = [...recent, ...custom, ...FOOD_DB, ...recipes, ...ings].filter(match);
  const uniq = []; const names = new Set();
  for (const it of all) { if (!names.has(it.name)) { names.add(it.name); uniq.push(it); } }
  return uniq.slice(0, 40);
}

function renderResults(list, title = '') {
  results = list;
  const el = $('#food-results'); if (!el) return;
  el.innerHTML = (title ? `<h2>${title}</h2>` : '') + (list.length ? list.map((it, i) => `<button class="res" data-action="diary-pick" data-i="${i}">
      <span class="log-emoji">${it.emoji || '🍽️'}${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>
      <span class="res-main"><b>${esc(it.name)}</b><span class="muted small">${it.mode === 'grams' ? `${fmt(it.per.k, 0)} kcal / 100 g` : `${esc(it.unitLabel)} · ${fmt(it.per.k, 0)} kcal`}${it.recent ? ' · zuletzt' : ''}</span></span>
    </button>`).join('') : (title === 'Zuletzt gegessen' ? `<p class="muted small">Tipp oben ein, was du gegessen hast – z. B. „Döner“ oder „Glühwein“.</p>` : `<p class="muted small">Nichts gefunden. Probier „Online suchen“ oder trag es selbst ein.</p>`));
}

function searchSheet() {
  openModal(`<h2 style="margin-top:0">Essen hinzufügen</h2>
    <input id="food-q" type="search" placeholder="z. B. Langos, Döner, Cabanossi …" autocomplete="off">
    <div class="row-btns"><button class="btn sm" data-action="diary-online">🌐 Online suchen</button>
      <button class="btn sm ghost" data-action="diary-manual">✎ Selbst eintragen</button></div>
    <div id="food-results"></div>`);
  renderResults(localItems(''), 'Zuletzt gegessen');
  setTimeout(() => $('#food-q')?.focus(), 60);
}

function offItem(p) {
  const n = p.nutriments || {};
  const k = n['energy-kcal_100g'] ?? (n.energy_100g ? n.energy_100g / 4.184 : null);
  if (k == null) return null;
  return { emoji: '🛒', img: p.image_front_small_url || '', name: [p.product_name, (Array.isArray(p.brands) ? p.brands[0] : p.brands?.split(',')[0])?.replace(/^xx:/, '')].filter(Boolean).join(' · ') || 'Unbekanntes Produkt',
    mode: 'grams', per: { k, p: n.proteins_100g || 0, c: n.carbohydrates_100g || 0, f: n.fat_100g || 0 },
    serving: Math.round(+p.serving_quantity) || null, src: 'off', code: p.code };
}
const OFF_FIELDS = 'code,product_name,brands,nutriments,serving_quantity,image_front_small_url';

async function onlineSearch() {
  const q = $('#food-q')?.value.trim();
  if (!q) { toast('Erst einen Suchbegriff eingeben'); return; }
  const el = $('#food-results'); if (el) el.innerHTML = '<p class="muted small">Suche in Open Food Facts …</p>';
  try {
    const r = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&langs=de&page_size=25&fields=${OFF_FIELDS}`);
    const j = await r.json();
    renderResults((j.hits || []).map(offItem).filter(Boolean), 'Online-Treffer');
  } catch { if (el) el.innerHTML = '<p class="muted small">Online-Suche nicht möglich – bist du offline?</p>'; }
}

async function lookupBarcode(code) {
  code = String(code).replace(/\D/g, '');
  if (!code) return;
  const msg = $('#scan-msg'); if (msg) msg.textContent = `Suche Produkt ${code} …`;
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${OFF_FIELDS}`);
    const j = await r.json();
    const it = j.status === 1 && j.product ? offItem({ ...j.product, code }) : null;
    if (it) { stopScanner(); amountSheet(it); return; }
    stopScanner();
    manualSheet(`Produkt ${code}`, 'Dieses Produkt ist (noch) nicht in der Datenbank. Trag die Werte von der Packung ein:');
  } catch { if (msg) msg.textContent = 'Keine Verbindung – Produktsuche braucht Internet.'; }
}

// ---------- Barcode-Scanner (lädt die Bibliothek erst bei Bedarf) ----------
function loadQr() {
  if (window.Html5Qrcode) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}
function stopScanner() {
  const s = scanner; scanner = null;
  if (s) { try { s.stop().catch(() => {}).finally(() => { try { s.clear(); } catch {} }); } catch {} }
}
function newScanner() {
  const F_ = window.Html5QrcodeSupportedFormats;
  return new Html5Qrcode('reader', { verbose: false, formatsToSupport: [F_.EAN_13, F_.EAN_8, F_.UPC_A, F_.UPC_E] });
}
async function scanSheet() {
  openModal(`<h2 style="margin-top:0">Barcode scannen</h2>
    <div id="reader" class="reader"></div>
    <p class="muted small center" id="scan-msg">Kamera wird gestartet …</p>
    <div class="bc-row"><input id="bc-input" inputmode="numeric" placeholder="oder Nummer eintippen"><button class="btn" data-action="diary-bc">Suchen</button></div>
    <label class="btn ghost block mt8 center">📷 Foto vom Barcode machen<input type="file" accept="image/*" capture="environment" id="bc-file" hidden></label>
    <button class="btn block mt8" data-action="close-modal">Abbrechen</button>`);
  try {
    await loadQr();
    if (!$('#reader')) return;
    scanner = newScanner();
    await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 250, height: 130 }, aspectRatio: 1.4 },
      code => lookupBarcode(code), () => {});
    const m = $('#scan-msg'); if (m) m.textContent = 'Halte den Barcode in den Rahmen.';
  } catch {
    scanner = null;
    const m = $('#scan-msg'); if (m) m.textContent = 'Kamera nicht verfügbar – tipp die Nummer ein oder mach ein Foto vom Barcode.';
  }
}
async function scanFile(file) {
  const m = $('#scan-msg'); if (m) m.textContent = 'Lese Foto …';
  try {
    await loadQr();
    stopScanner();
    await new Promise(r => setTimeout(r, 300));
    const sc = newScanner();
    const code = await sc.scanFile(file, false);
    lookupBarcode(code);
  } catch { if ($('#scan-msg')) $('#scan-msg').textContent = 'Kein Barcode erkannt – versuch es näher und scharf, oder tipp die Nummer ein.'; }
}

// ---------- Eigener Eintrag ----------
function manualSheet(name = '', hint = '') {
  stopScanner();
  openModal(`<h2 style="margin-top:0">Selbst eintragen</h2>${hint ? `<p class="small muted">${esc(hint)}</p>` : ''}
    <label class="lbl">Was hast du gegessen?</label><input id="m-name" value="${esc(name)}" placeholder="z. B. Langos vom Weihnachtsmarkt">
    <div class="pe-row"><label>kcal<input id="m-k" inputmode="decimal"></label><label>Eiweiß g<input id="m-p" inputmode="decimal"></label><label>Kohlenh. g<input id="m-c" inputmode="decimal"></label></div>
    <div class="pe-row"><label>Fett g<input id="m-f" inputmode="decimal"></label><label class="span2 chkline"><input type="checkbox" id="m-save" checked> Für später merken</label></div>
    <button class="btn primary block mt8" data-action="diary-manual-ok">Eintragen</button>
    <p class="explain">Du weißt nur die Kalorien? Reicht auch – Eiweiß & Co. sind optional.</p>`);
  setTimeout(() => $('#m-name')?.focus(), 60);
}

// ---------- Aktionen ----------
function finishAdd(entry) {
  dayLog(logDate()).push(entry);
  save(); closeModal();
  ui.tab = 'food'; ui.sub = null; ui.foodTab = 'today'; render();
  toast(`${entry.name.slice(0, 28)} eingetragen`);
}

function diaryAction(a, d) {
  const fd = F();
  switch (a) {
    case 'diary-day': ui.logDate = d.d === isoDate(new Date()) ? null : d.d; render(); break;
    case 'diary-eat': {
      const m = fd.plan.days[+d.d].meals[+d.m];
      m.eaten = !m.eaten; save(); render(); break;
    }
    case 'diary-del': {
      const list = dayLog(logDate()), i = list.findIndex(e => e.id === d.id);
      if (i >= 0) { list.splice(i, 1); save(); render(); }
      break;
    }
    case 'diary-search': searchSheet(); break;
    case 'diary-online': onlineSearch(); break;
    case 'diary-pick': if (results[+d.i]) amountSheet(results[+d.i]); break;
    case 'diary-amt': $('#amt').value = kgStr(+d.v); updateAmtPreview(); break;
    case 'diary-add': {
      const amt = num($('#amt').value);
      if (!amt || amt <= 0) { toast('Bitte eine Menge eingeben'); return; }
      finishAdd(entryFrom(pending, amt));
      break;
    }
    case 'diary-add-recipe': {
      const r = R(d.id);
      ui.logDate = null;
      finishAdd(entryFrom({ emoji: r.emoji, name: r.name, unitLabel: 'Portion (Rezept)', mode: 'portion', per: recipeMacros(r), src: 'recipe' }, +d.f || 1));
      break;
    }
    case 'diary-scan': scanSheet(); break;
    case 'diary-bc': lookupBarcode($('#bc-input').value); break;
    case 'diary-manual': manualSheet($('#food-q')?.value || ''); break;
    case 'diary-manual-ok': {
      const name = $('#m-name').value.trim(), k = num($('#m-k').value);
      if (!name || k == null) { toast('Name und Kalorien eintragen'); return; }
      const item = { emoji: '✎', name, unitLabel: 'Portion', mode: 'portion', src: 'custom',
        per: { k, p: num($('#m-p').value) || 0, c: num($('#m-c').value) || 0, f: num($('#m-f').value) || 0 } };
      if ($('#m-save').checked && !fd.custom.some(c => c.name === name)) fd.custom.push({ emoji: '✎', name, unitLabel: 'Portion', per: item.per });
      finishAdd(entryFrom(item, 1));
      break;
    }
  }
}

document.addEventListener('input', e => {
  if (e.target.id === 'food-q') renderResults(localItems(e.target.value), e.target.value ? '' : 'Zuletzt gegessen');
  if (e.target.id === 'amt') updateAmtPreview();
});
document.addEventListener('change', e => {
  if (e.target.id === 'bc-file' && e.target.files[0]) scanFile(e.target.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'food-q') onlineSearch();
  if (e.target.id === 'bc-input') lookupBarcode(e.target.value);
  if (e.target.id === 'amt') $('[data-action="diary-add"]')?.click();
});
