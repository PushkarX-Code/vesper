---
name: logo-design
description: How we make logos and app icons for the owner (Node Folds, Vesper, Magic Lanterns and any new product). Use for any request to make, redesign or export a logo, app icon or brand mark.
---

# Logo design: how we work

This is the process the owner approved after many rejected rounds. Follow it exactly.

## What the owner wants
- Premium, minimal, confident. Apple app quality.
- One bold, chunky, abstract shape on a rich tile. Nothing else on the tile.
- Depth only from soft light: a gradient tile, a soft glow, a light drop shadow, translucent overlaps. Flat 2D, never a 3D render.
- Original. Take the language of the references, never copy a reference icon.

## Never do this
- No letters or monograms unless the owner asks for them.
- No literal symbols of the product (play buttons for a player, lanterns for "Lanterns", cameras for video). The name does not need to show in the mark.
- No 3D renders (three.js glass and chrome), no clip art drawings, no mascots that read as something else (a creature with a handle looks like a bomb).
- Do not default to warm orange or to the brand's old colors. Pick the palette from the references.
- Do not send three similar options at a time, round after round. That wasted the owner's credits.
- No stock symbols: a house, a door, eyes on a blob, a chain link, a copy icon, a planet with a ring, a download arrow. They read as generic icons, not a brand.
- No radial repetition of one element (petals or blades copied around a center) unless the owner asks. It looks generated.
- No small scenes on a tile (a door with a floor, a row of apps). One bold mark, nothing else.
- When the owner sends references, the point is the design of the mark, not the rendering. Do not answer with 3D, glass or glow effects.

## Process
1. **Ask once, only if missing:** what the product is, and whether the logo must reflect it. If the owner says it does not, go fully abstract.
2. **Find the meaning.** Ask where the name comes from if it is not obvious. A mark the owner can connect to beats a pretty shape.
3. **Read the references.** Before drawing, write down in one or two lines what they share: shape style, colors, tile, depth. Design from that list.
4. **Exploration sheet first.** One page with 12 distinct abstract marks (e.g. burst of petals, creature silhouette, linked rings, crescent and spark, planet with ring, faceted gem, soft blob with a cut out spark, crossed leaves). Render it, look at it, cut the weak and broken ones, send the best 8. Let the owner point at one. A good mark is built from bold geometry with tension: two parts that interlock, a cut, a fold, a negative shape, the way the owner's references are built (an impossible triangle, a star cut from a letter, interlocking hooks). Write one line of meaning under each mark. Cutting down to two or three strong marks is better than sending eight weak ones.
5. **Polish only the chosen mark.** Fix spacing (shapes must not touch unless the overlap is the idea), size the glyph to about 55 to 60 percent of the tile, check it at 64 and 32 px.
6. **Export** with `render.js` and send the preview, the 1024 icon and the transparent mark.

## Look at every render before sending
Check for: miter spikes on sharp joins, blur filters cut off by their box, highlights leaking outside shapes, uneven or touching parts, a glyph that is too big or too small. Fix, then send. One render per iteration keeps credits low.

## Tile recipe (CSS)
```css
.tile{width:1024px;height:1024px;overflow:hidden;
  background:radial-gradient(78% 52% at 50% 112%,#ff8a2e 0%,#c43d0c 26%,#5a1606 48%,transparent 74%),#080605}
.round .tile{border-radius:230px}                 /* rounded preview only */
.round .tile::after{box-shadow:inset 0 3px 2px rgba(255,255,255,.35),inset 0 0 40px rgba(255,255,255,.10)}
```
Glyph: SVG in a 100 by 100 viewBox, soft gradient fill (white to warm cream on dark tiles), `feDropShadow dy 1.6 blur 1.8 opacity .45`, plus a blurred copy of the glyph at 35 percent behind it for glow. Light tiles use a dark glyph or translucent white bands.

## Files
- `icon-template.html`: the approved Magic Lanterns Burst icon. Copy it, replace the glyph code, keep the hash modes (`#round`, `#mark`).
- `render.js`: `node .claude/skills/logo-design/render.js icon.html Name outDir` writes `Name-icon-1024.png` (square, for the stores), `Name-icon-rounded-1024.png`, `Name-mark-1024.png` (transparent) and `sizes/` (512 to 32 px).

## Approved logos
- Magic Lanterns (premium media player): **Burst**, seven cream petals of uneven length around an open center, on near black with an ember glow rising from the bottom.
- Node Folds: four quarters with folds around a star opening; small uses take the flat white mark `nodefolds/img/nodefolds-mark-white.svg`.
- Froyer (TV launcher): **Clasp**, two thick hooks, one white and one blue, that lock together into one screen shape, on near black with a blue glow rising from the bottom. Source `design/froyer/icon.html`.
- Vesper: five curved chrome blades around a star opening (`design/logo/`).
