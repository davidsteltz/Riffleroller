# Riffleroller 5-Layer Card Framework

Living baseline specification for building new decks (starting with **Loof**) and auditing shipped decks. Every card front and back should expose labeled, inspectable layers (`data-layer="1"` through `data-layer="5"`, plus `data-layer-role` where helpful) so individual plates can be toggled, audited, and tuned in the backend/studio preview without modifying source artwork pixels.

---

## Layer Stack & Pass/Fail Audit

### Layer 1 — Paper Stock & Ground (`data-layer="1"`)
- **Pass criteria**:
  - Face and back cardstock tones harmonize with the deck's margin color.
  - Top/bottom and left/right outer borders are balanced without uneven bleed strips (except intentional format geometry such as Tarot 78's symmetric back margins vs. taller face bottom thumb-rest grip band).
  - Subtle cotton-rag or paper-tooth texture reads cleanly at full view and does not muddy light fills.

### Layer 2 — Raster Art Core (`data-layer="2"`)
- **Pass criteria**:
  - Every illustrated plate renders at its intrinsic aspect ratio (`object-fit: contain` or exact aspect box — no stretching, side cropping, or border clipping).
  - Faces, props, and suit medallions sit clear inside inner frames.
  - Each court set shares one unified framing template with varied gazes.

### Layer 3 — Pip Vectors & Counts (`data-layer="3"`)
- **Pass criteria**:
  - Programmatic SVG silhouettes remain distinct in greyscale at ~80px table scale.
  - Pip counts and rotational symmetry match rank on every card.
  - 10s scale slightly if needed rather than crowding margins.
  - Contrast passes clearly against the card face ground.

### Layer 4 — Frame, Indices & Orientation (`data-layer="4"`)
- **Pass criteria**:
  - Outer/inner hairline borders, ribbons, or cartouches match in width and tone across all ranks.
  - Corner indices match rank and suit on top-left and bottom-right (no mirrored/inverted glyph errors or clipped stems).
  - Numerals and monograms sit aligned inside their badges.
  - On Tarot 78 backs, suppress programmatic center monogram overlays so reverses stay pure and avoid unintentional upright/reversed cues.

### Layer 5 — Textural Sheen & Non-Destructive Overlays (`data-layer="5"`)
- **Pass criteria**:
  - Card back and face overlays composite at native dimensions with balanced 180° rotational symmetry where required.
  - Base artwork stays intact underneath without crushed shadows or washed-out highlights.
  - Lighting-responsive sheen/foil reacts softly to tilt/light without fighting table-scale readability.

---

## Locked Decisions
1. **Inspectable layer attributes**: Standardize `data-layer="1".."5"` (and optional `data-layer-label` + extra layers `6+` when a deck needs them) with lightweight solo/toggle inspection in Studio Preview.
2. **N/A layers allowed**: Any vector or raster layer that doesn't apply to a card (e.g., Layer 3 pips on courts, Majors, or card backs; programmatic Layer 4 center monogram on backs with a baked monogram) is explicitly marked `N/A` in audits rather than treated as a failure.
3. **Frame-rate-first rendering**: Keep everything as light as possible — use CSS gradients or small cached repeating tiles for Layer 1 paper tooth (never per-card heavy SVG `<filter>`/`feTurbulence` or bloated inline base64 PNGs) and drive Layer 5 lighting-responsive sheen via CSS tilt variables and `mix-blend-mode` gradients.
4. **Baked monograms**: Flag `hasBakedMonogram` per back so Layer 4 automatically suppresses the programmatic `RRMonogramMark`.
5. **Format-specific geometry**: Pair each deck with its format spec (Standard 52, Baraja 48, Euchre 24, Tarot 78) so Layer 1/4 margin rules validate automatically against the deck's silhouette.
