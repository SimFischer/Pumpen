# Bilder für die Gym-App

Die App funktioniert auch ohne Bilder: Dann zeigt sie Emojis auf Farbverläufen.
Sobald ein Bild mit dem richtigen **Dateinamen** im richtigen **Ordner** liegt, erscheint es automatisch.

## ✅ Schon eingebaut

- `img/training/oberkoerper.jpg`, `unterkoerper.jpg`, `training.jpg`
- App-Icon (`icons/`, aus `app-icon.png` in allen Größen erzeugt)
- Alle 15 Themenbilder für Rezepte (`img/themes/`)

## Einheitlicher Stil

- **Dunkel und stimmungsvoll:** fast schwarzer Hintergrund (#0e0f11), viel Kontrast
- **Akzentlicht in Neon-Lime-Grün** (#c8f442) als Streiflicht oder Rim-Light
- Fotorealistisch, keine Schrift im Bild, keine Logos
- Format **JPG**, **1200 × 900 px** (4 : 3), möglichst unter 300 KB
- Essen mittig, **von schräg oben**, dunkler Teller oder dunkle Schale

Baustein für jeden Prompt:
> dark moody food photography, near-black background, subtle neon lime green rim light (#c8f442), high contrast, cinematic, no text, no logos, 4:3

---

## Themenbilder für Rezepte → Ordner `img/themes/` (✅ vollständig)

Statt ein Bild pro Rezept gibt es **15 Themenbilder**. Jedes Rezept (auch neue und deine eigenen)
bekommt automatisch das passende Bild über seine Hauptzutat.

| Dateiname | Thema | Motiv-Idee | Beispiele |
|---|---|---|---|
| `haferbrei.jpg` | Porridge & Haferflocken | Porridge-Schale mit Beeren und Banane | Porridge, Overnight Oats, Müsli |
| `quark.jpg` | Quark, Skyr & Joghurt | cremige Quark-Bowl mit Beeren und Nüssen | Quark-Bowl, Skyr, Schoko-Quark |
| `pancakes.jpg` | Pancakes | kleiner Pancake-Stapel mit Beeren | Protein-Pancakes |
| `eier.jpg` | Eier & Omelett | Omelett mit Spinat in der Pfanne | Rührei, Omelett, gekochte Eier |
| `brot.jpg` | Brot, Brötchen & Toast | belegtes Vollkornbrot / Brötchen auf Holzbrett | Hüttenkäse-Brot, Toast, Brötchen |
| `wrap.jpg` | Wraps | aufgeschnittener, gefüllter Wrap | Thunfisch-Wrap, Hähnchen-Wraps |
| `salat.jpg` | Salate | bunte Salat-Bowl mit Hähnchen oder Feta | Couscous-Salat, Nudelsalat |
| `bowl.jpg` | Reis & Bowls | Reis-Bowl mit Hähnchen und Gemüse | Hähnchen-Bowl, Gyros, gebratener Reis |
| `pasta.jpg` | Pasta & Gnocchi | Vollkornnudeln mit Tomatensoße | Bolognese, Lachs-Pasta, Gnocchi |
| `eintopf.jpg` | Chili & Curry | Chili oder Curry in dunkler Schale | Chili con Carne, Linsen-Curry |
| `fisch.jpg` | Fisch & Garnelen | Lachsfilet mit Gemüse | Lachs, Seelachs |
| `kartoffel.jpg` | Kartoffeln & Fleisch | Ofenkartoffeln mit Hähnchen vom Blech | Blech, Schnitzel, Frikadellen |
| `gemuese.jpg` | Gemüse & Dips | Ofengemüse oder Gemüsesticks mit Dip | Ofengemüse, Hummus-Sticks |
| `shake.jpg` | Shakes | Proteinshake im Glas | Bananen-Shake, Kakao-Shake |
| `obst.jpg` | Obst & Nüsse | Apfelspalten mit Mandeln | Apfel & Mandeln |

Beispiel-Prompt:
> Reis-Bowl mit gebratenem Hähnchen, Brokkoli und Paprika in einer dunklen Keramikschale, von schräg oben fotografiert, dark moody food photography, near-black background, subtle neon lime green rim light, high contrast, cinematic, no text, no logos, 4:3

## Optional: Foto für ein einzelnes Lieblingsrezept

Wenn ein bestimmtes Gericht ein eigenes Bild bekommen soll, schick es mir mit dem Namen des Rezepts.
Ich lege es dann unter `img/recipes/` ab und stelle das Rezept darauf um.
