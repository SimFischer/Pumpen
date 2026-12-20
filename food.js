'use strict';

/* ============================================================
   Ernährung: Kalorienbedarf, Essensplan, Einkaufsliste, Rezepte.
   Nährwerte sind Durchschnittswerte pro 100 g (Richtwerte).
   ============================================================ */

const AISLES = ['Obst & Gemüse', 'Brot', 'Kühlregal', 'Fleisch', 'Tiefkühl', 'Konserven', 'Reis & Nudeln',
  'Frühstück & Müsli', 'Hülsenfrüchte', 'Nüsse & Aufstriche', 'Öl & Backen', 'Asia & International'];

// k = kcal, p = Eiweiß, c = Kohlenhydrate, f = Fett (je 100 g)
// pack = Packungsgröße in g, piece = Gewicht pro Stück, keep = lange haltbar (Vorrat)
const ING = {
  magerquark:   { n: 'Magerquark', k: 67, p: 12, c: 4, f: 0.2, pack: 500, packL: '500-g-Becher', aisle: 'Kühlregal', s: 'magerquark', tip: 'Speisequark Magerstufe' },
  skyr:         { n: 'Skyr natur', k: 63, p: 11, c: 4, f: 0.2, pack: 450, packL: '450-g-Becher', aisle: 'Kühlregal', s: 'skyr natur', tip: 'ungesüßt, „natur“' },
  huettenkaese: { n: 'Körniger Frischkäse', k: 97, p: 12, c: 2.6, f: 4.3, pack: 200, packL: '200-g-Becher', aisle: 'Kühlregal', s: 'körniger frischkäse', tip: 'auch „Hüttenkäse“ genannt' },
  milch:        { n: 'Fettarme Milch 1,5 %', k: 47, p: 3.4, c: 4.9, f: 1.5, pack: 1000, packL: '1-Liter-Packung', unit: 'ml', aisle: 'Kühlregal', s: 'fettarme milch 1,5%', tip: 'frisch oder H-Milch' },
  eier:         { n: 'Eier Größe M', k: 145, p: 12.5, c: 0.7, f: 10, pack: 600, packL: '10er-Packung', piece: 60, pieceL: 'Ei', pieceP: 'Eier', aisle: 'Kühlregal', s: 'eier 10 stück', keep: true },
  mozzarella:   { n: 'Mozzarella light', k: 157, p: 18, c: 1, f: 9, pack: 125, packL: '125-g-Packung', aisle: 'Kühlregal', s: 'mozzarella light' },
  haehnchen:    { n: 'Hähnchenbrustfilet', k: 105, p: 23.5, c: 0, f: 1.2, pack: 400, packL: '400-g-Packung', aisle: 'Fleisch', s: 'hähnchenbrustfilet', tip: 'Kühltheke, oft auch als Großpackung' },
  lachs:        { n: 'Lachsfilet (TK)', k: 200, p: 20, c: 0, f: 13, pack: 250, packL: 'TK-Packung 2 × 125 g', aisle: 'Tiefkühl', s: 'lachsfilet tiefgefroren', keep: true },
  thunfisch:    { n: 'Thunfisch im eigenen Saft', k: 110, p: 25.5, c: 0, f: 0.8, pack: 150, packL: 'Dose (150 g abgetropft)', aisle: 'Konserven', s: 'thunfisch eigenen saft', keep: true, tip: '„im eigenen Saft“, nicht in Öl' },
  haferflocken: { n: 'Haferflocken (zart)', k: 370, p: 13.5, c: 58.7, f: 7, pack: 500, packL: '500-g-Packung', aisle: 'Frühstück & Müsli', s: 'haferflocken zart', keep: true },
  reis:         { n: 'Basmatireis', k: 350, p: 8, c: 77, f: 0.6, pack: 1000, packL: '1-kg-Packung', aisle: 'Reis & Nudeln', s: 'basmati reis', keep: true, tip: 'Mengen sind Trockengewicht' },
  nudeln:       { n: 'Vollkornnudeln', k: 350, p: 13, c: 64, f: 2.5, pack: 500, packL: '500-g-Packung', aisle: 'Reis & Nudeln', s: 'vollkorn penne', keep: true, tip: 'Mengen sind Trockengewicht' },
  kartoffeln:   { n: 'Kartoffeln (festkochend)', k: 77, p: 2, c: 17, f: 0.1, pack: 1500, packL: '1,5-kg-Beutel', aisle: 'Obst & Gemüse', s: 'kartoffeln festkochend', keep: true },
  brot:         { n: 'Vollkornbrot (geschnitten)', k: 215, p: 7, c: 38, f: 1.5, pack: 500, packL: '500-g-Packung', piece: 50, pieceL: 'Scheibe', pieceP: 'Scheiben', aisle: 'Brot', s: 'vollkornbrot', tip: 'lässt sich gut scheibenweise einfrieren' },
  wraps:        { n: 'Weizen-Wraps', k: 300, p: 8.5, c: 50, f: 6.5, pack: 370, packL: 'Packung (6 Stück)', piece: 62, pieceL: 'Wrap', pieceP: 'Wraps', aisle: 'Brot', s: 'wraps tortilla', keep: true },
  linsen:       { n: 'Rote Linsen', k: 340, p: 24, c: 48, f: 1.5, pack: 500, packL: '500-g-Packung', aisle: 'Hülsenfrüchte', s: 'rote linsen', keep: true },
  kidney:       { n: 'Kidneybohnen (Dose)', k: 110, p: 8, c: 15, f: 0.5, pack: 250, packL: 'Dose (250 g abgetropft)', aisle: 'Konserven', s: 'kidney bohnen', keep: true },
  mais:         { n: 'Gemüsemais (Dose)', k: 85, p: 3, c: 15, f: 1.2, pack: 285, packL: 'Dose (285 g abgetropft)', aisle: 'Konserven', s: 'gemüsemais dose', keep: true },
  tomaten_p:    { n: 'Passierte Tomaten', k: 25, p: 1.3, c: 4, f: 0.2, pack: 500, packL: '500-g-Packung', aisle: 'Konserven', s: 'passierte tomaten', tip: 'geöffnet im Kühlschrank ca. 3 Tage haltbar' },
  kokosmilch:   { n: 'Kokosmilch (fettreduziert)', k: 75, p: 0.8, c: 2, f: 7, pack: 400, packL: 'Dose 400 ml', unit: 'ml', aisle: 'Asia & International', s: 'kokosmilch light' },
  brokkoli:     { n: 'Brokkoli (TK)', k: 30, p: 3, c: 2.7, f: 0.4, pack: 750, packL: 'TK-Beutel 750 g', aisle: 'Tiefkühl', s: 'brokkoli tiefgefroren', keep: true },
  spinat:       { n: 'Blattspinat (TK)', k: 23, p: 2.7, c: 0.5, f: 0.4, pack: 450, packL: 'TK-Packung 450 g', aisle: 'Tiefkühl', s: 'blattspinat tiefgefroren', keep: true },
  beeren:       { n: 'Beerenmischung (TK)', k: 45, p: 1, c: 7.5, f: 0.3, pack: 300, packL: 'TK-Beutel 300 g', aisle: 'Tiefkühl', s: 'beerenmischung tiefgefroren', keep: true },
  paprika:      { n: 'Paprika', k: 31, p: 1, c: 6, f: 0.3, pack: 480, packL: '3er-Pack (≈ 480 g)', piece: 160, pieceL: 'Paprika', pieceP: 'Paprika', aisle: 'Obst & Gemüse', s: 'paprika mix' },
  zwiebel:      { n: 'Zwiebeln', k: 40, p: 1.2, c: 8, f: 0.1, pack: 1000, packL: '1-kg-Netz', piece: 80, pieceL: 'Zwiebel', pieceP: 'Zwiebeln', aisle: 'Obst & Gemüse', s: 'zwiebeln', keep: true },
  gurke:        { n: 'Salatgurke', k: 12, p: 0.6, c: 1.8, f: 0.1, pack: 400, packL: '1 Stück', piece: 400, pieceL: 'Gurke', pieceP: 'Gurken', aisle: 'Obst & Gemüse', s: 'salatgurke' },
  tomaten:      { n: 'Cherrytomaten', k: 18, p: 0.9, c: 3, f: 0.2, pack: 250, packL: '250-g-Schale', aisle: 'Obst & Gemüse', s: 'cherrytomaten' },
  banane:       { n: 'Bananen', k: 89, p: 1.1, c: 20, f: 0.3, pack: 120, packL: 'Stück (lose)', piece: 120, pieceL: 'Banane', pieceP: 'Bananen', aisle: 'Obst & Gemüse', s: 'bananen' },
  apfel:        { n: 'Äpfel', k: 52, p: 0.3, c: 12, f: 0.2, pack: 150, packL: 'Stück (lose)', piece: 150, pieceL: 'Apfel', pieceP: 'Äpfel', aisle: 'Obst & Gemüse', s: 'äpfel' },
  mandeln:      { n: 'Mandeln (naturbelassen)', k: 580, p: 21, c: 5, f: 52, pack: 200, packL: '200-g-Beutel', aisle: 'Nüsse & Aufstriche', s: 'mandeln ganz', keep: true },
  erdnussbutter:{ n: 'Erdnussmus / Erdnusscreme', k: 610, p: 25, c: 12, f: 50, pack: 350, packL: 'Glas (≈ 350 g)', aisle: 'Nüsse & Aufstriche', s: 'erdnusscreme', keep: true, tip: 'am besten „100 % Erdnüsse“' },
  honig:        { n: 'Honig', k: 304, p: 0.3, c: 80, f: 0, pack: 500, packL: '500-g-Glas', aisle: 'Frühstück & Müsli', s: 'honig', keep: true },
  oel:          { n: 'Olivenöl', k: 884, p: 0, c: 0, f: 100, pack: 460, packL: 'Flasche 500 ml', unit: 'ml', aisle: 'Öl & Backen', s: 'olivenöl', keep: true },
};

const MEAL_TYPES = { fruehstueck: 'Frühstück', klein: 'Kleinigkeit', haupt: 'Warm', snack: 'Snack' };

// Mengen pro 1 Portion in g (bzw. ml)
const RECIPES = [
  { id: 'porridge', name: 'Protein-Porridge mit Beeren', emoji: '🥣', type: 'fruehstueck', min: 10,
    ing: [['haferflocken', 60], ['milch', 200], ['skyr', 150], ['beeren', 100], ['honig', 10]],
    steps: ['Haferflocken mit der Milch aufkochen und 3–4 Minuten unter Rühren quellen lassen.', 'Vom Herd nehmen und den Skyr unterrühren.', 'Mit (aufgetauten oder kurz erwärmten) Beeren und Honig toppen.'] },
  { id: 'quarkbowl', name: 'Quark-Bowl mit Beeren & Mandeln', emoji: '🫐', type: 'fruehstueck', also: ['klein'], min: 5,
    ing: [['magerquark', 250], ['beeren', 100], ['haferflocken', 30], ['mandeln', 15], ['honig', 10]],
    steps: ['Magerquark mit einem Schuss Wasser cremig rühren.', 'Beeren, Haferflocken und gehackte Mandeln darübergeben.', 'Mit Honig süßen.'] },
  { id: 'ruehrei', name: 'Rührei mit Spinat & Vollkornbrot', emoji: '🍳', type: 'fruehstueck', min: 10,
    ing: [['eier', 180], ['spinat', 75], ['brot', 100], ['oel', 5]],
    steps: ['Spinat in einer Pfanne mit dem Öl antauen lassen.', 'Eier verquirlen, salzen, pfeffern und zum Spinat geben.', 'Bei mittlerer Hitze stocken lassen und mit dem Brot servieren.'] },
  { id: 'oats', name: 'Overnight Oats Banane-Erdnuss', emoji: '🥜', type: 'fruehstueck', also: ['klein'], min: 5,
    ing: [['haferflocken', 60], ['milch', 150], ['skyr', 150], ['banane', 120], ['erdnussbutter', 15]],
    steps: ['Haferflocken, Milch und Skyr in einem Glas verrühren.', 'Über Nacht in den Kühlschrank stellen.', 'Morgens mit Bananenscheiben und Erdnussmus toppen.'] },
  { id: 'huettenbrot', name: 'Vollkornbrot mit Hüttenkäse & Ei', emoji: '🥪', type: 'fruehstueck', also: ['klein'], min: 10,
    ing: [['brot', 100], ['huettenkaese', 150], ['eier', 120], ['gurke', 100]],
    steps: ['Eier 8–9 Minuten hart kochen, abschrecken und pellen.', 'Brot mit körnigem Frischkäse bestreichen.', 'Mit Ei- und Gurkenscheiben belegen, salzen und pfeffern.'] },

  { id: 'thunfischwrap', name: 'Thunfisch-Wrap', emoji: '🌯', type: 'klein', min: 5,
    ing: [['wraps', 124], ['thunfisch', 150], ['skyr', 60], ['gurke', 100], ['mais', 50]],
    steps: ['Skyr mit Salz, Pfeffer und etwas Zitrone verrühren und auf die Wraps streichen.', 'Thunfisch abtropfen lassen, Gurke in Stifte schneiden.', 'Wraps mit Thunfisch, Gurke und Mais füllen und fest einrollen – lässt sich gut mitnehmen.'] },
  { id: 'quarkbrot', name: 'Kräuterquark-Brot mit Tomate & Gurke', emoji: '🍅', type: 'klein', min: 5,
    ing: [['brot', 100], ['magerquark', 200], ['tomaten', 100], ['gurke', 100]],
    steps: ['Quark mit etwas Wasser, Salz, Pfeffer und Kräutern cremig rühren.', 'Brot dick mit Kräuterquark bestreichen.', 'Mit Tomaten- und Gurkenscheiben belegen.'] },
  { id: 'eiwrap', name: 'Ei-Hüttenkäse-Wrap', emoji: '🥚', type: 'klein', min: 10,
    ing: [['wraps', 62], ['eier', 120], ['huettenkaese', 100], ['tomaten', 80], ['paprika', 80]],
    steps: ['Eier hart kochen (oder morgens gleich mitkochen) und hacken.', 'Mit dem körnigen Frischkäse, Salz und Pfeffer mischen.', 'Mit Tomaten und Paprikastreifen in den Wrap rollen.'] },
  { id: 'tunasalat', name: 'Thunfisch-Mais-Salat mit Brot', emoji: '🥗', type: 'klein', min: 10,
    ing: [['thunfisch', 150], ['mais', 100], ['paprika', 100], ['tomaten', 100], ['skyr', 50], ['brot', 50]],
    steps: ['Paprika würfeln, Tomaten halbieren.', 'Mit Thunfisch und Mais mischen.', 'Skyr mit Salz, Pfeffer und Senf verrühren und unterheben. Dazu eine Scheibe Brot.'] },
  { id: 'skyrbowl', name: 'Große Skyr-Bowl', emoji: '🥣', type: 'klein', also: ['fruehstueck'], min: 3,
    ing: [['skyr', 300], ['haferflocken', 40], ['beeren', 100], ['honig', 10]],
    steps: ['Skyr in eine Schüssel geben.', 'Haferflocken und Beeren darübergeben und mit Honig süßen.'] },

  { id: 'chickenbowl', name: 'Hähnchen-Reis-Bowl mit Brokkoli', emoji: '🍗', type: 'haupt', min: 25,
    ing: [['haehnchen', 200], ['reis', 80], ['brokkoli', 200], ['oel', 10]],
    steps: ['Reis nach Packungsanweisung kochen.', 'Hähnchen in Streifen schneiden, würzen (Salz, Pfeffer, Paprikapulver) und im Öl 6–8 Minuten braten.', 'Brokkoli 5 Minuten dämpfen oder in der Pfanne mitgaren.', 'Alles in einer Schüssel anrichten.'] },
  { id: 'tunapasta', name: 'Thunfisch-Tomaten-Pasta', emoji: '🍝', type: 'haupt', min: 20,
    ing: [['nudeln', 100], ['thunfisch', 150], ['tomaten_p', 250], ['zwiebel', 80], ['oel', 5]],
    steps: ['Nudeln in Salzwasser kochen.', 'Zwiebel würfeln und im Öl glasig dünsten.', 'Passierte Tomaten dazugeben, mit Salz, Pfeffer und Oregano würzen, 5 Minuten köcheln.', 'Abgetropften Thunfisch unterheben und mit den Nudeln mischen.'] },
  { id: 'chili', name: 'Hähnchen-Chili mit Reis', emoji: '🌶️', type: 'haupt', min: 30,
    ing: [['haehnchen', 150], ['kidney', 125], ['mais', 70], ['tomaten_p', 250], ['paprika', 100], ['zwiebel', 80], ['reis', 60], ['oel', 5]],
    steps: ['Reis kochen.', 'Zwiebel und Paprika würfeln, Hähnchen klein schneiden.', 'Hähnchen im Öl anbraten, Zwiebel und Paprika kurz mitbraten.', 'Tomaten, Bohnen und Mais dazugeben, mit Chili, Kreuzkümmel, Salz würzen und 10 Minuten köcheln.', 'Mit dem Reis servieren.'] },
  { id: 'lachs', name: 'Lachs mit Ofenkartoffeln & Spinat', emoji: '🐟', type: 'haupt', min: 35,
    ing: [['lachs', 125], ['kartoffeln', 300], ['spinat', 150], ['oel', 5]],
    steps: ['Ofen auf 200 °C vorheizen. Kartoffeln vierteln, mit dem Öl und Salz mischen und 25–30 Minuten backen.', 'Lachs (aufgetaut) nach 12 Minuten mit aufs Blech legen.', 'Spinat in einem Topf erhitzen, mit Salz, Pfeffer und etwas Muskat würzen.'] },
  { id: 'linsencurry', name: 'Rotes Linsen-Curry mit Reis', emoji: '🍛', type: 'haupt', min: 30,
    ing: [['linsen', 80], ['tomaten_p', 200], ['kokosmilch', 100], ['spinat', 100], ['zwiebel', 80], ['reis', 50]],
    steps: ['Reis kochen.', 'Zwiebel würfeln und in einem Topf anschwitzen, 1 TL Currypulver kurz mitrösten.', 'Linsen, Tomaten, Kokosmilch und 150 ml Wasser dazugeben, 12–15 Minuten köcheln.', 'Spinat unterrühren, salzen und mit dem Reis servieren.'] },
  { id: 'wraps', name: 'Hähnchen-Wraps', emoji: '🌯', type: 'haupt', min: 20,
    ing: [['wraps', 124], ['haehnchen', 150], ['paprika', 80], ['mais', 50], ['mozzarella', 40], ['skyr', 50], ['oel', 5]],
    steps: ['Hähnchen in Streifen schneiden, würzen und im Öl braten.', 'Paprika in Streifen schneiden, Mozzarella zerzupfen.', 'Skyr mit Salz, Pfeffer und Kräutern verrühren und auf die Wraps streichen.', 'Mit Hähnchen, Paprika, Mais und Mozzarella füllen und einrollen.'] },
  { id: 'ofenkartoffel', name: 'Kartoffeln mit Kräuterquark & Ei', emoji: '🥔', type: 'haupt', min: 30,
    ing: [['kartoffeln', 400], ['magerquark', 200], ['eier', 120], ['gurke', 100], ['oel', 5]],
    steps: ['Kartoffeln waschen und ca. 20 Minuten kochen (oder halbiert mit dem Öl im Ofen backen).', 'Eier hart kochen.', 'Quark mit etwas Wasser, Salz, Pfeffer, Kräutern und fein gewürfelter Gurke verrühren.', 'Alles zusammen anrichten.'] },
  { id: 'pfanne', name: 'Hähnchen-Paprika-Pfanne mit Vollkornnudeln', emoji: '🫑', type: 'haupt', min: 25,
    ing: [['nudeln', 90], ['haehnchen', 180], ['paprika', 160], ['zwiebel', 80], ['tomaten', 125], ['oel', 10]],
    steps: ['Nudeln kochen.', 'Hähnchen, Paprika und Zwiebel klein schneiden.', 'Hähnchen im Öl anbraten, Gemüse dazugeben und 5 Minuten mitbraten.', 'Halbierte Tomaten und Nudeln untermischen, mit Salz, Pfeffer und italienischen Kräutern würzen.'] },
  { id: 'omelett', name: 'Gemüse-Omelett mit Bratkartoffeln', emoji: '🍳', type: 'haupt', min: 25,
    ing: [['eier', 240], ['paprika', 80], ['spinat', 75], ['kartoffeln', 250], ['mozzarella', 30], ['oel', 10]],
    steps: ['Kartoffeln kochen (oder Reste vom Vortag nehmen), in Scheiben schneiden und in der Hälfte des Öls knusprig braten.', 'Paprika würfeln und mit dem Spinat im restlichen Öl andünsten.', 'Verquirlte Eier darübergießen, Mozzarella darauf verteilen und bei geschlossenem Deckel stocken lassen.'] },

  { id: 'skyrbeeren', name: 'Skyr mit Beeren', emoji: '🍓', type: 'snack', min: 2,
    ing: [['skyr', 250], ['beeren', 100]],
    steps: ['Skyr in eine Schüssel geben und die Beeren darübergeben.'] },
  { id: 'huettensnack', name: 'Hüttenkäse mit Gurke & Brot', emoji: '🥒', type: 'snack', min: 3,
    ing: [['huettenkaese', 200], ['brot', 50], ['gurke', 150]],
    steps: ['Gurke in Scheiben schneiden.', 'Mit körnigem Frischkäse und Brot essen, mit Salz und Pfeffer würzen.'] },
  { id: 'erdnussquark', name: 'Erdnuss-Quark mit Banane', emoji: '🍌', type: 'snack', min: 3,
    ing: [['magerquark', 200], ['banane', 120], ['erdnussbutter', 15]],
    steps: ['Quark mit dem Erdnussmus verrühren.', 'Banane in Scheiben schneiden und darübergeben.'] },
  { id: 'shake', name: 'Bananen-Quark-Shake', emoji: '🥤', type: 'snack', min: 3,
    ing: [['milch', 300], ['magerquark', 150], ['banane', 120]],
    steps: ['Alles in einen Mixer (oder Shaker mit zerdrückter Banane) geben und gut mixen.'] },
  { id: 'apfelmandel', name: 'Apfel & Mandeln', emoji: '🍎', type: 'snack', min: 1,
    ing: [['apfel', 150], ['mandeln', 25]],
    steps: ['Apfel in Spalten schneiden und mit den Mandeln essen.'] },
];

const R = id => RECIPES.find(r => r.id === id);
const fits = (r, type) => r.type === type || (r.also || []).includes(type);

// Bild eines Rezepts: eigenes Foto unter img/recipes/<id>.jpg, sonst Emoji auf Farbverlauf
const COVER_GRAD = { fruehstueck: ['#3a2f12', '#1b1a14'], klein: ['#1f3324', '#151a17'], haupt: ['#3a1f17', '#1a1615'], snack: ['#2c1f3a', '#18151c'] };
function cover(r, cls = '') {
  const [a, b] = COVER_GRAD[r.type] || COVER_GRAD.haupt;
  return `<div class="cover ${cls}" style="background:linear-gradient(135deg,${a},${b})"><span class="cover-emoji">${r.emoji || '🍽️'}</span>
    <img src="img/recipes/${r.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></div>`;
}

// ---------- Zustand ----------
function F() {
  if (!S.food) S.food = {};
  const f = S.food;
  f.profile ??= { sex: 'm', age: null, height: null, weight: null, pal: 1.55, goal: 'bulk' };
  f.rhythm ??= { bf: true, lunch: 'klein', snack: true }; // mittags Kleinigkeit, abends warm
  f.store ??= 'rewe';
  f.days ??= 3;
  f.plan ??= null;
  f.checked ??= {};
  f.log ??= {};
  f.custom ??= [];
  return f;
}
ui.foodTab = null;
ui.recipeFilter = 'alle';

// ---------- Rechnen ----------
function macros(items) {
  const m = { k: 0, p: 0, c: 0, f: 0 };
  for (const [id, g] of items) { const i = ING[id]; m.k += i.k * g / 100; m.p += i.p * g / 100; m.c += i.c * g / 100; m.f += i.f * g / 100; }
  return m;
}
const recipeMacros = (r, f = 1) => macros(r.ing.map(([id, g]) => [id, g * f]));

function bodyWeight() {
  return weightsAsc().at(-1)?.kg || F().profile.weight || null;
}

// Mifflin-St-Jeor × Aktivitätsfaktor, dann Ziel-Anpassung
function targets() {
  const p = F().profile, w = bodyWeight();
  if (!p.age || !p.height || !w) return null;
  const bmr = 10 * w + 6.25 * p.height - 5 * p.age + (p.sex === 'w' ? -161 : 5);
  const tdee = bmr * p.pal;
  const adj = { cut: -400, keep: 0, bulk: 300 }[p.goal] ?? 0;
  const kcal = Math.round((tdee + adj) / 10) * 10;
  const prot = Math.round(w * (p.goal === 'cut' ? 2.2 : 2.0));
  const fat = Math.round(w * 0.9);
  const carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  return { kcal, p: prot, f: fat, c: carbs, bmr: Math.round(bmr), tdee: Math.round(tdee), adj, w };
}

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Portionsgrößen in ¼-Schritten: Frühstück/Kleinigkeit und warmes Essen getrennt, Snacks fix.
function scaleDay(meals, T) {
  const k = m => recipeMacros(R(m.id)).k;
  const light = m => m.type === 'fruehstueck' || m.type === 'klein';
  const snackK = meals.filter(m => m.type === 'snack').reduce((s, m) => s + k(m), 0);
  const lightK = meals.filter(light).reduce((s, m) => s + k(m), 0);
  const mainK = meals.filter(m => m.type === 'haupt').reduce((s, m) => s + k(m), 0);
  const steps = [];
  for (let v = 0.75; v <= 2.5001; v += 0.25) steps.push(v);
  let best = [1, 1], bestD = Infinity;
  for (const fl of steps) for (const fm of steps) {
    if (Math.abs(fl - fm) > 1 || fl > 2) continue;
    const diff = snackK + lightK * fl + mainK * fm - T.kcal;
    const d = Math.abs(diff) * (diff > 0 ? 1.2 : 1) + (fl + fm) * 5; // lieber leicht drunter, lieber kleinere Portionen
    if (d < bestD) { bestD = d; best = [fl, fm]; }
  }
  meals.forEach(m => { m.f = m.type === 'snack' ? 1 : light(m) ? best[0] : best[1]; });
}
const dayMacros = meals => meals.reduce((s, m) => { const x = recipeMacros(R(m.id), m.f); s.k += x.k; s.p += x.p; s.c += x.c; s.f += x.f; return s; }, { k: 0, p: 0, c: 0, f: 0 });

function daySlots() {
  const r = F().rhythm, slots = [];
  if (r.bf) slots.push(['Frühstück', 'fruehstueck']);
  slots.push(['Mittag', r.lunch === 'warm' ? 'haupt' : 'klein']);
  slots.push(['Abend', 'haupt']);
  if (r.snack) slots.push(['Snack', 'snack']);
  return slots;
}

// Plan erzeugen. Angebrochene Packungen (z. B. halber Quark) werden in den Folgetagen bevorzugt aufgebraucht.
function genPlan(days, seed) {
  const T = targets(), rnd = rng(seed);
  const pantry = {}, history = [], out = [];
  const now = new Date();
  for (let d = 0; d < days; d++) {
    const ids = [];
    const pick = (type, protein = false) => {
      let best = null, bestS = -Infinity;
      for (const r of RECIPES.filter(x => fits(x, type) && !ids.includes(x.id))) {
        let s = rnd() * 1.2;
        if (history.at(-1)?.includes(r.id)) s -= 2.5;
        else if (history.at(-2)?.includes(r.id)) s -= 1.2;
        s -= 0.9 * history.flat().filter(x => x === r.id).length; // Abwechslung über den ganzen Plan
        for (const [id, g] of r.ing) if (!ING[id].keep && pantry[id] > 0) s += Math.min(1, pantry[id] / g) * 1.3;
        if (protein) { const m = recipeMacros(r); s += m.p / m.k * 20; }
        if (s > bestS) { bestS = s; best = r; }
      }
      ids.push(best.id);
      return best.id;
    };
    const meals = daySlots().map(([slot, type]) => ({ slot, type, id: pick(type) }));
    scaleDay(meals, T);
    const m = dayMacros(meals);
    const huge = meals.some(x => x.type === 'haupt' && x.f > 1.75); // lieber ein Snack mehr als riesige Teller
    if (huge || m.p < T.p * 0.9 || m.k < T.kcal * 0.93) { meals.push({ slot: 'Snack 2', type: 'snack', id: pick('snack', true) }); scaleDay(meals, T); }
    for (const ml of meals) for (const [id, g0] of R(ml.id).ing) {
      const i = ING[id]; if (i.keep) continue;
      const g = g0 * ml.f, use = Math.min(g, pantry[id] || 0);
      pantry[id] = (pantry[id] || 0) - use;
      const rem = g - use;
      if (rem > 0) pantry[id] += Math.ceil(rem / i.pack - 1e-9) * i.pack - rem;
    }
    history.push(ids);
    out.push({ date: isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + d)), meals });
  }
  return { seed, created: Date.now(), days: out };
}

function shoppingList(plan) {
  const map = new Map();
  plan.days.forEach(day => day.meals.forEach(m => R(m.id).ing.forEach(([id, g]) => {
    const x = map.get(id) || { id, total: 0, uses: [] };
    x.total += g * m.f;
    x.uses.push({ date: day.date, slot: m.slot, g: g * m.f, recipe: R(m.id).name });
    map.set(id, x);
  })));
  return [...map.values()].map(x => {
    const i = ING[x.id], packs = Math.ceil(x.total / i.pack - 1e-9);
    return { ...x, packs, rest: packs * i.pack - x.total };
  });
}

// ---------- Formatierung ----------
const roundG = g => g < 20 ? Math.round(g) : Math.round(g / 5) * 5;
function fmtAmt(id, g) {
  const i = ING[id], u = i.unit || 'g';
  if (i.piece) {
    const n = Math.round(g / i.piece * 2) / 2;
    if (n >= 0.5) return `${fmt(n, 1)} ${n === 1 || n === 0.5 ? i.pieceL : i.pieceP} (${roundG(g)} ${u})`;
  }
  return `${roundG(g)} ${u}`;
}
const fmtPacks = x => { const i = ING[x.id]; return i.piece === i.pack ? `${x.packs} ${x.packs === 1 ? i.pieceL : i.pieceP}${i.packL.includes('lose') ? ' (lose)' : ''}` : `${x.packs} × ${i.packL}`; };
const hasRest = x => x.rest >= (ING[x.id].piece ? ING[x.id].piece / 2 : 1);
const fmtFactor = f => f === 1 ? '1 Portion' : `${fmt(f, 2)} Portionen`;
const storeName = s => s === 'penny' ? 'PENNY' : 'REWE';
const reweLink = id => `https://www.rewe.de/shop/productList?search=${encodeURIComponent(ING[id].s)}`;

// ---------- Ansichten ----------
function viewFood() {
  const T = targets();
  if (!ui.foodTab) ui.foodTab = T ? 'today' : 'need';
  const tabs = [['today', 'Heute'], ['plan', 'Plan'], ['shop', 'Einkauf'], ['recipes', 'Rezepte'], ['need', 'Bedarf']];
  let h = `<div class="page-head"><div class="eyebrow">Ernährung</div><h1>Essen</h1></div>
    <div class="seg seg-tabs">${tabs.map(([k, l]) =>
    `<button class="${ui.foodTab === k ? 'on' : ''}" data-action="food-tab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if (ui.foodTab === 'today') return h + viewToday(T);
  if (ui.foodTab === 'need') return h + viewNeed(T);
  if (ui.foodTab === 'shop') return h + viewShop();
  if (ui.foodTab === 'recipes') return h + viewRecipes();
  return h + viewMealPlan(T);
}

function viewNeed(T) {
  const fd = F(), p = fd.profile, r = fd.rhythm, lw = weightsAsc().at(-1);
  const seg = (k, opts, obj = p, act = 'food-prof') => `<div class="seg">${opts.map(([v, l]) =>
    `<button class="${String(obj[k]) === String(v) ? 'on' : ''}" data-action="${act}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  let h = `<div class="card">
    <label class="lbl">Geschlecht</label>${seg('sex', [['m', 'Männlich'], ['w', 'Weiblich']])}
    <div class="pe-row">
      <label>Alter<input inputmode="numeric" data-fp="age" value="${p.age ?? ''}" placeholder="Jahre"></label>
      <label>Größe<input inputmode="numeric" data-fp="height" value="${p.height ?? ''}" placeholder="cm"></label>
      <label>Gewicht${lw ? ' (Tracker)' : ''}<input inputmode="decimal" data-fp="weight" value="${lw ? kgStr(lw.kg) : p.weight ? kgStr(p.weight) : ''}" placeholder="kg" ${lw ? 'readonly' : ''}></label>
    </div>
    <label class="lbl" style="margin-top:12px">Aktivität im Alltag (inkl. Training)</label>
    <select data-fp="pal">
      ${[[1.4, 'Wenig – Bürojob, kaum Bewegung'], [1.55, 'Mittel – Bürojob + 3–4× Training'], [1.7, 'Hoch – aktiver Job oder 5–6× Training'], [1.9, 'Sehr hoch – körperliche Arbeit + Training']]
        .map(([v, l]) => `<option value="${v}" ${p.pal === v ? 'selected' : ''}>${l}</option>`).join('')}
    </select>
    <label class="lbl" style="margin-top:12px">Ziel</label>${seg('goal', [['cut', 'Abnehmen'], ['keep', 'Halten'], ['bulk', 'Muskelaufbau']])}
  </div>
  <h2>Dein Essensrhythmus</h2><div class="card">
    <label class="lbl">Frühstück</label>${seg('bf', [[true, 'Ja'], [false, 'Kein Frühstück']], r, 'food-rhythm')}
    <label class="lbl">Mittags</label>${seg('lunch', [['klein', 'Kleinigkeit / Snack'], ['warm', 'Warm']], r, 'food-rhythm')}
    <label class="lbl">Abends</label><div class="seg"><button class="on" disabled>Warm essen</button></div>
    <label class="lbl">Snack zwischendurch</label>${seg('snack', [[true, 'Ja'], [false, 'Nein']], r, 'food-rhythm')}
    <p class="explain">Danach richtet sich der Essensplan. Die Portionen werden so verteilt, dass du trotzdem auf dein Tagesziel kommst.</p>
  </div>`;
  if (!T) return h + `<div class="card muted small">Trag Alter, Größe und Gewicht ein – dann berechnet die App deinen Tagesbedarf.</div>`;
  const bar = (l, g, kcal, cls) => `<div class="mbar"><div class="mbar-top"><span>${l}</span><b>${g} g</b></div>
    <div class="progress"><div class="${cls}" style="width:${Math.round(kcal / T.kcal * 100)}%"></div></div><span class="muted small">${Math.round(kcal / T.kcal * 100)} % der Kalorien</span></div>`;
  h += `<h2>Dein Tagesziel</h2><div class="card hero center">
    <div class="hero-title">${fmt(T.kcal, 0)} kcal</div>
    <div class="muted small">Grundumsatz ${fmt(T.bmr, 0)} · Gesamtumsatz ${fmt(T.tdee, 0)} · ${T.adj > 0 ? '+' + T.adj + ' für Muskelaufbau' : T.adj < 0 ? T.adj + ' zum Abnehmen' : 'Gewicht halten'}</div>
  </div>
  <div class="card">
    ${bar('Eiweiß', T.p, T.p * 4, 'mp')}
    ${bar('Kohlenhydrate', T.c, T.c * 4, 'mc')}
    ${bar('Fett', T.f, T.f * 9, 'mf')}
    <p class="explain">Eiweiß: ${T.p / T.w > 2.1 ? '2,2' : '2,0'} g pro kg Körpergewicht – genug für den Muskelaufbau. Fett: 0,9 g/kg. Der Rest kommt aus Kohlenhydraten als Energie fürs Training. Das sind Richtwerte: Beobachte deinen Gewichtsverlauf 2–3 Wochen und passe dann an.</p>
  </div>
  <button class="btn primary block" data-action="food-tab" data-t="plan">Zum Essensplan</button>`;
  return h;
}

function viewMealPlan(T) {
  if (!T) return `<div class="card"><p>Trag zuerst deine Daten ein, damit die App weiß, wie viel du essen solltest.</p>
    <button class="btn primary block" data-action="food-tab" data-t="need">Bedarf berechnen</button></div>`;
  const fd = F(), plan = fd.plan;
  let h = `<div class="card">
    <div class="cyc-head"><b>Ziel: ${fmt(T.kcal, 0)} kcal · ${T.p} g Eiweiß</b></div>
    <p class="muted small" style="margin:4px 0 0">${daySlots().map(([s, t]) => `${s}: ${MEAL_TYPES[t]}`).join(' · ')}</p>
    <label class="lbl" style="margin-top:10px">Wie viele Tage planen?</label>
    <div class="seg">${[1, 3, 5, 7].map(n => `<button class="${fd.days === n ? 'on' : ''}" data-action="food-days" data-n="${n}">${n} ${n === 1 ? 'Tag' : 'Tage'}</button>`).join('')}</div>
    <button class="btn primary block" data-action="food-gen">${plan ? 'Neuen Plan erstellen' : 'Plan erstellen'}</button>
    ${plan ? '<p class="explain">Angebrochene Packungen werden an den Folgetagen gezielt aufgebraucht. Mit ↻ tauschst du einzelne Gerichte.</p>' : ''}
  </div>`;
  if (!plan) return h + `<div class="card muted small">Die App stellt dir aus ${RECIPES.length} Fitness-Rezepten einen Plan zusammen, der zu deinem Kalorien- und Eiweißziel und deinem Rhythmus passt – inklusive Einkaufsliste.</div>`;
  plan.days.forEach((day, di) => {
    const m = dayMacros(day.meals);
    h += `<h2>${fmtDate(day.date)}${day.date === isoDate(new Date()) ? ' · Heute' : ''}</h2><div class="card">
      <div class="day-tot"><span><b>${fmt(m.k, 0)}</b> / ${fmt(T.kcal, 0)} kcal</span><span><b>${fmt(m.p, 0)}</b> / ${T.p} g Eiweiß</span></div>
      <div class="progress"><div style="width:${Math.min(100, m.k / T.kcal * 100)}%"></div></div>`;
    day.meals.forEach((ml, mi) => {
      const r = R(ml.id), x = recipeMacros(r, ml.f);
      h += `<div class="meal">
        ${cover(r, 'thumb')}
        <button class="meal-main" data-action="food-recipe" data-id="${r.id}" data-f="${ml.f}">
          <span class="meal-slot">${ml.slot}</span><b>${esc(r.name)}</b>
          <span class="muted small">${fmtFactor(ml.f)} · ${fmt(x.k, 0)} kcal · ${fmt(x.p, 0)} g Eiweiß</span></button>
        <button class="icon-btn" data-action="food-swap" data-d="${di}" data-m="${mi}" aria-label="Gericht tauschen">↻</button>
      </div>`;
    });
    h += `</div>`;
  });
  h += `<button class="btn block" data-action="food-tab" data-t="shop">🛒 Zur Einkaufsliste</button>
    <p class="explain center">Salz, Pfeffer und Gewürze sind nicht eingerechnet. Alle Nährwerte sind Richtwerte.</p>`;
  return h;
}

function viewShop() {
  const fd = F();
  if (!fd.plan) return `<div class="card"><p>Erstelle zuerst einen Essensplan – daraus entsteht automatisch deine Einkaufsliste.</p>
    <button class="btn primary block" data-action="food-tab" data-t="plan">Zum Plan</button></div>`;
  const list = shoppingList(fd.plan);
  const done = list.filter(x => fd.checked[x.id]).length;
  const store = fd.store;
  let h = `<div class="seg">${['rewe', 'penny'].map(s => `<button class="${store === s ? 'on' : ''}" data-action="food-store" data-s="${s}">${storeName(s)}</button>`).join('')}</div>
    <div class="card shop-sum"><div><b>${done} / ${list.length}</b><span class="muted small"> Produkte im Korb</span></div>
      <div class="progress"><div style="width:${list.length ? done / list.length * 100 : 0}%"></div></div>
      <a class="btn ghost block center mt8" href="https://maps.apple.com/?q=${storeName(store)}" target="_blank" rel="noopener">📍 Nächsten ${storeName(store)} in Karten zeigen</a></div>
    <p class="muted small">Für ${fd.plan.days.length} ${fd.plan.days.length === 1 ? 'Tag' : 'Tage'}. Tippe auf ein Produkt für Details${store === 'rewe' ? ' und Fotos' : ''}.</p>`;
  for (const aisle of AISLES) {
    const items = list.filter(x => ING[x.id].aisle === aisle);
    if (!items.length) continue;
    h += `<h2>${aisle}</h2><div class="card shop">`;
    items.forEach(x => {
      const i = ING[x.id], ok = fd.checked[x.id];
      h += `<div class="shop-item${ok ? ' ok' : ''}">
        <button class="chk" data-action="food-check" data-id="${x.id}" aria-label="abhaken">${ok ? '✓' : ''}</button>
        <button class="shop-main" data-action="food-product" data-id="${x.id}">
          <b>${esc(i.n)}</b>${i.keep ? '<span class="tag">Vorrat</span>' : ''}
          <span class="shop-pack">${fmtPacks(x)}</span>
          <span class="muted small">Du brauchst ${fmtAmt(x.id, x.total)}${hasRest(x) ? ` · Rest ${fmtAmt(x.id, x.rest)}${i.keep ? ' bleibt im Vorrat' : ''}` : ''}</span>
        </button></div>`;
    });
    h += `</div>`;
  }
  h += `<button class="btn ghost block mt" data-action="food-uncheck">Alle Haken entfernen</button>
    <p class="explain center">„Vorrat“ = lange haltbar. Hast du es schon zu Hause, einfach abhaken.</p>`;
  return h;
}

function productSheet(id) {
  const i = ING[id], fd = F();
  const x = fd.plan ? shoppingList(fd.plan).find(y => y.id === id) : null;
  const byDay = {};
  x?.uses.forEach(u => { (byDay[u.date] ||= []).push(u); });
  let h = `<h2 style="margin-top:0">${esc(i.aisle)}</h2><h1 style="margin-top:0">${esc(i.n)}</h1>
    <p class="muted">Packung: ${esc(i.packL)}${i.tip ? ` · ${esc(i.tip)}` : ''}</p>`;
  if (x) {
    h += `<div class="pr"><b>${fmtPacks(x)}</b> kaufen – du brauchst ${fmtAmt(id, x.total)}${hasRest(x) ? `, übrig bleiben ${fmtAmt(id, x.rest)}` : ''}.</div>
      <h2>So verteilt sich die Menge</h2>`;
    Object.entries(byDay).forEach(([d, us]) => {
      h += `<div class="sl"><span class="muted" style="min-width:74px">${fmtDate(d).slice(0, 10)}</span><span>${us.map(u => `${fmtAmt(id, u.g)} – ${esc(u.recipe)}`).join('<br>')}</span></div>`;
    });
  }
  h += `<h2>Nährwerte pro 100 ${i.unit || 'g'}</h2>
    <div class="tiles four"><div class="tile"><b>${fmt(i.k, 0)}</b><span>kcal</span></div><div class="tile"><b>${fmt(i.p, 1)}</b><span>Eiweiß</span></div>
    <div class="tile"><b>${fmt(i.c, 1)}</b><span>Kohlenh.</span></div><div class="tile"><b>${fmt(i.f, 1)}</b><span>Fett</span></div></div>`;
  if (fd.store === 'rewe') {
    h += `<p class="small muted">Tipp: Die REWE-Eigenmarke „ja!“ ist meist die günstigste Variante.</p>
      <a class="btn primary block center" href="${reweLink(id)}" target="_blank" rel="noopener">Bei REWE ansehen (mit Fotos)</a>`;
  } else {
    h += `<p class="small muted">Bei PENNY findest du das im Bereich <b>${esc(i.aisle)}</b>. PENNY hat keinen Online-Katalog mit Produktfotos – über REWE siehst du aber, wie solche Produkte aussehen.</p>
      <a class="btn ghost block center" href="${reweLink(id)}" target="_blank" rel="noopener">Beispielfotos bei REWE ansehen</a>`;
  }
  h += `<button class="btn block mt8" data-action="close-modal">Schließen</button>`;
  openModal(h);
}

function viewRecipes() {
  const flt = ui.recipeFilter;
  let h = `<div class="chips">${[['alle', 'Alle'], ...Object.entries(MEAL_TYPES)].map(([k, l]) =>
    `<button class="chip${flt === k ? ' on' : ''}" data-action="food-filter" data-k="${k}">${l}</button>`).join('')}</div><div class="rgrid">`;
  RECIPES.filter(r => flt === 'alle' || fits(r, flt)).forEach(r => {
    const m = recipeMacros(r);
    h += `<button class="rcard" data-action="food-recipe" data-id="${r.id}" data-f="1">${cover(r)}
      <div class="rcard-body"><span class="meal-slot">${MEAL_TYPES[r.type]} · ${r.min} Min.</span><b>${esc(r.name)}</b>
      <span class="muted small">${fmt(m.k, 0)} kcal · ${fmt(m.p, 0)} g Eiweiß</span></div></button>`;
  });
  return h + '</div>';
}

function viewRecipe(id, f = 1) {
  const r = R(id);
  if (!r) { ui.sub = null; return view(); }
  const m = recipeMacros(r, f);
  const opts = [...new Set([1, 1.5, 2, f])].sort((a, b) => a - b);
  return backBtn() + cover(r, 'big') + `<div class="meal-slot" style="margin-top:14px">${MEAL_TYPES[r.type]} · ${r.min} Min.</div><h1>${esc(r.name)}</h1>
    <div class="seg">${opts.map(v => `<button class="${v === f ? 'on' : ''}" data-action="food-portion" data-f="${v}">${fmtFactor(v)}</button>`).join('')}</div>
    <div class="tiles four"><div class="tile"><b>${fmt(m.k, 0)}</b><span>kcal</span></div><div class="tile"><b>${fmt(m.p, 0)} g</b><span>Eiweiß</span></div>
      <div class="tile"><b>${fmt(m.c, 0)} g</b><span>Kohlenh.</span></div><div class="tile"><b>${fmt(m.f, 0)} g</b><span>Fett</span></div></div>
    <h2>Zutaten</h2><div class="card">${r.ing.map(([iid, g]) =>
      `<button class="ing-row" data-action="food-product" data-id="${iid}"><span>${esc(ING[iid].n)}</span><b>${fmtAmt(iid, g * f)}</b></button>`).join('')}
      <p class="explain">Dazu: Salz, Pfeffer und Gewürze nach Geschmack.</p></div>
    <h2>Zubereitung</h2><div class="card"><ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <button class="btn block" data-action="diary-add-recipe" data-id="${r.id}" data-f="${f}">＋ Als gegessen eintragen</button>`;
}

// ---------- Aktionen ----------
function foodAction(a, d) {
  const fd = F();
  switch (a) {
    case 'food-tab': ui.tab = 'food'; ui.sub = null; ui.foodTab = d.t; render(); window.scrollTo(0, 0); break;
    case 'food-prof': fd.profile[d.k] = d.v; save(); render(); break;
    case 'food-rhythm': fd.rhythm[d.k] = d.v === 'true' ? true : d.v === 'false' ? false : d.v; save(); render(); break;
    case 'food-days': fd.days = +d.n; save(); render(); break;
    case 'food-gen':
      if (fd.plan && !confirm('Neuen Plan erstellen? Der bisherige Plan und die Haken auf der Einkaufsliste werden ersetzt.')) return;
      fd.plan = genPlan(fd.days, Math.floor(Math.random() * 1e9)); fd.checked = {}; save(); render(); toast('Plan erstellt');
      break;
    case 'food-swap': {
      const day = fd.plan.days[+d.d], ml = day.meals[+d.m];
      const others = day.meals.map(x => x.id);
      const cands = RECIPES.filter(r => fits(r, ml.type) && !others.includes(r.id));
      if (!cands.length) { toast('Keine Alternative vorhanden'); return; }
      ml.id = cands[Math.floor(Math.random() * cands.length)].id;
      scaleDay(day.meals, targets());
      save(); render(); toast(`Getauscht: ${R(ml.id).name}`);
      break;
    }
    case 'food-recipe': go(ui.tab, { type: 'recipe', id: d.id, f: +d.f || 1 }); break;
    case 'food-portion': ui.sub.f = +d.f; render(); break;
    case 'food-filter': ui.recipeFilter = d.k; render(); break;
    case 'food-store': fd.store = d.s; save(); render(); break;
    case 'food-check': fd.checked[d.id] = !fd.checked[d.id]; save(); render(); break;
    case 'food-uncheck': fd.checked = {}; save(); render(); break;
    case 'food-product': productSheet(d.id); break;
    default: if (typeof diaryAction === 'function') diaryAction(a, d);
  }
}

document.addEventListener('input', e => {
  const k = e.target.dataset.fp;
  if (!k) return;
  const v = k === 'pal' ? +e.target.value : num(e.target.value);
  F().profile[k] = v && v > 0 ? v : null;
  saveSoon();
});
document.addEventListener('change', e => {
  if (e.target.dataset.fp) { save(); render(); }
});
