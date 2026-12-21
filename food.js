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

  // Erweiterung – alles Standardsortiment bei REWE und PENNY
  joghurt:      { n: 'Naturjoghurt 1,5 %', k: 48, p: 4.3, c: 5, f: 1.5, pack: 500, packL: '500-g-Becher', aisle: 'Kühlregal', s: 'naturjoghurt 1,5', tip: 'ungesüßt' },
  frischkaese:  { n: 'Frischkäse light', k: 110, p: 9, c: 4, f: 6, pack: 200, packL: '200-g-Packung', aisle: 'Kühlregal', s: 'frischkäse leicht', tip: '„leicht“ oder „light“' },
  feta:         { n: 'Feta / Hirtenkäse light', k: 175, p: 20, c: 1, f: 10, pack: 200, packL: '200-g-Packung', aisle: 'Kühlregal', s: 'feta leicht', tip: 'normaler Feta geht auch (mehr Fett)' },
  gouda:        { n: 'Gouda light in Scheiben', k: 270, p: 30, c: 0, f: 16, pack: 150, packL: '150-g-Packung', piece: 20, pieceL: 'Scheibe', pieceP: 'Scheiben', aisle: 'Kühlregal', s: 'gouda leicht scheiben' },
  schinken:     { n: 'Putenbrust-Aufschnitt', k: 100, p: 20, c: 1, f: 1.5, pack: 100, packL: '100-g-Packung', aisle: 'Kühlregal', s: 'putenbrust aufschnitt', tip: 'oder Kochschinken, möglichst mager' },
  hummus:       { n: 'Hummus', k: 280, p: 7, c: 12, f: 22, pack: 200, packL: '200-g-Becher', aisle: 'Kühlregal', s: 'hummus' },
  gnocchi:      { n: 'Gnocchi (Kühlregal)', k: 150, p: 3.5, c: 33, f: 0.5, pack: 500, packL: '500-g-Packung', aisle: 'Kühlregal', s: 'gnocchi', keep: true },
  putenbrust:   { n: 'Putenbrust / Putenschnitzel', k: 105, p: 24, c: 0, f: 1, pack: 400, packL: '400-g-Packung', aisle: 'Fleisch', s: 'putenschnitzel' },
  rinderhack:   { n: 'Rinderhackfleisch (mager)', k: 135, p: 21, c: 0, f: 5.5, pack: 400, packL: '400-g-Packung', aisle: 'Fleisch', s: 'rinderhackfleisch', tip: 'am besten „mager“ oder 5 % Fett; normales Hack hat deutlich mehr Fett' },
  garnelen:     { n: 'Garnelen (TK, roh)', k: 70, p: 16, c: 0.5, f: 0.8, pack: 250, packL: 'TK-Packung 250 g', aisle: 'Tiefkühl', s: 'garnelen tiefgefroren', keep: true },
  seelachs:     { n: 'Alaska-Seelachsfilet (TK)', k: 75, p: 17, c: 0, f: 0.8, pack: 400, packL: 'TK-Packung 400 g', aisle: 'Tiefkühl', s: 'alaska seelachs filet', keep: true },
  erbsen:       { n: 'Erbsen (TK)', k: 80, p: 6, c: 11, f: 0.5, pack: 450, packL: 'TK-Beutel 450 g', aisle: 'Tiefkühl', s: 'erbsen tiefgefroren', keep: true },
  pfannengemuese:{ n: 'Gemüsemischung (TK)', k: 40, p: 2, c: 5, f: 0.5, pack: 750, packL: 'TK-Beutel 750 g', aisle: 'Tiefkühl', s: 'gemüsemischung tiefgefroren', keep: true, tip: 'z. B. Asia-, Wok- oder Kaisergemüse' },
  tomaten_d:    { n: 'Gehackte Tomaten (Dose)', k: 22, p: 1.2, c: 3.5, f: 0.2, pack: 400, packL: 'Dose 400 g', aisle: 'Konserven', s: 'tomaten gehackt dose', keep: true },
  kichererbsen: { n: 'Kichererbsen (Dose)', k: 120, p: 7, c: 16, f: 2.5, pack: 240, packL: 'Dose (240 g abgetropft)', aisle: 'Konserven', s: 'kichererbsen dose', keep: true },
  couscous:     { n: 'Couscous', k: 355, p: 12, c: 70, f: 2, pack: 500, packL: '500-g-Packung', aisle: 'Reis & Nudeln', s: 'couscous', keep: true, tip: 'Mengen sind Trockengewicht' },
  toast:        { n: 'Vollkorntoast', k: 245, p: 9, c: 42, f: 3.5, pack: 500, packL: '500-g-Packung', piece: 25, pieceL: 'Scheibe', pieceP: 'Scheiben', aisle: 'Brot', s: 'vollkorntoast', keep: true },
  broetchen:    { n: 'Vollkornbrötchen (Aufback)', k: 250, p: 9, c: 46, f: 2.5, pack: 360, packL: 'Packung (6 Stück)', piece: 60, pieceL: 'Brötchen', pieceP: 'Brötchen', aisle: 'Brot', s: 'vollkornbrötchen aufbacken', keep: true },
  reiswaffeln:  { n: 'Reiswaffeln', k: 385, p: 8, c: 81, f: 3, pack: 100, packL: '100-g-Packung', piece: 8, pieceL: 'Reiswaffel', pieceP: 'Reiswaffeln', aisle: 'Frühstück & Müsli', s: 'reiswaffeln', keep: true },
  kakao:        { n: 'Backkakao (ungesüßt)', k: 350, p: 20, c: 11, f: 21, pack: 125, packL: '125-g-Dose', aisle: 'Öl & Backen', s: 'backkakao', keep: true },
  sojasauce:    { n: 'Sojasauce', k: 60, p: 8, c: 6, f: 0, pack: 150, packL: 'Flasche 150 ml', unit: 'ml', aisle: 'Asia & International', s: 'sojasauce', keep: true },
  zucchini:     { n: 'Zucchini', k: 19, p: 1.6, c: 2, f: 0.4, pack: 250, packL: 'Stück (lose)', piece: 250, pieceL: 'Zucchini', pieceP: 'Zucchini', aisle: 'Obst & Gemüse', s: 'zucchini' },
  champignons:  { n: 'Champignons (braun)', k: 22, p: 3, c: 0.5, f: 0.3, pack: 250, packL: '250-g-Schale', aisle: 'Obst & Gemüse', s: 'champignons' },
  moehren:      { n: 'Möhren', k: 36, p: 0.9, c: 7, f: 0.2, pack: 1000, packL: '1-kg-Beutel', piece: 80, pieceL: 'Möhre', pieceP: 'Möhren', aisle: 'Obst & Gemüse', s: 'möhren', keep: true },
  salat:        { n: 'Salatmischung (Beutel)', k: 18, p: 1.3, c: 2, f: 0.3, pack: 150, packL: '150-g-Beutel', aisle: 'Obst & Gemüse', s: 'salatmischung', tip: 'oder Rucola, Feldsalat – schnell verbrauchen' },
  avocado:      { n: 'Avocado', k: 160, p: 2, c: 2, f: 15, pack: 170, packL: 'Stück (lose)', piece: 170, pieceL: 'Avocado', pieceP: 'Avocados', aisle: 'Obst & Gemüse', s: 'avocado' },
  suesskartoffel:{ n: 'Süßkartoffeln', k: 86, p: 1.6, c: 20, f: 0.1, pack: 1000, packL: '1-kg-Beutel', aisle: 'Obst & Gemüse', s: 'süßkartoffeln', keep: true, tip: 'oft auch lose' },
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

  { id: 'powerbowl', name: 'Quark-Power-Bowl', emoji: '💪', type: 'fruehstueck', min: 3,
    ing: [['magerquark', 500], ['beeren', 150], ['haferflocken', 60], ['mandeln', 20]],
    steps: ['Beeren 1–2 Minuten in der Mikrowelle erwärmen (oder am Vorabend in den Kühlschrank zum Auftauen stellen).', 'Quark mit einem Schuss Wasser oder Milch cremig rühren.', 'Haferflocken, warme Beeren und gehackte Mandeln darübergeben. Wer es süßer mag: 1 TL Honig.', 'Tipp: Abends vorbereiten und morgens direkt aus dem Kühlschrank nehmen.'] },

  // ---------- Erweiterung: Frühstück ----------
  { id: 'pancakes', name: 'Protein-Pancakes mit Beeren', emoji: '🥞', type: 'fruehstueck', min: 15,
    ing: [['haferflocken', 60], ['eier', 120], ['magerquark', 150], ['banane', 120], ['beeren', 100], ['oel', 5]],
    steps: ['Haferflocken, Eier, Quark und die halbe Banane pürieren oder mit der Gabel gut verrühren.', 'In wenig Öl kleine Pancakes bei mittlerer Hitze von beiden Seiten je 2 Minuten backen.', 'Mit Beeren und der restlichen Banane servieren.'] },
  { id: 'schokooats', name: 'Schoko-Porridge mit Banane', emoji: '🍫', type: 'fruehstueck', min: 10,
    ing: [['haferflocken', 60], ['milch', 250], ['kakao', 10], ['magerquark', 150], ['banane', 120]],
    steps: ['Haferflocken mit Milch und Kakao aufkochen und 3–4 Minuten quellen lassen.', 'Quark unterrühren.', 'Mit Bananenscheiben toppen.'] },
  { id: 'apfelporridge', name: 'Apfel-Zimt-Porridge', emoji: '🍏', type: 'fruehstueck', min: 10,
    ing: [['haferflocken', 60], ['milch', 200], ['skyr', 150], ['apfel', 150], ['mandeln', 10]],
    steps: ['Apfel klein würfeln und mit Haferflocken, Milch und 1 TL Zimt aufkochen.', '3–4 Minuten quellen lassen, dann den Skyr unterrühren.', 'Mit gehackten Mandeln bestreuen.'] },
  { id: 'toastei', name: 'Vollkorntoast mit Rührei & Putenbrust', emoji: '🍞', type: 'fruehstueck', also: ['klein'], min: 10,
    ing: [['toast', 75], ['eier', 180], ['schinken', 50], ['tomaten', 100], ['oel', 5]],
    steps: ['Toast rösten.', 'Eier verquirlen, salzen, pfeffern und im Öl zu Rührei stocken lassen.', 'Toast mit Putenbrust und Rührei belegen, Tomaten dazu.'] },
  { id: 'joghurtmuesli', name: 'Joghurt-Müsli mit Apfel', emoji: '🥛', type: 'fruehstueck', min: 5,
    ing: [['joghurt', 200], ['magerquark', 100], ['haferflocken', 50], ['apfel', 150], ['mandeln', 10], ['honig', 10]],
    steps: ['Joghurt und Quark glatt rühren.', 'Apfel klein schneiden.', 'Mit Haferflocken, Apfel und Mandeln mischen und mit Honig süßen.'] },
  { id: 'broetchenfrueh', name: 'Vollkornbrötchen mit Frischkäse & Putenbrust', emoji: '🥯', type: 'fruehstueck', also: ['klein'], min: 15,
    ing: [['broetchen', 120], ['frischkaese', 40], ['schinken', 60], ['gurke', 80], ['tomaten', 60]],
    steps: ['Brötchen nach Packungsanweisung aufbacken.', 'Mit Frischkäse bestreichen und mit Putenbrust, Gurke und Tomate belegen.'] },
  { id: 'fetaomelett', name: 'Spinat-Feta-Omelett mit Toast', emoji: '🧀', type: 'fruehstueck', min: 10,
    ing: [['eier', 180], ['spinat', 100], ['feta', 40], ['toast', 50], ['oel', 5]],
    steps: ['Spinat im Öl antauen lassen.', 'Eier verquirlen, darübergießen und den Feta darüberbröseln.', 'Bei geschlossenem Deckel stocken lassen und mit Toast essen.'] },
  { id: 'avocadobrot', name: 'Avocado-Ei-Brot', emoji: '🥑', type: 'fruehstueck', also: ['klein'], min: 10,
    ing: [['brot', 100], ['avocado', 85], ['eier', 120], ['tomaten', 60]],
    steps: ['Eier 8 Minuten kochen.', 'Avocado mit Salz, Pfeffer und etwas Zitrone zerdrücken und aufs Brot streichen.', 'Mit Ei- und Tomatenscheiben belegen.'] },

  // ---------- Erweiterung: Kleinigkeiten für mittags ----------
  { id: 'putenwrap', name: 'Puten-Frischkäse-Wrap', emoji: '🌯', type: 'klein', min: 5,
    ing: [['wraps', 124], ['schinken', 100], ['frischkaese', 40], ['salat', 30], ['tomaten', 80], ['gurke', 60]],
    steps: ['Wraps mit Frischkäse bestreichen.', 'Mit Salat, Putenbrust, Tomaten und Gurke belegen.', 'Fest einrollen und halbieren – gut zum Mitnehmen.'] },
  { id: 'couscoussalat', name: 'Couscous-Salat mit Feta & Kichererbsen', emoji: '🥗', type: 'klein', min: 15,
    ing: [['couscous', 70], ['kichererbsen', 100], ['feta', 60], ['gurke', 100], ['tomaten', 100], ['paprika', 80], ['oel', 5]],
    steps: ['Couscous mit der gleichen Menge kochendem Salzwasser übergießen und 5 Minuten quellen lassen.', 'Gemüse würfeln, Kichererbsen abspülen.', 'Alles mischen, Feta darüberbröseln und mit Öl, Zitrone, Salz und Pfeffer abschmecken.'] },
  { id: 'nudelsalat', name: 'Protein-Nudelsalat', emoji: '🥙', type: 'klein', min: 20,
    ing: [['nudeln', 70], ['schinken', 80], ['erbsen', 80], ['mais', 50], ['paprika', 80], ['joghurt', 100]],
    steps: ['Nudeln kochen, Erbsen in den letzten 2 Minuten mitgaren, abschrecken.', 'Putenbrust und Paprika klein schneiden.', 'Joghurt mit Salz, Pfeffer und 1 TL Senf verrühren und alles mischen. Hält sich 2 Tage im Kühlschrank.'] },
  { id: 'eiersalat', name: 'Eiersalat-Brot', emoji: '🥚', type: 'klein', min: 15,
    ing: [['eier', 180], ['joghurt', 60], ['brot', 100], ['gurke', 80]],
    steps: ['Eier hart kochen, pellen und hacken.', 'Mit Joghurt, Senf, Salz und Pfeffer verrühren (statt Mayo).', 'Auf das Brot geben, Gurkenscheiben dazu.'] },
  { id: 'haehnchensalat', name: 'Hähnchen-Salat-Bowl', emoji: '🥬', type: 'klein', min: 15,
    ing: [['haehnchen', 150], ['salat', 60], ['tomaten', 100], ['gurke', 100], ['mais', 50], ['feta', 30], ['oel', 10]],
    steps: ['Hähnchen würzen und in der Hälfte des Öls braten (oder abends mehr braten und kalt mitnehmen).', 'Salat, Tomaten, Gurke und Mais in eine Schüssel geben.', 'Hähnchen in Streifen und Feta darauf, mit restlichem Öl, Essig, Salz und Pfeffer anmachen.'] },
  { id: 'hummusbrot', name: 'Hummus-Brot mit Ei', emoji: '🫓', type: 'klein', min: 10,
    ing: [['brot', 100], ['hummus', 50], ['eier', 120], ['gurke', 80], ['tomaten', 60]],
    steps: ['Eier hart kochen.', 'Brot mit Hummus bestreichen.', 'Mit Ei, Gurke und Tomate belegen.'] },
  { id: 'kaesetoast', name: 'Schinken-Käse-Toast', emoji: '🥪', type: 'klein', min: 10,
    ing: [['toast', 100], ['schinken', 60], ['gouda', 40], ['tomaten', 80]],
    steps: ['Toastscheiben mit Putenbrust, Tomatenscheiben und Käse belegen.', 'Im Sandwichmaker, in der Pfanne oder im Ofen (200 °C, 6–8 Min.) überbacken.'] },
  { id: 'thunfischbroetchen', name: 'Thunfisch-Brötchen', emoji: '🐟', type: 'klein', min: 10,
    ing: [['broetchen', 120], ['thunfisch', 150], ['skyr', 40], ['mais', 40], ['salat', 20]],
    steps: ['Brötchen aufbacken.', 'Thunfisch mit Skyr, Mais, Salz und Pfeffer verrühren.', 'Brötchen mit Salat und Thunfischcreme füllen.'] },
  { id: 'quarkdip', name: 'Gemüsesticks mit Kräuterquark & Brot', emoji: '🥕', type: 'klein', also: ['snack'], min: 10,
    ing: [['magerquark', 250], ['moehren', 150], ['paprika', 100], ['gurke', 100], ['brot', 50]],
    steps: ['Quark mit etwas Wasser, Salz, Pfeffer und Kräutern cremig rühren.', 'Möhren, Paprika und Gurke in Sticks schneiden.', 'Mit dem Brot zum Dippen essen.'] },
  { id: 'caprese', name: 'Tomate-Mozzarella mit Putenbrust & Brot', emoji: '🍅', type: 'klein', min: 5,
    ing: [['mozzarella', 125], ['tomaten', 200], ['schinken', 50], ['salat', 30], ['brot', 50]],
    steps: ['Tomaten und Mozzarella in Scheiben schneiden.', 'Mit Salat und Putenbrust anrichten, mit Salz, Pfeffer und Balsamico würzen.', 'Brot dazu.'] },
  { id: 'huettenbowl', name: 'Hüttenkäse-Bowl mit Avocado', emoji: '🥒', type: 'klein', min: 5,
    ing: [['huettenkaese', 200], ['avocado', 85], ['tomaten', 100], ['gurke', 80], ['brot', 50]],
    steps: ['Avocado, Tomaten und Gurke würfeln.', 'Auf den körnigen Frischkäse geben, salzen und pfeffern.', 'Brot dazu.'] },

  // ---------- Erweiterung: Warm ----------
  { id: 'bolognese', name: 'Bolognese mit Vollkornnudeln', emoji: '🍝', type: 'haupt', min: 30,
    ing: [['nudeln', 100], ['rinderhack', 150], ['tomaten_d', 200], ['moehren', 80], ['zwiebel', 60], ['oel', 5]],
    steps: ['Nudeln kochen.', 'Zwiebel und Möhre fein würfeln, Hack im Öl krümelig braten.', 'Gemüse kurz mitbraten, Tomaten dazu, mit Salz, Pfeffer und Oregano 15 Minuten köcheln.', 'Mit den Nudeln servieren.'] },
  { id: 'chilicarne', name: 'Chili con Carne mit Reis', emoji: '🌶️', type: 'haupt', min: 30,
    ing: [['rinderhack', 150], ['kidney', 125], ['mais', 70], ['tomaten_d', 200], ['paprika', 100], ['zwiebel', 60], ['reis', 60]],
    steps: ['Reis kochen.', 'Hack ohne Fett krümelig anbraten, gewürfelte Zwiebel und Paprika mitbraten.', 'Tomaten, Bohnen und Mais dazu, mit Chili, Kreuzkümmel, Paprikapulver und Salz 15 Minuten köcheln.', 'Mit dem Reis servieren.'] },
  { id: 'curryhaehnchen', name: 'Hähnchen-Curry mit Reis', emoji: '🍛', type: 'haupt', min: 25,
    ing: [['haehnchen', 180], ['kokosmilch', 100], ['pfannengemuese', 200], ['reis', 75], ['oel', 5]],
    steps: ['Reis kochen.', 'Hähnchen in Würfel schneiden und im Öl anbraten, 1–2 TL Currypulver kurz mitrösten.', 'Gemüse und Kokosmilch dazugeben und 8 Minuten köcheln.', 'Salzen und mit dem Reis servieren.'] },
  { id: 'garnelenreis', name: 'Garnelen-Gemüse-Reispfanne', emoji: '🍤', type: 'haupt', min: 20,
    ing: [['garnelen', 200], ['pfannengemuese', 250], ['reis', 80], ['sojasauce', 15], ['oel', 10]],
    steps: ['Reis kochen (oder Reis vom Vortag nehmen).', 'Garnelen auftauen und im Öl 3 Minuten braten, herausnehmen.', 'Gemüse in der Pfanne 5 Minuten braten, Reis und Garnelen dazu.', 'Mit Sojasauce abschmecken.'] },
  { id: 'seelachs', name: 'Seelachs mit Kartoffeln & Erbsen', emoji: '🐠', type: 'haupt', min: 25,
    ing: [['seelachs', 200], ['kartoffeln', 350], ['erbsen', 150], ['oel', 10]],
    steps: ['Kartoffeln kochen.', 'Seelachs (aufgetaut) salzen, pfeffern und im Öl je Seite 3–4 Minuten braten.', 'Erbsen in wenig Wasser 4 Minuten garen.', 'Mit Zitrone servieren.'] },
  { id: 'geschnetzeltes', name: 'Puten-Champignon-Geschnetzeltes mit Reis', emoji: '🍄', type: 'haupt', min: 25,
    ing: [['putenbrust', 180], ['champignons', 200], ['frischkaese', 40], ['zwiebel', 60], ['reis', 70], ['oel', 5]],
    steps: ['Reis kochen.', 'Pute in Streifen schneiden und im Öl scharf anbraten, herausnehmen.', 'Zwiebel und Champignons in der Pfanne braten.', 'Frischkäse und 100 ml Wasser einrühren, Fleisch zurück in die Pfanne, mit Salz, Pfeffer und Paprika würzen.'] },
  { id: 'ofengemuese', name: 'Ofengemüse mit Feta & Kichererbsen', emoji: '🫑', type: 'haupt', min: 35,
    ing: [['kartoffeln', 200], ['zucchini', 200], ['paprika', 160], ['kichererbsen', 130], ['feta', 80], ['oel', 10]],
    steps: ['Ofen auf 200 °C vorheizen.', 'Kartoffeln, Zucchini und Paprika in Stücke schneiden, mit Kichererbsen, Öl, Salz und Kräutern mischen.', 'Auf dem Blech 25 Minuten backen, dann Feta darüberbröseln und 5 Minuten weiterbacken.'] },
  { id: 'gnocchipfanne', name: 'Gnocchi-Hähnchen-Pfanne', emoji: '🥘', type: 'haupt', min: 20,
    ing: [['gnocchi', 250], ['haehnchen', 150], ['tomaten', 150], ['spinat', 100], ['mozzarella', 40], ['oel', 10]],
    steps: ['Hähnchen würfeln und in der Hälfte des Öls braten, herausnehmen.', 'Gnocchi im restlichen Öl goldbraun braten.', 'Tomaten und Spinat dazu, bis der Spinat zusammenfällt.', 'Hähnchen zurück in die Pfanne, Mozzarella darüber zupfen und schmelzen lassen.'] },
  { id: 'burritobowl', name: 'Burrito-Bowl mit Hack', emoji: '🌮', type: 'haupt', min: 25,
    ing: [['reis', 70], ['rinderhack', 120], ['kidney', 100], ['mais', 60], ['paprika', 80], ['salat', 40], ['joghurt', 50]],
    steps: ['Reis kochen.', 'Hack anbraten und mit Paprikapulver, Kreuzkümmel und Salz würzen, Bohnen kurz mit erwärmen.', 'Reis, Hack, Mais, Paprika und Salat in einer Schüssel anrichten.', 'Mit einem Klecks Joghurt toppen.'] },
  { id: 'blech', name: 'Hähnchen-Kartoffel-Blech', emoji: '🍗', type: 'haupt', min: 40,
    ing: [['haehnchen', 180], ['kartoffeln', 350], ['moehren', 150], ['zucchini', 150], ['oel', 10]],
    steps: ['Ofen auf 200 °C vorheizen.', 'Kartoffeln und Möhren in Stücke schneiden, mit der Hälfte des Öls und Salz 15 Minuten backen.', 'Hähnchen und Zucchini würzen, mit dem restlichen Öl dazugeben und 20 Minuten weiterbacken.'] },
  { id: 'suesskartoffel', name: 'Süßkartoffel mit Hähnchen & Kräuterquark', emoji: '🍠', type: 'haupt', min: 35,
    ing: [['suesskartoffel', 350], ['haehnchen', 150], ['magerquark', 150], ['salat', 40], ['oel', 5]],
    steps: ['Süßkartoffel halbieren und bei 200 °C ca. 30 Minuten backen.', 'Hähnchen würzen und im Öl braten.', 'Quark mit Salz, Pfeffer und Kräutern verrühren.', 'Mit Salat anrichten.'] },
  { id: 'frikadellen', name: 'Frikadellen mit Kartoffelpüree & Erbsen', emoji: '🧆', type: 'haupt', min: 35,
    ing: [['rinderhack', 180], ['eier', 30], ['haferflocken', 15], ['zwiebel', 40], ['kartoffeln', 350], ['milch', 80], ['erbsen', 100], ['oel', 5]],
    steps: ['Kartoffeln schälen und 20 Minuten kochen, mit der warmen Milch zu Püree stampfen.', 'Hack mit Ei, Haferflocken, fein gehackter Zwiebel, Salz, Pfeffer und Senf verkneten, Frikadellen formen.', 'Im Öl je Seite 4–5 Minuten braten.', 'Erbsen garen und alles anrichten.'] },
  { id: 'wrappizza', name: 'Wrap-Pizza mit Hähnchen', emoji: '🍕', type: 'haupt', min: 20,
    ing: [['wraps', 124], ['tomaten_p', 80], ['haehnchen', 120], ['mozzarella', 60], ['paprika', 80], ['champignons', 80]],
    steps: ['Ofen auf 220 °C vorheizen, Hähnchen in dünne Streifen schneiden und kurz anbraten.', 'Wraps mit passierten Tomaten bestreichen, mit Oregano und Salz würzen.', 'Mit Hähnchen, Paprika, Champignons und Mozzarella belegen.', '8–10 Minuten backen, bis der Rand knusprig ist.'] },
  { id: 'eierreis', name: 'Gebratener Reis mit Ei & Gemüse', emoji: '🍚', type: 'haupt', min: 20,
    ing: [['reis', 80], ['eier', 180], ['erbsen', 100], ['moehren', 80], ['schinken', 60], ['sojasauce', 15], ['oel', 10]],
    steps: ['Reis kochen und abkühlen lassen (am besten Reis vom Vortag).', 'Möhren würfeln und mit den Erbsen im Öl 4 Minuten braten.', 'Reis und gewürfelte Putenbrust dazu, kräftig anbraten.', 'Eier darüber verquirlen, unterrühren bis sie stocken, mit Sojasauce würzen.'] },
  { id: 'putenschnitzel', name: 'Putenschnitzel mit Kartoffeln & Brokkoli', emoji: '🥩', type: 'haupt', min: 25,
    ing: [['putenbrust', 200], ['kartoffeln', 300], ['brokkoli', 200], ['oel', 10]],
    steps: ['Kartoffeln kochen.', 'Schnitzel salzen, pfeffern und im Öl je Seite 3–4 Minuten braten.', 'Brokkoli dämpfen und alles zusammen anrichten.'] },
  { id: 'linsenbolo', name: 'Linsen-Bolognese (vegetarisch)', emoji: '🫘', type: 'haupt', min: 25,
    ing: [['linsen', 70], ['nudeln', 80], ['tomaten_d', 250], ['moehren', 80], ['zwiebel', 60], ['feta', 30], ['oel', 5]],
    steps: ['Nudeln kochen.', 'Zwiebel und Möhre fein würfeln und im Öl anschwitzen.', 'Linsen, Tomaten und 150 ml Wasser dazu, 12–15 Minuten köcheln, mit Salz, Pfeffer und Oregano würzen.', 'Mit den Nudeln servieren und Feta darüberbröseln.'] },
  { id: 'lachspasta', name: 'Lachs-Spinat-Pasta', emoji: '🍜', type: 'haupt', min: 25,
    ing: [['nudeln', 100], ['lachs', 125], ['spinat', 150], ['frischkaese', 40]],
    steps: ['Nudeln kochen.', 'Lachs (aufgetaut) würfeln und in einer Pfanne 3–4 Minuten braten.', 'Spinat dazu, mit Frischkäse und einem Schuss Nudelwasser zu einer Soße rühren.', 'Mit Salz, Pfeffer und Zitrone abschmecken und mit den Nudeln mischen.'] },
  { id: 'gyros', name: 'Hähnchen-Gyros mit Tzatziki & Reis', emoji: '🥙', type: 'haupt', min: 25,
    ing: [['haehnchen', 180], ['reis', 70], ['joghurt', 100], ['gurke', 100], ['zwiebel', 40], ['salat', 40], ['oel', 10]],
    steps: ['Reis kochen.', 'Hähnchen in Streifen schneiden, mit Gyrosgewürz (oder Paprika, Oregano, Knoblauch) würzen und mit Zwiebelringen im Öl braten.', 'Für das Tzatziki die halbe Gurke raspeln und mit Joghurt, Salz und Knoblauch verrühren.', 'Mit Reis, Salat und restlicher Gurke anrichten.'] },

  // ---------- Erweiterung: Snacks ----------
  { id: 'reiswaffelsnack', name: 'Reiswaffeln mit Frischkäse & Putenbrust', emoji: '🍘', type: 'snack', min: 3,
    ing: [['reiswaffeln', 24], ['frischkaese', 30], ['schinken', 50]],
    steps: ['Reiswaffeln mit Frischkäse bestreichen und mit Putenbrust belegen.'] },
  { id: 'joghurtbeeren', name: 'Joghurt-Quark mit Beeren', emoji: '🍇', type: 'snack', min: 2,
    ing: [['joghurt', 150], ['magerquark', 150], ['beeren', 100]],
    steps: ['Joghurt und Quark verrühren und die Beeren darübergeben.'] },
  { id: 'eiersnack', name: 'Zwei Eier mit Gemüsesticks', emoji: '🥚', type: 'snack', min: 10,
    ing: [['eier', 120], ['moehren', 100], ['paprika', 80]],
    steps: ['Eier hart kochen (gut auf Vorrat für mehrere Tage).', 'Möhren und Paprika in Sticks schneiden.'] },
  { id: 'schokoquark', name: 'Schoko-Quark', emoji: '🍫', type: 'snack', min: 3,
    ing: [['magerquark', 250], ['kakao', 8], ['milch', 50], ['honig', 10]],
    steps: ['Quark mit Milch, Kakao und Honig cremig rühren – schmeckt wie Pudding.'] },
  { id: 'hummussticks', name: 'Hummus mit Gemüsesticks', emoji: '🥕', type: 'snack', min: 5,
    ing: [['hummus', 60], ['moehren', 120], ['gurke', 100], ['paprika', 80]],
    steps: ['Gemüse in Sticks schneiden und in den Hummus dippen.'] },
  { id: 'kakaoshake', name: 'Kakao-Quark-Shake', emoji: '🥤', type: 'snack', min: 3,
    ing: [['milch', 300], ['magerquark', 150], ['kakao', 8], ['honig', 10]],
    steps: ['Alles in einen Mixer oder Shaker geben und gut mixen.'] },
  { id: 'erdnusstoast', name: 'Erdnuss-Bananen-Toast', emoji: '🍌', type: 'snack', min: 3,
    ing: [['toast', 50], ['erdnussbutter', 15], ['banane', 60]],
    steps: ['Toast rösten, mit Erdnussmus bestreichen und mit Bananenscheiben belegen.'] },
];

// Alle Rezepte: mitgelieferte + eigene (gespeichert im Handy)
const ALL = () => RECIPES.concat(S.food?.mine || []);
const R = id => ALL().find(r => r.id === id);
// „pwo“ = Mittag nach dem Sport: schnell (≤ 20 Min.), warm oder kalt
const QUICK = 20;
const fits = (r, type) => type === 'pwo' ? (r.type === 'haupt' || r.type === 'klein') && r.min <= QUICK
  : r.type === type || (r.also || []).includes(type);
const slotLabel = t => t === 'pwo' ? `nach dem Sport (≤ ${QUICK} Min.)` : MEAL_TYPES[t];

// Bilder: Themenbild nach Hauptzutat (img/themes/<thema>.jpg).
// Ein Rezept mit photo: true nutzt stattdessen ein eigenes Foto unter img/recipes/<id>.jpg.
const THEMES = {
  haferbrei: 'Porridge & Haferflocken', quark: 'Quark, Skyr & Joghurt', pancakes: 'Pancakes', eier: 'Eier & Omelett',
  brot: 'Brot, Brötchen & Toast', wrap: 'Wraps', salat: 'Salate', bowl: 'Reis & Bowls', pasta: 'Pasta & Gnocchi',
  eintopf: 'Chili & Curry', fisch: 'Fisch & Garnelen', kartoffel: 'Kartoffeln & Fleisch', gemuese: 'Gemüse & Dips',
  shake: 'Shakes', obst: 'Obst & Nüsse',
};
const THEME_OF = {
  haferbrei: 'porridge oats schokooats apfelporridge joghurtmuesli',
  quark: 'powerbowl quarkbowl skyrbowl skyrbeeren erdnussquark joghurtbeeren schokoquark',
  pancakes: 'pancakes',
  eier: 'ruehrei fetaomelett omelett eiersnack',
  brot: 'huettenbrot quarkbrot toastei broetchenfrueh avocadobrot eiersalat hummusbrot kaesetoast thunfischbroetchen huettensnack reiswaffelsnack erdnusstoast',
  wrap: 'thunfischwrap eiwrap wraps putenwrap wrappizza',
  salat: 'tunasalat couscoussalat nudelsalat haehnchensalat caprese huettenbowl',
  bowl: 'chickenbowl garnelenreis eierreis geschnetzeltes gyros burritobowl',
  pasta: 'tunapasta pfanne bolognese linsenbolo lachspasta gnocchipfanne',
  eintopf: 'chili chilicarne linsencurry curryhaehnchen',
  fisch: 'lachs seelachs',
  kartoffel: 'ofenkartoffel blech suesskartoffel frikadellen putenschnitzel',
  gemuese: 'ofengemuese quarkdip hummussticks',
  shake: 'shake kakaoshake',
  obst: 'apfelmandel',
};
const THEME_BY_ID = {};
for (const [t, ids] of Object.entries(THEME_OF)) for (const id of ids.split(' ')) THEME_BY_ID[id] = t;
// Für eigene Rezepte: Thema aus der Hauptzutat erraten
function themeOf(r) {
  if (r.theme) return r.theme;
  if (THEME_BY_ID[r.id]) return THEME_BY_ID[r.id];
  const has = (...ids) => r.ing.some(([id]) => ids.includes(id));
  if (has('wraps')) return 'wrap';
  if (has('nudeln', 'gnocchi')) return 'pasta';
  if (has('lachs', 'seelachs', 'garnelen')) return 'fisch';
  if (has('kidney', 'kokosmilch', 'linsen')) return 'eintopf';
  if (has('reis', 'couscous')) return 'bowl';
  if (has('kartoffeln', 'suesskartoffel')) return 'kartoffel';
  if (has('haferflocken')) return 'haferbrei';
  if (has('brot', 'toast', 'broetchen', 'reiswaffeln')) return 'brot';
  if (has('salat')) return 'salat';
  if (has('eier')) return 'eier';
  if (has('magerquark', 'skyr', 'joghurt')) return r.ing.some(([id]) => id === 'milch') ? 'shake' : 'quark';
  if (has('apfel', 'banane', 'mandeln')) return 'obst';
  return 'gemuese';
}
const COVER_GRAD = { fruehstueck: ['#3a2f12', '#1b1a14'], klein: ['#1f3324', '#151a17'], haupt: ['#3a1f17', '#1a1615'], snack: ['#2c1f3a', '#18151c'] };
function cover(r, cls = '') {
  const [a, b] = COVER_GRAD[r.type] || COVER_GRAD.haupt;
  const yt = r.video && ytId(r.video);
  const src = yt ? `https://i.ytimg.com/vi/${yt}/${cls === 'big' ? 'hqdefault' : 'mqdefault'}.jpg` : r.photo ? `img/recipes/${r.id}.jpg` : `img/themes/${themeOf(r)}.jpg`;
  return `<div class="cover ${cls}" style="background:linear-gradient(135deg,${a},${b})"><span class="cover-emoji">${esc(r.emoji || '🍽️')}</span>
    <img src="${src}" alt="" loading="lazy" onerror="this.remove()"></div>`;
}

// ---------- Zustand ----------
function F() {
  if (!S.food) S.food = {};
  const f = S.food;
  f.profile ??= { sex: 'm', age: null, height: null, weight: null, pal: 1.55, goal: 'bulk' };
  f.rhythm ??= { bf: 'fix', lunch: 'pwo', snack: true }; // festes Frühstück, mittags Kleinigkeit, abends warm
  f.rhythm.bfId ??= 'powerbowl';
  f.store ??= 'rewe';
  f.days ??= 3;
  f.plan ??= null;
  f.checked ??= {};
  f.log ??= {};
  f.custom ??= [];
  f.prod ??= {}; // gewähltes Produkt je Zutat
  if (!f.rhythmV2) { f.rhythmV2 = true; if (f.rhythm.lunch === 'klein') f.rhythm.lunch = 'pwo'; } // neuer Standard: Mittag nach dem Sport
  f.mine ??= []; // eigene Rezepte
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
  // Mit Körperfett von der Waage (nicht älter als 60 Tage) genauer über die Magermasse (Katch-McArdle)
  const comp = weightsAsc().filter(x => x.fat != null).at(-1);
  const fresh = comp && (Date.now() - parseISO(comp.date).getTime()) < 60 * DAY;
  const lbm = fresh ? w * (1 - comp.fat / 100) : null;
  const bmr = lbm ? 370 + 21.6 * lbm : 10 * w + 6.25 * p.height - 5 * p.age + (p.sex === 'w' ? -161 : 5);
  const tdee = bmr * p.pal;
  const adj = { cut: -400, keep: 0, bulk: 300 }[p.goal] ?? 0;
  const kcal = Math.round((tdee + adj) / 10) * 10;
  const prot = Math.round(w * (p.goal === 'cut' ? 2.2 : 2.0));
  const fat = Math.round(w * 0.9);
  const carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  return { kcal, p: prot, f: fat, c: carbs, bmr: Math.round(bmr), tdee: Math.round(tdee), adj, w, lbm: lbm && Math.round(lbm * 10) / 10, fat: fresh ? comp.fat : null };
}

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Portionsgrößen in ¼-Schritten: Frühstück/Kleinigkeit und warmes Essen getrennt, Snacks fix.
function scaleDay(meals, T) {
  const k = m => recipeMacros(R(m.id)).k;
  const fixed = m => m.type === 'snack' || m.fixed;
  const light = m => !m.fixed && (m.type === 'fruehstueck' || m.type === 'klein');
  const main = m => !fixed(m) && !light(m); // warm und „nach dem Sport“
  const snackK = meals.filter(fixed).reduce((s, m) => s + k(m), 0);
  const lightK = meals.filter(light).reduce((s, m) => s + k(m), 0);
  const mainK = meals.filter(main).reduce((s, m) => s + k(m), 0);
  const steps = [];
  for (let v = 0.75; v <= 2.5001; v += 0.25) steps.push(v);
  let best = [1, 1], bestD = Infinity;
  for (const fl of steps) for (const fm of steps) {
    if (Math.abs(fl - fm) > 1 || fl > 2) continue;
    const diff = snackK + lightK * fl + mainK * fm - T.kcal;
    const d = Math.abs(diff) * (diff > 0 ? 1.2 : 1) + (fl + fm) * 5; // lieber leicht drunter, lieber kleinere Portionen
    if (d < bestD) { bestD = d; best = [fl, fm]; }
  }
  meals.forEach(m => { m.f = fixed(m) ? 1 : light(m) ? best[0] : best[1]; });
}
const dayMacros = meals => meals.reduce((s, m) => { const x = recipeMacros(R(m.id), m.f); s.k += x.k; s.p += x.p; s.c += x.c; s.f += x.f; return s; }, { k: 0, p: 0, c: 0, f: 0 });

function daySlots() {
  const r = F().rhythm, slots = [];
  if (r.bf === 'fix' && R(r.bfId)) slots.push(['Frühstück', 'fruehstueck', r.bfId]);
  else if (r.bf) slots.push(['Frühstück', 'fruehstueck']);
  slots.push(['Mittag', r.lunch === 'warm' ? 'haupt' : r.lunch === 'klein' ? 'klein' : 'pwo']);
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
    const ids = [], cur = { k: 0, p: 0 };
    const pick = (type, protein = false) => {
      // Eiweißdichte, die der Rest des Tages noch braucht – verhindert 250 g Eiweiß und zu wenig Kohlenhydrate
      const need = Math.max(0.03, (T.p - cur.p) / Math.max(400, T.kcal - cur.k));
      let best = null, bestS = -Infinity;
      for (const r of ALL().filter(x => fits(x, type) && !ids.includes(x.id))) {
        let s = rnd() * 1.2 + (r.own ? 0.4 : 0); // eigene Rezepte etwas häufiger
        if (history.at(-1)?.includes(r.id)) s -= 2.5;
        else if (history.at(-2)?.includes(r.id)) s -= 1.2;
        s -= 0.9 * history.flat().filter(x => x === r.id).length; // Abwechslung über den ganzen Plan
        for (const [id, g] of r.ing) if (!ING[id].keep && pantry[id] > 0) s += Math.min(1, pantry[id] / g) * 1.3;
        const mr = recipeMacros(r);
        if (protein) s += mr.p / mr.k * 20;
        else s -= Math.abs(mr.p / mr.k - need) * 45;
        if (s > bestS) { bestS = s; best = r; }
      }
      ids.push(best.id);
      const bm = recipeMacros(best); cur.k += bm.k; cur.p += bm.p;
      return best.id;
    };
    const slots = daySlots();
    for (const [, , fixId] of slots) if (fixId) { const fm = recipeMacros(R(fixId)); cur.k += fm.k; cur.p += fm.p; }
    const meals = slots.map(([slot, type, fixId]) => fixId ? { slot, type, id: fixId, fixed: true } : { slot, type, id: pick(type) });
    scaleDay(meals, T); // höchstens ein Snack – der Rest verteilt sich auf Mittag und Abend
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

// Verteilt jede Zutat in zeitlicher Reihenfolge auf Packungen: Welche Mahlzeit öffnet eine Packung,
// welche verbraucht den Rest davon, was bleibt am Ende übrig?
function allocate(plan) {
  const res = {};
  plan.days.forEach((day, di) => day.meals.forEach((m, mi) => {
    const r = R(m.id); if (!r) return;
    for (const [id, g0] of r.ing) {
      const i = ING[id]; let g = g0 * m.f;
      const a = res[id] ||= { id, packs: [], total: 0 };
      a.total += g;
      while (g > 1e-6) {
        let p = a.packs.at(-1);
        if (!p || p.left <= 1e-6) { p = { open: { di, mi }, uses: [], left: i.pack }; a.packs.push(p); }
        const take = Math.min(g, p.left);
        p.uses.push({ di, mi, g: take, rest: !(p.open.di === di && p.open.mi === mi) });
        p.left -= take; g -= take;
      }
    }
  }));
  return res;
}
// Woher kommt eine Zutat für diese Mahlzeit? → { rest: Packung schon offen (Tag), fresh: neue Packung }
function ingSource(alloc, id, di, mi) {
  const a = alloc[id]; if (!a) return null;
  const uses = a.packs.flatMap(p => p.uses.filter(u => u.di === di && u.mi === mi).map(u => ({ ...u, open: p.open })));
  const rest = uses.find(u => u.rest);
  return { rest: rest ? rest.open : null, fresh: uses.some(u => !u.rest) };
}

function shoppingList(plan) {
  const alloc = allocate(plan);
  return Object.values(alloc).map(a => {
    const uses = a.packs.flatMap(p => p.uses).map(u => ({ date: plan.days[u.di].date, slot: plan.days[u.di].meals[u.mi].slot, g: u.g, recipe: R(plan.days[u.di].meals[u.mi].id).name, di: u.di, mi: u.mi }));
    return { id: a.id, total: a.total, uses, packs: a.packs.length, rest: a.packs.at(-1)?.left || 0, alloc: a };
  });
}

// Produkte aus dem REWE-/PENNY-Sortiment (products.js)
const OFF_IMG = 'https://images.openfoodfacts.org/images/products/';
function productsFor(id) {
  const st = storeName(F().store), all = (typeof PRODUCTS !== 'undefined' && PRODUCTS[id]) || [];
  return [...all.filter(p => p.st === st), ...all.filter(p => p.st !== st)];
}
function selProduct(id) {
  const list = productsFor(id), code = F().prod[id];
  return list.find(p => p.c === code) || list[0] || null;
}
const prodImg = (p, size = 200) => p ? OFF_IMG + p.i.replace(/\.(100|200|400)\.jpg$/, `.${size}.jpg`) : '';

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
const dayShort = (plan, di) => ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][parseISO(plan.days[di].date).getDay()];

// ---------- Ansichten ----------
function viewFood() {
  const T = targets();
  if (!ui.foodTab) ui.foodTab = T ? 'today' : 'need';
  const tabs = [['today', 'Heute'], ['plan', 'Plan'], ['shop', 'Einkauf'], ['recipes', 'Rezepte'], ['need', 'Bedarf']];
  let h = `<div class="page-head"><h1>Essen</h1></div>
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
    <label class="lbl">Frühstück</label>${seg('bf', [['fix', 'Immer gleich'], [true, 'Wechselnd'], [false, 'Keins']], r, 'food-rhythm')}
    ${r.bf === 'fix' ? bfFixBox(r) : ''}
    <label class="lbl">Mittags</label>${seg('lunch', [['pwo', 'Nach dem Sport'], ['klein', 'Kleinigkeit'], ['warm', 'Warm']], r, 'food-rhythm')}
    ${r.lunch === 'pwo' || !r.lunch ? `<p class="explain" style="margin-top:-4px">Schnelle Gerichte mit max. ${QUICK} Minuten – warm oder kalt, mit Eiweiß und Kohlenhydraten zur Erholung.</p>` : ''}
    <label class="lbl">Abends</label><div class="seg"><button class="on" disabled>Warm essen</button></div>
    <label class="lbl">Snack zwischendurch</label>${seg('snack', [[true, 'Ein Snack'], [false, 'Kein Snack']], r, 'food-rhythm')}
    <p class="explain">Danach richtet sich der Essensplan. Die Portionen werden so verteilt, dass du trotzdem auf dein Tagesziel kommst.</p>
  </div>`;
  if (!T) return h + `<div class="card muted small">Trag Alter, Größe und Gewicht ein – dann berechnet die App deinen Tagesbedarf.</div>`;
  const bar = (l, g, kcal, cls) => `<div class="mbar"><div class="mbar-top"><span>${l}</span><b>${g} g</b></div>
    <div class="progress"><div class="${cls}" style="width:${Math.round(kcal / T.kcal * 100)}%"></div></div><span class="muted small">${Math.round(kcal / T.kcal * 100)} % der Kalorien</span></div>`;
  h += `<h2>Dein Tagesziel</h2><div class="card hero center">
    <div class="hero-title">${fmt(T.kcal, 0)} kcal</div>
    <div class="muted small">Grundumsatz ${fmt(T.bmr, 0)}${T.lbm ? ` (aus ${fmt(T.lbm, 1)} kg Magermasse, ${fmt(T.fat, 1)} % Körperfett)` : ''} · Gesamtumsatz ${fmt(T.tdee, 0)} · ${T.adj > 0 ? '+' + T.adj + ' für Muskelaufbau' : T.adj < 0 ? T.adj + ' zum Abnehmen' : 'Gewicht halten'}</div>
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

function bfFixBox(r) {
  const cur = R(r.bfId) || R('powerbowl'), m = recipeMacros(cur);
  const list = ALL().filter(x => fits(x, 'fruehstueck'));
  return `<div class="bf-fix">
    <select id="bf-fix">${list.map(x => `<option value="${x.id}" ${x.id === cur.id ? 'selected' : ''}>${esc((x.own ? '★ ' : '') + x.name)}</option>`).join('')}</select>
    <button class="bf-fix-main" data-action="food-recipe" data-id="${cur.id}" data-f="1">${cover(cur, 'thumb')}
      <span><b>${esc(cur.name)}</b><span class="muted small">${fmt(m.k, 0)} kcal · ${fmt(m.p, 0)} g Eiweiß · ${fmt(m.c, 0)} g Kohlenh.</span></span></button>
    <p class="explain">Jeden Tag gleich und immer 1 Portion – der Rest des Tages wird passend dazu geplant. Eigene Version? Leg ein eigenes Rezept als „Frühstück“ an, dann kannst du es hier auswählen.</p>
  </div>`;
}

function viewMealPlan(T) {
  if (!T) return `<div class="card"><p>Trag zuerst deine Daten ein, damit die App weiß, wie viel du essen solltest.</p>
    <button class="btn primary block" data-action="food-tab" data-t="need">Bedarf berechnen</button></div>`;
  const fd = F(), plan = fd.plan;
  let h = `<div class="card">
    <div class="cyc-head"><b>Ziel: ${fmt(T.kcal, 0)} kcal · ${T.p} g Eiweiß</b></div>
    <p class="muted small" style="margin:4px 0 0">${daySlots().map(([s, t]) => `${s}: ${slotLabel(t)}`).join(' · ')}</p>
    <label class="lbl" style="margin-top:10px">Wie viele Tage planen?</label>
    <div class="seg">${[1, 3, 5, 7].map(n => `<button class="${fd.days === n ? 'on' : ''}" data-action="food-days" data-n="${n}">${n} ${n === 1 ? 'Tag' : 'Tage'}</button>`).join('')}</div>
    <button class="btn primary block" data-action="food-gen">${plan ? 'Neuen Plan erstellen' : 'Plan erstellen'}</button>
    ${plan ? '<p class="explain">Angebrochene Packungen werden an den Folgetagen gezielt aufgebraucht. Mit den Pfeilen tauschst du einzelne Gerichte.</p>' : ''}
  </div>`;
  if (!plan) return h + `<div class="card muted small">Die App stellt dir aus ${ALL().length} Rezepten einen Plan zusammen, der zu deinem Kalorien- und Eiweißziel und deinem Rhythmus passt – inklusive Einkaufsliste.</div>`;
  const alloc = allocate(plan);
  plan.days.forEach((day, di) => {
    const m = dayMacros(day.meals);
    h += `<h2>${fmtDate(day.date)}${day.date === isoDate(new Date()) ? ' · Heute' : ''}</h2><div class="card">
      <div class="day-tot"><span><b>${fmt(m.k, 0)}</b> / ${fmt(T.kcal, 0)} kcal</span><span><b>${fmt(m.p, 0)}</b> / ${T.p} g Eiweiß</span></div>
      <div class="progress"><div style="width:${Math.min(100, m.k / T.kcal * 100)}%"></div></div>`;
    day.meals.forEach((ml, mi) => {
      const r = R(ml.id), x = recipeMacros(r, ml.f);
      const rests = r.ing.filter(([id]) => !ING[id].keep && ingSource(alloc, id, di, mi)?.rest).map(([id]) => ING[id].n.split(/[ (/]/)[0]);
      h += `<div class="meal">
        ${cover(r, 'thumb')}
        <button class="meal-main" data-action="food-recipe" data-id="${r.id}" data-f="${ml.f}" data-d="${di}" data-m="${mi}">
          <span class="meal-slot">${ml.slot}<span class="meal-time">${ico('clock')} ${r.min} Min.</span></span><b>${esc(r.name)}</b>
          <span class="muted small">${fmtFactor(ml.f)} · ${fmt(x.k, 0)} kcal · ${fmt(x.p, 0)} g Eiweiß</span>
          ${rests.length ? `<span class="rest-tag">${ico('leaf')} Reste: ${esc(rests.join(', '))}</span>` : ''}</button>`;
      h += `
        ${ml.fixed ? '<span class="icon-btn dim" title="Festes Frühstück">' + ico('pin') + '</span>' : `<button class="icon-btn" data-action="food-swap" data-d="${di}" data-m="${mi}" aria-label="Gericht tauschen">${ico('swap')}</button>`}
      </div>`;
    });
    h += `</div>`;
  });
  h += `<button class="btn block" data-action="food-tab" data-t="shop">${ico('cart')} Zur Einkaufsliste</button>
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
      </div>
    <p class="muted small">Für ${fd.plan.days.length} ${fd.plan.days.length === 1 ? 'Tag' : 'Tage'}. Tippe auf ein Produkt: Fotos, andere Marken und wann du die Reste verbrauchst.</p>`;
  for (const aisle of AISLES) {
    const items = list.filter(x => ING[x.id].aisle === aisle);
    if (!items.length) continue;
    h += `<h2>${aisle}</h2><div class="card shop">`;
    items.forEach(x => {
      const i = ING[x.id], ok = fd.checked[x.id], p = selProduct(x.id);
      h += `<div class="shop-item${ok ? ' ok' : ''}">
        <button class="chk" data-action="food-check" data-id="${x.id}" aria-label="abhaken">${ok ? '✓' : ''}</button>
        <button class="shop-thumb" data-action="food-product" data-id="${x.id}" aria-label="Produkt ansehen">${p ? `<img src="${prodImg(p)}" alt="" loading="lazy" onerror="this.remove()">` : ico('cart')}</button>
        <button class="shop-main" data-action="food-product" data-id="${x.id}">
          <b>${esc(i.n)}</b>${i.keep ? '<span class="tag">Vorrat</span>' : ''}
          ${p ? `<span class="shop-brand">${esc(p.b)} · ${esc(p.n)}${p.q ? ' · ' + esc(p.q) : ''}</span>` : ''}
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

function productSheet(id, ctx = null) {
  ui.psCtx = { id, ctx };
  const i = ING[id], fd = F(), plan = fd.plan, p = selProduct(id), list = productsFor(id);
  const x = plan ? shoppingList(plan).find(y => y.id === id) : null;
  let h = `<div class="ps-head">
      ${p ? `<img class="ps-img" src="${prodImg(p, 400)}" alt="" onerror="this.remove()">` : '<div class="ps-img ps-none">' + ico('cart') + '</div>'}
      <div><div class="eyebrow">${esc(i.aisle)}</div><h2 class="ps-title">${esc(i.n)}</h2>
        ${p ? `<div class="small"><span class="st-tag ${p.st.toLowerCase()}">${p.st}</span> <b>${esc(p.b)}</b> · ${esc(p.n)}${p.q ? ' · ' + esc(p.q) : ''}</div>` : ''}
        <div class="muted small">Gerechnet mit: ${esc(i.packL)}${i.tip ? ' · ' + esc(i.tip) : ''}</div></div>
    </div>`;
  if (x) {
    h += `<div class="pr"><b>${fmtPacks(x)}</b> kaufen – du brauchst ${fmtAmt(id, x.total)}${hasRest(x) ? `, am Ende übrig: ${fmtAmt(id, x.rest)}` : ''}.</div>
      <h3 class="ps-h">So wird jede Packung verbraucht</h3>`;
    const colors = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
    x.alloc.packs.forEach((pk, k) => {
      const ord = [];
      pk.uses.forEach(u => { if (!ord.some(o => o.di === u.di && o.mi === u.mi)) ord.push(u); });
      h += `<div class="pack"><div class="pack-name">${x.alloc.packs.length > 1 ? `Packung ${k + 1}` : 'Deine Packung'} <span class="muted">· ${esc(i.packL)}</span></div>
        <div class="pack-bar">${pk.uses.map(u => { const c = colors[ord.findIndex(o => o.di === u.di && o.mi === u.mi) % colors.length];
          const cur = ctx && ctx.di === u.di && ctx.mi === u.mi; return `<span class="pack-seg ${c}${cur ? ' cur' : ''}" style="width:${u.g / i.pack * 100}%"></span>`; }).join('')}${pk.left > 1 ? `<span class="pack-seg left" style="width:${pk.left / i.pack * 100}%"></span>` : ''}</div>
        <div class="pack-legend">${ord.map((u, n) => { const g = pk.uses.filter(v => v.di === u.di && v.mi === u.mi).reduce((s, v) => s + v.g, 0), ml = plan.days[u.di].meals[u.mi];
          const cur = ctx && ctx.di === u.di && ctx.mi === u.mi;
          return `<div class="pl${cur ? ' cur' : ''}"><i class="${colors[n % colors.length]}"></i><span><b>${dayShort(plan, u.di)}, ${esc(ml.slot)}</b> · ${esc(R(ml.id).name)}${u.rest ? ' <span class="rest-mini">' + ico('leaf') + ' Rest</span>' : ''}</span><em>${fmtAmt(id, g)}</em></div>`; }).join('')}
          ${pk.left > 1 ? `<div class="pl"><i class="left"></i><span class="muted">Übrig${i.keep ? ' – bleibt im Vorrat' : k === x.alloc.packs.length - 1 ? ' – für den nächsten Plan' : ''}</span><em>${fmtAmt(id, pk.left)}</em></div>` : ''}
        </div></div>`;
    });
  }
  if (list.length) {
    h += `<h3 class="ps-h">Passende Produkte</h3><div class="prod-row">${list.map(q => `<button class="prod-card${q === p ? ' on' : ''}" data-action="food-prod-pick" data-id="${id}" data-c="${q.c}">
        <img src="${prodImg(q)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span class="st-tag ${q.st.toLowerCase()}">${q.st}</span>
        <b>${esc(q.b)}</b><span>${esc(q.n)}</span><small class="muted">${esc(q.q)}</small></button>`).join('')}</div>
      <p class="explain">Tippe auf ein Produkt, um es als deins zu merken – es erscheint dann auf der Einkaufsliste. Fotos und Angaben: Open Food Facts (offene Produktdatenbank). Das Sortiment kann je Markt leicht abweichen.</p>`;
  } else h += `<p class="explain">Für diese Zutat ist noch kein Produktfoto hinterlegt. Du findest sie im Bereich <b>${esc(i.aisle)}</b>.</p>`;
  h += `<h3 class="ps-h">Nährwerte pro 100 ${i.unit || 'g'}</h3>
    <div class="tiles four"><div class="tile"><b>${fmt(i.k, 0)}</b><span>kcal</span></div><div class="tile"><b>${fmt(i.p, 1)}</b><span>Eiweiß</span></div>
    <div class="tile"><b>${fmt(i.c, 1)}</b><span>Kohlenh.</span></div><div class="tile"><b>${fmt(i.f, 1)}</b><span>Fett</span></div></div>
    <button class="btn block mt8" data-action="close-modal">Schließen</button>`;
  openModal(h);
}

// Tausch-Vorschläge: passende Gerichte, die möglichst vorhandene Reste nutzen und wenig Neues brauchen
function swapOptions(di, mi) {
  const fd = F(), plan = fd.plan, day = plan.days[di], ml = day.meals[mi];
  const strip = JSON.parse(JSON.stringify(plan)); strip.days[di].meals.splice(mi, 1);
  const base = allocate(strip);
  const waste = al => Object.values(al).reduce((s, a) => s + (ING[a.id].keep ? 0 : (a.packs.at(-1)?.left || 0) / ING[a.id].pack), 0);
  const w0 = waste(base);
  const near = new Set(plan.days.filter((_, k) => Math.abs(k - di) <= 1).flatMap(d => d.meals.map(m => m.id)));
  const inPlan = plan.days.flatMap(d => d.meals.map(m => m.id));
  return ALL().filter(r => fits(r, ml.type) && !near.has(r.id)).map(r => {
    const test = JSON.parse(JSON.stringify(plan)); test.days[di].meals[mi] = { ...ml, id: r.id };
    const al = allocate(test), buy = [], uses = [];
    for (const [id] of r.ing) {
      const n = (al[id]?.packs.length || 0) - (base[id]?.packs.length || 0);
      if (n > 0) buy.push(ING[id].n.split(/[ (/]/)[0]);
      else if (!ING[id].keep) uses.push(ING[id].n.split(/[ (/]/)[0]);
    }
    const cost = buy.length * 1 + (waste(al) - w0) * 2 - uses.length * 0.6 + inPlan.filter(x => x === r.id).length * 2.5;
    return { r, buy, uses, cost };
  }).sort((x, y) => x.cost - y.cost).slice(0, 6);
}

function swapSheet(di, mi) {
  const ml = F().plan.days[di].meals[mi], cur = R(ml.id);
  const opts = swapOptions(di, mi);
  openModal(`<h2 style="margin-top:0">Statt „${esc(cur.name)}“</h2>
    <p class="muted small">${esc(ml.slot)} · ${slotLabel(ml.type)}. Oben stehen Gerichte, die deine angebrochenen Packungen nutzen und wenig Neues brauchen.</p>
    ${opts.map(o => { const m = recipeMacros(o.r, ml.f); return `<button class="swap-row" data-action="food-swap-pick" data-d="${di}" data-m="${mi}" data-id="${o.r.id}">
      ${cover(o.r, 'thumb')}<span class="swap-main"><b>${esc(o.r.name)}</b>
      <span class="muted small">${ico('clock')} ${o.r.min} Min. · ${fmt(m.k, 0)} kcal · ${fmt(m.p, 0)} g Eiweiß</span>
      ${o.uses.length ? `<span class="rest-tag">${ico('leaf')} nutzt: ${esc(o.uses.join(', '))}</span>` : ''}
      ${o.buy.length ? `<span class="buy-tag">${ico('cart')} neu kaufen: ${esc(o.buy.join(', '))}</span>` : '<span class="rest-tag">✓ nichts Neues kaufen</span>'}</span></button>`; }).join('') || '<p class="muted">Keine Alternative gefunden.</p>'}
    <button class="btn ghost block mt8" data-action="close-modal">Abbrechen</button>`);
}

function viewRecipes() {
  const flt = ui.recipeFilter;
  let h = `<div class="chips">${[['alle', `Alle ${ALL().length}`], ['schnell', `${ico('clock')} ≤ ${QUICK} Min.`], ...Object.entries(MEAL_TYPES), ['mine', '★ Eigene']].map(([k, l]) =>
    `<button class="chip${flt === k ? ' on' : ''}" data-action="food-filter" data-k="${k}">${l}</button>`).join('')}</div><div class="rgrid">`;
  const list = ALL().filter(r => flt === 'alle' || (flt === 'mine' ? r.own : flt === 'schnell' ? r.min <= QUICK : fits(r, flt)));
  if (flt === 'mine' && !list.length) h += `</div><div class="card muted small">Noch keine eigenen Rezepte. Leg dein Lieblingsgericht an – die App rechnet die Nährwerte aus und nimmt es mit in den Essensplan.</div><div class="rgrid">`;
  list.forEach(r => {
    const m = recipeMacros(r);
    h += `<button class="rcard" data-action="food-recipe" data-id="${r.id}" data-f="1">${cover(r)}
      <div class="rcard-body"><span class="meal-slot">${r.own ? '★ ' : ''}${MEAL_TYPES[r.type]} · ${r.min} Min.</span><b>${esc(r.name)}</b>
      <span class="muted small">${fmt(m.k, 0)} kcal · ${fmt(m.p, 0)} g Eiweiß</span></div></button>`;
  });
  return `<button class="btn primary block" data-action="re-new">＋ Eigenes Rezept anlegen</button>` + h + '</div>';
}

function viewRecipe(id, f = 1, di = null, mi = null) {
  const r = R(id);
  const plan = F().plan, ctx = di != null && plan?.days[di]?.meals[mi]?.id === id ? { di, mi } : null;
  const alloc = ctx ? allocate(plan) : null;
  if (!r) { ui.sub = null; return view(); }
  const m = recipeMacros(r, f);
  const opts = [...new Set([1, 1.5, 2, f])].sort((a, b) => a - b);
  return backBtn() + cover(r, 'big') + `<div class="meal-slot" style="margin-top:14px">${MEAL_TYPES[r.type]} · ${ico('clock')} ${r.min} Min.</div><h1>${esc(r.name)}</h1>
    ${r.video ? `<a class="btn video-btn block center" href="${esc(r.video)}" target="_blank" rel="noopener">${ico('play')} Video ansehen</a>` : ''}
    <div class="seg">${opts.map(v => `<button class="${v === f ? 'on' : ''}" data-action="food-portion" data-f="${v}">${fmtFactor(v)}</button>`).join('')}</div>
    <div class="tiles four"><div class="tile"><b>${fmt(m.k, 0)}</b><span>kcal</span></div><div class="tile"><b>${fmt(m.p, 0)} g</b><span>Eiweiß</span></div>
      <div class="tile"><b>${fmt(m.c, 0)} g</b><span>Kohlenh.</span></div><div class="tile"><b>${fmt(m.f, 0)} g</b><span>Fett</span></div></div>
    <h2>Zutaten</h2><div class="card">${r.ing.map(([iid, g]) =>
      { const src = ctx && ingSource(alloc, iid, ctx.di, ctx.mi), p = selProduct(iid);
        const note = !ctx ? '' : ING[iid].keep ? '<small class="muted">aus dem Vorrat</small>' : src?.rest ? `<small class="rest-mini">${ico('leaf')} Rest vom ${dayShort(plan, src.rest.di)}</small>` : '<small class="muted">neue Packung</small>';
        return `<button class="ing-row" data-action="food-product" data-id="${iid}"${ctx ? ` data-d="${ctx.di}" data-m="${ctx.mi}"` : ''}>
          ${p ? `<img class="ing-img" src="${prodImg(p)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<span class="ing-img"></span>'}
          <span class="ing-n">${esc(ING[iid].n)}${note}</span><b>${fmtAmt(iid, g * f)}</b></button>`; }).join('')}
      <p class="explain">Dazu: Salz, Pfeffer und Gewürze nach Geschmack.</p></div>
    ${r.steps.length ? '' : '<!--'}<h2>Zubereitung</h2><div class="card"><ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>${r.steps.length ? '' : '-->'}
    <button class="btn block" data-action="diary-add-recipe" data-id="${r.id}" data-f="${f}">＋ Als gegessen eintragen</button>
    ${r.own ? `<button class="btn ghost block mt8" data-action="re-edit" data-id="${r.id}">${ico('edit')} Rezept bearbeiten</button>` : ''}`;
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
    case 'food-swap': swapSheet(+d.d, +d.m); break;
    case 'food-swap-pick': {
      const day = fd.plan.days[+d.d];
      day.meals[+d.m].id = d.id;
      scaleDay(day.meals, targets());
      save(); closeModal(); render(); toast(`Getauscht: ${R(d.id).name}`);
      break;
    }
    case 'food-prod-pick': fd.prod[d.id] = d.c; save(); productSheet(d.id, ui.psCtx?.ctx); render(); break;
    case 'food-recipe': go(ui.tab, { type: 'recipe', id: d.id, f: +d.f || 1, di: d.d != null ? +d.d : null, mi: d.m != null ? +d.m : null }); break;
    case 'food-portion': ui.sub.f = +d.f; render(); break;
    case 'food-filter': ui.recipeFilter = d.k; render(); break;
    case 'food-store': fd.store = d.s; save(); render(); break;
    case 'food-check': fd.checked[d.id] = !fd.checked[d.id]; save(); render(); break;
    case 'food-uncheck': fd.checked = {}; save(); render(); break;
    case 'food-product': productSheet(d.id, d.d != null ? { di: +d.d, mi: +d.m } : null); break;
    default: if (a.startsWith('re-')) recipeEditAction(a, d); else if (typeof diaryAction === 'function') diaryAction(a, d);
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
  if (e.target.id === 'bf-fix') { F().rhythm.bfId = e.target.value; save(); render(); return; }
  if (e.target.dataset.fp) { save(); render(); }
});

// ---------- Eigene Rezepte ----------
// Zutaten kommen aus derselben Liste wie die Einkaufsliste – so bleibt alles bei REWE/PENNY einkaufbar.
ui.draft = null;
const ingDefault = id => ING[id].piece && ING[id].piece <= 200 ? ING[id].piece : 100;

function viewRecipeEdit() {
  const d = ui.draft;
  if (!d) { ui.sub = null; return view(); }
  const used = new Set(d.ing.map(([id]) => id));
  const opts = AISLES.map(a => {
    const items = Object.entries(ING).filter(([id, i]) => i.aisle === a && !used.has(id)).sort((x, y) => x[1].n.localeCompare(y[1].n, 'de'));
    return items.length ? `<optgroup label="${esc(a)}">${items.map(([id, i]) => `<option value="${id}">${esc(i.n)}</option>`).join('')}</optgroup>` : '';
  }).join('');
  return backBtn() + `<div class="eyebrow">${d.id ? 'Rezept bearbeiten' : 'Neues Rezept'}</div><h1>${d.id ? esc(d.name || 'Eigenes Rezept') : 'Eigenes Rezept'}</h1>
    <div class="card">
      <div class="re-top">
        <label>Emoji<input class="re-emoji" data-dr="emoji" value="${esc(d.emoji)}" maxlength="4"></label>
        <label>Name<input data-dr="name" value="${esc(d.name)}" placeholder="z. B. Omas Gulasch light"></label>
      </div>
      <label class="lbl" style="margin-top:12px">Mahlzeit</label>
      <div class="seg">${Object.entries(MEAL_TYPES).map(([k, l]) => `<button class="${d.type === k ? 'on' : ''}" data-action="re-type" data-k="${k}">${l}</button>`).join('')}</div>
      <label class="lbl" style="margin-top:12px">Zubereitungszeit (Minuten)<input inputmode="numeric" data-dr="min" value="${d.min ?? ''}" placeholder="20"></label>
    </div>
    <h2>Aus Video übernehmen</h2><div class="card">
      <label class="lbl">YouTube-Link (optional)<input data-dr="video" inputmode="url" value="${esc(d.video || '')}" placeholder="https://youtu.be/…"></label>
      <label class="lbl" style="margin-top:12px">Zutaten aus der Videobeschreibung</label>
      <textarea data-dr="paste" rows="4" placeholder="Auf YouTube „…mehr“ antippen, Beschreibung kopieren und hier einfügen">${esc(d.paste || '')}</textarea>
      <button class="btn block mt8" data-action="re-parse">🔍 Zutaten erkennen</button>
      ${d.parsed ? reParsed() : ''}
    </div>
    <h2>Zutaten für 1 Portion</h2><div class="card">
      ${d.ing.map(([id, g], i) => `<div class="re-ing"><span>${esc(ING[id].n)}<small class="muted">${esc(ING[id].aisle)}</small></span>
        <input inputmode="decimal" data-dri="${i}" value="${g}" aria-label="Menge"><em>${ING[id].unit || 'g'}</em>
        <button class="icon-btn" data-action="re-del-ing" data-i="${i}" aria-label="Zutat entfernen">✕</button></div>`).join('') || '<p class="muted small" style="margin:0 0 8px">Noch keine Zutaten.</p>'}
      <select id="re-add"><option value="">＋ Zutat hinzufügen …</option>${opts}</select>
      <p class="explain">Die Zutatenliste enthält nur Produkte aus dem normalen REWE- und PENNY-Sortiment – so landet alles korrekt auf deiner Einkaufsliste. Fehlt dir etwas, sag Bescheid, dann ergänze ich es.</p>
    </div>
    <div id="re-macros">${reMacros()}</div>
    <h2>Zubereitung</h2><div class="card">
      <textarea data-dr="steps" rows="5" placeholder="Ein Schritt pro Zeile">${esc(d.steps)}</textarea>
    </div>
    <button class="btn primary block" data-action="re-save">Rezept speichern</button>
    ${d.id ? `<button class="btn ghost block mt8 danger" data-action="re-delete">Rezept löschen</button>` : ''}`;
}

function ingOptions(sel) {
  return `<option value="">– weglassen –</option>` + AISLES.map(a => {
    const items = Object.entries(ING).filter(([, i]) => i.aisle === a).sort((x, y) => x[1].n.localeCompare(y[1].n, 'de'));
    return `<optgroup label="${esc(a)}">${items.map(([id, i]) => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(i.n)}</option>`).join('')}</optgroup>`;
  }).join('');
}

function reParsed() {
  const d = ui.draft, rows = d.parsed;
  const n = rows.filter(r => r.id && num(r.g) > 0).length, unsure = rows.filter(r => !r.spice && !r.sure).length;
  if (!rows.length) return `<p class="muted small mt8">Keine Zutaten gefunden. Kopiere am besten nur den Teil mit den Mengen (z. B. „250 g Magerquark“).</p>`;
  return `<div class="re-parsed">
    <div class="re-serv">Rezept ist für <input inputmode="numeric" data-dr="pserv" value="${d.pserv}"> Portion(en) – Mengen werden auf 1 Portion umgerechnet.</div>
    ${unsure ? `<p class="small warn-text">⚠️ ${unsure} Zeile(n) bitte prüfen – Produkt oder Menge war nicht eindeutig.</p>` : ''}
    ${rows.map((r, i) => r.spice
      ? `<div class="re-prow dim"><small>${esc(r.line)}</small><span class="small">Gewürz / Kleinkram – wird nicht eingerechnet</span></div>`
      : `<div class="re-prow${r.sure ? '' : ' warn'}"><small>${esc(r.line)}</small>
        <div class="re-pfields"><select data-drps="${i}">${ingOptions(r.id)}</select>
        <input inputmode="decimal" data-drp="${i}" value="${r.g}" aria-label="Menge"><em>${r.id ? ING[r.id].unit || 'g' : 'g'}</em></div>
        ${!r.id ? '<span class="small muted">Nicht im REWE/PENNY-Sortiment der App – wähl ein ähnliches Produkt oder lass es weg.</span>' : ''}</div>`).join('')}
    <button class="btn primary block mt8" data-action="re-apply">✓ ${n} Zutat${n === 1 ? '' : 'en'} übernehmen</button>
    <button class="btn ghost block mt8" data-action="re-discard">Verwerfen</button>
  </div>`;
}

function reMacros() {
  const d = ui.draft;
  if (!d?.ing.length) return '';
  const m = macros(d.ing.map(([id, g]) => [id, num(g) || 0]));
  return `<div class="tiles four"><div class="tile"><b>${fmt(m.k, 0)}</b><span>kcal</span></div><div class="tile"><b>${fmt(m.p, 0)} g</b><span>Eiweiß</span></div>
    <div class="tile"><b>${fmt(m.c, 0)} g</b><span>Kohlenh.</span></div><div class="tile"><b>${fmt(m.f, 0)} g</b><span>Fett</span></div></div>`;
}

function recipeEditAction(a, d) {
  const fd = F(), dr = ui.draft;
  switch (a) {
    case 're-new':
      ui.draft = { id: null, name: '', emoji: '🍽️', type: ui.recipeFilter in MEAL_TYPES ? ui.recipeFilter : 'haupt', min: 20, ing: [], steps: '', video: '' };
      go('food', { type: 'recipe-edit' }); break;
    case 're-edit': {
      const r = R(d.id);
      ui.draft = { id: r.id, name: r.name, emoji: r.emoji, type: r.type, min: r.min, ing: r.ing.map(x => [...x]), steps: r.steps.join('\n'), video: r.video || '' };
      go('food', { type: 'recipe-edit' }); break;
    }
    case 're-type': dr.type = d.k; render(); break;
    case 're-parse': {
      if (!dr.paste?.trim()) { toast('Füge zuerst den Text aus der Videobeschreibung ein'); return; }
      const p = parseRecipeText(dr.paste);
      dr.parsed = p.rows; dr.pserv = p.servings;
      if (p.video && !dr.video) dr.video = p.video;
      if (p.steps.length && !dr.steps.trim()) dr.steps = p.steps.join('\n');
      render(); break;
    }
    case 're-apply': {
      const serv = Math.max(1, num(dr.pserv) || 1);
      let added = 0;
      for (const r of dr.parsed) {
        const g = Math.round((num(r.g) || 0) / serv);
        if (!r.id || g <= 0) continue;
        const ex = dr.ing.find(([id]) => id === r.id);
        if (ex) ex[1] = (num(ex[1]) || 0) + g; else dr.ing.push([r.id, g]);
        added++;
      }
      dr.parsed = null; dr.paste = '';
      render(); toast(`${added} Zutaten übernommen`); break;
    }
    case 're-discard': dr.parsed = null; render(); break;
    case 're-del-ing': dr.ing.splice(+d.i, 1); render(); break;
    case 're-save': {
      const ing = dr.ing.map(([id, g]) => [id, num(g)]).filter(([, g]) => g > 0);
      if (!dr.name.trim()) { toast('Bitte gib dem Rezept einen Namen'); return; }
      if (!ing.length) { toast('Bitte mindestens eine Zutat mit Menge eintragen'); return; }
      const r = { id: dr.id || 'my-' + uid(), own: true, name: dr.name.trim(), emoji: dr.emoji.trim() || '🍽️', type: dr.type,
        min: Math.max(1, Math.round(num(dr.min) || 20)), ing, steps: dr.steps.split('\n').map(s => s.trim()).filter(Boolean) };
      const v = (dr.video || '').trim();
      if (v) { if (!/^https:\/\/\S+$/.test(v)) { toast('Der Video-Link muss mit https:// beginnen'); return; } r.video = v; }
      const i = fd.mine.findIndex(x => x.id === r.id);
      if (i >= 0) fd.mine[i] = r; else fd.mine.push(r);
      save(); ui.draft = null; ui.recipeFilter = 'mine';
      go('food', { type: 'recipe', id: r.id, f: 1 }); toast('Rezept gespeichert');
      break;
    }
    case 're-delete': {
      if (fd.plan?.days.some(day => day.meals.some(m => m.id === dr.id))) { toast('Steht im aktuellen Essensplan – dort erst tauschen'); return; }
      if (!confirm('Dieses Rezept löschen?')) return;
      fd.mine = fd.mine.filter(x => x.id !== dr.id);
      save(); ui.draft = null; ui.sub = null; render(); toast('Rezept gelöscht');
      break;
    }
  }
}

document.addEventListener('input', e => {
  const t = e.target;
  if (!ui.draft) return;
  if (t.dataset.dr) ui.draft[t.dataset.dr] = t.value;
  else if (t.dataset.drp) ui.draft.parsed[+t.dataset.drp].g = t.value;
  else if (t.dataset.dri) { ui.draft.ing[+t.dataset.dri][1] = t.value; const box = document.getElementById('re-macros'); if (box) box.innerHTML = reMacros(); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.drps && ui.draft?.parsed) {
    const r = ui.draft.parsed[+e.target.dataset.drps];
    r.id = e.target.value || null; r.sure = true; render(); return;
  }
  if (e.target.id !== 're-add' || !e.target.value || !ui.draft) return;
  ui.draft.ing.push([e.target.value, ingDefault(e.target.value)]);
  render();
});

// ---------- Rezept aus Text (z. B. YouTube-Beschreibung) erkennen ----------
// Ordnet jede Zeile einem Produkt aus ING zu. Nur für den eigenen Gebrauch: der Text bleibt auf dem Handy.
const ING_WORDS = {
  magerquark: 'magerquark|quark|speisequark', skyr: 'skyr', huettenkaese: 'hüttenkäse|körniger frischkäse|cottage cheese',
  milch: 'milch|fettarme milch|h-milch', eier: 'ei|eier|eiklar|eiweiß|ganze eier', mozzarella: 'mozzarella',
  haehnchen: 'hähnchen|hähnchenbrust|hähnchenbrustfilet|hühnchen|hühnerbrust|chicken', lachs: 'lachs|lachsfilet',
  thunfisch: 'thunfisch|tuna', haferflocken: 'haferflocken|hafer|oats', reis: 'reis|basmati|basmatireis|jasminreis|rice',
  nudeln: 'nudeln|pasta|spaghetti|penne|fusilli|vollkornnudeln|makkaroni', kartoffeln: 'kartoffel|kartoffeln',
  brot: 'brot|vollkornbrot|eiweißbrot|proteinbrot', wraps: 'wrap|wraps|tortilla|tortillas', linsen: 'linsen|rote linsen',
  kidney: 'kidneybohnen|kidney|bohnen', mais: 'mais', tomaten_p: 'passierte tomaten|tomatensoße|tomatensauce|pizzasoße|pizzasauce',
  kokosmilch: 'kokosmilch', brokkoli: 'brokkoli|broccoli', spinat: 'spinat|blattspinat',
  beeren: 'beeren|himbeeren|heidelbeeren|blaubeeren|erdbeeren|beerenmischung', paprika: 'paprika|paprikaschote',
  zwiebel: 'zwiebel|zwiebeln', gurke: 'gurke|salatgurke', tomaten: 'tomate|tomaten|cherrytomaten|kirschtomaten',
  banane: 'banane|bananen', apfel: 'apfel|äpfel', mandeln: 'mandeln|nüsse|walnüsse', erdnussbutter: 'erdnussbutter|erdnussmus|erdnusscreme|peanut butter',
  honig: 'honig|ahornsirup|agavendicksaft', oel: 'öl|olivenöl|rapsöl|kokosöl|bratöl', joghurt: 'joghurt|griechischer joghurt|naturjoghurt',
  frischkaese: 'frischkäse', feta: 'feta|hirtenkäse|schafskäse', gouda: 'käse|gouda|reibekäse|cheddar|emmentaler',
  schinken: 'schinken|kochschinken|aufschnitt|putenaufschnitt|putenbrustaufschnitt', hummus: 'hummus', gnocchi: 'gnocchi',
  putenbrust: 'pute|putenbrust|putenschnitzel|putenfleisch', rinderhack: 'hackfleisch|hack|rinderhack|gehacktes|rinderhackfleisch',
  garnelen: 'garnelen|shrimps|scampi', seelachs: 'seelachs|kabeljau|fischfilet', erbsen: 'erbsen',
  pfannengemuese: 'gemüsemischung|tk gemüse|wokgemüse|pfannengemüse', tomaten_d: 'gehackte tomaten|stückige tomaten|dosentomaten|tomaten aus der dose',
  kichererbsen: 'kichererbsen', couscous: 'couscous|bulgur', toast: 'toast|toastbrot|vollkorntoast', broetchen: 'brötchen',
  reiswaffeln: 'reiswaffel|reiswaffeln', kakao: 'kakao|backkakao|kakaopulver', sojasauce: 'sojasauce|sojasoße',
  zucchini: 'zucchini', champignons: 'champignons|pilze', moehren: 'möhre|möhren|karotte|karotten',
  salat: 'salat|rucola|feldsalat|eisbergsalat|salatmix', avocado: 'avocado', suesskartoffel: 'süßkartoffel|süßkartoffeln',
};
const SPICES = /\b(salz|pfeffer|gewürz\w*|zimt|knoblauch\w*|kräuter\w*|paprikapulver|chili\w*|oregano|basilikum|petersilie|schnittlauch|currypulver|kurkuma|kreuzkümmel|muskat\w*|wasser|zitrone\w*|limette\w*|senf|essig|balsamico|süßstoff|backpulver|vanille\w*|natron|brühe|ingwer|flavou?r\w*|zero[- ]?sirup)\b/i;
const NUM = { '½': 0.5, '¼': 0.25, '¾': 0.75, 'eine': 1, 'ein': 1, 'einen': 1, 'zwei': 2, 'drei': 3, 'vier': 4, 'halbe': 0.5 };
const lc = s => s.toLowerCase();

// Längster Treffer gewinnt („passierte tomaten“ vor „tomaten“). Kurze Wörter nur als ganzes Wort,
// längere auch am Wortanfang („Hähnchenbrustfilets“) oder Wortende („Rispentomaten“).
function matchIng(text) {
  const t = ' ' + lc(text).replace(/[^a-zäöüß0-9]+/g, ' ') + ' ';
  let best = null, bestLen = 0;
  for (const [id, words] of Object.entries(ING_WORDS)) for (const w of words.split('|')) {
    const hit = w.length <= 3 ? t.includes(' ' + w + ' ') : t.includes(' ' + w) || (w.length >= 4 && t.includes(w + ' '));
    if (hit && w.length > bestLen) { best = id; bestLen = w.length; }
  }
  return best;
}

// „250 g Magerquark“, „2 Eier“, „1 EL Olivenöl“, „Magerquark (250g)“, „½ Dose Kidneybohnen“
function parseLine(raw) {
  const line = raw.replace(/^[\s\-–•*·▪►👉✅✔️🔸🔹]+/u, '').trim();
  if (!line || /https?:\/\/|^#|@|instagram|tiktok|rabatt|code|affiliate|werbung|kanal|abonn/i.test(line)) return null;
  if (/portion|personen/i.test(line) && !/\d\s*(g|ml)\b/i.test(line)) return null; // Titel wie „für 2 Portionen“
  if (SPICES.test(line) && !/\d\s*(g|gr|ml)\b/i.test(line) && !matchIng(line.replace(new RegExp(SPICES.source, 'gi'), ''))) return { line, id: null, g: 0, spice: true };
  const id = matchIng(line);
  const m = line.match(/(\d+\/\d+|\d+(?:[.,]\d+)?|½|¼|¾|\beine?n?\b|\bzwei\b|\bdrei\b|\bvier\b|\bhalbe\b)\s*(?:-\s*\d+(?:[.,]\d+)?\s*)?(kg|g|gr|gramm|ml|l|liter|el|tl|stk|stück|scheibe[n]?|dose[n]?|becher|packung(?:en)?|pck|prise|handvoll|tasse[n]?)?\.?(?![a-zäöü])/i);
  if (!id && !m?.[2]) return null; // Überschriften, Fließtext – unbekannte Zutaten nur mit Mengenangabe
  let n = m ? (NUM[lc(m[1])] ?? (m[1].includes('/') ? m[1].split('/')[0] / m[1].split('/')[1] : num(m[1]))) : 1, unit = m?.[2] ? lc(m[2]) : '', sure = !!(id && m);
  const i = id ? ING[id] : null;
  let g;
  if (/^(kg)$/.test(unit)) g = n * 1000;
  else if (/^(g|gr|gramm|ml)$/.test(unit)) g = n;
  else if (/^(l|liter)$/.test(unit)) g = n * 1000;
  else if (unit === 'el') g = n * (id === 'oel' ? 10 : 15);
  else if (unit === 'tl') g = n * 5;
  else if (/^tasse/.test(unit)) g = n * 200;
  else if (unit === 'handvoll') { g = n * 30; sure = false; }
  else if (/^(dose|becher|packung|pck)/.test(unit)) g = n * (i?.pack || 200);
  else if (unit === 'prise') return { line, id: null, g: 0, spice: true };
  else if (i?.piece) g = n * i.piece;                       // „2 Eier“, „1 Banane“, „2 Scheiben Brot“
  else { g = n >= 20 ? n : n * 100; sure = false; }          // ohne Einheit: unsicher
  return { line, id, g: Math.round(g), sure: sure && !!id };
}

function parseRecipeText(text) {
  const out = { rows: [], servings: 1, video: '', steps: [] };
  const yt = text.match(/https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/\S+/i);
  if (yt) out.video = yt[0].replace(/[).,]+$/, '');
  const sv = text.match(/(?:für|ergibt|reicht für)?\s*(\d+)\s*(?:portionen|portion|personen|stück\b)/i);
  if (sv && +sv[1] > 1 && +sv[1] <= 12) out.servings = +sv[1];
  let inSteps = false;
  for (const raw of text.split(/\r?\n|;|(?<=\d\s?g),\s+|,\s+(?=\d)/)) {
    let s = raw.trim();
    const head = s.match(/^(zutaten|ingredients|einkaufsliste)\b[^:]*:?\s*(.*)$/i);
    if (head) { inSteps = false; s = head[2]; }
    if (!s) continue;
    if (/^(zubereitung|anleitung|so geht'?s|schritte|instructions)\b/i.test(s)) { inSteps = true; continue; }
    if (/^(zutaten|ingredients|einkaufsliste)\b/i.test(s)) { inSteps = false; continue; }
    if (/https?:\/\/|instagram|tiktok|@\w|#\w|rabatt|abonn|werbung/i.test(s)) continue;
    if (inSteps || /^\d+[.)]\s+\S+.{25,}/.test(s)) { out.steps.push(s.replace(/^\d+[.)]\s*/, '')); continue; }
    const r = parseLine(s);
    if (r) out.rows.push(r);
  }
  return out;
}

const ytId = url => url?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)?.[1] || null;
