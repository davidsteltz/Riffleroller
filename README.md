<h1> Riffleroller — The art of chance. </h1>
<p>An Artisan's Parlor.</p>
<blockquote>
“The illustrations are heirlooms. <br />
The materials are artifacts. <br />
The glyphs are language.”
</blockquote>
<p><strong>
Equal craftsmanship. Distinct purposes.
</strong></p>
<img src="https://riffleroller.art/assets/rr_monogram_wax_seal-BEsVPadE.webp" width="150px" alt="Riffleroller Wax Seal" />

---

## The 3-Stage Deck Development Cycle

Every edition enters the parlor through three distinct stages — from raw platework to press integration to its place in the house canon.

### Stage I — Commission & Platework
- **Brief & grounding**: Establish the concept, commission brief, historical references, and material palette before any plate is cut.
- **Core plates**: Produce full-bleed, square-corner face plates alongside a 180-degree rotationally symmetrical card-back overture.
- **Non-destructive finishing**: Run non-destructive Python passes for symmetry, detail clarity, and aspect ratio without mutating source masters.
- **Drive folder discipline**: Keep approved working plates in the deck root, move superseded drafts to `Floor/`, and file alternate studies, baseline experiments, and box art in `Bonus/`.

### Stage II — The Digital Press (5-Layer Build)
- Run approved plates through Riffleroller's [5-Layer Card Framework](docs/5-layer-framework.md): paper stock and ground (Layer 1), raster art core (Layer 2), pip vectors and seals (Layer 3), frames, corner indices, and orientation rules (Layer 4), and non-destructive textural sheen overlays (Layer 5).
- Wire single-canonical raster assets and thumbnails, verify responsive table and gallery layouts, maintain offline table-ready manifest integrity, and complete visual QA across all ranks and formats.

### Stage III — Parlor Integration
- **Lore & voice (`src/data/lore.ts`)**: Author complete `CARD_LORE` entries (including `character:` bios for court plates) and a distinct `BACK_LORE` aphorism free of boilerplate template openers.
- **The Parlor Ledger (`src/data/relationships.ts`)**: Cross-reference `CARD_RELATIONSHIPS`, `JOKER_INTERRUPTIONS`, and `MARKED_HANDS` so the edition converses with the rest of the house.
- **Curatorial placement (`src/data/exhibitions.ts`)**: Place standout plates into curated gallery walks where appropriate.
- **Editorial & integrity checks**: Pass `src/data/relationships.test.ts` (including referential integrity, court tie coverage, and banned-cliché checks) before welcoming the edition to the floor.

---

## Documentation & Commands

- [5-Layer Card Framework (Stage II Spec)](docs/5-layer-framework.md)
- [Firestore Security Spec](security_spec.md)

```bash
npm run dev                                   # Local dev server on port 3000
npm run lint                                  # TypeScript check (tsc --noEmit)
npm run build                                 # Production Vite build
npm run generate-thumbs                       # Generate WebP thumbnails for raster plates
npx tsx --test src/data/relationships.test.ts # Stage III Parlor Ledger & prose checks
```

