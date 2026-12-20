# Bilder für die Gym-App

Die App funktioniert auch ohne diese Bilder: Dann zeigt sie Emojis auf Farbverläufen.
Sobald ein Bild mit dem richtigen **Dateinamen** im richtigen **Ordner** liegt, erscheint es automatisch.

## Einheitlicher Stil (für alle Bilder gleich)

- **Dunkel und stimmungsvoll:** fast schwarzer Hintergrund (#0e0f11), viel Kontrast
- **Akzentlicht in Neon-Lime-Grün** (#c8f442) als Streiflicht oder Rim-Light
- Fotorealistisch, leichte Körnung, keine Schrift im Bild, keine Logos
- Format **JPG**, möglichst unter 300 KB pro Bild

Baustein für jeden Prompt:
> dark moody photography, near-black background, subtle neon lime green rim light (#c8f442), high contrast, cinematic, no text, no logos

---

## 1. Trainings-Titelbilder → Ordner `img/training/`

Erscheinen groß auf der Startseite („Als Nächstes“). Format **1200 × 800 px**, querformat.
Das Motiv sollte eher **oben/mittig** sein, unten wird es für den Text abgedunkelt.

| Dateiname | Motiv-Idee |
|---|---|
| `oberkoerper.jpg` | Langhantel auf der Bankdrückbank, Kreide-Staub im Gegenlicht |
| `unterkoerper.jpg` | Kniebeuge-Rack mit beladener Hantel, Blick von schräg unten |
| `training.jpg` | allgemeines Studio-Motiv (Ersatz für andere Pläne) |

## 2. Rezeptfotos → Ordner `img/recipes/`

Erscheinen in der Rezept-Übersicht, im Essensplan und groß auf der Rezeptseite.
Format **1200 × 900 px** (4 : 3), Gericht mittig, **von schräg oben**, dunkler Teller oder dunkle Schale.

| Dateiname | Gericht |
|---|---|
| `porridge.jpg` | Protein-Porridge mit Beeren |
| `quarkbowl.jpg` | Quark-Bowl mit Beeren & Mandeln |
| `ruehrei.jpg` | Rührei mit Spinat & Vollkornbrot |
| `oats.jpg` | Overnight Oats Banane-Erdnuss (im Glas) |
| `huettenbrot.jpg` | Vollkornbrot mit Hüttenkäse & Ei |
| `thunfischwrap.jpg` | Thunfisch-Wrap (aufgeschnitten) |
| `quarkbrot.jpg` | Kräuterquark-Brot mit Tomate & Gurke |
| `eiwrap.jpg` | Ei-Hüttenkäse-Wrap |
| `tunasalat.jpg` | Thunfisch-Mais-Salat mit Brot |
| `skyrbowl.jpg` | Große Skyr-Bowl |
| `chickenbowl.jpg` | Hähnchen-Reis-Bowl mit Brokkoli |
| `tunapasta.jpg` | Thunfisch-Tomaten-Pasta |
| `chili.jpg` | Hähnchen-Chili mit Reis |
| `lachs.jpg` | Lachs mit Ofenkartoffeln & Spinat |
| `linsencurry.jpg` | Rotes Linsen-Curry mit Reis |
| `wraps.jpg` | Hähnchen-Wraps |
| `ofenkartoffel.jpg` | Kartoffeln mit Kräuterquark & Ei |
| `pfanne.jpg` | Hähnchen-Paprika-Pfanne mit Vollkornnudeln |
| `omelett.jpg` | Gemüse-Omelett mit Bratkartoffeln |
| `skyrbeeren.jpg` | Skyr mit Beeren |
| `huettensnack.jpg` | Hüttenkäse mit Gurke & Brot |
| `erdnussquark.jpg` | Erdnuss-Quark mit Banane |
| `shake.jpg` | Bananen-Quark-Shake (im Glas) |
| `apfelmandel.jpg` | Apfel & Mandeln |

Beispiel-Prompt:
> Hähnchen-Reis-Bowl mit Brokkoli in einer dunklen Keramikschale, von schräg oben fotografiert, dark moody food photography, near-black background, subtle neon lime green rim light, high contrast, cinematic, no text, no logos, 4:3

## 3. App-Icon (optional) → Ordner `icons/`

Wenn du ein eigenes Icon möchtest: **1024 × 1024 px PNG**, ohne Transparenz, Motiv mittig mit etwas Rand
(das iPhone rundet die Ecken selbst ab). Schick es mir, dann erzeuge ich daraus alle nötigen Größen.

---

**So kommen die Bilder in die App:** Leg sie in die Ordner oben (oder schick sie mir im Chat). Danach muss die App neu hochgeladen werden.
