# Lucero Tarot brand

The app is **Lucero Tarot**, Lucero for short. A *lucero* is the morning star: the last light of the night and the first of the day. It ties to The Star card (XVII), where a figure pours water under a great star, and to the ✦ the app already uses. Always use the full name, Lucero Tarot, where the name stands alone (the store, the domain, the icon label, page titles); "Lucero" is fine in running copy. The rename from Veyra is [#250](https://github.com/josefinaestevez/veyra/issues/250).

![The ink icon at App Store, home-screen, Settings and favicon sizes, the Lucero Tarot wordmark on ink and on bone, and the five palette colours](lucero-brand-sheet.png)

## Files

| File | Use |
| --- | --- |
| `lucero-icon-ink.svg` | The app icon: a bone morning star over indigo water, with a thin horizon and the star's reflection fading below. Source of the Apple touch icon and the manifest icons. |
| `lucero-icon-ink-1024.png` | The same icon at 1024 px, for the App Store. |
| `lucero-favicon-ink.svg` | The simplified icon for 32 px and below: the star over a plain band of indigo. Source of `src/app/icon.svg` and `favicon.ico`. |
| `lucero-brand-sheet.png` | The icon at every size, the wordmark and the palette, at a glance. |

`node scripts/generate-icons.mjs` turns the SVGs into the app's icons.

## Palette

| Name | Hex | Use | Token in `src/app/globals.css` |
| --- | --- | --- | --- |
| Ink | `#0E1116` | Backgrounds, the sky of the icon | `arcana-ink` |
| Indigo | `#2B3350` | Card backs, panels, the water | `arcana-indigo` |
| Bone | `#EDE6D8` | Text, headings, the star, the wordmark | `arcana-parchment` |
| Brass | `#B89B5E` | The warm accent: the main button, labels, a finished phase. Use sparingly | `arcana-accent` |
| Slate | `#8A8F98` | Secondary text, labels, TAROT in the wordmark | `arcana-muted` |

The token names come from the shared theme in `@josefinaestevez/ui`, which this app overrides; `arcana-mist` (`#B9BCC3`) is a lighter slate for hover states. No violet.

## Wordmark and type

✦ Lucero in Cormorant Garamond 500, bone on ink (or ink on bone), with TAROT set small in Inter capitals, widely spaced, in slate underneath or beside it. On its own, the star stands for the brand. Cormorant Garamond for names, titles and card names; Inter for everything you read or tap.

## Voice

Calm, warm, plain, and never sure of your future: "this card asks…", never "this card means you will…". Spanish from Spain with tú, written as Spanish rather than translated. Night and dawn are the only metaphor. See [`docs/voice.md`](../voice.md).
