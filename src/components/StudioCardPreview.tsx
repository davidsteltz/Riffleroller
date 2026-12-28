import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, FlipHorizontal2, RotateCw } from 'lucide-react';
import { createDeck, getDeckDefinition, isBarajaDeck, type DeckType, type PlayingCard } from '../engine/decks';
import { CARD_BACK_LIST, CARD_BACKS, DECK_DEFAULT_CARD_BACKS, isValidCardBackId, type CardBackId } from '../engine/cardBacks';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { DeckFullLabel } from './DeckTitle';
import wildMotherhoodBackArt from '../assets/images/wild_motherhood_back_v3.jpg';
import wilderBackV2Art from '../assets/images/wilder_back_v2_final.jpg';
import { BAUTA_ACE_PLATES, BAUTA_ALL_PLATES, BAUTA_KING_PLATES, BAUTA_KNIGHT_PLATES, BAUTA_MAJOR_PLATES, BAUTA_PAGE_PLATES, BAUTA_PIP_ANCHOR_PLATES, BAUTA_QUEEN_PLATES, BautaMajorPlate } from './BautaCardTemplate';
import {
  CardLayerVisibilityContext,
  DEFAULT_LAYER_VISIBILITY,
  FIVE_LAYER_META,
  type LayerNumber,
  type LayerVisibilityMap,
} from './LooffCardPlate';

export interface StudioCardPreviewProps {
  /** Target format: "back:<backId>" or "card:<deckType>:<cardId>" */
  target: string;
  onSelectTarget?: (nextTarget: string) => void;
  onExitPreview: () => void;
}

type ResolvedPreview =
  | {
      kind: 'back';
      backId: CardBackId;
      deckType: DeckType;
      title: string;
      subtitle: string;
      sampleCard: PlayingCard | null;
    }
  | {
      kind: 'card';
      card: PlayingCard;
      deckType: DeckType;
      title: string;
      subtitle: string;
    }
  | {
      kind: 'quartet';
      groupKey: 'aces' | 'kings' | 'queens' | 'jacks' | 'jokers';
      shortRank: 'A' | 'K' | 'Q' | 'J' | 'JKR';
      groupLabel: string;
      deckType: DeckType;
      backId: CardBackId;
      title: string;
      subtitle: string;
      cards: PlayingCard[];
    }
  | {
      kind: 'pips';
      deckType: DeckType;
      backId: CardBackId;
      title: string;
      subtitle: string;
      cards: PlayingCard[];
    }
  | {
      kind: 'looff-all';
      deckType: 'providence';
      backId: CardBackId;
      title: string;
      subtitle: string;
      cards: PlayingCard[];
    }
  | {
      kind: 'bauta-all' | 'bauta-majors' | 'bauta-aces' | 'bauta-pages' | 'bauta-knights' | 'bauta-queens' | 'bauta-kings' | 'bauta-pips';
      deckType: DeckType;
      backId: CardBackId;
      title: string;
      subtitle: string;
    };

const PIP_RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const BARAJA_PIP_RANKS = [2, 3, 4, 5, 6, 7, 8, 9] as const;
const PIP_SUITS: ReadonlyArray<{ suit: 'Spades' | 'Hearts' | 'Diamonds' | 'Clubs'; symbol: string }> = [
  { suit: 'Spades', symbol: '♠' },
  { suit: 'Hearts', symbol: '♥' },
  { suit: 'Diamonds', symbol: '♦' },
  { suit: 'Clubs', symbol: '♣' },
];
const BARAJA_PIP_SUITS: ReadonlyArray<'Oros' | 'Copas' | 'Espadas' | 'Bastos'> = [
  'Oros',
  'Copas',
  'Espadas',
  'Bastos',
];

const QUARTET_SPECS: Record<
  'aces' | 'kings' | 'queens' | 'jacks' | 'jokers',
  { shortRank: 'A' | 'K' | 'Q' | 'J' | 'JKR'; titleSuffix: string; groupLabel: string; subtitle: string }
> = {
  aces: {
    shortRank: 'A',
    titleSuffix: 'The Four Aces',
    groupLabel: 'All 4 Aces',
    subtitle: 'Victorian pen-and-ink wood engraving with hand-tinted antique watercolor washes on matte warm-ivory cotton-rag cardstock',
  },
  kings: {
    shortRank: 'K',
    titleSuffix: 'The Four Kings',
    groupLabel: 'All 4 Kings',
    subtitle: 'Reversible 180° double-ended Victorian wood-engraved monarchs with sparing watercolor washes on warm-ivory parchment cardstock',
  },
  queens: {
    shortRank: 'Q',
    titleSuffix: 'The Four Queens',
    groupLabel: 'All 4 Queens',
    subtitle: 'Reversible 180° double-ended Victorian wood-engraved courts on matte warm-ivory cotton-rag cardstock',
  },
  jacks: {
    shortRank: 'J',
    titleSuffix: 'The Four Jacks',
    groupLabel: 'All 4 Jacks',
    subtitle: 'Reversible 180° double-ended Victorian wood-engraved courts on matte warm-ivory cotton-rag cardstock',
  },
  jokers: {
    shortRank: 'JKR',
    titleSuffix: 'The Two Jokers',
    groupLabel: 'Both Jokers',
    subtitle: 'The Engraver & The Looking-Glass Clockmaker — Victorian artisan wood engravings on matte warm-ivory parchment cardstock',
  },
};

function resolvePreviewTarget(raw: string): ResolvedPreview | null {
  const trimmed = raw.trim();
  if (trimmed === 'majors:venetia' || trimmed === 'concept:bauta-majors') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-majors',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — Major Arcana (0–XXI)`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Oxblood velvet, fresco-gold, verdigris bronze & Verona marble',
    };
  }

  if (trimmed === 'aces:venetia' || trimmed === 'concept:bauta-aces') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-aces',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The Four Aces`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Relics of The Magician: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'pages:venetia' || trimmed === 'concept:bauta-pages') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-pages',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The Four Pages`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Venetian Carnival fluidity & court attendants: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'knights:venetia' || trimmed === 'concept:bauta-knights') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-knights',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The Four Knights`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Venetian Carnival mounts & armored riders: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'queens:venetia' || trimmed === 'concept:bauta-queens') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-queens',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The Four Queens`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Venetian noble sovereignty & court consorts: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'kings:venetia' || trimmed === 'concept:bauta-kings') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-kings',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The Four Kings`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Venetian rulers & sovereign patrons: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'pips:venetia' || trimmed === 'concept:bauta-pips') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-pips',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — The 36 Minor Pips (2–10)`,
      subtitle: '15th-century Italian Renaissance intaglio engraving & gilded fresco · Symmetrical relic layouts: Wands, Cups, Swords & Pentacles',
    };
  }

  if (trimmed === 'all78:venetia' || trimmed === 'concept:bauta-all') {
    const def = CARD_BACKS.venetia;
    return {
      kind: 'bauta-all',
      deckType: 'venetia',
      backId: 'venetia',
      title: `${def.originLabel} — Complete 78-Card Deck`,
      subtitle: '42 illustrated intaglio plates & 36 Renaissance minor pip plates with antique-gold hairline frames and corner indices',
    };
  }

  if (trimmed === 'all:providence' || trimmed === 'concept:looff-all') {
    const def = CARD_BACKS.providence;
    const deck = createDeck('providence', 2);
    const suitOrder = ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
    const aces = suitOrder.map((s) => deck.find((c) => c.shortRank === 'A' && c.suit === s)).filter((c): c is PlayingCard => Boolean(c));
    const kings = suitOrder.map((s) => deck.find((c) => c.shortRank === 'K' && c.suit === s)).filter((c): c is PlayingCard => Boolean(c));
    const queens = suitOrder.map((s) => deck.find((c) => c.shortRank === 'Q' && c.suit === s)).filter((c): c is PlayingCard => Boolean(c));
    const jacks = suitOrder.map((s) => deck.find((c) => c.shortRank === 'J' && c.suit === s)).filter((c): c is PlayingCard => Boolean(c));
    const jokers = deck.filter((c) => c.isJoker);
    const pips: PlayingCard[] = [];
    for (let r = 10; r >= 2; r--) {
      for (const s of suitOrder) {
        const found = deck.find((c) => !c.isJoker && c.numericValue === r && c.suit === s);
        if (found) pips.push(found);
      }
    }
    const cards = [...aces, ...kings, ...queens, ...jacks, ...jokers, ...pips];
    return {
      kind: 'looff-all',
      deckType: 'providence',
      backId: 'providence',
      title: `${def.originLabel} — Complete 54-Card Deck`,
      subtitle: '18 illustrated plates (Aces, Monarchs & Jokers) & 36 wampum-beaded number cards (2–10) in the 5-Layer Framework',
      cards,
    };
  }

  if (trimmed.startsWith('back:')) {
    const id = trimmed.slice('back:'.length);
    if (!isValidCardBackId(id)) return null;
    const def = CARD_BACKS[id];
    const deck = createDeck(def.deckOrigin, 0);
    return {
      kind: 'back',
      backId: id,
      deckType: def.deckOrigin,
      title: `${def.originLabel} — ${def.label}`,
      subtitle: def.subtitle,
      sampleCard: deck.find((c) => c.shortRank === 'A') ?? deck[0] ?? null,
    };
  }

  for (const groupKey of ['aces', 'kings', 'queens', 'jacks', 'jokers'] as const) {
    const prefix = `${groupKey}:`;
    if (trimmed.startsWith(prefix)) {
      const deckType = trimmed.slice(prefix.length) as DeckType;
      const deckDef = getDeckDefinition(deckType);
      const isBaraja = isBarajaDeck(deckDef.id);
      const deck = createDeck(deckDef.id, groupKey === 'jokers' ? 2 : 0);
      const spec = QUARTET_SPECS[groupKey];
      const suitOrder = isBaraja
        ? ['Oros', 'Copas', 'Espadas', 'Bastos']
        : ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
      const barajaGroupValue: Partial<Record<typeof groupKey, number>> = {
        aces: 1,
        kings: 12,
        queens: 11,
        jacks: 10,
      };
      const barajaTargetRank = isBaraja ? barajaGroupValue[groupKey] : undefined;
      const cards =
        groupKey === 'jokers'
          ? deck.filter((c) => c.isJoker)
          : barajaTargetRank !== undefined
          ? suitOrder
              .map((suit) => deck.find((c) => c.numericValue === barajaTargetRank && c.suit === suit))
              .filter((c): c is PlayingCard => Boolean(c))
          : suitOrder
              .map((suit) => deck.find((c) => c.shortRank === spec.shortRank && c.suit === suit))
              .filter((c): c is PlayingCard => Boolean(c));
      if (cards.length === 0) return null;
      const backId = DECK_DEFAULT_CARD_BACKS[deckDef.id];
      const resolvedTitleSuffix =
        isBaraja && groupKey === 'kings'
          ? 'The Four Reyes'
          : isBaraja && groupKey === 'queens'
          ? 'The Four Caballos'
          : isBaraja && groupKey === 'jacks'
          ? 'The Four Sotas'
          : isBaraja && groupKey === 'aces'
          ? 'The Four Ases'
          : spec.titleSuffix;
      const resolvedGroupLabel =
        isBaraja && groupKey === 'kings'
          ? 'All 4 Reyes'
          : isBaraja && groupKey === 'queens'
          ? 'All 4 Caballos'
          : isBaraja && groupKey === 'jacks'
          ? 'All 4 Sotas'
          : isBaraja && groupKey === 'aces'
          ? 'All 4 Ases'
          : spec.groupLabel;
      const resolvedSubtitle =
        deckDef.id === 'adirondack' && groupKey === 'aces'
          ? 'Charcoal linocut & muted brick-crimson woodcut engravings on matte warm birch-cream cotton-rag cardstock'
          : deckDef.id === 'adirondack' && groupKey === 'kings'
          ? 'Reversible 180° double-ended charcoal linocut & brick-crimson woodcut monarchs — Black Bear, Common Loon, Bald Eagle & Great Horned Owl'
          : deckDef.id === 'adirondack' && groupKey === 'queens'
          ? 'Reversible 180° double-ended charcoal linocut & brick-crimson woodcut queens — Common Raven, Northern Cardinal, Osprey & Barred Owl'
          : deckDef.id === 'adirondack' && groupKey === 'jacks'
          ? 'Reversible 180° double-ended charcoal linocut & woodcut jacks — Black Bear Cub, Black-Capped Chickadee, Belted Kingfisher & Canada Jay'
          : deckDef.id === 'tarija' && groupKey === 'aces'
          ? 'Bolivian aguayo wool embroidery, stitched saddle-leather, hammered antique brass/silver & cabochon gems on matte warm-ivory cardstock'
          : deckDef.id === 'tarija' && groupKey === 'kings'
          ? 'Reversible 180° double-ended Bolivian folk-craft Reyes — aguayo wool embroidery, stitched saddle-leather, hammered brass/silver & cabochons'
          : deckDef.id === 'tarija' && groupKey === 'queens'
          ? 'Reversible 180° double-ended Bolivian folk-craft Caballos — aguayo saddlecloths, tooled saddle-leather tack, hammered brass/silver & cabochons'
          : deckDef.id === 'tarija' && groupKey === 'jacks'
          ? 'Reversible 180° double-ended Bolivian folk-craft Sotas — aguayo lliclla weaves, tupu clasps, hammered brass/silver & chapaco blooms'
          : deckDef.id === 'thousand-islands' && groupKey === 'aces'
          ? 'Engraved nautical copperplate & woodblock Aces — St. Lawrence channel teal, Kingston limestone, warm cedar, brass & maple foliage on matte warm-ivory cardstock'
          : deckDef.id === 'thousand-islands' && groupKey === 'kings'
          ? 'Reversible 180° double-ended copperplate wildlife monarchs — Great Blue Heron, Northern River Otter, Muskellunge & Common Snapping Turtle'
          : deckDef.id === 'thousand-islands' && groupKey === 'queens'
          ? 'Reversible 180° double-ended copperplate wildlife queens — Double-Crested Cormorant, Muskrat, Lake Sturgeon & Canada Goose'
          : deckDef.id === 'thousand-islands' && groupKey === 'jacks'
          ? 'Reversible 180° double-ended copperplate wildlife jacks — Common Tern, Wood Duck, Painted Turtle & Yellow Perch'
          : deckDef.id === 'thousand-islands' && groupKey === 'jokers'
          ? 'The River Skiff (Daylight) & The Channel Light (Twilight) — woodcut engravings on warm-ivory cardstock'
          : deckDef.id === 'providence' && groupKey === 'aces'
          ? 'Gilded carousel-and-wampum Aces — bronze corner rosettes, plum-and-ivory beadwork & Rhode Island suit emblems on warm-ivory cardstock'
          : deckDef.id === 'providence' && groupKey === 'kings'
          ? 'Full-length Looff court portraits — Harbor Master (Spades), WaterFire Torchbearer (Hearts), Master Carousel Carver (Diamonds) & Conservatory Botanist (Clubs) in unified wampum-beaded frames'
          : deckDef.id === 'providence' && groupKey === 'queens'
          ? 'Full-length Looff court portraits — Lace-Parasol Patroness (Spades), WaterFire Brazier-Keeper (Hearts), Carousel Matron (Diamonds) & Conservatory Keeper (Clubs) in unified wampum-beaded frames'
          : deckDef.id === 'providence' && groupKey === 'jacks'
          ? 'Full-length Looff court portraits — Gondolier (Spades), Conservatory Gardener (Clubs), Carousel Carver (Diamonds) & WaterFire Lantern-Bearer (Hearts) in unified wampum-beaded frames'
          : deckDef.id === 'providence' && groupKey === 'jokers'
          ? 'The Brass Ring Horse (compass-star medallion) & The Band Organ (crescent-and-star medallion with twin gulls) in unified wampum-beaded frames'
          : spec.subtitle;
      return {
        kind: 'quartet',
        groupKey,
        shortRank: spec.shortRank,
        groupLabel: resolvedGroupLabel,
        deckType: deckDef.id,
        backId,
        title: `${deckDef.fullLabel} — ${resolvedTitleSuffix}`,
        subtitle: resolvedSubtitle,
        cards,
      };
    }
  }

  if (trimmed.startsWith('pips:')) {
    const deckType = trimmed.slice('pips:'.length) as DeckType;
    const deckDef = getDeckDefinition(deckType);
    const isBaraja = isBarajaDeck(deckDef.id);
    const maxPipRank = isBaraja ? 9 : 10;
    const deck = createDeck(deckDef.id, 0);
    const suitOrder = isBaraja
      ? ['Oros', 'Copas', 'Espadas', 'Bastos']
      : ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
    const cards = deck
      .filter((c) => !c.isJoker && c.numericValue >= 2 && c.numericValue <= maxPipRank)
      .sort((a, b) => {
        const rankDiff = a.numericValue - b.numericValue;
        if (rankDiff !== 0) return rankDiff;
        return suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
      });
    if (cards.length === 0) return null;
    const backId = DECK_DEFAULT_CARD_BACKS[deckDef.id];
    return {
      kind: 'pips',
      deckType: deckDef.id,
      backId,
      title: isBaraja
        ? `${deckDef.fullLabel} — Number Cards (2–9)`
        : deckDef.id === 'adirondack'
        ? `${deckDef.fullLabel} — Number Cards (9–10)`
        : `${deckDef.fullLabel} — Number Cards (2–10)`,
      subtitle:
        deckDef.id === 'tarija'
          ? 'All 32 Bolivian Baraja pip cards — hammered Inti coins, colonial silver goblets, forged broadswords & carved highland staffs on warm-sand parchment'
          : deckDef.id === 'adirondack'
          ? 'All 8 clean 9 & 10 woodblock pip cards — sculpted charcoal & oxblood silhouettes with open birch-and-pine framing & carved corner indices'
          : deckDef.id === 'thousand-islands'
          ? 'All 36 crisp vector River Rat pip cards (2–10) — flat slate, buoy-red, terracotta & verdigris pips with radial compass-tick arcs on open warm-ivory cardstock'
          : deckDef.id === 'providence'
          ? 'All 36 Looff 5-Layer pip cards (2–10) — wampum-claret & storm-navy suit vectors inside notched bronze-and-beaded frames on warm-ivory cardstock'
          : 'All 36 engraved pip cards on matte warm-ivory cotton-rag cardstock with classic 180° countable layouts & whisper-quiet double-ruled inner frames',
      cards,
    };
  }

  if (trimmed.startsWith('card:')) {
    const parts = trimmed.slice('card:'.length).split(':');
    if (parts.length < 2) return null;
    const deckType = parts[0] as DeckType;
    const cardId = parts.slice(1).join(':');
    const deckDef = getDeckDefinition(deckType);
    const deck = createDeck(deckDef.id, 2);
    const card = deck.find((c) => c.id === cardId);
    if (!card) return null;
    return {
      kind: 'card',
      card,
      deckType: deckDef.id,
      title: `${deckDef.fullLabel} — ${card.name}`,
      subtitle: card.suit,
    };
  }

  return null;
}

export const StudioCardPreview: React.FC<StudioCardPreviewProps> = ({
  target,
  onSelectTarget,
  onExitPreview,
}) => {
  const resolved = useMemo(() => resolvePreviewTarget(target), [target]);
  const [rotated, setRotated] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [sizeMode, setSizeMode] = useState<'studio' | 'table' | 'fan'>('studio');
  const [wilderVersion, setWilderVersion] = useState<'v2' | 'v1'>('v2');
  const [bautaLetterpress, setBautaLetterpress] = useState(true);
  const [bautaBatchFilter, setBautaBatchFilter] = useState<'all78' | 'all' | 'aces' | 'pages' | 'knights' | 'queens' | 'kings' | 'pips' | 'batch4' | 'batch3' | 'batch2' | 'batch1'>('all');
  const [bautaPipSuitFilter, setBautaPipSuitFilter] = useState<'all' | 'Wands' | 'Cups' | 'Swords' | 'Pentacles'>('all');
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [pipViewMode, setPipViewMode] = useState<'rank' | 'suit' | 'all'>('rank');
  const [selectedPipRank, setSelectedPipRank] = useState<number>(9);
  const [selectedPipSuit, setSelectedPipSuit] = useState<string>('Oros');
  const [looffFilter, setLooffFilter] = useState<'all' | 'plates' | 'pips'>('all');
  const [layerVisibility, setLayerVisibility] = useState<LayerVisibilityMap>(DEFAULT_LAYER_VISIBILITY);

  const toggleLayer = (layerId: LayerNumber) => {
    setLayerVisibility((prev) => ({ ...prev, [layerId]: !prev[layerId] }));
  };
  const allLayersVisible = FIVE_LAYER_META.every((m) => layerVisibility[m.id]);

  useEffect(() => {
    if (!focusedCardId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocusedCardId(null);
        setFlipped(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedCardId]);

  const isBarajaTarget = resolved ? isBarajaDeck(resolved.deckType) : false;
  const availablePipRanks = useMemo(() => {
    if (!resolved || resolved.kind !== 'pips') {
      return isBarajaTarget ? [...BARAJA_PIP_RANKS] : [...PIP_RANKS];
    }
    const ranks = Array.from(new Set(resolved.cards.map((c) => c.numericValue))).sort((a, b) => a - b);
    return ranks.length > 0 ? ranks : isBarajaTarget ? [...BARAJA_PIP_RANKS] : [...PIP_RANKS];
  }, [resolved, isBarajaTarget]);
  const isEuchrePipTarget = availablePipRanks.length <= 2 && availablePipRanks[0] === 9;
  const activePipRank = availablePipRanks.includes(selectedPipRank)
    ? selectedPipRank
    : availablePipRanks[0] ?? 9;
  const activePipSuit = isBarajaTarget
    ? BARAJA_PIP_SUITS.includes(selectedPipSuit as 'Oros' | 'Copas' | 'Espadas' | 'Bastos')
      ? selectedPipSuit
      : 'Oros'
    : PIP_SUITS.some((s) => s.suit === selectedPipSuit)
    ? selectedPipSuit
    : 'Spades';

  const selectedBackId: CardBackId = resolved
    ? resolved.kind === 'back' ||
      resolved.kind === 'quartet' ||
      resolved.kind === 'pips' ||
      resolved.kind === 'looff-all' ||
      resolved.kind === 'bauta-majors' ||
      resolved.kind === 'bauta-aces' ||
      resolved.kind === 'bauta-pages' ||
      resolved.kind === 'bauta-knights' ||
      resolved.kind === 'bauta-queens' ||
      resolved.kind === 'bauta-kings' ||
      resolved.kind === 'bauta-pips'
      ? resolved.backId
      : DECK_DEFAULT_CARD_BACKS[resolved.deckType]
    : 'venetia';

  const handleBackChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = event.target.value;
    if (!isValidCardBackId(nextId) || !onSelectTarget) return;
    setFlipped(false);
    setRotated(false);
    setFocusedCardId(null);
    onSelectTarget(`back:${nextId}`);
  };

  if (target.trim() === 'concept:wild-motherhood') {
    const activeWilderArt = wilderVersion === 'v2' ? wilderBackV2Art : wildMotherhoodBackArt;
    const dims =
      sizeMode === 'studio'
        ? 'w-[min(78vw,356px)] aspect-[3/4]'
        : 'w-[84px] aspect-[3/4]';
    return (
      <main className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#132B21_0%,#0B1A14_62%,#07110D_100%)] px-6 py-8 text-[#F5EFE0]">
        <header className="flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 basis-[220px]">
            <p className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#FAF5E8]">
              Wilder — Standard 52 · Concept Card Back ({wilderVersion.toUpperCase()})
            </p>
            <p className="mt-0.5 text-xs text-[#C7D2CB]">
              {wilderVersion === 'v2'
                ? 'Pale sage-linen inner wash, richer sepia & floral contrast, closed rosebud waist clasps & dotted botanical medallion · Balanced 180° symmetry'
                : 'v1 luminous ivory field baseline · Balanced 180° symmetry'}
            </p>
          </div>
          <button
            type="button"
            onClick={onExitPreview}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C89B54]/40 bg-[#C89B54]/10 px-3.5 py-2 text-xs font-medium text-[#EED59F] transition-colors hover:bg-[#C89B54]/20"
          >
            <span>Open Full App</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        <section className="my-8 flex flex-1 items-center justify-center">
          <div
            className={`relative overflow-hidden ${sizeMode === 'studio' ? 'rounded-[12px]' : 'rounded-[5px]'} border border-[#F5F1E6]/92 bg-[#FCFBF3] shadow-[0_24px_60px_rgba(0,0,0,0.62)] transition-transform duration-300 ease-out ${dims}`}
            style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            <img
              src={activeWilderArt}
              alt={`Wilder (Wild Motherhood) ${wilderVersion} concept playing-card back with balanced 180-degree rotational symmetry`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover select-none pointer-events-none"
            />
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-center gap-3">
          <div
            role="group"
            aria-label="Concept version"
            className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#0D1E17]/90 p-1"
          >
            {(['v2', 'v1'] as const).map((ver) => (
              <button
                key={ver}
                type="button"
                onClick={() => setWilderVersion(ver)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium uppercase transition-colors ${
                  wilderVersion === ver
                    ? 'bg-[#C89B54]/25 text-[#FAF5E8]'
                    : 'text-[#B4C0B9] hover:text-[#F5EFE0]'
                }`}
              >
                {ver}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setRotated((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/30 bg-[#0D1E17]/90 px-3.5 py-2 text-xs font-medium text-[#F5EFE0] transition-colors hover:border-[#C89B54]/60"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#D8B46C]" aria-hidden="true" />
            <span>{rotated ? 'Reset 0°' : 'Rotate 180°'}</span>
          </button>
          <div
            role="group"
            aria-label="Preview scale"
            className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#0D1E17]/90 p-1"
          >
            {(['studio', 'table'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSizeMode(mode)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  sizeMode === mode
                    ? 'bg-[#C89B54]/25 text-[#FAF5E8]'
                    : 'text-[#B4C0B9] hover:text-[#F5EFE0]'
                }`}
              >
                {mode === 'studio' ? 'Studio' : '~84px Table'}
              </button>
            ))}
          </div>
        </footer>
      </main>
    );
  }

  if (!resolved) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#12100E] px-6 text-center text-[#F5EFE0]">
        <p className="font-display text-lg">Card preview target not found.</p>
        <button
          type="button"
          onClick={onExitPreview}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#C89B54]/45 px-4 py-2 text-xs font-medium text-[#E8C988] transition-colors hover:bg-[#C89B54]/12"
        >
          <span>Open Full App</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const cardDimensions =
    sizeMode === 'studio'
      ? 'w-[min(78vw,356px)] aspect-[848/1264]'
      : 'w-[84px] aspect-[848/1264]';

  const activeFocusedCard =
    (resolved.kind === 'quartet' || resolved.kind === 'pips' || resolved.kind === 'looff-all') && focusedCardId
      ? resolved.cards.find((c) => c.id === focusedCardId) ?? null
      : null;

  const isBauta = resolved
    ? resolved.kind === 'bauta-all' ||
      resolved.kind === 'bauta-majors' ||
      resolved.kind === 'bauta-aces' ||
      resolved.kind === 'bauta-pages' ||
      resolved.kind === 'bauta-knights' ||
      resolved.kind === 'bauta-queens' ||
      resolved.kind === 'bauta-kings' ||
      resolved.kind === 'bauta-pips'
    : false;

  const effectiveBautaBatch =
    bautaBatchFilter !== 'all'
      ? bautaBatchFilter
      : resolved?.kind === 'bauta-all'
      ? 'all78'
      : resolved?.kind === 'bauta-pips'
      ? 'pips'
      : resolved?.kind === 'bauta-kings'
      ? 'kings'
      : resolved?.kind === 'bauta-queens'
      ? 'queens'
      : resolved?.kind === 'bauta-knights'
      ? 'knights'
      : resolved?.kind === 'bauta-pages'
      ? 'pages'
      : resolved?.kind === 'bauta-aces'
      ? 'aces'
      : 'all';

  const visibleBautaCards =
    effectiveBautaBatch === 'all78'
      ? BAUTA_ALL_PLATES
      : effectiveBautaBatch === 'pips'
      ? bautaPipSuitFilter === 'all'
        ? BAUTA_PIP_ANCHOR_PLATES
        : BAUTA_PIP_ANCHOR_PLATES.filter((c) => c.suit === bautaPipSuitFilter)
      : effectiveBautaBatch === 'kings'
      ? BAUTA_KING_PLATES
      : effectiveBautaBatch === 'queens'
      ? BAUTA_QUEEN_PLATES
      : effectiveBautaBatch === 'knights'
      ? BAUTA_KNIGHT_PLATES
      : effectiveBautaBatch === 'pages'
      ? BAUTA_PAGE_PLATES
      : effectiveBautaBatch === 'aces'
      ? BAUTA_ACE_PLATES
      : effectiveBautaBatch === 'batch4'
      ? BAUTA_MAJOR_PLATES.filter((c) => c.batch === 4)
      : effectiveBautaBatch === 'batch3'
      ? BAUTA_MAJOR_PLATES.filter((c) => c.batch === 3)
      : effectiveBautaBatch === 'batch2'
      ? BAUTA_MAJOR_PLATES.filter((c) => c.batch === 2)
      : effectiveBautaBatch === 'batch1'
      ? BAUTA_MAJOR_PLATES.filter((c) => c.batch === 1)
      : BAUTA_MAJOR_PLATES;

  const activeBautaFocus =
    isBauta && focusedCardId
      ? BAUTA_ALL_PLATES.find((c) => c.id === focusedCardId) ?? null
      : null;

  const visibleGridCards: PlayingCard[] =
    resolved.kind === 'looff-all'
      ? looffFilter === 'plates'
        ? resolved.cards.filter((c) => c.isJoker || c.numericValue === 1 || c.numericValue >= 11)
        : looffFilter === 'pips'
        ? resolved.cards.filter((c) => !c.isJoker && c.numericValue >= 2 && c.numericValue <= 10)
        : resolved.cards
      : resolved.kind === 'quartet'
      ? resolved.cards
      : resolved.kind === 'pips'
      ? pipViewMode === 'all' && isEuchrePipTarget
        ? resolved.cards
        : pipViewMode === 'rank'
        ? resolved.cards.filter((c) => c.numericValue === activePipRank)
        : resolved.cards.filter((c) => c.suit === activePipSuit)
      : [];

  const isMultiGrid =
    ((resolved.kind === 'quartet' || resolved.kind === 'pips' || resolved.kind === 'looff-all') && !activeFocusedCard) ||
    (isBauta && !activeBautaFocus);
  const showingBack =
    resolved.kind === 'back'
      ? !flipped
      : flipped;
  const faceCard =
    resolved.kind === 'card'
      ? resolved.card
      : resolved.kind === 'quartet' || resolved.kind === 'pips' || resolved.kind === 'looff-all'
      ? activeFocusedCard ?? visibleGridCards[0] ?? resolved.cards[0] ?? null
      : resolved.kind === 'back'
      ? resolved.sampleCard
      : null;

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden bg-[radial-gradient(ellipse_at_50%_42%,#241D17_0%,#14110E_62%,#0B0907_100%)] px-6 py-8 text-[#F5EFE0]">
      {/* Top bar: quiet studio label + one-click exit to full Riffleroller */}
      <header className="flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-[220px]">
          <p className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#FAF5E8] truncate">
            {resolved.kind === 'back' ? (
              <>
                <DeckFullLabel deck={resolved.deckType} tier={CARD_BACKS[resolved.backId]?.tier} />
                {' — '}
                {CARD_BACKS[resolved.backId]?.label}
              </>
            ) : isBauta ? (
              <>
                <DeckFullLabel deck="venetia" tier={CARD_BACKS.venetia.tier} />
                {activeBautaFocus
                  ? ` — ${activeBautaFocus.caption}`
                  : effectiveBautaBatch === 'all78'
                  ? ' — Complete 78-Card Deck'
                  : effectiveBautaBatch === 'pips'
                  ? bautaPipSuitFilter === 'all'
                    ? ' — The 36 Minor Pips (2–10)'
                    : ` — The ${bautaPipSuitFilter} Pips (2–10)`
                  : effectiveBautaBatch === 'kings'
                  ? ' — The Four Kings'
                  : effectiveBautaBatch === 'queens'
                  ? ' — The Four Queens'
                  : effectiveBautaBatch === 'knights'
                  ? ' — The Four Knights'
                  : effectiveBautaBatch === 'pages'
                  ? ' — The Four Pages'
                  : effectiveBautaBatch === 'aces'
                  ? ' — The Four Aces'
                  : effectiveBautaBatch === 'batch4'
                  ? ' — Major Arcana Batch 4 (XVI–XXI)'
                  : effectiveBautaBatch === 'batch3'
                  ? ' — Major Arcana Batch 3 (X–XV)'
                  : effectiveBautaBatch === 'batch2'
                  ? ' — Major Arcana Batch 2 (III–VIII)'
                  : effectiveBautaBatch === 'batch1'
                  ? ' — Major Arcana Batch 1 (0, I, II, IX)'
                  : ' — Major Arcana (0–XXI)'}
              </>
            ) : resolved.kind === 'looff-all' ? (
              <>
                <DeckFullLabel deck={resolved.deckType} />
                {' — '}
                {resolved.title.split(' — ').slice(1).join(' — ')}
                {activeFocusedCard
                  ? ` · ${activeFocusedCard.name}`
                  : looffFilter === 'plates'
                  ? ' · 18 Illustrated Plates'
                  : looffFilter === 'pips'
                  ? ' · 36 Number Cards (2–10)'
                  : ' · All 54 Cards'}
              </>
            ) : activeFocusedCard ? (
              <>
                <DeckFullLabel deck={resolved.deckType} />
                {` — ${resolved.title.split(' — ').slice(1).join(' — ')} · ${activeFocusedCard.name}`}
              </>
            ) : resolved.kind === 'pips' ? (
              <>
                <DeckFullLabel deck={resolved.deckType} />
                {' — '}
                {resolved.title.split(' — ').slice(1).join(' — ')}
                {pipViewMode === 'all' && isEuchrePipTarget
                  ? ' · All 8 Cards'
                  : pipViewMode === 'rank'
                  ? ` · All Four ${activePipRank}s`
                  : ` · ${activePipSuit} (${isBarajaTarget ? '2–9' : isEuchrePipTarget ? '9–10' : '2–10'})`}
              </>
            ) : (
              <>
                <DeckFullLabel deck={resolved.deckType} />
                {' — '}
                {resolved.title.split(' — ').slice(1).join(' — ')}
              </>
            )}
          </p>
          <p className="mt-0.5 text-xs text-[#B8AE9D] truncate">{resolved.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {onSelectTarget && resolved.deckType === 'wonderland' && (
            <div
              role="group"
              aria-label="Wonderland batch"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'aces', label: 'Aces' },
                  { id: 'kings', label: 'Kings' },
                  { id: 'queens', label: 'Queens' },
                  { id: 'jacks', label: 'Jacks' },
                  { id: 'jokers', label: 'Jokers' },
                  { id: 'pips', label: '2–10' },
                ] as const
              ).map((batch) => {
                const isActive =
                  batch.id === 'pips'
                    ? resolved.kind === 'pips'
                    : resolved.kind === 'quartet' && resolved.groupKey === batch.id;
                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => {
                      setFocusedCardId(null);
                      setFlipped(false);
                      setRotated(false);
                      onSelectTarget(`${batch.id}:wonderland`);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {batch.label}
                  </button>
                );
              })}
            </div>
          )}

          {onSelectTarget && resolved.deckType === 'tarija' && (
            <div
              role="group"
              aria-label="Chapaco batch"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'aces', label: 'Ases' },
                  { id: 'kings', label: 'Reyes' },
                  { id: 'queens', label: 'Caballos' },
                  { id: 'jacks', label: 'Sotas' },
                  { id: 'pips', label: '2–9' },
                ] as const
              ).map((batch) => {
                const isActive =
                  batch.id === 'pips'
                    ? resolved.kind === 'pips'
                    : resolved.kind === 'quartet' && resolved.groupKey === batch.id;
                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => {
                      setFocusedCardId(null);
                      setFlipped(false);
                      setRotated(false);
                      onSelectTarget(`${batch.id}:tarija`);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {batch.label}
                  </button>
                );
              })}
            </div>
          )}

          {onSelectTarget && resolved.deckType === 'adirondack' && (
            <div
              role="group"
              aria-label="Adirondack batch"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'aces', label: 'Aces' },
                  { id: 'kings', label: 'Kings' },
                  { id: 'queens', label: 'Queens' },
                  { id: 'jacks', label: 'Jacks' },
                  { id: 'pips', label: '9–10' },
                ] as const
              ).map((batch) => {
                const isActive =
                  batch.id === 'pips'
                    ? resolved.kind === 'pips'
                    : resolved.kind === 'quartet' && resolved.groupKey === batch.id;
                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => {
                      setFocusedCardId(null);
                      setFlipped(false);
                      setRotated(false);
                      onSelectTarget(`${batch.id}:adirondack`);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {batch.label}
                  </button>
                );
              })}
            </div>
          )}

          {onSelectTarget && resolved.deckType === 'providence' && (
            <div
              role="group"
              aria-label="Looff batch"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'all:providence', label: 'All 54', active: resolved.kind === 'looff-all' },
                  { id: 'aces:providence', label: 'Aces', active: resolved.kind === 'quartet' && resolved.groupKey === 'aces' },
                  { id: 'kings:providence', label: 'Kings', active: resolved.kind === 'quartet' && resolved.groupKey === 'kings' },
                  { id: 'queens:providence', label: 'Queens', active: resolved.kind === 'quartet' && resolved.groupKey === 'queens' },
                  { id: 'jacks:providence', label: 'Jacks', active: resolved.kind === 'quartet' && resolved.groupKey === 'jacks' },
                  { id: 'jokers:providence', label: 'Jokers', active: resolved.kind === 'quartet' && resolved.groupKey === 'jokers' },
                  { id: 'pips:providence', label: 'Pips 2–10', active: resolved.kind === 'pips' },
                  { id: 'back:providence', label: 'Carousel & Wampum', active: resolved.kind === 'back' },
                ] as const
              ).map((batch) => (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => {
                    setFocusedCardId(null);
                    setFlipped(false);
                    setRotated(false);
                    onSelectTarget(batch.id);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    batch.active ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                  }`}
                >
                  {batch.label}
                </button>
              ))}
            </div>
          )}

          {onSelectTarget && resolved.deckType === 'thousand-islands' && (
            <div
              role="group"
              aria-label="River Rat batch"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'aces:thousand-islands', label: 'Aces', active: resolved.kind === 'quartet' && resolved.groupKey === 'aces' },
                  { id: 'kings:thousand-islands', label: 'Kings', active: resolved.kind === 'quartet' && resolved.groupKey === 'kings' },
                  { id: 'queens:thousand-islands', label: 'Queens', active: resolved.kind === 'quartet' && resolved.groupKey === 'queens' },
                  { id: 'jacks:thousand-islands', label: 'Jacks', active: resolved.kind === 'quartet' && resolved.groupKey === 'jacks' },
                  { id: 'jokers:thousand-islands', label: 'Jokers', active: resolved.kind === 'quartet' && resolved.groupKey === 'jokers' },
                  { id: 'pips:thousand-islands', label: 'Pips 2–10', active: resolved.kind === 'pips' },
                  { id: 'back:thousand-islands', label: 'Heron & Span Back', active: resolved.kind === 'back' },
                ] as const
              ).map((batch) => (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => {
                    setFocusedCardId(null);
                    setFlipped(false);
                    setRotated(false);
                    onSelectTarget(batch.id);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    batch.active ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                  }`}
                >
                  {batch.label}
                </button>
              ))}
            </div>
          )}

          {onSelectTarget && resolved.deckType === 'venetia' && (
            <div
              role="group"
              aria-label="Bauta batch"
              className="inline-flex flex-wrap items-center rounded-lg border border-[#C89B54]/30 bg-[#1B1612]/90 p-0.5"
            >
              {(
                [
                  { id: 'all78:venetia', label: 'All 78', active: resolved.kind !== 'back' && effectiveBautaBatch === 'all78' },
                  { id: 'majors:venetia', label: 'Majors (0–XXI)', active: resolved.kind !== 'back' && effectiveBautaBatch !== 'all78' && effectiveBautaBatch !== 'aces' && effectiveBautaBatch !== 'pages' && effectiveBautaBatch !== 'knights' && effectiveBautaBatch !== 'queens' && effectiveBautaBatch !== 'kings' && effectiveBautaBatch !== 'pips' },
                  { id: 'aces:venetia', label: 'The 4 Aces', active: resolved.kind !== 'back' && effectiveBautaBatch === 'aces' },
                  { id: 'pages:venetia', label: 'The 4 Pages', active: resolved.kind !== 'back' && effectiveBautaBatch === 'pages' },
                  { id: 'knights:venetia', label: 'The 4 Knights', active: resolved.kind !== 'back' && effectiveBautaBatch === 'knights' },
                  { id: 'queens:venetia', label: 'The 4 Queens', active: resolved.kind !== 'back' && effectiveBautaBatch === 'queens' },
                  { id: 'kings:venetia', label: 'The 4 Kings', active: resolved.kind !== 'back' && effectiveBautaBatch === 'kings' },
                  { id: 'pips:venetia', label: 'The 36 Pips', active: resolved.kind !== 'back' && effectiveBautaBatch === 'pips' },
                  { id: 'back:venetia', label: 'Lagoon & Mirror Back', active: resolved.kind === 'back' },
                ] as const
              ).map((batch) => (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => {
                    setFocusedCardId(null);
                    setFlipped(false);
                    setRotated(false);
                    if (batch.id === 'all78:venetia') {
                      setBautaBatchFilter('all78');
                    } else if (batch.id === 'pips:venetia') {
                      setBautaBatchFilter('pips');
                      setBautaPipSuitFilter('all');
                    } else if (batch.id === 'kings:venetia') {
                      setBautaBatchFilter('kings');
                    } else if (batch.id === 'queens:venetia') {
                      setBautaBatchFilter('queens');
                    } else if (batch.id === 'knights:venetia') {
                      setBautaBatchFilter('knights');
                    } else if (batch.id === 'pages:venetia') {
                      setBautaBatchFilter('pages');
                    } else if (batch.id === 'aces:venetia') {
                      setBautaBatchFilter('aces');
                    } else if (batch.id === 'majors:venetia') {
                      setBautaBatchFilter('all');
                    }
                    onSelectTarget(batch.id);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    batch.active ? 'bg-[#C89B54]/24 text-[#FAF5E8]' : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                  }`}
                >
                  {batch.label}
                </button>
              ))}
            </div>
          )}

          {onSelectTarget && (
            <div className="relative">
              <label htmlFor="studio-back-select" className="sr-only">
                Choose card back to preview
              </label>
              <select
                id="studio-back-select"
                value={selectedBackId}
                onChange={handleBackChange}
                className="appearance-none rounded-lg border border-[#C89B54]/40 bg-[#1B1612]/95 py-2 pl-3 pr-8 text-xs font-medium text-[#F5EFE0] transition-colors hover:border-[#D9B16A]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] max-w-[192px] truncate cursor-pointer"
              >
                {CARD_BACK_LIST.map((back) => (
                  <option key={back.id} value={back.id} className="bg-[#1B1612] text-[#F5EFE0]">
                    {back.originLabel} — {back.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#CFA962]"
                aria-hidden="true"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onExitPreview}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C89B54]/40 bg-[#1B1612]/90 px-3.5 py-2 text-xs font-medium text-[#E8C988] whitespace-nowrap transition-colors hover:border-[#D9B16A]/70 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
          >
            <span>Open Full App</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Center: 4-card quartet bench, 9-card suit run, or single-card close-up */}
      <CardLayerVisibilityContext.Provider value={layerVisibility}>
      <section className="my-auto flex w-full max-w-6xl flex-col items-center justify-center py-6">
        {isBauta && !activeBautaFocus ? (
          sizeMode === 'fan' ? (
            <div className="flex w-full max-w-6xl flex-col gap-6 rounded-xl border border-[#2C4A3D] bg-[radial-gradient(circle,#1C382B_0%,#0E2018_100%)] px-6 py-7 shadow-[0_20px_50px_rgba(0,0,0,0.62)]">
              {(effectiveBautaBatch === 'all78'
                ? [
                    { label: 'Major Arcana (0–XXI)', cards: BAUTA_MAJOR_PLATES },
                    {
                      label: 'Aces & Courts (20)',
                      cards: [
                        ...BAUTA_ACE_PLATES,
                        ...BAUTA_PAGE_PLATES,
                        ...BAUTA_KNIGHT_PLATES,
                        ...BAUTA_QUEEN_PLATES,
                        ...BAUTA_KING_PLATES,
                      ],
                    },
                    { label: 'Wands Pips (2–10)', cards: BAUTA_PIP_ANCHOR_PLATES.filter((c) => c.suit === 'Wands') },
                    { label: 'Cups Pips (2–10)', cards: BAUTA_PIP_ANCHOR_PLATES.filter((c) => c.suit === 'Cups') },
                    { label: 'Swords Pips (2–10)', cards: BAUTA_PIP_ANCHOR_PLATES.filter((c) => c.suit === 'Swords') },
                    { label: 'Pentacles Pips (2–10)', cards: BAUTA_PIP_ANCHOR_PLATES.filter((c) => c.suit === 'Pentacles') },
                  ]
                : [{ label: null, cards: visibleBautaCards }]
              ).map((group, groupIdx) => {
                const n = group.cards.length;
                const overlapPx = n > 14 ? 48 : n > 9 ? 44 : 38;
                return (
                  <div key={group.label ?? groupIdx} className="flex flex-col items-center gap-2.5">
                    {group.label && (
                      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#C8B898]/85">
                        {group.label}
                      </p>
                    )}
                    <div className="flex w-full items-end justify-center overflow-x-auto px-6 pb-3 pt-4">
                      <div className="flex items-end" style={{ paddingLeft: n > 1 ? 0 : 0 }}>
                        {group.cards.map((anchor, idx) => {
                          const mid = (n - 1) / 2;
                          const norm = mid > 0 ? (idx - mid) / mid : 0;
                          const rot = norm * (n > 14 ? 6 : 8) + (rotated ? 180 : 0);
                          const liftY = Math.abs(norm) * Math.abs(norm) * (n > 14 ? 10 : 12);
                          return (
                            <button
                              key={anchor.id}
                              type="button"
                              onClick={() => {
                                setFocusedCardId(anchor.id);
                                setFlipped(false);
                              }}
                              aria-label={`Inspect ${anchor.caption} close up`}
                              className="group relative shrink-0 rounded-[6px] focus-visible:z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                              style={{
                                marginLeft: idx === 0 ? 0 : -overlapPx,
                                zIndex: idx + 1,
                                transform: `translateY(${liftY.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`,
                                transformOrigin: 'center bottom',
                              }}
                            >
                              <div className="relative w-[80px] aspect-[848/1264] overflow-hidden rounded-[5px] bg-[#F3EBD6] shadow-[0_8px_20px_rgba(0,0,0,0.6)] transition-transform duration-150 ease-out group-hover:z-20 group-hover:-translate-y-3 group-hover:scale-110">
                                {showingBack ? (
                                  <CardBackArt
                                    deckType="venetia"
                                    backId="venetia"
                                    ignorePreference
                                    alt={`${anchor.caption} back`}
                                    className="h-full w-full"
                                  />
                                ) : (
                                  <BautaMajorPlate
                                    spec={anchor}
                                    compact
                                    showLetterpress={bautaLetterpress}
                                  />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className={
                sizeMode === 'table'
                  ? 'flex max-w-5xl flex-wrap items-center justify-center gap-4 rounded-xl border border-[#2C4A3D] bg-[radial-gradient(circle,#1C382B_0%,#0E2018_100%)] px-6 py-6 shadow-[0_20px_50px_rgba(0,0,0,0.62)]'
                  : visibleBautaCards.length === 1
                  ? 'flex w-full justify-center'
                  : visibleBautaCards.length === 4
                  ? 'grid w-full grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4'
                  : visibleBautaCards.length === 6
                  ? 'grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5'
                  : visibleBautaCards.length === 9
                  ? 'grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5'
                  : visibleBautaCards.length > 9
                  ? 'grid w-full max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6'
                  : 'grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5'
              }
            >
              {visibleBautaCards.map((anchor) => (
                <button
                  key={anchor.id}
                  type="button"
                  onClick={() => {
                    setFocusedCardId(anchor.id);
                    setFlipped(false);
                  }}
                  aria-label={`Inspect ${anchor.caption} close up`}
                  className="group flex shrink-0 flex-col items-center gap-2 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                >
                  <div
                    className={`relative ${
                      sizeMode === 'table'
                        ? 'w-[84px] shrink-0 rounded-[5px]'
                        : visibleBautaCards.length > 9
                        ? 'w-full max-w-[170px] rounded-[8px]'
                        : visibleBautaCards.length >= 6
                        ? 'w-full max-w-[210px] rounded-[10px]'
                        : 'w-full max-w-[262px] rounded-[11px]'
                    } aspect-[848/1264] overflow-hidden bg-[#F3EBD6] shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out group-hover:-translate-y-1`}
                    style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    {showingBack ? (
                      <CardBackArt
                        deckType="venetia"
                        backId="venetia"
                        ignorePreference
                        alt={`${anchor.caption} back`}
                        className="h-full w-full"
                      />
                    ) : (
                      <BautaMajorPlate
                        spec={anchor}
                        compact={sizeMode === 'table'}
                        showLetterpress={bautaLetterpress}
                      />
                    )}
                  </div>
                  {sizeMode === 'studio' && (
                    <span className="font-display text-xs tracking-wide text-[#D5C9B4] transition-colors group-hover:text-[#FAF5E8]">
                      {anchor.caption}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )
        ) : isBauta && activeBautaFocus ? (
          <div className="flex flex-col items-center gap-4">
            <div
              data-testid="bauta-quick-inspect-card"
              className={`relative overflow-hidden ${
                sizeMode === 'table' ? 'w-[84px] rounded-[5px]' : 'rounded-[12px]'
              } bg-[#F3EBD6] shadow-[0_24px_60px_rgba(0,0,0,0.68)] transition-transform duration-300 ease-out ${
                sizeMode === 'table' ? 'aspect-[848/1264]' : 'w-[min(78vw,356px)] aspect-[848/1264]'
              }`}
              style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              {showingBack ? (
                <CardBackArt
                  deckType="venetia"
                  backId="venetia"
                  ignorePreference
                  alt={`${activeBautaFocus.caption} back`}
                  className="h-full w-full"
                />
              ) : (
                <BautaMajorPlate
                  spec={activeBautaFocus}
                  compact={sizeMode === 'table'}
                  showLetterpress={bautaLetterpress}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setFocusedCardId(null);
                setFlipped(false);
              }}
              className="rounded-lg border border-[#C89B54]/35 bg-[#191511]/90 px-3.5 py-1.5 text-xs font-medium text-[#E8C988] hover:border-[#D9B16A]/70 hover:text-[#FAF5E8]"
            >
              Back to Deck View (Esc)
            </button>
          </div>
        ) : isMultiGrid && (resolved.kind === 'quartet' || resolved.kind === 'pips' || resolved.kind === 'looff-all') ? (
          <div
            className={
              visibleGridCards.length === 2
                ? 'grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8'
                : visibleGridCards.length === 8
                ? 'grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5'
                : visibleGridCards.length > 9
                ? 'grid w-full max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6'
                : visibleGridCards.length > 4
                ? 'grid w-full max-w-5xl grid-cols-3 gap-4 sm:gap-5 lg:grid-cols-5'
                : 'grid w-full grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4'
            }
          >
            {visibleGridCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setFocusedCardId(card.id);
                  setFlipped(false);
                }}
                aria-label={`Inspect ${card.name} close up`}
                className="group flex flex-col self-start justify-start items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded-xl"
              >
                <div
                  className={`relative w-full ${
                    visibleGridCards.length === 2
                      ? 'max-w-[300px]'
                      : visibleGridCards.length > 9
                      ? 'max-w-[172px]'
                      : visibleGridCards.length > 4
                      ? 'max-w-[196px]'
                      : 'max-w-[262px]'
                  } aspect-[848/1264] transition-transform duration-300 ease-out group-hover:-translate-y-1`}
                  style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  {showingBack ? (
                    <CardBackArt
                      deckType={resolved.deckType}
                      backId={resolved.backId}
                      ignorePreference
                      alt={`${card.name} back`}
                      className="h-full w-full shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
                    />
                  ) : (
                    <CardFacePlate
                      card={card}
                      className="h-full w-full shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
                    />
                  )}
                </div>
                <span className="font-display text-xs tracking-wide text-[#D5C9B4] group-hover:text-[#FAF5E8] transition-colors">
                  {resolved.deckType === 'wonderland' && card.isJoker
                    ? card.jokerVariant === 'harlequin'
                      ? 'Joker II — The Looking-Glass Clockmaker'
                      : 'Joker I — The Engraver'
                    : card.name}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div
            className={`relative transition-transform duration-300 ease-out ${cardDimensions}`}
            style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            {showingBack ? (
              <CardBackArt
                deckType={resolved.deckType}
                backId={
                  resolved.kind === 'back' || resolved.kind === 'quartet' || resolved.kind === 'pips'
                    ? resolved.backId
                    : undefined
                }
                ignorePreference
                alt={resolved.title}
                className="h-full w-full shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
              />
            ) : faceCard ? (
              <CardFacePlate
                card={faceCard}
                className="h-full w-full shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
              />
            ) : null}
          </div>
        )}
      </section>
      </CardLayerVisibilityContext.Provider>

      {/* Bottom: minimal tactile inspection controls */}
      <footer className="flex flex-wrap items-center justify-center gap-3">
        {isBauta && (
          <>
            <div
              role="group"
              aria-label="Filter Bauta batch"
              className="inline-flex max-w-full flex-wrap items-center justify-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
            >
              {(
                [
                  { id: 'all78', label: 'All 78' },
                  { id: 'all', label: 'All 22 Majors' },
                  { id: 'aces', label: 'The 4 Aces' },
                  { id: 'pages', label: 'The 4 Pages' },
                  { id: 'knights', label: 'The 4 Knights' },
                  { id: 'queens', label: 'The 4 Queens' },
                  { id: 'kings', label: 'The 4 Kings' },
                  { id: 'pips', label: 'The 36 Pips' },
                  { id: 'batch4', label: 'Batch 4 (XVI–XXI)' },
                  { id: 'batch3', label: 'Batch 3 (X–XV)' },
                  { id: 'batch2', label: 'Batch 2 (III–VIII)' },
                  { id: 'batch1', label: 'Batch 1 (0, I, II, IX)' },
                ] as const
              ).map((flt) => {
                const isActive = !activeBautaFocus && effectiveBautaBatch === flt.id;
                return (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => {
                      setBautaBatchFilter(flt.id);
                      setFocusedCardId(null);
                      setFlipped(false);
                      if (onSelectTarget) {
                        if (flt.id === 'all78') onSelectTarget('all78:venetia');
                        else if (flt.id === 'pips') {
                          setBautaPipSuitFilter('all');
                          onSelectTarget('pips:venetia');
                        } else if (flt.id === 'kings') onSelectTarget('kings:venetia');
                        else if (flt.id === 'queens') onSelectTarget('queens:venetia');
                        else if (flt.id === 'knights') onSelectTarget('knights:venetia');
                        else if (flt.id === 'aces') onSelectTarget('aces:venetia');
                        else if (flt.id === 'pages') onSelectTarget('pages:venetia');
                        else onSelectTarget('majors:venetia');
                      }
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                        : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {flt.label}
                  </button>
                );
              })}
            </div>

            {effectiveBautaBatch === 'pips' && (
              <div
                role="group"
                aria-label="Filter pip suit"
                className="inline-flex max-w-full flex-wrap items-center justify-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
              >
                {(
                  [
                    { id: 'all', label: 'All 36' },
                    { id: 'Wands', label: 'Wands (9)' },
                    { id: 'Cups', label: 'Cups (9)' },
                    { id: 'Swords', label: 'Swords (9)' },
                    { id: 'Pentacles', label: 'Pentacles (9)' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setBautaPipSuitFilter(s.id);
                      setFocusedCardId(null);
                      setFlipped(false);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      bautaPipSuitFilter === s.id
                        ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                        : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}

            <div
              role="group"
              aria-label="Choose Bauta card"
              className="inline-flex max-w-full flex-wrap items-center justify-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
            >
              {(effectiveBautaBatch === 'pips'
                ? visibleBautaCards
                : effectiveBautaBatch === 'kings'
                ? BAUTA_KING_PLATES
                : effectiveBautaBatch === 'queens'
                ? BAUTA_QUEEN_PLATES
                : effectiveBautaBatch === 'knights'
                ? BAUTA_KNIGHT_PLATES
                : effectiveBautaBatch === 'pages'
                ? BAUTA_PAGE_PLATES
                : effectiveBautaBatch === 'aces'
                ? BAUTA_ACE_PLATES
                : BAUTA_MAJOR_PLATES
              ).map((anchor) => (
                <button
                  key={anchor.id}
                  type="button"
                  onClick={() => {
                    setFocusedCardId(focusedCardId === anchor.id ? null : anchor.id);
                    setFlipped(false);
                  }}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                    focusedCardId === anchor.id
                      ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                      : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                  }`}
                >
                  {anchor.suit ? `${anchor.numeral} ${anchor.suit}` : anchor.numeral}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Cartouche lettering"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
            >
              <button
                type="button"
                onClick={() => setBautaLetterpress(false)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  !bautaLetterpress
                    ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                    : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                }`}
              >
                Clean Plate
              </button>
              <button
                type="button"
                onClick={() => setBautaLetterpress(true)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  bautaLetterpress
                    ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                    : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                }`}
              >
                Letterpress
              </button>
            </div>
          </>
        )}

        {resolved.kind === 'quartet' && (
          <div
            role="group"
            aria-label={`Choose ${resolved.shortRank}`}
            className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
          >
            <button
              type="button"
              onClick={() => {
                setFocusedCardId(null);
                setFlipped(false);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                !focusedCardId
                  ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                  : 'text-[#B5AA97] hover:text-[#F5EFE0]'
              }`}
            >
              {resolved.groupLabel}
            </button>
            {resolved.cards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setFocusedCardId(card.id);
                  setFlipped(false);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  focusedCardId === card.id
                    ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                    : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                }`}
              >
                {resolved.groupKey === 'jokers'
                  ? card.jokerVariant === 'harlequin'
                    ? 'Joker II'
                    : 'Joker I'
                  : isBarajaDeck(resolved.deckType)
                  ? `${card.shortRank} ${card.suit}`
                  : `${resolved.shortRank}${card.suitSymbol}`}
              </button>
            ))}
          </div>
        )}

        {resolved.kind === 'pips' && (
          <>
            <div
              role="group"
              aria-label="Inspect pip rank"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
            >
              {isEuchrePipTarget && (
                <button
                  type="button"
                  onClick={() => {
                    setFocusedCardId(null);
                    setFlipped(false);
                    setPipViewMode('all');
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    !focusedCardId && pipViewMode === 'all'
                      ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                      : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                  }`}
                >
                  All 8 (9–10)
                </button>
              )}
              {availablePipRanks.map((rank) => {
                const isActive = !focusedCardId && pipViewMode === 'rank' && activePipRank === rank;
                return (
                  <button
                    key={rank}
                    type="button"
                    onClick={() => {
                      setFocusedCardId(null);
                      setFlipped(false);
                      setPipViewMode('rank');
                      setSelectedPipRank(rank);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                      isActive
                        ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                        : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {rank}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Inspect full suit run"
              className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
            >
              {isBarajaTarget
                ? BARAJA_PIP_SUITS.map((suit) => {
                    const isActive = !focusedCardId && pipViewMode === 'suit' && activePipSuit === suit;
                    return (
                      <button
                        key={suit}
                        type="button"
                        aria-label={`All ${suit} 2–9`}
                        onClick={() => {
                          setFocusedCardId(null);
                          setFlipped(false);
                          setPipViewMode('suit');
                          setSelectedPipSuit(suit);
                        }}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                            : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                        }`}
                      >
                        {suit} 2–9
                      </button>
                    );
                  })
                : PIP_SUITS.map(({ suit, symbol }) => {
                    const rangeLabel = isEuchrePipTarget ? '9–10' : '2–10';
                    const isActive = !focusedCardId && pipViewMode === 'suit' && activePipSuit === suit;
                    return (
                      <button
                        key={suit}
                        type="button"
                        aria-label={`All ${suit} ${rangeLabel}`}
                        onClick={() => {
                          setFocusedCardId(null);
                          setFlipped(false);
                          setPipViewMode('suit');
                          setSelectedPipSuit(suit);
                        }}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                            : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                        }`}
                      >
                        {symbol} {rangeLabel}
                      </button>
                    );
                  })}
            </div>
          </>
        )}

        {(!isMultiGrid || isBauta) && (
          <div
            role="group"
            aria-label="Preview size"
            className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
          >
            <button
              type="button"
              onClick={() => setSizeMode('studio')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sizeMode === 'studio'
                  ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                  : 'text-[#B5AA97] hover:text-[#F5EFE0]'
              }`}
            >
              Close-Up
            </button>
            <button
              type="button"
              onClick={() => setSizeMode('table')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sizeMode === 'table'
                  ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                  : 'text-[#B5AA97] hover:text-[#F5EFE0]'
              }`}
            >
              {isMultiGrid ? '~84px Table' : 'Table Scale'}
            </button>
            {isBauta && (
              <button
                type="button"
                onClick={() => {
                  setFocusedCardId(null);
                  setSizeMode('fan');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  sizeMode === 'fan'
                    ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                    : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                }`}
              >
                ~80px Fan
              </button>
            )}
          </div>
        )}

        {resolved.kind === 'looff-all' && !activeFocusedCard && (
          <div
            role="group"
            aria-label="Filter Looff cards"
            className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
          >
            {[
              { id: 'all', label: 'All 54 Cards' },
              { id: 'plates', label: '18 Plates' },
              { id: 'pips', label: '36 Pips (2–10)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLooffFilter(f.id as 'all' | 'plates' | 'pips')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  looffFilter === f.id
                    ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                    : 'text-[#B5AA97] hover:text-[#F5EFE0]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setRotated((r) => !r)}
          aria-pressed={rotated}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/30 bg-[#191511]/90 px-3.5 py-2 text-xs font-medium text-[#E5DAC6] whitespace-nowrap transition-colors hover:border-[#C89B54]/55 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{rotated ? '180° Rotated' : 'Rotate 180°'}</span>
        </button>

        {(faceCard || isBauta) && (
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/30 bg-[#191511]/90 px-3.5 py-2 text-xs font-medium text-[#E5DAC6] whitespace-nowrap transition-colors hover:border-[#C89B54]/55 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showingBack ? 'Show Card Face' : 'Show Card Back'}</span>
          </button>
        )}
        {resolved.deckType === 'providence' && !showingBack && (
          <div
            role="group"
            aria-label="5-Layer Framework visibility"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-lg border border-[#C89B54]/30 bg-[#191511]/90 p-1"
          >
            {FIVE_LAYER_META.map((layer) => {
              const active = layerVisibility[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  title={layer.label}
                  aria-pressed={active}
                  onClick={() => toggleLayer(layer.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#C89B54]/24 text-[#FAF5E8]'
                      : 'text-[#8F8575] line-through hover:text-[#D5C9B4]'
                  }`}
                >
                  {layer.shortLabel}
                </button>
              );
            })}
            {!allLayersVisible && (
              <button
                type="button"
                onClick={() => setLayerVisibility(DEFAULT_LAYER_VISIBILITY)}
                className="rounded-md px-2 py-1 text-[11px] font-medium text-[#E6C580] hover:text-[#FAF5E8]"
              >
                All On
              </button>
            )}
          </div>
        )}
      </footer>
    </main>
  );
};
