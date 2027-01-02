import React, { Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Play,
  RotateCcw,
  RotateCw,
  ScrollText,
  X,
} from 'lucide-react';
import {
  createDeck,
  createJokerCard,
  getDeckDefinition,
  isInDevelopmentDeck,
  isStageIDeck,
  type DeckType,
  type PlayingCard,
} from '../engine/decks';
import { CARD_BACKS, DECK_DEFAULT_CARD_BACKS, type CardBackId } from '../engine/cardBacks';
import { CARD_BACK_ART_META } from './cardBackAssets';
import { getCardFormat, isTarot78BackId, isTarot78Format } from '../engine/cardFormat';
import {
  formatGalleryHeroSubtitle,
  groupGalleryDeckRooms,
} from '../engine/galleryNav';
import {
  buildGalleryDeckSequence,
  buildTarotGalleryDeckSequence,
  computeGalleryLightboxFrame,
  dedupeExhibitionItems,
  resolveGalleryLightboxViewportClass,
  type GalleryLightboxFrame,
} from '../engine/galleryInspection';
import {
  AdirondackSuitGlyph,
  CardBackArt,
  CardFacePlate,
  EuchreSuitGlyph,
  FrenchSuitGlyph,
  getCardFacePlateFullResUrl,
  LaTigraSuitGlyph,
  SpanishSuitGlyph,
  TarijaSuitGlyph,
  ThousandIslandsSuitGlyph,
  WonderlandSuitGlyph,
} from './CardVisual';
import { LUNAR_MAJOR_INDICES, TarotSuitEmblem } from './TarotArt';
import { ThothSuitGlyph } from './ThothArt';
import { BautaSuitGlyph } from './BautaPipPlates';
import { LooffSuitGlyph } from './LooffCardPlate';
import { CimarronSuitGlyph } from './CimarronCardPlate';
import { BenDaySuitGlyph } from './BenDayCardPlate';
import { MizanSuitGlyph } from './MizanCardPlate';
import {
  getMizanAbbasidSuitName,
  getMizanCardDisplayTitle,
  getMizanSuitSpec,
} from '../engine/mizanLayout';
import { BidiName } from './BidiName';
import { DeckFullLabel, DeckPersonaName } from './DeckTitle';
import { BrassLozengeSeparator, useLineEndSeparatorVisibility } from './BrassLozengeSeparator';
import { InDevMonographPanel, getInDevMonographSpec } from './InDevMonographSpec';
import {
  ARCHIVE_EPIGRAPH,
  DECK_LORE_META,
  getBackLore,
  getCardLore,
} from '../data/lore';
import {
  RELATIONSHIP_CATEGORY_LABELS,
  getRelationshipsForCard,
} from '../data/relationships';
import { RRMonogramMark, RRVectorMonogram } from './RRMonogramMark';
import { RifflerollerWordmark } from './RifflerollerWordmark';
import { EXHIBITION_WALKS } from '../data/exhibitions';
import { generateDailyBroadside } from '../engine/vignettePress';
import { AlmanacWatermark } from './AlmanacWatermark';
import {
  AlmanacDatesDisplay,
  FooterAlmanacDateline,
  FooterImprint,
} from './FooterAlmanacDateline';
import {
  ImageDecodingContext,
  ImageFetchPriorityContext,
  ImageLoadingContext,
  ImageQualityContext,
} from './ImageLoadingContext';
import {
  GALLERY_HOVER_PREFETCH_DELAY_MS,
  GALLERY_NEIGHBOR_PREFETCH_DELAY_MS,
  prefetchImageUrl,
  shouldAllowBackgroundPrefetch,
} from '../engine/cardThumbnails';
import { COLLECTION_STATS } from '../engine/collectionStats';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import { lazyWithRetry } from '../engine/lazyWithRetry';
import { ParlorLedgerSection } from './ParlorLedgerSection';
import { LoupePanZoomStage } from './LoupePanZoomStage';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useSwipeDownToClose } from '../hooks/useSwipeDownToClose';

const BroadsidePressModal = lazyWithRetry(() =>
  import('./BroadsidePressModal').then((m) => ({ default: m.BroadsidePressModal }))
);

import { getPlayTargetForDeck } from '../engine/deckSwitchModel';

export const GalleryInspectDeckContext = React.createContext<
  ((deckType: DeckType, preferredLead?: ExhibitionItem) => void) | undefined
>(undefined);
export const GalleryPlayContext = React.createContext<((deckType: DeckType) => void) | undefined>(undefined);

interface ArtworkGalleryProps {
  parlorIdentity?: ParlorUserIdentity | null;
  onOpenAccount?: () => void;
  onOpenPrivacy?: () => void;
  onChapbookChange?: (count: number) => void;
  onBackToTable: () => void;
  onPlayDeck?: (deckType: DeckType) => void;
  onReturnToFoyer?: () => void;
  focusBroadsideSignal?: number;
}

type ExhibitionItem =
  | {
      kind: 'card';
      id: string;
      card: PlayingCard;
      sectionLabel: string;
      caption: string;
      note?: string;
      lore?: string;
      character?: string;
    }
  | {
      kind: 'back';
      id: string;
      deckType: DeckType;
      backId: CardBackId;
      title: string;
      subtitle: string;
      sectionLabel: string;
      note: string;
      lore?: string;
    };

type GalleryWingId = 'lobby' | 'backs' | 'playing' | 'tarot' | 'curations';
type PlayingDeckRoomId = 'standard' | 'adirondack' | 'providence' | 'thousand-islands' | 'cimarron' | 'tarija' | 'mizan' | 'la-tigra' | 'wonderland' | 'euchre' | 'spanish';
type TarotDeckRoomId = 'tarot' | 'thoth' | 'venetia' | 'ben-day';
type CurationRoomId = 'walks' | 'ledger' | 'emblems';

const GALLERY_WINGS: ReadonlyArray<{
  id: GalleryWingId;
  numeral: string;
  label: string;
  shortLabel: string;
  fullTitle: string;
}> = [
  { id: 'lobby', numeral: '00', label: 'Atrium', shortLabel: 'Atrium', fullTitle: 'Gallery Atrium' },
  { id: 'backs', numeral: 'I', label: 'Backs & Jokers', shortLabel: 'Backs', fullTitle: 'Wing I · Card Backs & Parlor Jokers' },
  { id: 'playing', numeral: 'II', label: 'Playing Cards', shortLabel: 'Decks', fullTitle: 'Wing II · Playing Card Editions' },
  { id: 'tarot', numeral: 'III', label: 'Tarot Hall', shortLabel: 'Tarot', fullTitle: 'Wing III · Tarot Hall' },
  { id: 'curations', numeral: 'IV', label: 'Curations', shortLabel: 'Curations', fullTitle: 'Wing IV · Curations & Ledger' },
];

function buildGalleryDeckRoom<T extends DeckType>(id: T, badge: string) {
  const def = getDeckDefinition(id);
  return {
    id,
    title: def.label,
    subtitle: `${def.contextSubtitle} · ${def.editionTier}`,
    badge,
  };
}

const ALL_PLAYING_DECK_ROOMS: ReadonlyArray<{
  id: PlayingDeckRoomId;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  // Standard 52 (House Edition first, then Signature Editions)
  buildGalleryDeckRoom('standard', '52 plates'),
  buildGalleryDeckRoom('wonderland', 'Victorian Ink'),
  buildGalleryDeckRoom('thousand-islands', 'River Atlas'),
  buildGalleryDeckRoom('cimarron', 'High Desert'),
  // Baraja 48 (House Edition first, then Signature Editions)
  buildGalleryDeckRoom('spanish', '48 plates'),
  buildGalleryDeckRoom('tarija', 'Andean Textile'),
  buildGalleryDeckRoom('mizan', 'Abbasid / House of Wisdom'),
  buildGalleryDeckRoom('la-tigra', 'Cloud Forest'),
  // Euchre 24 (House Edition first, then Signature Editions)
  buildGalleryDeckRoom('euchre', '24 plates'),
  buildGalleryDeckRoom('adirondack', 'Charcoal Linocut'),
  buildGalleryDeckRoom('providence', 'Gilded Newport'),
];

const PLAYING_DECK_ROOMS = ALL_PLAYING_DECK_ROOMS.filter(
  (room) => !isInDevelopmentDeck(room.id)
);

const PLAYING_DECK_GROUPS = groupGalleryDeckRooms(PLAYING_DECK_ROOMS);

const ALL_TAROT_DECK_ROOMS: ReadonlyArray<{
  id: TarotDeckRoomId;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  buildGalleryDeckRoom('tarot', 'Solar & Lunar Woodblock'),
  buildGalleryDeckRoom('thoth', 'Brass Meridian Drafting'),
  buildGalleryDeckRoom('venetia', '15th-Century Tarocchi'),
  buildGalleryDeckRoom('ben-day', 'Heroes & Halftone'),
];

const TAROT_DECK_ROOMS = ALL_TAROT_DECK_ROOMS.filter(
  (room) => !isInDevelopmentDeck(room.id)
);

const TAROT_DECK_GROUPS = groupGalleryDeckRooms(TAROT_DECK_ROOMS);

const CURATION_ROOMS: ReadonlyArray<{
  id: CurationRoomId;
  title: string;
  subtitle: string;
}> = [
  { id: 'walks', title: 'Curator’s Walks', subtitle: `${COLLECTION_STATS.walksCount} Thematic Rooms` },
  {
    id: 'ledger',
    title: 'Parlor Ledger',
    subtitle: `${COLLECTION_STATS.relationshipsCount} Ties & ${COLLECTION_STATS.markedHandsCount} Marked Hands`,
  },
  { id: 'emblems', title: 'Macro Emblems', subtitle: 'Engraved Suit Glyphs' },
];

function formatBackSpecimenSubtitle(backId: CardBackId, motif: string): string {
  const origin = CARD_BACKS?.[backId]?.originLabel;
  return origin ? `${origin} — ${motif}` : motif;
}

const ALL_BACK_SPECIMENS: Array<{
  deckType: DeckType;
  backId: CardBackId;
  title: string;
  subtitle: string;
  note: string;
}> = [
  // --- Standard 52: House Edition & Alternate Plates ---
  {
    deckType: 'standard',
    backId: 'standard',
    title: 'Emerald Filigree',
    subtitle: formatBackSpecimenSubtitle('standard', 'Botanical goldwork on baize green'),
    note: 'Symmetrical parlor woodblock pattern stamped with the compact circular antique gold-foil RR seal matching the Ace of Spades cipher, framed by a double-bevel gilt hairline.',
  },
  {
    deckType: 'standard',
    backId: 'guilloche',
    title: 'Guilloché Banknote',
    subtitle: formatBackSpecimenSubtitle('guilloche', 'Watermarked rag stock & gold foil'),
    note: 'Intricate 19th-century banknote rose-engine guilloché rosettes printed in deep Prussian blue over watermarked cotton stock, finished with translucent treasury seals and hot-stamped antique gold foil.',
  },
  {
    deckType: 'standard',
    backId: 'marbled',
    title: 'Marbled Endpaper',
    subtitle: formatBackSpecimenSubtitle('marbled', 'Peacock mineral flecks & antique brass'),
    note: 'Symmetrical hand-marbled bookbinder peacock endpaper with organic combed swirls of forest sage, deep peacock-blue and emerald mineral flecks, warm ivory, and fine antique-brass veining.',
  },

  // --- Standard 52: Signature Editions ---
  {
    deckType: 'wonderland',
    backId: 'wonderland',
    title: 'Watch & Topiary',
    subtitle: formatBackSpecimenSubtitle('wonderland', 'Victorian pen-and-ink wood engraving, architectural paradoxes, White Rabbit watchwork & shimmering filigree'),
    note: 'Balanced 180-degree rotationally symmetrical Victorian plate rendered as crisp 19th-century John Tenniel-inspired pen-and-ink wood engraving with sparing hand-tinted antique watercolor washes on solid matte warm-ivory parchment cardstock: paradoxical boxwood topiary mazes, impossible staircases merging into vertical hedges across an inverted checkerboard courtyard, gravity-defying amber tea pouring into coiled fern fronds, trellised partially painted white-and-crimson English roses with corner sable paintbrushes, a subtly concealed Cheshire grin nestled in the topiary crown, antique brass keyholes opening onto miniature moonlit worlds, speckled toadstools, and an ornate antique-brass pocket-watch seal with warped calibrations, layered hexagonal horological geometry, reversing escapement teeth, and cheeky White Rabbit easter eggs framing the calm Riffleroller R seal beneath a subtle shimmering veil of gold-and-platinum filigree threading.',
  },
  {
    deckType: 'thousand-islands',
    backId: 'thousand-islands',
    title: 'Heron & Span',
    subtitle: formatBackSpecimenSubtitle('thousand-islands', 'Hydrographic lithograph, carved ship’s wheel & gold-foil waves'),
    note: 'Balanced 180-degree rotationally symmetrical river-atlas plate framing mirrored great blue herons, oxidized-verdigris suspension trusses, blind-embossed St. Lawrence bathymetric charts, pale river-spray mist sheen, and hot-stamped gold-foil waves around an heirloom walnut-and-cedar ship’s wheel hub.',
  },
  {
    deckType: 'edo',
    backId: 'edo',
    title: 'Lacquer & Pearl',
    subtitle: formatBackSpecimenSubtitle('edo', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical raden shell inlay on deep mirror-black obsidian lacquer: iridescent opal-silver, seafoam-teal, pale rose-pink, celadon, and violet cut-shell cranes, weeping pines, bamboo, plum blossoms, curling wave foam, and openwork taiko-bashi bridge lacework framing a raised gleaming maki-e gold seal.',
  },
  {
    deckType: 'cimarron',
    backId: 'cimarron',
    title: 'Tooth & Starfield',
    subtitle: formatBackSpecimenSubtitle('cimarron', 'High-desert contours, Tooth of Time & peeled-back Milky Way'),
    note: 'Balanced 180-degree rotationally symmetrical sun-bleached risograph and topographic contour engraving framed by gypsum bone cardstock: Tooth of Time and Baldy Mountain scree beneath a peeled-back ultraviolet Milky Way, ravens, curling campfire smoke, stepped sandstone mesas inverting into mirage-warped contour rings, Cerrillos turquoise cabochons, sagebrush, aspen leaves, ponderosa pine, and bison rosettes around a speckled enamel azimuth R seal.',
  },
  {
    deckType: 'observatory-52',
    backId: 'observatory-52',
    title: 'Orbit & Breezeblock',
    subtitle: formatBackSpecimenSubtitle('observatory-52', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical vintage offset lithograph and layered Ben-Day halftone newsprint back on sun-bleached dune sand cardstock: sunlit cast-concrete Palm Springs breeze-block tiles in avocado-olive and terracotta-coral, interlocking eccentric orbital ellipses, Googie desert radar pavilions, California fan palms, Mojave Joshua trees, red-rock mesas, fine sandstone-stippled dune contours, distant saucer and triangular sky anomalies, cantilevered parabolic arches framing halftone crescent-eclipse starbursts, and a malachite-and-brass transit dial around the deep chalk-cobalt R seal.',
  },
  {
    deckType: 'encore',
    backId: 'encore',
    title: 'Giwa & Norigae',
    subtitle: formatBackSpecimenSubtitle('encore', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical nocturnal plate on deep midnight-plum obsidian stock: curved giwa roof tiles and dancheong lotus brackets cradling a guardian dokkaebi mask, fierce white tiger (baekho), flying Korean magpie (kkachi) amid plum blossoms, glowing crescent moons, braided magenta-and-cyan norigae silk knots and tassels, twin ceremonial daggers, and an iridescent soundwave horizon radiating through a central pearlescent lotus medallion.',
  },

  // --- Baraja 48: House Edition & Alternate Plates ---
  {
    deckType: 'spanish',
    backId: 'spanish',
    title: 'Granada Crimson',
    subtitle: formatBackSpecimenSubtitle('spanish', 'Mudéjar lattice on deep carmine'),
    note: 'Pairs with the Majo (Spanish · Baraja 48) plates, echoing Andalusian tilework and stamped with the compact circular antique gold-foil RR seal.',
  },
  {
    deckType: 'spanish',
    backId: 'azulejo',
    title: 'Azulejo Tilework',
    subtitle: formatBackSpecimenSubtitle('azulejo', 'Kiln-glazed cobalt & ochre ceramics'),
    note: 'Repeating eight-pointed star rosettes and Moorish diamond tracery in cobalt blue, burnt ochre, and aged cream ivory, finished with symmetrical kiln-glaze sheen, ceramic bevel light, and fine craquelure.',
  },
  {
    deckType: 'spanish',
    backId: 'courtyard',
    title: 'Courtyard Iron',
    subtitle: formatBackSpecimenSubtitle('courtyard', 'Shimmering bronze grille on terracotta'),
    note: 'Symmetrical Andalusian wrought-iron scroll lattice forged in dark iron with luminous burnished-bronze highlights set cleanly against a warm, sun-baked earthy terracotta stucco ground.',
  },

  // --- Baraja 48: Signature Editions ---
  {
    deckType: 'tarija',
    backId: 'tarija',
    title: 'Aguayo & Toqapu',
    subtitle: formatBackSpecimenSubtitle('tarija', 'Alpaca wool, Bolivian stones & spun-gold filigree'),
    note: 'Balanced 180-degree rotationally symmetrical Bolivian Andean plate woven in hand-loomed alpaca wool with embroidered alpacas, Andean peaks, saddle-leather Bolivianite and sodalite cabochons, pale salt-dust shading, and fine spun-gold filigree.',
  },
  {
    deckType: 'la-tigra',
    backId: 'la-tigra',
    title: 'Quetzal & Fern',
    subtitle: formatBackSpecimenSubtitle('la-tigra', 'Baraja 48 · Standard Suits'),
    note: 'Balanced 180-degree rotationally symmetrical Honduran cloud-forest plate rendered as a vintage botanical woodblock and copperplate lithograph on warm ivory cotton-rag paper: carved weathered limestone and mossy jade step-fret scrollwork entwined with tree ferns, white and dusty-orchid bromeliads, drifting lithograph mist ribbons, scarlet macaw wing feathers, and iridescent emerald quetzal tail plumes curving around a hammered-bronze heirloom seal with leafy gold embroidery and a slender radial cerulean sky window peeking beyond the fog.',
  },

  // --- Euchre 24: House Edition & Alternate Plates ---
  {
    deckType: 'euchre',
    backId: 'euchre',
    title: 'Plum Medallion',
    subtitle: formatBackSpecimenSubtitle('euchre', 'Parlor damask on imperial plum'),
    note: 'Distinct back colorway pressed for the Victoria (Victorian · Euchre 24) edition (9 through Ace), pairing imperial plum with the circular antique gold-foil RR seal.',
  },
  {
    deckType: 'euchre',
    backId: 'observatory',
    title: 'Brass Sextant',
    subtitle: formatBackSpecimenSubtitle('observatory', 'White-gold filigree on mineral granite'),
    note: 'Victorian copperplate engraving of mirrored antique-brass sextants, diagonal spyglass refractors, draftsman dividers, and compass roses—chased in delicate white-gold filigree over a concentrically hatched dark slate-granite slab pressed with crushed turquoise and pyrite flecks.',
  },
  {
    deckType: 'euchre',
    backId: 'damask',
    title: 'Parlor Damask',
    subtitle: formatBackSpecimenSubtitle('damask', 'Plum-charcoal & four-seat compasses'),
    note: 'Woven heritage parlor brocade in muted plum-charcoal and antique gold incorporating four symmetrical compass-rose flourishes oriented toward the North, South, East, and West seats.',
  },

  // --- Euchre 24: Signature Editions ---
  {
    deckType: 'adirondack',
    backId: 'adirondack',
    title: 'Snowshoe & Birch',
    subtitle: formatBackSpecimenSubtitle('adirondack', 'Charcoal linocut, surveyor’s compass & gold-foil High Peaks'),
    note: 'Balanced 180-degree rotationally symmetrical charcoal linocut framing crossed Adirondack canoe paddles, woven snowshoes, white birch bark, pinecones, and hot-stamped antique gold-foil High Peaks encircling a surveyor’s compass and subtly recessed center seal.',
  },
  {
    deckType: 'providence',
    backId: 'providence',
    title: 'Carousel & Wampum',
    subtitle: formatBackSpecimenSubtitle('providence', 'Tubular wampum, storm-navy ironwork & ornate carousel ring'),
    note: 'Balanced 180-degree rotationally symmetrical broadsheet and beadwork plate framed by warm parchment cotton-rag cardstock: rounded tubular purple-and-ivory quahog wampum bands with soft nacre sheen and sinew channels paired with Atlantic storm-navy conservatory arches, weathered copper-bronze corner rosettes, cool oyster-slate fog, brass edge calipers, and an ornate top-down Gilded Age wooden carousel ring—16 pleated plum, navy, and ivory gores, baroque gilt scrollwork, scallop-shell medallions, glowing festoon bulb rings, and turned brass finials—surrounding a recessed deep-navy RR oculus.',
  },

  // --- Tarot 78: House Edition & Alternate Plates ---
  {
    deckType: 'tarot',
    backId: 'tarot',
    title: 'Astral Indigo',
    subtitle: formatBackSpecimenSubtitle('tarot', 'Pierced brass astrolabe on midnight indigo'),
    note: 'Balanced 180° rotationally symmetrical celestial compass rose and four lunar crescents on embossed midnight indigo, centered on an engraved, pierced antique-brass astrolabe / planisphere bezel with concentric lathe rings, fine degree ticks, intersecting ecliptic arcs, and four star-rete cardinal markers around a recessed matte midnight-indigo core seating the raised antique-gold RR seal.',
  },
  {
    deckType: 'tarot',
    backId: 'armillary',
    title: 'Armillary Astrolabe',
    subtitle: formatBackSpecimenSubtitle('armillary', 'Hot-stamped gold foil on midnight linen'),
    note: 'Rotationally symmetrical armillary sphere stamped in hammered antique gold foil with graduated zodiacal rings, mirrored solar rays, and lunar crescents over embossed midnight celestial linen.',
  },
  {
    deckType: 'tarot',
    backId: 'botanical',
    title: 'Botanical Knotwork',
    subtitle: formatBackSpecimenSubtitle('botanical', 'Carved garden-stone sundial & botanical laurel'),
    note: 'Balanced 180° rotationally symmetrical carved antique garden-stone sundial ring entwined with botanical laurel leaves, wild-thorn knotwork, and chiseled limestone relief around a recessed dark-umber core seating the raised antique-gold RR monogram tightly for crisp table-scale pop.',
  },

  // --- Tarot 78: Signature Editions & Alternate Plates ---
  {
    deckType: 'thoth',
    backId: 'thoth',
    title: 'Solar Lithograph',
    subtitle: formatBackSpecimenSubtitle('thoth', 'Stepped brass meridian dial & obsidian enamel'),
    note: 'Balanced 180° rotationally symmetrical stepped brass meridian dial: crisp concentric brass rings, hairline engraved degree ticks, and tiny cardinal chevron notches in brushed antique gold and deep obsidian enamel around a recessed matte-black core seating the raised gold RR monogram.',
  },
  {
    deckType: 'thoth',
    backId: 'rose',
    title: 'Stained-Glass Rose',
    subtitle: formatBackSpecimenSubtitle('rose', 'Faceted tracery, block hatching & gold filigree'),
    note: 'Gothic meets 1930s architectural rose-window geometry pulling ruby-vermilion, royal lapis, sea-jade teal, and ochre directly from the four Ferriss (Meridian) Aces—enriched with inner woodblock hatch shading and embossed pale white-gold foil filigree over deep ink-black stock.',
  },
  {
    deckType: 'thoth',
    backId: 'alchemical',
    title: 'Prismatic Hexagram',
    subtitle: formatBackSpecimenSubtitle('alchemical', 'Meridian geometry, prism arcs & woven ribbons'),
    note: 'Draws straight from The Brass Meridian cycle with mirrored mineral rainbow arcs, braided coral-and-jade infinity ribbons, interlocking hexagrams, cloud volutes, beaded gold-foil filigree, and hatched plum-aubergine prism facets.',
  },
  {
    deckType: 'thoth',
    backId: 'ziggurat',
    title: "Draftsman's Ziggurat",
    subtitle: formatBackSpecimenSubtitle('ziggurat', 'Four-way symmetrical temples, platinum filigree & hatched depth'),
    note: 'A hushed study in basalt charcoal, storm sage, petrol indigo, Prussian teal, travertine, brushed platinum, and pale champagne brass—aligned four-way symmetrical five-tier crenellated ziggurat facades cradled in laurel sprigs, sideways Escher colonnades, braided stone infinity columns, plumb lines, layered woodblock burin hatching, shimmering platinum geometric chevrons and crown collar, and a faint gold-dust vignette.',
  },
  {
    deckType: 'venetia',
    backId: 'venetia',
    title: 'Lagoon & Mirror',
    subtitle: formatBackSpecimenSubtitle('venetia', 'Etched 15th-century Venetian arches, Murano rosettes & oxblood drapes'),
    note: 'Balanced 180-degree rotationally symmetrical 15th-century Venetian tarocchi plate framed by warm aged plaster cardstock and checkered marble corners: mirrored Gothic trefoil canal arches revealing a quiet hint of Adriatic dawn sky, mossy lagoon-verdigris scrollwork, velvet oxblood crimson theater curtains, four Murano millefiori glass rosettes, and an engraved antique-brass mercury-mirror bezel cradling the raised gold R seal.',
  },
  {
    deckType: 'grimm',
    backId: 'grimm',
    title: 'Raven & Briar',
    subtitle: formatBackSpecimenSubtitle('grimm', 'Tarot 78 (T78)'),
    note: 'Balanced 180-degree rotationally symmetrical 19th-century manuscript folklore plate rendered as crisp German woodcut and steel-plate bookplate engraving with sparing antique watercolor washes on solid matte warm-ivory parchment cardstock: interlocking blackthorn and briar-rose branches dotted with deep oxblood wild roses and curled olive oak leaves, soaring ravens, slender spruce spires, crescent moons, hanging tallow-amber lanterns, death’s-head moths, antique iron skeleton keys, a faint etched layer of folklore watermark marks across the woodcut sky hatching, a sculpted forged-iron Gothic escutcheon lockplate with hammered brass corner rivets and strapwork clasps over a wood-ringed midnight-pine core, and a shimmering surface veil of platinum and gold threaded filigree.',
  },
  {
    deckType: 'masorah',
    backId: 'masorah',
    title: 'Carpet & Seal',
    subtitle: formatBackSpecimenSubtitle('masorah', 'Tarot 78 (T78)'),
    note: 'Balanced 180-degree rotationally symmetrical illuminated manuscript carpet-page plate on warm klaf vellum ivory cardstock with halakhic safeguards (without sacred Divine Names or script characters): interlocking tekhelet lapis, pomegranate carmine, cedar-verdigris, and antique gold-leaf geometric star tessellation, four gilded split-pomegranate corner panels, abstract micrographic lacework borders, horseshoe arches with tagin-inspired finials, and a chased tarnished Torah silver bezel cradling a recessed lapis R seal.',
  },
  {
    deckType: 'wilder',
    backId: 'wilder',
    title: 'Fauna & Bramble',
    subtitle: formatBackSpecimenSubtitle('wilder', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical woodland engraving in forest green, warm cream, and antique bronze: a central sleeping fawn cradled in wild blackberry brambles, nesting songbirds, blooming briar roses, acorn branches, and delicate botanical scrollwork.',
  },
  {
    deckType: 'ben-day',
    backId: 'ben-day',
    title: 'Heroes & Halftone',
    subtitle: formatBackSpecimenSubtitle('ben-day', '180° symmetrical halftone comic dot columns & winged gold R hexagram'),
    note: 'Balanced 180-degree rotationally symmetrical halftone plate on warm newsprint cream cardstock: mirrored magenta-and-cyan Ben-Day dot columns, ascending cape-clad silhouettes, unfurled scrolls, floating playing cards, and a central gold-foil winged hexagram cradling the embossed R seal.',
  },
  {
    deckType: 'quiet-hours',
    backId: 'quiet-hours',
    title: 'Lumenfruit & Vine',
    subtitle: formatBackSpecimenSubtitle('quiet-hours', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical nocturnal plate on warm ivory cardstock: deep navy ground woven with curling gilt vines, muted slate-blue blossoms, pinprick starlight, and a warm glowing amber lantern bud radiating softly at the heart.',
  },
  {
    deckType: 'mizan',
    backId: 'mizan',
    title: 'Shamsa & Girih',
    subtitle: formatBackSpecimenSubtitle('mizan', '180° symmetrical Abbasid girih strapwork & smoked-bronze astrolabe shamsa rosette'),
    note: 'Strictly aniconic 180-degree rotationally symmetrical plate born of Abbasid Baghdad ("The architecture of wisdom" · "Where chance meets measure", sister deck paired with Dāvid): whisper-fine dry-point hairline girih strapwork, stepped muqarnas scalloped arches, and a pierced 12-pointed smoked-bronze astrolabe shamsa rosette across sun-bleached chalk-white plaster, dusty Persian turquoise, oiled camel-saddle leather brown, midnight lapis, and open bone-ivory cotton-rag margins.',
  },
  {
    deckType: 'audubon',
    backId: 'audubon',
    title: 'Swan & Magnolia',
    subtitle: formatBackSpecimenSubtitle('audubon', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical naturalist plate etched and tinted on laid cream parchment with fine survey grid lines: twin trumpeter swans mirrored across quiet marsh water, cattails, ferns, golden grasses, sparrows perched on pine-cone boughs, fanned wild-turkey corner plumage, compass stars, and a luminous central white magnolia blossom.',
  },
  {
    deckType: 'amenhotep',
    backId: 'amenhotep',
    title: 'Scarab & Lotus',
    subtitle: formatBackSpecimenSubtitle('amenhotep', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical temple-inlay plate set on warm papyrus-tinted limestone: twin bound blue-lotus bouquets, carved papyrus reeds, sun-burst corners, winged lapis-lazuli scarabs, dark ebony diamond framing with turquoise and carnelian cloisonné borders, and a spoked turquoise rosette at center.',
  },
  {
    deckType: 'urnes',
    backId: 'urnes',
    title: 'Stag & Serpent',
    subtitle: formatBackSpecimenSubtitle('urnes', 'Standard 52 (S52)'),
    note: 'Balanced 180-degree rotationally symmetrical stave-church plate carved in pale ash bone and forged iron over smoked dark timber: leaping stags entwined with slender looping serpents, perched ravens, botanical vine curls, riveted iron strapwork corners, and a central interlaced bone-and-iron knotwork ring.',
  },
  {
    deckType: 'sweetgrass',
    backId: 'sweetgrass',
    title: 'Braid & Basket',
    subtitle: formatBackSpecimenSubtitle('sweetgrass', 'Tarot 78 (T78)'),
    note: 'Balanced 180-degree rotationally symmetrical botanical and basketry plate on birchbark parchment framed by a woven geometric band and braided sweetgrass oval: Three Sisters corn tassels, climbing bean vines, and yellow squash blossoms paired with white trillium, wild strawberries, purple aster, goldenrod, fiddlehead ferns, and russet maple leaves around a crimson-and-cream quillwork basket rosette.',
  },
  {
    deckType: 'harvey',
    backId: 'harvey',
    title: 'Quilt & Silk',
    subtitle: formatBackSpecimenSubtitle('harvey', 'Tarot 78 (T78)'),
    note: 'Balanced 180-degree rotationally symmetrical heirloom-textile plate celebrating queer craft lineage through hand-pieced patchwork quilting and naturally dyed woven silk on deep charcoal-slate and midnight-indigo slubbed linen, framed within warm unbleached cotton-rag margins and chevron quilt binding. Interlocking silk twill strips and mitered diamond ribbons radiate from a stitched ivory-and-gold compass-prism hub in a refined naturally dyed interpretation of Gilbert Baker’s 1978 eight-stripe spectrum—muted rose-pink, warm vermilion, burnt marigold, antique saffron, botanical sage-emerald, muted turquoise, deep indigo, and dusty plum-violet—finished with pale champagne-gold running stitches, antique brass star-intersection highlights, and quiet corner embroidery of botanical sprigs, diamond-knot eyelets, and quilted echo-lines.',
  },
  {
    deckType: 'hesse',
    backId: 'hesse',
    title: 'Cotton & Line',
    subtitle: formatBackSpecimenSubtitle('hesse', 'Tarot 78 (T78)'),
    note: 'Locked Stage I proof (1024×1536 px, 180° symmetrical, square full-bleed) in warm bone cotton rag, blind-deboss relief, charcoal ink, and champagne brass.',
  },
  {
    deckType: 'north-country',
    backId: 'north-country',
    title: 'North Country',
    subtitle: formatBackSpecimenSubtitle('north-country', 'Euchre 24 (E24)'),
    note: 'Locked Stage I proof (1024×1536 px, 180° symmetrical) in midnight navy-indigo copperplate topographic engraving: sweeping S-curve Black River spine dividing snow-blanketed Tug Hill plateau bluffs from balsam-forested Adirondack foothills, frozen black-ice basins, oxide-red dairy barns and stone-wall pastures, sugar maple and pinecone corner medallions, and a 16-point burnished brass compass rose over an etched silver frost rosette.',
  },
];

const BACK_SPECIMENS = ALL_BACK_SPECIMENS.filter(
  (b) => !isInDevelopmentDeck(b.deckType)
);

const IN_DEVELOPMENT_TEASER_BACK_ORDER: ReadonlyArray<CardBackId> = [
  // Standard 52: Signature Editions
  'edo',
  'observatory-52',
  'encore',
  'wilder',
  'quiet-hours',
  'audubon',
  'amenhotep',
  'urnes',
  // Baraja 48: Signature Editions
  'la-tigra',
  // Euchre 24: Signature Editions
  'north-country',
  // Tarot 78: Signature Editions
  'grimm',
  'masorah',
  'sweetgrass',
  'harvey',
  'hesse',
];

const IN_DEVELOPMENT_TEASER_BACK_SPECIMENS = IN_DEVELOPMENT_TEASER_BACK_ORDER
  .map((backId) => ALL_BACK_SPECIMENS.find((b) => b.backId === backId))
  .filter((b): b is (typeof ALL_BACK_SPECIMENS)[number] => Boolean(b));

const ALL_EMBLEM_SPECIMENS: Array<{
  deckType: DeckType;
  group: string;
  suit: string;
  label: string;
  detail: string;
  render: (className: string) => React.ReactNode;
}> = [
  // --- Standard 52 ---
  {
    deckType: 'standard',
    group: 'French · Standard 52',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Engraved ink & gilt stem',
    render: (cls) => <FrenchSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'standard',
    group: 'French · Standard 52',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Beveled vermilion hatch',
    render: (cls) => <FrenchSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'standard',
    group: 'French · Standard 52',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Three-lobe woodcut trefoil',
    render: (cls) => <FrenchSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'standard',
    group: 'French · Standard 52',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Faceted carmine lozenge',
    render: (cls) => <FrenchSuitGlyph suit="Diamonds" className={cls} />,
  },
  {
    deckType: 'wonderland',
    group: 'Wonderland · Standard 52',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Tenniel pen-and-ink keyhole spade',
    render: (cls) => <WonderlandSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'wonderland',
    group: 'Wonderland · Standard 52',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Hand-painted Tudor rose crimson heart',
    render: (cls) => <WonderlandSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'wonderland',
    group: 'Wonderland · Standard 52',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Wood-engraved boxwood topiary trefoil',
    render: (cls) => <WonderlandSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'wonderland',
    group: 'Wonderland · Standard 52',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Beveled carmine & ivory burin lozenge',
    render: (cls) => <WonderlandSuitGlyph suit="Diamonds" className={cls} />,
  },
  {
    deckType: 'thousand-islands',
    group: 'Thousand Islands · Standard 52',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Channel-indigo & oxidized bridge verdigris',
    render: (cls) => <ThousandIslandsSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'thousand-islands',
    group: 'Thousand Islands · Standard 52',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Terracotta buoy red & antique brass bevel',
    render: (cls) => <ThousandIslandsSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'thousand-islands',
    group: 'Thousand Islands · Standard 52',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Deep channel indigo & pine-bough verdigris',
    render: (cls) => <ThousandIslandsSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'thousand-islands',
    group: 'Thousand Islands · Standard 52',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Terracotta buoy crimson & compass-rose brass',
    render: (cls) => <ThousandIslandsSuitGlyph suit="Diamonds" className={cls} />,
  },
  {
    deckType: 'cimarron',
    group: 'Cimarron · Standard 52',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Night-sky obsidian high-desert contour spade',
    render: (cls) => <CimarronSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'cimarron',
    group: 'Cimarron · Standard 52',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Canyon sandstone terracotta carved heart',
    render: (cls) => <CimarronSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'cimarron',
    group: 'Cimarron · Standard 52',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Ponderosa & prickly-pear deep sage trefoil',
    render: (cls) => <CimarronSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'cimarron',
    group: 'Cimarron · Standard 52',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Mesa vermilion faceted contour lozenge',
    render: (cls) => <CimarronSuitGlyph suit="Diamonds" className={cls} />,
  },

  // --- Baraja 48 ---
  {
    deckType: 'spanish',
    group: 'Spanish · Baraja 48',
    suit: 'Oros',
    label: 'Oros',
    detail: 'Six-pointed star coin',
    render: (cls) => <SpanishSuitGlyph suit="Oros" className={cls} />,
  },
  {
    deckType: 'spanish',
    group: 'Spanish · Baraja 48',
    suit: 'Copas',
    label: 'Copas',
    detail: 'Chased ceremonial chalice',
    render: (cls) => <SpanishSuitGlyph suit="Copas" className={cls} />,
  },
  {
    deckType: 'spanish',
    group: 'Spanish · Baraja 48',
    suit: 'Espadas',
    label: 'Espadas',
    detail: 'Double-edged Toledo blade',
    render: (cls) => <SpanishSuitGlyph suit="Espadas" className={cls} />,
  },
  {
    deckType: 'spanish',
    group: 'Spanish · Baraja 48',
    suit: 'Bastos',
    label: 'Bastos',
    detail: 'Sprouted oakwood cudgel',
    render: (cls) => <SpanishSuitGlyph suit="Bastos" className={cls} />,
  },
  {
    deckType: 'tarija',
    group: 'Chapaco · Baraja 48',
    suit: 'Oros',
    label: 'Oros',
    detail: 'Hammered antique-brass Inti sunburst coin',
    render: (cls) => <TarijaSuitGlyph suit="Oros" className={cls} />,
  },
  {
    deckType: 'tarija',
    group: 'Chapaco · Baraja 48',
    suit: 'Copas',
    label: 'Copas',
    detail: 'Chased colonial-silver chalice & turquoise jewel',
    render: (cls) => <TarijaSuitGlyph suit="Copas" className={cls} />,
  },
  {
    deckType: 'tarija',
    group: 'Chapaco · Baraja 48',
    suit: 'Espadas',
    label: 'Espadas',
    detail: 'Forged-steel broadsword & engraved brass guard',
    render: (cls) => <TarijaSuitGlyph suit="Espadas" className={cls} />,
  },
  {
    deckType: 'tarija',
    group: 'Chapaco · Baraja 48',
    suit: 'Bastos',
    label: 'Bastos',
    detail: 'Carved highland hardwood staff & t’ika ties',
    render: (cls) => <TarijaSuitGlyph suit="Bastos" className={cls} />,
  },
  {
    deckType: 'mizan',
    group: 'Mīzān · Baraja 48',
    suit: 'Oros',
    label: 'Coins (Oros)',
    detail: 'Hammered brass astrolabe dinar & lapis star',
    render: (cls) => <MizanSuitGlyph suit="Oros" className={cls} />,
  },
  {
    deckType: 'mizan',
    group: 'Mīzān · Baraja 48',
    suit: 'Copas',
    label: 'Goblets (Copas)',
    detail: 'Persian turquoise & lapis enameled brass chalice',
    render: (cls) => <MizanSuitGlyph suit="Copas" className={cls} />,
  },
  {
    deckType: 'mizan',
    group: 'Mīzān · Baraja 48',
    suit: 'Espadas',
    label: 'Scimitars (Espadas)',
    detail: 'Curved Damascus blade & astrolabe-arc hilt',
    render: (cls) => <MizanSuitGlyph suit="Espadas" className={cls} />,
  },
  {
    deckType: 'mizan',
    group: 'Mīzān · Baraja 48',
    suit: 'Bastos',
    label: 'Polo Sticks (Bastos)',
    detail: 'Turned walnut & emerald-inlaid Abbasid polo mallet',
    render: (cls) => <MizanSuitGlyph suit="Bastos" className={cls} />,
  },
  {
    deckType: 'la-tigra',
    group: 'La Tigra · Baraja 48',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Carved mahogany-obsidian & quetzal-brass canopy leaf',
    render: (cls) => <LaTigraSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'la-tigra',
    group: 'La Tigra · Baraja 48',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Scarlet macaw vermilion & wing-tip cobalt heart',
    render: (cls) => <LaTigraSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'la-tigra',
    group: 'La Tigra · Baraja 48',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Quetzal emerald & mossy-fern trefoil',
    render: (cls) => <LaTigraSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'la-tigra',
    group: 'La Tigra · Baraja 48',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Amber-resin copper & cloud-mist prism lozenge',
    render: (cls) => <LaTigraSuitGlyph suit="Diamonds" className={cls} />,
  },

  // --- Euchre 24 ---
  {
    deckType: 'euchre',
    group: 'Victorian · Euchre 24',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Plum & brass parlor spade',
    render: (cls) => <EuchreSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'euchre',
    group: 'Victorian · Euchre 24',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Burgundy & gilt valentine',
    render: (cls) => <EuchreSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'euchre',
    group: 'Victorian · Euchre 24',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Verdigris engraved clover',
    render: (cls) => <EuchreSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'euchre',
    group: 'Victorian · Euchre 24',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Faceted terracotta lozenge',
    render: (cls) => <EuchreSuitGlyph suit="Diamonds" className={cls} />,
  },
  {
    deckType: 'adirondack',
    group: 'Adirondack · Euchre 24',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Solid lampblack charcoal & birch-grain ridge',
    render: (cls) => <AdirondackSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'adirondack',
    group: 'Adirondack · Euchre 24',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Hollow double-ruled open ink & fine hatch',
    render: (cls) => <AdirondackSuitGlyph suit="Hearts" className={cls} />,
  },
  {
    deckType: 'adirondack',
    group: 'Adirondack · Euchre 24',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Solid charcoal trefoil & scraperboard grain',
    render: (cls) => <AdirondackSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'adirondack',
    group: 'Adirondack · Euchre 24',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Hollow double-ruled crosshatched diamond',
    render: (cls) => <AdirondackSuitGlyph suit="Diamonds" className={cls} />,
  },
  {
    deckType: 'providence',
    group: 'Providence · Euchre 24',
    suit: 'Spades',
    label: 'Spades',
    detail: 'Storm-navy conservatory ironwork spade',
    render: (cls) => <LooffSuitGlyph suit="Spades" className={cls} />,
  },
  {
    deckType: 'providence',
    group: 'Providence · Euchre 24',
    suit: 'Hearts',
    label: 'Hearts',
    detail: 'Wampum claret faceted heart',
    render: (cls) => <LooffSuitGlyph suit="Hearts" faceted className={cls} />,
  },
  {
    deckType: 'providence',
    group: 'Providence · Euchre 24',
    suit: 'Clubs',
    label: 'Clubs',
    detail: 'Harbor-slate artisan trefoil',
    render: (cls) => <LooffSuitGlyph suit="Clubs" className={cls} />,
  },
  {
    deckType: 'providence',
    group: 'Providence · Euchre 24',
    suit: 'Diamonds',
    label: 'Diamonds',
    detail: 'Deep amethyst faceted conservatory lozenge',
    render: (cls) => <LooffSuitGlyph suit="Diamonds" faceted className={cls} />,
  },

  // --- Tarot 78 ---
  {
    deckType: 'tarot',
    group: 'Arcadian · Tarot 78',
    suit: 'Wands',
    label: 'Wands',
    detail: 'Flame-tipped hazel staff',
    render: (cls) => <TarotSuitEmblem suit="Wands" className={cls} />,
  },
  {
    deckType: 'tarot',
    group: 'Arcadian · Tarot 78',
    suit: 'Cups',
    label: 'Cups',
    detail: 'Engraved lunar goblet',
    render: (cls) => <TarotSuitEmblem suit="Cups" className={cls} />,
  },
  {
    deckType: 'tarot',
    group: 'Arcadian · Tarot 78',
    suit: 'Swords',
    label: 'Swords',
    detail: 'Cruciform celestial steel',
    render: (cls) => <TarotSuitEmblem suit="Swords" className={cls} />,
  },
  {
    deckType: 'tarot',
    group: 'Arcadian · Tarot 78',
    suit: 'Pentacles',
    label: 'Pentacles',
    detail: 'Emerald & gold disc',
    render: (cls) => <TarotSuitEmblem suit="Pentacles" className={cls} />,
  },
  {
    deckType: 'thoth',
    group: 'Meridian · Tarot 78',
    suit: 'Wands',
    label: 'Wands',
    detail: 'Stepped flame brazier & brass wings',
    render: (cls) => <ThothSuitGlyph suit="Wands" className={cls} />,
  },
  {
    deckType: 'thoth',
    group: 'Meridian · Tarot 78',
    suit: 'Cups',
    label: 'Cups',
    detail: 'Fluted lapis & brass chalice',
    render: (cls) => <ThothSuitGlyph suit="Cups" className={cls} />,
  },
  {
    deckType: 'thoth',
    group: 'Meridian · Tarot 78',
    suit: 'Swords',
    label: 'Swords',
    detail: 'Beveled gale blade & quillon',
    render: (cls) => <ThothSuitGlyph suit="Swords" className={cls} />,
  },
  {
    deckType: 'thoth',
    group: 'Meridian · Tarot 78',
    suit: 'Disks',
    label: 'Disks',
    detail: 'Milled plum & ziggurat coin',
    render: (cls) => <ThothSuitGlyph suit="Disks" className={cls} />,
  },
  {
    deckType: 'venetia',
    group: 'Bauta · Tarot 78',
    suit: 'Wands',
    label: 'Wands',
    detail: 'Turned walnut & olive laurel baton',
    render: (cls) => <BautaSuitGlyph suit="Wands" className={cls} />,
  },
  {
    deckType: 'venetia',
    group: 'Bauta · Tarot 78',
    suit: 'Cups',
    label: 'Cups',
    detail: 'Verdigris & gilt-rim Venetian chalice',
    render: (cls) => <BautaSuitGlyph suit="Cups" className={cls} />,
  },
  {
    deckType: 'venetia',
    group: 'Bauta · Tarot 78',
    suit: 'Swords',
    label: 'Swords',
    detail: 'Curved Italian steel & oxblood grip',
    render: (cls) => <BautaSuitGlyph suit="Swords" className={cls} />,
  },
  {
    deckType: 'venetia',
    group: 'Bauta · Tarot 78',
    suit: 'Pentacles',
    label: 'Pentacles',
    detail: 'Compass-star Venetian ducat',
    render: (cls) => <BautaSuitGlyph suit="Pentacles" className={cls} />,
  },
  {
    deckType: 'ben-day',
    group: 'Golden Age · Tarot 78',
    suit: 'Wands',
    label: 'Wands',
    detail: 'Cadmium Vermilion flame baton & salamander',
    render: (cls) => <BenDaySuitGlyph suit="Wands" className={cls} />,
  },
  {
    deckType: 'ben-day',
    group: 'Golden Age · Tarot 78',
    suit: 'Cups',
    label: 'Cups',
    detail: 'Cobalt ocean chalice & leaping dolphin',
    render: (cls) => <BenDaySuitGlyph suit="Cups" className={cls} />,
  },
  {
    deckType: 'ben-day',
    group: 'Golden Age · Tarot 78',
    suit: 'Swords',
    label: 'Swords',
    detail: 'Pop Orchid forged blade & winged helm',
    render: (cls) => <BenDaySuitGlyph suit="Swords" className={cls} />,
  },
  {
    deckType: 'ben-day',
    group: 'Golden Age · Tarot 78',
    suit: 'Pentacles',
    label: 'Pentacles',
    detail: 'Process Amber pentacle seal & golden coin',
    render: (cls) => <BenDaySuitGlyph suit="Pentacles" className={cls} />,
  },
];

const EMBLEM_SPECIMENS = ALL_EMBLEM_SPECIMENS.filter(
  (item) => item.deckType === 'wonderland' || !isInDevelopmentDeck(item.deckType)
);

function getFrenchCourtNote(card: PlayingCard): string {
  return `Individual woodcut portrait created exclusively for the ${card.name} — one of twelve unique upright French · Standard 52 court characters across Spades, Hearts, Clubs, and Diamonds.`;
}

function getEuchreCourtNote(card: PlayingCard): string {
  return `Victorian · Euchre 24 parlor woodcut engraved for the ${card.name}.`;
}

function getSpanishCourtNote(card: PlayingCard): string {
  const breaks =
    card.suit === 'Oros'
      ? 0
      : card.suit === 'Copas'
      ? 1
      : card.suit === 'Espadas'
      ? 2
      : 3;
  const pintaLabel =
    breaks === 0
      ? 'uninterrupted border line (la pinta — unbroken)'
      : `interrupted border line (la pinta — ${breaks} ${breaks === 1 ? 'break' : 'breaks'})`;
  return `Individual Spanish · Baraja 48 portrait for ${card.name}. Notice the ${pintaLabel} marking the ${card.suit} suit at a glance during fanned play.`;
}

function getTarotCourtNote(card: PlayingCard): string {
  return `Unique Arcadian · Tarot 78 Minor Arcana court plate for the ${card.name}, rendered on warm rag stock in matching woodcut ink alongside the celestial astrolabe minor suits.`;
}

/**
 * Renders any CardFacePlate (176×248) or CardBackArt (848:1264 -> 176×262)
 * at its exact native design proportion without top/bottom cropping.
 */
const ScaledCardPlate: React.FC<{
  item: ExhibitionItem;
  scale?: number;
  responsiveMode?: 'tile' | 'tile-compact' | 'lightbox';
  frameOverride?: GalleryLightboxFrame;
  flipped?: boolean;
}> = ({ item, scale = 1, responsiveMode, frameOverride, flipped = false }) => {
  const isBack = item.kind === 'back';
  const isTarot78 = isBack
    ? isTarot78Format(item.deckType) || isTarot78BackId(item.backId)
    : isTarot78Format(item.card.deckType);
  const baseWidth = 176;
  const baseHeight = isTarot78 ? getCardFormat('tarot').baseHeight : isBack ? 262 : 248;
  const effectiveScale = frameOverride ? frameOverride.scale : scale;
  const width = frameOverride ? frameOverride.width : Math.round(baseWidth * scale);
  const height = frameOverride ? frameOverride.height : Math.round(baseHeight * scale);
  const useExplicitFrame = Boolean(frameOverride) || !responsiveMode;

  const outerClass = frameOverride
    ? ''
    : responsiveMode === 'tile'
      ? isTarot78
        ? 'h-[285px] w-[165px] sm:h-[316px] sm:w-[183px] xl:h-[353px] xl:w-[204px]'
        : isBack
          ? 'h-[246px] w-[165px] sm:h-[272px] sm:w-[183px] xl:h-[304px] xl:w-[204px]'
          : 'h-[233px] w-[165px] sm:h-[258px] sm:w-[183px] xl:h-[288px] xl:w-[204px]'
      : responsiveMode === 'tile-compact'
        ? isTarot78
          ? 'h-[261px] w-[151px] sm:h-[268px] sm:w-[155px] xl:h-[280px] xl:w-[162px]'
          : isBack
            ? 'h-[225px] w-[151px] sm:h-[231px] sm:w-[155px] xl:h-[241px] xl:w-[162px]'
            : 'h-[213px] w-[151px] sm:h-[218px] sm:w-[155px] xl:h-[228px] xl:w-[162px]'
        : responsiveMode === 'lightbox'
          ? resolveGalleryLightboxViewportClass({ isBack, isTarot78 })
          : '';

  const innerScaleClass = frameOverride
    ? ''
    : responsiveMode === 'tile'
      ? 'scale-[0.938] sm:scale-[1.04] xl:scale-[1.16]'
      : responsiveMode === 'tile-compact'
        ? 'scale-[0.858] sm:scale-[0.88] xl:scale-[0.92]'
        : responsiveMode === 'lightbox'
          ? 'scale-[1.80] sm:scale-[2.00] lg:scale-[2.22]'
          : '';

  const isLightbox = responsiveMode === 'lightbox';
  const qualityTier = isLightbox ? 'full' : 'thumbnail';
  const loadingMode = isLightbox ? 'eager' : 'lazy';
  const fetchPriority = isLightbox ? 'high' : 'auto';
  const decodingMode = 'async';

  return (
    <ImageQualityContext.Provider value={qualityTier}>
      <ImageLoadingContext.Provider value={loadingMode}>
        <ImageFetchPriorityContext.Provider value={fetchPriority}>
          <ImageDecodingContext.Provider value={decodingMode}>
            <div
              className={`relative shrink-0 ${outerClass}`}
              style={useExplicitFrame ? { width, height } : undefined}
            >
              <div
                style={
                  useExplicitFrame
                    ? {
                        width: baseWidth,
                        height: baseHeight,
                        transform: `scale(${effectiveScale})`,
                        transformOrigin: 'top left',
                      }
                    : { width: baseWidth, height: baseHeight }
                }
                className={`perspective-1200 origin-top-left ${innerScaleClass}`}
              >
                {item.kind === 'back' ? (
                  <CardBackArt
                    deckType={item.deckType}
                    backId={item.backId}
                    ignorePreference
                    className="h-full w-full"
                    alt={`${item.title} card back`}
                  />
                ) : (
                  <div
                    className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    <CardFacePlate
                      card={item.card}
                      faceDown={flipped}
                      className="backface-hidden absolute inset-0 h-full w-full"
                    />
                    <div aria-hidden={!flipped || undefined} className="backface-hidden rotate-y-180 absolute inset-0">
                      <CardBackArt
                        deckType={item.card.deckType}
                        alt={flipped ? 'Face-down card' : ''}
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ImageDecodingContext.Provider>
        </ImageFetchPriorityContext.Provider>
      </ImageLoadingContext.Provider>
    </ImageQualityContext.Provider>
  );
};

const prefetchExhibitionItemFullRes = (
  item: ExhibitionItem | undefined | null,
  options?: { includeBack?: boolean; priority?: 'high' | 'low' | 'auto' }
) => {
  if (!item || !shouldAllowBackgroundPrefetch()) return;
  const priority = options?.priority ?? 'low';
  const includeBack = options?.includeBack ?? false;
  if (item.kind === 'back') {
    const meta = CARD_BACK_ART_META[item.backId];
    if (meta?.src) prefetchImageUrl(meta.src, { priority });
  } else {
    const fullRes = getCardFacePlateFullResUrl(item.card);
    if (fullRes) prefetchImageUrl(fullRes, { priority });
    if (includeBack) {
      const defaultBackId = DECK_DEFAULT_CARD_BACKS[item.card.deckType];
      const backMeta = defaultBackId ? CARD_BACK_ART_META[defaultBackId] : null;
      if (backMeta?.src) prefetchImageUrl(backMeta.src, { priority: 'low' });
    }
  }
};

interface GalleryCardTileProps {
  item: ExhibitionItem;
  onInspect: (item: ExhibitionItem) => void;
  title: React.ReactNode;
  inspectLabel?: string;
  subtitle?: React.ReactNode;
  plateNumber?: string;
  compact?: boolean;
}

const GalleryCardTile: React.FC<GalleryCardTileProps> = ({
  item,
  onInspect,
  title,
  inspectLabel,
  subtitle,
  plateNumber,
  compact = false,
}) => {
  const onInspectDeckInGallery = useContext(GalleryInspectDeckContext);
  const onPlayDeck = useContext(GalleryPlayContext);
  const prefetchTimerRef = useRef<number | null>(null);
  const backTier = item.kind === 'back' ? CARD_BACKS[item.backId]?.tier : undefined;
  const inspectableDeckType =
    item.kind === 'back' &&
    !isInDevelopmentDeck(item.deckType) &&
    (backTier === 'House Edition' || backTier === 'Signature Edition')
      ? item.deckType
      : null;

  const isTarot78 =
    item.kind === 'back'
      ? isTarot78Format(item.deckType) || isTarot78BackId(item.backId)
      : isTarot78Format(item.card.deckType);

  const cancelPendingPrefetch = useCallback(() => {
    if (prefetchTimerRef.current !== null) {
      window.clearTimeout(prefetchTimerRef.current);
      prefetchTimerRef.current = null;
    }
  }, []);

  const schedulePrefetch = useCallback(() => {
    cancelPendingPrefetch();
    if (!shouldAllowBackgroundPrefetch()) return;
    prefetchTimerRef.current = window.setTimeout(() => {
      prefetchTimerRef.current = null;
      prefetchExhibitionItemFullRes(item, {
        includeBack: false,
        priority: 'low',
      });
    }, GALLERY_HOVER_PREFETCH_DELAY_MS);
  }, [cancelPendingPrefetch, item]);

  useEffect(() => cancelPendingPrefetch, [cancelPendingPrefetch]);

  return (
    <figure
      data-tarot={isTarot78 ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      className="rr-gallery-card-cell group flex flex-col items-center text-center"
    >
      <button
        type="button"
        onClick={() => {
          cancelPendingPrefetch();
          onInspect(item);
        }}
        onPointerEnter={schedulePrefetch}
        onPointerLeave={cancelPendingPrefetch}
        onFocus={schedulePrefetch}
        onBlur={cancelPendingPrefetch}
        aria-label={inspectLabel ?? `Inspect ${item.kind === 'back' ? `${item.title} card back` : item.card.name}`}
        className="relative rounded-[14px] p-1 transition-transform duration-200 ease-out hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E0C09] motion-reduce:transition-none"
      >
        <div className="transition-shadow duration-200 rounded-[12px] shadow-[0_14px_30px_rgba(0,0,0,0.52)] group-hover:shadow-[0_22px_44px_rgba(0,0,0,0.68),0_0_0_1px_rgba(200,155,84,0.45)]">
          <ScaledCardPlate item={item} responsiveMode={compact ? 'tile-compact' : 'tile'} />
        </div>
      </button>
      <figcaption className={`mt-3 w-full flex flex-col items-center ${compact ? 'max-w-[162px] xl:max-w-[170px]' : 'max-w-[184px] xl:max-w-[208px]'}`}>
        {plateNumber && (
          <span className="block font-mono text-[10px] tracking-[0.14em] text-[#C8A86C] tabular-nums">
            {plateNumber}
          </span>
        )}
        <span className="mt-0.5 block font-display text-[15px] font-medium leading-snug text-[#F5EFE2]">
          {title}
        </span>
        {subtitle && (
          <span className="mt-0.5 block text-[11px] leading-relaxed text-[#B9B0A0]">
            {subtitle}
          </span>
        )}
        {item.kind === 'back' && isInDevelopmentDeck(item.deckType) && (() => {
          const spec = getInDevMonographSpec(item.deckType);
          if (!spec) return null;
          return (
            <span
              data-testid={
                isStageIDeck(item.deckType)
                  ? `stage-i-badge-${item.deckType}`
                  : `stage-ii-badge-${item.deckType}`
              }
              className="mt-2 inline-flex items-center whitespace-nowrap rounded border border-[#B6985C]/45 bg-[#B6985C]/12 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#E6CE9A]"
            >
              {spec.shortBadge}
            </span>
          );
        })()}
        {(onInspectDeckInGallery || onPlayDeck) && inspectableDeckType && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            {onInspectDeckInGallery && (
              <button
                type="button"
                data-testid={`gallery-inspect-deck-${inspectableDeckType}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectDeckInGallery(inspectableDeckType, item);
                }}
                aria-label={`Inspect ${getDeckDefinition(inspectableDeckType).ariaLabel} plates in Gallery Inspector`}
                className="inline-flex items-center gap-1 rounded border border-[#C89B54]/30 bg-[#C89B54]/10 px-2.5 py-0.5 font-mono text-[10px] tracking-wide text-[#E6C580] hover:bg-[#C89B54]/22 hover:text-[#FAF7F0] hover:border-[#C89B54]/55 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                <Eye className="h-3 w-3" aria-hidden="true" />
                <span>Inspect</span>
              </button>
            )}
            {onPlayDeck && (
              <button
                type="button"
                data-testid={`gallery-play-deck-${inspectableDeckType}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayDeck(inspectableDeckType);
                }}
                aria-label={`Play ${getDeckDefinition(inspectableDeckType).ariaLabel} in ${getPlayTargetForDeck(inspectableDeckType).label}`}
                title={`Jump to ${getPlayTargetForDeck(inspectableDeckType).label} with this deck`}
                className="inline-flex items-center gap-1 rounded border border-[#D4AB60]/45 bg-[#C89B54]/18 px-2.5 py-0.5 font-mono text-[10px] tracking-wide text-[#F6E2B0] hover:bg-[#C89B54]/30 hover:text-[#FAF7F0] hover:border-[#E2BA6F]/70 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                <span>Play</span>
              </button>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  );
};

const GalleryGroupedDeckNav = <T extends DeckType>({
  ariaLabel,
  groups,
  activeId,
  testIdPrefix,
  onSelect,
}: {
  ariaLabel: string;
  groups: ReadonlyArray<{
    formatCode: string;
    formatLabel: string;
    rooms: ReadonlyArray<{ id: T; title: string; subtitle: string }>;
  }>;
  activeId: T;
  testIdPrefix: string;
  onSelect: (id: T) => void;
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  useLineEndSeparatorVisibility(listRef, activeId);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className="mt-4 flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-2.5 border-b border-[#FAF5E8]/12 pb-2"
    >
      {groups.map((group, groupIdx) => (
        <React.Fragment key={group.formatCode}>
          {groupIdx > 0 && (
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-4 w-px shrink-0 self-center bg-[#FAF5E8]/16"
            />
          )}
          <div
            role="group"
            aria-label={group.formatLabel}
            className="inline-flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1.5"
          >
            <span
              aria-hidden="true"
              className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#9E9484]/75 select-none self-center pb-1.5"
            >
              {group.formatCode}
            </span>
            {group.rooms.map((room, roomIdx) => {
              const selected = activeId === room.id;
              return (
                <span
                  key={room.id}
                  role="none"
                  data-lozenge-slot="true"
                  className="inline-flex items-center gap-x-2.5 sm:gap-x-3"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`${room.title} (${room.subtitle})`}
                    data-testid={`${testIdPrefix}-${room.id}`}
                    onClick={() => onSelect(room.id)}
                    className={`group relative pb-1.5 text-left whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded ${
                      selected ? 'text-[#FAF5E8]' : 'text-[#A69C8C] hover:text-[#EFE6D2]'
                    }`}
                  >
                    <span className="font-display text-[17px] sm:text-[18.5px] font-semibold">
                      <DeckPersonaName deck={room.id} />
                    </span>
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AB60]"
                      />
                    )}
                  </button>
                  {roomIdx < group.rooms.length - 1 && (
                    <BrassLozengeSeparator className="pb-1.5" />
                  )}
                </span>
              );
            })}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

const SectionHeader: React.FC<{
  id: string;
  chapterNum: string;
  title?: string;
  formatSubtitle?: string;
  cycleTitle?: string;
  meta: string;
  description: string;
  deckType?: DeckType;
}> = ({ id, chapterNum, title, formatSubtitle, cycleTitle, meta, description, deckType }) => {
  const onInspectDeckInGallery = useContext(GalleryInspectDeckContext);
  const onPlayDeck = useContext(GalleryPlayContext);
  const deckDef = deckType ? getDeckDefinition(deckType) : null;
  const resolvedFormatSubtitle =
    formatSubtitle ?? (deckDef ? formatGalleryHeroSubtitle(deckDef) : undefined);
  return (
    <div id={id} className="pt-7 sm:pt-9">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#CFA962] tabular-nums uppercase">
            {chapterNum} &nbsp;·&nbsp; {meta}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display optical-align text-3xl sm:text-4xl font-semibold text-[#FAF5E8]">
              {deckDef ? <DeckPersonaName deck={deckDef} /> : title}
            </h2>
            {resolvedFormatSubtitle && (
              <span className="font-mono text-xs sm:text-[13px] uppercase tracking-[0.14em] text-[#E6BE72]">
                {resolvedFormatSubtitle}
              </span>
            )}
          </div>
          {cycleTitle && (
            <p className="mt-1 font-display italic text-[16px] sm:text-[17px] text-[#D8BC84]">
              {cycleTitle}
            </p>
          )}
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#C9C0B0]">
            {description}
          </p>
        </div>

        {deckType && !isInDevelopmentDeck(deckType) && (onInspectDeckInGallery || onPlayDeck) && (
          <div className="mt-3 lg:mt-0 flex flex-wrap items-center gap-2 shrink-0">
            {onInspectDeckInGallery && (
              <button
                type="button"
                data-testid={`gallery-inspect-section-${deckType}`}
                onClick={() => onInspectDeckInGallery(deckType)}
                aria-label={`Inspect all ${getDeckDefinition(deckType).ariaLabel} plates in Gallery Inspector`}
                className="rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Eye className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Inspect Deck</span>
              </button>
            )}
            {onPlayDeck && (
              <button
                type="button"
                data-testid={`gallery-play-section-${deckType}`}
                onClick={() => onPlayDeck(deckType)}
                aria-label={`Play ${getDeckDefinition(deckType).ariaLabel} at ${getPlayTargetForDeck(deckType).label}`}
                title={`Jump to ${getPlayTargetForDeck(deckType).label} with this deck`}
                className="rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 !border-[#D4AB60]/45 !bg-[#C89B54]/14 !text-[#F6E2B0] hover:!bg-[#C89B54]/26 hover:!text-[#FAF7F0]"
              >
                <Play className="h-3 w-3 fill-current text-[#E6C580]" aria-hidden="true" />
                <span>Play at Table</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const ArtworkGallery: React.FC<ArtworkGalleryProps> = ({
  parlorIdentity = null,
  onOpenAccount,
  onOpenPrivacy,
  onChapbookChange,
  onBackToTable,
  onPlayDeck,
  onReturnToFoyer,
  focusBroadsideSignal = 0,
}) => {
  const [activeWing, setActiveWing] = useState<GalleryWingId>('lobby');
  const [activePlayingDeck, setActivePlayingDeck] = useState<PlayingDeckRoomId>('standard');
  const [activeTarotDeck, setActiveTarotDeck] = useState<TarotDeckRoomId>('tarot');
  const [activeCurationRoom, setActiveCurationRoom] = useState<CurationRoomId>('walks');
  const [wingStatusAnnouncement, setWingStatusAnnouncement] = useState<string>('');
  const [showAllStandard, setShowAllStandard] = useState(false);
  const [showAllAdirondack, setShowAllAdirondack] = useState(false);
  const [showAllProvidence, setShowAllProvidence] = useState(false);
  const [showAllThousandIslands, setShowAllThousandIslands] = useState(false);
  const [showAllCimarron, setShowAllCimarron] = useState(false);
  const [showAllTarija, setShowAllTarija] = useState(false);
  const [showAllMizan, setShowAllMizan] = useState(false);
  const [showAllLaTigra, setShowAllLaTigra] = useState(false);
  const [showAllWonderland, setShowAllWonderland] = useState(false);
  const [showAllEuchre, setShowAllEuchre] = useState(false);
  const [showAllSpanish, setShowAllSpanish] = useState(false);
  const [showAllTarotMinor, setShowAllTarotMinor] = useState(false);
  const [showAllThothMinor, setShowAllThothMinor] = useState(false);
  const [showAllVenetiaMinor, setShowAllVenetiaMinor] = useState(false);
  const [showAllBenDayMinor, setShowAllBenDayMinor] = useState(false);
  const [activeItem, setActiveItem] = useState<ExhibitionItem | null>(null);
  const [customSequence, setCustomSequence] = useState<ExhibitionItem[] | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);
  const [lightboxRotated180, setLightboxRotated180] = useState(false);
  const [lightboxViewport, setLightboxViewport] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );
  const prefersReducedMotion = usePrefersReducedMotion();
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxBackdropRef = useRef<HTMLDivElement | null>(null);
  const lightboxScrollRef = useRef<HTMLDivElement | null>(null);
  const lightboxZoomRef = useRef<number>(1.0);
  const handleLightboxZoomChange = useCallback((nextZoom: number) => {
    lightboxZoomRef.current = nextZoom;
  }, []);

  // Build deterministic deck collections once
  const archive = useMemo(() => {
    const standard = createDeck('standard', 0);
    const adirondack = createDeck('adirondack', 0);
    const providence = createDeck('providence', 0);
    const thousandIslands = createDeck('thousand-islands', 0);
    const cimarron = createDeck('cimarron', 0);
    const tarija = createDeck('tarija', 0);
    const mizan = createDeck('mizan', 0);
    const laTigra = createDeck('la-tigra', 0);
    const wonderland = createDeck('wonderland', 0);
    const euchre = createDeck('euchre', 0);
    const spanish = createDeck('spanish', 0);
    const tarot = createDeck('tarot', 0);
    const thoth = createDeck('thoth', 0);
    const venetia = createDeck('venetia', 0);
    const benDay = createDeck('ben-day', 0);

    const findStd = (suit: string, shortRank: string) =>
      standard.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findAdk = (suit: string, shortRank: string) =>
      adirondack.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findPrv = (suit: string, shortRank: string) =>
      providence.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findTi = (suit: string, shortRank: string) =>
      thousandIslands.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findCim = (suit: string, shortRank: string) =>
      cimarron.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findTar = (suit: string, shortRank: string) =>
      tarija.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findMiz = (suit: string, shortRank: string) =>
      mizan.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findLtg = (suit: string, shortRank: string) =>
      laTigra.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findWnd = (suit: string, shortRank: string) =>
      wonderland.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findEuc = (suit: string, shortRank: string) =>
      euchre.find((c) => c.suit === suit && c.shortRank === shortRank)!;
    const findEsp = (suit: string, numericValue: number) =>
      spanish.find((c) => c.suit === suit && c.numericValue === numericValue)!;
    const findTarot = (suit: string, shortRank: string) =>
      tarot.find((c) => c.suit === suit && c.shortRank === shortRank)!;

    const withLore = (card: PlayingCard) => {
      const entry = getCardLore(card.id);
      return {
        lore: entry?.lore,
        character: entry?.character,
      };
    };

    const backs: ExhibitionItem[] = BACK_SPECIMENS.map((b) => ({
      kind: 'back',
      id: `back-${b.backId}`,
      deckType: b.deckType,
      backId: b.backId,
      title: b.title,
      subtitle: b.subtitle,
      sectionLabel: 'Card Backs & Jokers',
      note: b.note,
      lore: b.backId === b.deckType ? getBackLore(b.deckType) : undefined,
    }));

    const inDevelopmentTeaserBacks: ExhibitionItem[] = IN_DEVELOPMENT_TEASER_BACK_SPECIMENS.map((b) => ({
      kind: 'back',
      id: `teaser-back-${b.backId}`,
      deckType: b.deckType,
      backId: b.backId,
      title: b.title,
      subtitle: b.subtitle,
      sectionLabel: 'Decks in Development · Reverse Plate Preview',
      note: b.note,
      lore: b.backId === b.deckType ? getBackLore(b.deckType) : undefined,
    }));

    const allJokerSpecs: Array<{
      deckType: DeckType;
      index: 1 | 2;
      caption: string;
      note: string;
    }> = [
      {
        deckType: 'standard',
        index: 1,
        caption: 'French · Standard 52 · Solar crimson parlor jester',
        note: 'River Toll — taps one lifted bell against the survey glass whenever a deck-specific French hand turns.',
      },
      {
        deckType: 'standard',
        index: 2,
        caption: 'French · Standard 52 · Lunar indigo velvet harlequin',
        note: 'After Closing — gathers the damp river slips under the rail and deals them back in the order nobody signed.',
      },
      {
        deckType: 'adirondack',
        index: 1,
        caption: 'Barkeater · Adirondack, Euchre 24 · Ratirón:taks',
        note: 'Charcoal & ink winter emblem honoring the Kanien’kehá:ka root ratirón:taks (“they eat trees,” first recorded in 1635 as “Adirondakx”).',
      },
      {
        deckType: 'adirondack',
        index: 2,
        caption: 'Barkeater · Adirondack, Euchre 24 · Partridge of Ahkwesáhsne',
        note: 'Ruffed grouse mid-drum upon a snow-dusted birch log, nodding to Ahkwesáhsne (“Land Where the Partridge Drums”).',
      },
      {
        deckType: 'providence',
        index: 1,
        caption: 'Looff · Providence, Euchre 24 · The Broadsheet Devil',
        note: 'Gilded-age Providence pressroom jester framed in carousel brass, quahog wampum beads, and warm rag-paper engraving.',
      },
      {
        deckType: 'providence',
        index: 2,
        caption: 'Looff · Providence, Euchre 24 · The Weir-Keeper',
        note: 'Narragansett harbor harlequin keeping tally at slack tide beneath storm-navy conservatory arches and antique bronze rosettes.',
      },
      {
        deckType: 'thousand-islands',
        index: 1,
        caption: 'River Rat · Thousand Islands · The River Skiff',
        note: 'Classic double-ended weathered cedar guide skiff angled across teal river ripples with a crossed bamboo rod, cork float, and landing net beneath a steel-arch bridge span.',
      },
      {
        deckType: 'thousand-islands',
        index: 2,
        caption: 'River Rat · Thousand Islands · The Channel Light',
        note: 'Whitewashed-stone and brick St. Lawrence island lighthouse rising from granite shoal rocks at twilight, casting brass lantern beams over red and green channel buoys.',
      },
      {
        deckType: 'cimarron',
        index: 1,
        caption: 'Cimarron · Standard 52 · Hourglass Raven',
        note: 'Midnight raven gripping a brass trail bell perched over a cosmic Milky Way & Tooth-of-Time hourglass pouring turquoise sand onto red-rock mesas, framed in Pueblo survey filigree with vertical JOKER edge indices.',
      },
      {
        deckType: 'cimarron',
        index: 2,
        caption: 'Cimarron · Standard 52 · Mirage Boot',
        note: 'Melting saddle-tooled boot overflowing with sunset prickly pear, cosmic ribbon, and a bell-collared diamondback skeleton beside a silver spur, framed in Pueblo filigree with vertical JOKER edge indices.',
      },
      {
        deckType: 'tarija',
        index: 1,
        caption: 'Chapaco · Baraja 48 · El Diablo (Carnaval Chapaco)',
        note: 'Ceremonial Andean Carnaval mask crafted from crimson velvet, antique hammered brass horns, woven aguayo trim, turquoise and lapis cabochons, and tucked sprigs of fresh albahaca.',
      },
      {
        deckType: 'tarija',
        index: 2,
        caption: 'Chapaco · Baraja 48 · La Alpaca T’ika',
        note: 'Heirloom needle-felted raw wool alpaca adorned with ceremonial crimson t’ika ear tassels and a miniature woven aguayo saddle blanket against layered Andean peaks.',
      },
      {
        deckType: 'wonderland',
        index: 1,
        caption: 'Wonderland · Standard 52 · The Engraver',
        note: 'Victorian pen-and-ink wood-engraved Grand Joker cutting crooked stairways and copperplate scrolls behind a topiary archway.',
      },
      {
        deckType: 'wonderland',
        index: 2,
        caption: 'Wonderland · Standard 52 · The Looking-Glass Clockmaker',
        note: 'Hand-tinted carmine-and-brass Harlequin Joker tuning reversed pocket-watch gears beside half-painted white roses.',
      },
      {
        deckType: 'la-tigra',
        index: 1,
        caption: 'La Tigra · Standard 52 · El Mono Araña',
        note: 'High-canopy spider monkey swinging by prehensile tail through mist-draped mahogany lianas, orchid garlands, and brass chimes above El Hatillo.',
      },
      {
        deckType: 'la-tigra',
        index: 2,
        caption: 'La Tigra · Standard 52 · El Colibrí Esmeralda',
        note: 'Iridescent Honduran emerald hummingbird hovering in mid-mist beside a scarlet bromeliad, amber rain prisms, and carved Copán-inspired limestone border flourishes.',
      },
      {
        deckType: 'euchre',
        index: 1,
        caption: 'Victorian · Euchre 24 · The Borrowed Bell',
        note: 'Victorian plumwood parlor jester cut exclusively for the Victorian · Euchre 24 short deck.',
      },
      {
        deckType: 'euchre',
        index: 2,
        caption: 'Victorian · Euchre 24 · Beneath the Plumwood',
        note: 'Slate-teal and burgundy harlequin peering past the draped plum velvet tablecloth with a brass lantern.',
      },
      {
        deckType: 'spanish',
        index: 1,
        caption: 'Spanish · Baraja 48 · Seventh Gate',
        note: 'Granada crimson jester carrying a muffled brass bell and gate key before a limestone arch.',
      },
      {
        deckType: 'spanish',
        index: 2,
        caption: 'Spanish · Baraja 48 · Lantern in the Alley',
        note: 'Nocturnal crimson-and-ivory lozenge harlequin holding a low wick lamp against the masonry seam.',
      },
      {
        deckType: 'tarot',
        index: 1,
        caption: 'Arcadian · Tarot 78 · Unlisted Trump',
        note: 'Arcadian astral-indigo jester inside brass astrolabe rings with pocket bell and sun-moon staff.',
      },
      {
        deckType: 'tarot',
        index: 2,
        caption: 'Arcadian · Tarot 78 · Fallen Stars',
        note: 'Lunar harlequin kneeling beside a folded linen cloth to gather fallen five-pointed stars by lamplight.',
      },
      {
        deckType: 'thoth',
        index: 1,
        caption: 'Meridian · Tarot 78 · The Counterfeit Sun',
        note: 'Suspended brass parhelion and twin-ringed solar dial split down the meridian by a faceted emerald-and-cinnabar glass prism, casting two offset phantom mock-suns over Prussian indigo.',
      },
      {
        deckType: 'thoth',
        index: 2,
        caption: 'Meridian · Tarot 78 · The Meridian Jester',
        note: 'Stepped Art Deco obelisk rising from grand cream-limestone stage stairs, clad in faceted cinnabar, emerald, indigo, and cream diamond lozenges and crowned by a three-pointed burnished-brass jester finial tipped with three spheres.',
      },
      {
        deckType: 'venetia',
        index: 1,
        caption: 'Bauta · Tarot 78 · The Unmasked Prompter',
        note: 'Venetian lagoon theater prompter holding a gilded domino bauta mask beside arched terracotta brickwork and oxblood stage drapery.',
      },
      {
        deckType: 'venetia',
        index: 2,
        caption: 'Bauta · Tarot 78 · The Canal Courier',
        note: 'Verona-marble and verdigris harlequin carrying wax-sealed folded broadsides beneath Murano lantern light along the water steps.',
      },
      {
        deckType: 'mizan',
        index: 1,
        caption: 'Mīzān · Baraja 48 · Al-Jabr’s Paradox',
        note: 'Strictly aniconic brass balance scale tipped off-level by a hovering lapis-and-emerald eight-point star above cobalt girih tilework.',
      },
      {
        deckType: 'mizan',
        index: 2,
        caption: 'Mīzān · Baraja 48 · The Eccentric Shamsa',
        note: 'Pierced-brass astronomical rosette slipped just off its center pin over turquoise and cream strapwork.',
      },
      {
        deckType: 'ben-day',
        index: 1,
        caption: 'Ben-Day · Tarot 78 · The Wild Panel',
        note: 'Faceless diamond-check jester mask with bells and bowtie floating inside shattered comic-panel lightning borders over CMYK halftone shockwaves.',
      },
      {
        deckType: 'ben-day',
        index: 2,
        caption: 'Ben-Day · Tarot 78 · Plot Twist!',
        note: 'Tilted yellow exclamation mark with CMYK offset shadow beside a tipped vintage ink bottle splashing black ink across comic speed-lines.',
      },
    ];
    const jokerSpecs = allJokerSpecs.filter(
      (spec) => spec.deckType === 'wonderland' || !isInDevelopmentDeck(spec.deckType)
    );

    const jokers: ExhibitionItem[] = jokerSpecs.map((spec) => {
      const card = createJokerCard(spec.deckType, spec.index);
      return {
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Card Backs & Jokers',
        caption: spec.caption,
        note: spec.note,
        ...withLore(card),
      };
    });

    const standardSpotlight: ExhibitionItem[] = [
      backs.find((b) => b.kind === 'back' && b.backId === 'standard') ?? backs[0],
      ...[
        findStd('Spades', 'A'),
        findStd('Hearts', 'A'),
        findStd('Clubs', 'A'),
        findStd('Diamonds', 'A'),
        findStd('Clubs', '7'),
        findStd('Hearts', '8'),
        findStd('Diamonds', '10'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'French · Standard 52',
        caption: card.shortRank === 'A' ? 'Woodblock Ace plate' : 'Copperplate pip layout over compass-rose watermark',
        note:
          card.id === 'std-spades-a'
            ? 'The centerpiece woodcut Ace of Spades—bearing an engraved watching eye within the bosom of the spade and an interlocking antique-gold RR monogram in the lower shield—sets the ink weight and frame proportions across French · Standard 52.'
            : card.id === 'std-hearts-a'
            ? 'Hand-cut crimson-vermilion woodblock Ace of Hearts centered on an embossed rose wax seal inside a baroque acanthus wreath.'
            : card.id === 'std-clubs-a'
            ? 'Hand-cut charcoal-and-gilt woodblock Ace of Clubs crowned with oak leaves, acorns, and a rising botanical shoot.'
            : card.id === 'std-diamonds-a'
            ? 'Hand-cut carmine-vermilion woodblock Ace of Diamonds cut with radial burin gemstone facets and gilded filigree bevels.'
            : 'Minor cards pair individually hatched copperplate pips with a subtle oval compass-rose watermark impressed onto warm rag stock.',
        ...withLore(card),
      })),
    ];

    const frenchSuits = ['Spades', 'Hearts', 'Clubs', 'Diamonds'] as const;
    const frenchCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: standard
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `French · Standard 52 · ${suit} Court`,
          caption: `${card.suit} Court`,
          note: getFrenchCourtNote(card),
          ...withLore(card),
        })),
    }));

    const allStandardBySuit = frenchSuits.map((suit) => ({
      suit,
      items: standard
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `French · Standard 52 · ${suit}`,
          caption: card.numericValue >= 11 ? `${suit} Court` : `${suit} Pip Plate`,
          note: card.numericValue >= 11 ? getFrenchCourtNote(card) : 'Beveled French suit glyph with vector burin hatching.',
          ...withLore(card),
        })),
    }));

    const adirondackBack = backs.find((b) => b.kind === 'back' && b.backId === 'adirondack') ?? backs[0];
    const adirondackSpotlight: ExhibitionItem[] = [
      adirondackBack,
      ...[
        findAdk('Spades', 'A'),
        findAdk('Hearts', 'A'),
        findAdk('Clubs', 'A'),
        findAdk('Diamonds', 'A'),
        findAdk('Spades', '9'),
        findAdk('Diamonds', '9'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Adirondack · Euchre 24 · Linocut & Brick-Crimson',
        caption:
          card.shortRank === 'A'
            ? card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Brick-crimson woodcut Ace'
              : 'Charcoal linocut Ace'
            : 'Euchre pip study',
        note:
          card.id === 'adk-spades-a'
            ? 'Charcoal-linocut pine-and-birch crest Spade framed by crossed canoe paddles, packbasket lattice, and a High Peaks silhouette.'
            : card.id === 'adk-hearts-a'
            ? 'Brick-crimson carved woodblock Heart framed by curled birch-bark bands, balsam pinecones, and fine radiating pen hatching.'
            : card.id === 'adk-clubs-a'
            ? 'Sculpted pine-needle boughs and three hatched pinecones rising from a woven snowshoe-lattice base.'
            : card.id === 'adk-diamonds-a'
            ? 'Brick-crimson woodcut Diamond nested inside an antique brass & charcoal surveyor compass-rose bezel over lake ripples.'
            : 'Charcoal Spades & Clubs paired with muted Adirondack brick-crimson Hearts & Diamonds on birch-cream cardstock.',
        ...withLore(card),
      })),
    ];

    const adirondackCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: adirondack
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Adirondack · Euchre 24 · ${suit} Court`,
          caption: `${card.suit} Court · Linocut & brick-crimson`,
          note: `Charcoal & dry-brush India ink plate for ${getCardLore(card.id)?.character ?? card.name}.`,
          ...withLore(card),
        })),
    }));

    const allAdirondackBySuit = frenchSuits.map((suit) => ({
      suit,
      items: adirondack
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Adirondack · Euchre 24 · ${suit}`,
          caption:
            card.numericValue >= 11
              ? `${suit} Court`
              : card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Brick-crimson woodcut pip plate'
              : 'Charcoal linocut pip plate',
          note:
            card.numericValue >= 11
              ? `Linocut portrait of ${getCardLore(card.id)?.character ?? card.name}.`
              : 'Struck in deep charcoal ink and Adirondack barn-red over birch-cream cotton-rag cardstock.',
          ...withLore(card),
        })),
    }));

    const providenceBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'providence') ?? backs[0];
    const providenceSpotlight: ExhibitionItem[] = [
      providenceBack,
      ...[
        findPrv('Spades', 'A'),
        findPrv('Hearts', 'A'),
        findPrv('Clubs', 'A'),
        findPrv('Diamonds', 'A'),
        findPrv('Hearts', '9'),
        findPrv('Spades', '10'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Providence · Euchre 24 · Gilded Newport & Wampum',
        caption:
          card.shortRank === 'A'
            ? card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Wampum-claret illustrated Ace plate'
              : 'Storm-navy illustrated Ace plate'
            : 'Wampum-beaded pip plate',
        note:
          card.shortRank === 'A'
            ? `Full-bleed 5-layer illustrated Ace plate for the Looff (Providence) edition, uniting Narragansett wampum beadwork, conservatory ironwork, and Charles I. D. Looff’s Crescent Park carousel craft.`
            : 'Programmatic 5-layer pip plate framed inside a 180° notched gilt-bronze & wampum-beaded rail with carved corner rosettes.',
        ...withLore(card),
      })),
    ];

    const providenceCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: providence
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Providence · Euchre 24 · ${suit} Court`,
          caption: `${card.suit} Court · Gilded Newport & Wampum`,
          note: `Bespoke illustrated court plate for ${getCardLore(card.id)?.character ?? card.name} in the Looff (Providence) 5-layer edition.`,
          ...withLore(card),
        })),
    }));

    const allProvidenceBySuit = frenchSuits.map((suit) => ({
      suit,
      items: providence
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Providence · Euchre 24 · ${suit}`,
          caption:
            card.numericValue >= 11
              ? `${suit} Court`
              : card.shortRank === 'A'
              ? `${suit} Ace`
              : `${suit} Pip Plate`,
          note:
            card.numericValue >= 11 || card.shortRank === 'A'
              ? `5-layer illustrated Looff raster core on warm rag-paper stock with carved corner indices.`
              : 'Symmetrical storm-navy, harbor-slate, wampum-claret, or deep-amethyst pips set inside Looff’s notched beaded rail.',
          ...withLore(card),
        })),
    }));

    const thousandIslandsBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'thousand-islands') ?? backs[0];
    const thousandIslandsJokers = createDeck('thousand-islands', 2).filter((c) => c.isJoker);
    const thousandIslandsSpotlight: ExhibitionItem[] = [
      thousandIslandsBack,
      ...[
        findTi('Spades', 'A'),
        findTi('Hearts', 'A'),
        findTi('Clubs', 'A'),
        findTi('Diamonds', 'A'),
        findTi('Spades', '7'),
        findTi('Diamonds', '10'),
        ...thousandIslandsJokers,
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'River Rat · Thousand Islands, Standard 52',
        caption: card.isJoker
          ? card.jokerVariant === 'harlequin'
            ? 'The Channel Light'
            : 'The River Skiff'
          : card.shortRank === 'A'
          ? card.suit === 'Hearts' || card.suit === 'Diamonds'
            ? 'Warm rust-ochre river-atlas Ace'
            : 'River-slate & teal Ace'
          : 'Compass-tick pip study',
        note: card.isJoker
          ? card.jokerVariant === 'harlequin'
            ? 'Whitewashed St. Lawrence island lighthouse casting twilight lantern beams above red and green channel buoys.'
            : 'Double-ended weathered cedar Thousand Islands guide skiff with bamboo rod, cork float, and landing net.'
          : card.id === 'ti-spades-a'
          ? 'River-slate and antique-brass Spade over the steel-arch Thousand Islands span, swirling currents, carved cedar oar, and crimson maple leaf collar.'
          : card.id === 'ti-hearts-a'
          ? 'Warm crimson-amber Heart framed by sugar maple branches, a glowing brass boathouse lantern, coiled hemp mooring line, and cedar shingle craft.'
          : card.id === 'ti-clubs-a'
          ? 'Layered engraved maple-leaf Club over Canadian granite shoals, compass ticks, crossed cedar oars, and a hand-carved duck decoy.'
          : card.id === 'ti-diamonds-a'
          ? 'Faceted antique-brass and crimson Diamond inset inside a Kingston limestone Martello tower medallion with ferry wake ripples and channel buoys.'
          : 'Symmetrical flat-vector S52 pips framed inside radial compass-tick corner arcs, brass hairline brackets, and solid warm-ivory cardstock.',
        ...withLore(card),
      })),
    ];

    const thousandIslandsCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: thousandIslands
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Thousand Islands · Standard 52 · ${suit} Court`,
          caption: `${card.suit} Court · Freshwater river atlas`,
          note: `St. Lawrence borderlands court plate for ${getCardLore(card.id)?.character ?? card.name}.`,
          ...withLore(card),
        })),
    }));

    const allThousandIslandsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: thousandIslands
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Thousand Islands · Standard 52 · ${suit}`,
          caption:
            card.numericValue >= 11
              ? `${suit} Court`
              : card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Terracotta-red chart pip plate'
              : 'Channel-indigo chart pip plate',
          note:
            card.numericValue >= 11
              ? `River-atlas portrait of ${getCardLore(card.id)?.character ?? card.name}.`
              : 'Struck over faint Wolfe Island bathymetric contours, rhumb lines, and St. Lawrence channel soundings.',
          ...withLore(card),
        })),
    }));

    const cimarronBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'cimarron') ?? backs[0];
    const cimarronJokers = createDeck('cimarron', 2).filter((c) => c.isJoker);
    const cimarronSpotlight: ExhibitionItem[] = [
      cimarronBack,
      ...[
        findCim('Spades', 'A'),
        findCim('Hearts', 'A'),
        findCim('Clubs', 'A'),
        findCim('Diamonds', 'A'),
        findCim('Spades', '7'),
        findCim('Diamonds', '10'),
        ...cimarronJokers,
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Cimarron · Standard 52 · High Desert & Starfield',
        caption: card.isJoker
          ? card.jokerVariant === 'harlequin'
            ? 'Mirage Boot · Vertical JOKER pilot'
            : 'Hourglass Raven · Vertical JOKER pilot'
          : card.shortRank === 'A'
          ? 'High-desert risograph Ace plate'
          : 'Contour & sage pip study',
        note: card.isJoker
          ? '5-layer collector Cimarron Joker framed with stepped Pueblo survey corners, engraved edition nameplate, and full vertical JOKER edge index paired with a 180° bottom-right twin.'
          : card.shortRank === 'A'
          ? `Original high-desert cosmic Ace plate mounted on warm gypsum paper stock (#F4ECE0) with shared S52 corner indices.`
          : 'Crisp canyon-terracotta, mesa-vermilion, ponderosa-sage, and obsidian-ink pips over a faint topographic contour ring.',
        ...withLore(card),
      })),
    ];

    const cimarronCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: cimarron
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => {
          const rankWord =
            card.numericValue === 11
              ? 'Jack'
              : card.numericValue === 12
              ? 'Queen'
              : 'King';
          return {
            kind: 'card',
            id: card.id,
            card,
            sectionLabel: `Cimarron · Standard 52 · ${suit} Court`,
            caption: `${card.suit} ${rankWord} · High-desert cosmic plate`,
            note: `Original high-desert cosmic ${rankWord} plate mounted on warm gypsum cotton-rag cardstock (#F4ECE0) with shared S52 corner indices.`,
            ...withLore(card),
          };
        }),
    }));

    const allCimarronBySuit = frenchSuits.map((suit) => ({
      suit,
      items: cimarron
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => {
          const rankWord =
            card.shortRank === 'A'
              ? 'Ace'
              : card.numericValue === 11
              ? 'Jack'
              : card.numericValue === 12
              ? 'Queen'
              : card.numericValue === 13
              ? 'King'
              : null;
          return {
            kind: 'card',
            id: card.id,
            card,
            sectionLabel: `Cimarron · Standard 52 · ${suit}`,
            caption:
              card.numericValue >= 11
                ? `${suit} Court`
                : card.shortRank === 'A'
                ? `${suit} Ace`
                : `${suit} Pip Plate`,
            note: rankWord
              ? `5-layer illustrated Cimarron ${rankWord} mounted on gypsum cream cardstock.`
              : 'High-contrast programmatic desert-palette pips centered inside a subtle contour ring and hairline corner brackets.',
            ...withLore(card),
          };
        }),
    }));

    const laTigraBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'la-tigra') ?? backs[0];
    const laTigraSpotlight: ExhibitionItem[] = [
      laTigraBack,
      ...[
        findLtg('Spades', 'A'),
        findLtg('Hearts', 'A'),
        findLtg('Clubs', 'A'),
        findLtg('Diamonds', 'A'),
        findLtg('Hearts', '7'),
        findLtg('Clubs', '9'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'La Tigra · Standard 52 · Cloud-Forest Hardwood',
        caption:
          card.shortRank === 'A'
            ? card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Scarlet macaw & amber highland Ace'
              : 'Quetzal emerald & mahogany Ace'
            : 'Hardwood & Copán-border pip study',
        note:
          card.id === 'ltg-spades-a'
            ? 'Regal Resplendent Quetzal perched amid mist-wreathed El Hatillo mahogany boughs with long emerald-and-brass tail plumes curving down the spade plate.'
            : card.id === 'ltg-hearts-a'
            ? 'Commanding Scarlet Macaw (guacamaya roja) spreading vermilion, saffron, and wing-tip cobalt plumage through wild cloud-forest orchids.'
            : card.id === 'ltg-clubs-a'
            ? 'Sovereign highland jaguar (balam) emerging from mossy ravine boulders and giant tree ferns above carved Copán limestone relief accents.'
            : card.id === 'ltg-diamonds-a'
            ? 'Sun-shafts breaking through El Hatillo ridge fog onto a cloud-forest waterfall and faceted golden amber-resin prism.'
            : 'Deep mahogany-obsidian and quetzal-emerald Spades and Clubs contrast cleanly with scarlet macaw vermilion and copper-amber Hearts and Diamonds.',
        ...withLore(card),
      })),
    ];

    const laTigraCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: laTigra
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `La Tigra · Standard 52 · ${suit} Court`,
          caption: `${card.suit} Court · La Tigra de El Hatillo`,
          note: `Hand-carved hardwood & botanical cloud-forest portrait of ${getCardLore(card.id)?.character ?? card.name}.`,
          ...withLore(card),
        })),
    }));

    const allLaTigraBySuit = frenchSuits.map((suit) => ({
      suit,
      items: laTigra
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `La Tigra · Standard 52 · ${suit}`,
          caption:
            card.numericValue >= 11
              ? `${suit} Court`
              : card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Scarlet vermilion & amber pip plate'
              : 'Mahogany & quetzal-emerald pip plate',
          note:
            card.numericValue >= 11
              ? `Cloud-forest portrait of ${getCardLore(card.id)?.character ?? card.name}.`
              : 'Engraved with dense mahogany woodgrain watermarks, mossy Copán limestone corner step-frets, and drifting El Hatillo cloud mist.',
          ...withLore(card),
        })),
    }));

    const tarijaBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'tarija') ?? backs[0];
    const tarijaBarajaSuits = ['Oros', 'Copas', 'Espadas', 'Bastos'] as const;
    const tarijaSpotlight: ExhibitionItem[] = [
      tarijaBack,
      ...[
        findTar('Oros', '1'),
        findTar('Copas', '1'),
        findTar('Espadas', '1'),
        findTar('Bastos', '1'),
        findTar('Copas', '7'),
        findTar('Oros', '9'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Chapaco · Baraja 48 · Andean Textile',
        caption:
          card.shortRank === '1'
            ? `Hand-crafted Bolivian ${card.name}`
            : 'Aguayo loom-trim pip study',
        note:
          card.id === 'tar-oros-1'
            ? 'Hammered antique-brass Andean Inti sunburst coin encircled by stitched saddle-leather, four Bolivian cabochons, and embroidered golden condor rays.'
            : card.id === 'tar-copas-1'
            ? 'Colonial hammered-silver and brass ceremonial goblet draped with embroidered Tarija valley grapevines and magenta aguayo streamers atop a woven chakana base.'
            : card.id === 'tar-espadas-1'
            ? 'Upright forged-steel broadsword with engraved brass guard and saddle-leather hilt framed by snow-capped Cordillera peaks, soaring condors, and woven wool banners.'
            : card.id === 'tar-bastos-1'
            ? 'Carved Andean highland hardwood staff sprouting emerald valley leaves, crimson t’ika wool tassels, and wildflowers rising from a saddle-leather chakana medallion.'
            : 'High-contrast antique gold, cochineal crimson, deep indigo, and valley emerald Baraja pips paired with woven Bolivian aguayo borders.',
        ...withLore(card),
      })),
    ];

    const tarijaCourtsBySuit = tarijaBarajaSuits.map((suit) => ({
      suit,
      items: tarija
        .filter((c) => c.suit === suit && c.numericValue >= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Chapaco · Baraja 48 · ${suit} Court`,
          caption: `${card.suit} Court · Bolivian Andes & Chapaco`,
          note: `Woven-textile & woodcut court plate for ${getCardLore(card.id)?.character ?? card.name}.`,
          ...withLore(card),
        })),
    }));

    const allTarijaBySuit = tarijaBarajaSuits.map((suit) => ({
      suit,
      items: tarija
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Chapaco · Baraja 48 · ${suit}`,
          caption:
            card.numericValue >= 10
              ? `${suit} Court`
              : card.suit === 'Oros'
              ? 'Hammered antique-brass coin'
              : card.suit === 'Copas'
              ? 'Colonial silver goblet'
              : card.suit === 'Espadas'
              ? 'Forged broadsword plate'
              : 'Carved highland staff',
          note:
            card.numericValue >= 10
              ? `Chapaco & Andean portrait of ${getCardLore(card.id)?.character ?? card.name}.`
              : 'Rendered on warm-ivory parchment cardstock with double-ruled antique-gold framing, corner L-brackets, and miniature hand-cut folk-craft Baraja pips.',
          ...withLore(card),
        })),
    }));

    const mizanBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'mizan') ?? backs[0];
    const mizanBarajaSuits = ['Oros', 'Copas', 'Espadas', 'Bastos'] as const;
    const mizanSpotlight: ExhibitionItem[] = [
      mizanBack,
      ...[
        findMiz('Oros', '1'),
        findMiz('Copas', '1'),
        findMiz('Espadas', '1'),
        findMiz('Bastos', '1'),
        findMiz('Espadas', '7'),
        findMiz('Oros', '9'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Mīzān · Baraja 48 · Abbasid / House of Wisdom',
        caption:
          card.shortRank === '1'
            ? `Illuminated ${getMizanCardDisplayTitle(card)}`
            : 'Aniconic girih & la pinta pip study',
        note:
          card.id === 'miz-oros-1'
            ? 'Engraved brass astrolabe dinar centered over carved stucco girih latticework with inlaid lapis and Persian turquoise.'
            : card.id === 'miz-copas-1'
            ? 'Turquoise-and-lapis enameled brass goblet framed beneath a pointed muqarnas arch and gilded celestial planisphere.'
            : card.id === 'miz-espadas-1'
            ? 'Curved watered-Damascus scimitar poised above a pierced brass astrolabe-arc hilt and carved geometric plaster niche.'
            : card.id === 'miz-bastos-1'
            ? 'Turned walnut polo stick bound in stitched leather and lapis filigree over a brass compass rose.'
            : `${getMizanSuitSpec(card.suit).craftNote}; framed with traditional Baraja la pinta border breaks.`,
        ...withLore(card),
      })),
    ];

    const mizanCourtsBySuit = mizanBarajaSuits.map((suit) => ({
      suit,
      items: mizan
        .filter((c) => c.suit === suit && c.numericValue >= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Mīzān · Baraja 48 · ${getMizanAbbasidSuitName(suit)} Court`,
          caption: `${getMizanAbbasidSuitName(suit)} (${suit}) · House of Wisdom`,
          note: `Aniconic Abbasid court study for ${getMizanCardDisplayTitle(card)} (${card.shortRank}).`,
          ...withLore(card),
        })),
    }));

    const allMizanBySuit = mizanBarajaSuits.map((suit) => ({
      suit,
      items: mizan
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Mīzān · Baraja 48 · ${getMizanAbbasidSuitName(suit)}`,
          caption:
            card.numericValue === 1
              ? `Illuminated Ace of ${getMizanAbbasidSuitName(suit)}`
              : card.numericValue >= 10
              ? `${getMizanAbbasidSuitName(suit)} Court (${card.shortRank})`
              : getMizanSuitSpec(suit).craftNote,
          note:
            card.numericValue >= 10
              ? `Geometric House of Wisdom court folio for ${getMizanCardDisplayTitle(card)}.`
              : `Warm bone-ivory manuscript stock with geometric Abbasid ${getMizanAbbasidSuitName(suit).toLowerCase()} pips and ${getMizanSuitSpec(suit).pintaBreaks}-break la pinta rule.`,
          ...withLore(card),
        })),
    }));

    const wonderlandBack =
      backs.find((b) => b.kind === 'back' && b.backId === 'wonderland') ?? backs[0];
    const wonderlandJokers = createDeck('wonderland', 2).filter((c) => c.isJoker);
    const wonderlandSpotlight: ExhibitionItem[] = [
      wonderlandBack,
      ...[
        findWnd('Spades', 'A'),
        findWnd('Hearts', 'A'),
        findWnd('Clubs', 'A'),
        findWnd('Diamonds', 'A'),
        findWnd('Hearts', '7'),
        findWnd('Diamonds', '10'),
        ...wonderlandJokers,
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Wonderland · Standard 52 · Victorian Pen & Ink',
        caption: card.isJoker
          ? card.jokerVariant === 'harlequin'
            ? 'The Looking-Glass Clockmaker'
            : 'The Engraver'
          : card.shortRank === 'A'
          ? `Engraved Wonderland ${card.name}`
          : 'Boxwood & tea-tinted pip study',
        note: card.isJoker
          ? 'Pen-and-ink wood-engraved Joker plate cut for the Wonderland · Standard 52 edition.'
          : card.shortRank === 'A'
          ? `19th-century Victorian pen-and-ink wood engraving plate for ${card.name}, finished on warm-ivory rag stock.`
          : 'Clean enameled Tenniel-inspired pip layout over an archival Victorian boxwood & keyhole hairline frame.',
        ...withLore(card),
      })),
    ];

    const wonderlandCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: wonderland
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Wonderland · Standard 52 · ${suit} Court`,
          caption: `${card.suit} Court · Victorian Pen & Ink`,
          note: `19th-century wood-engraved court plate for ${card.name}.`,
          ...withLore(card),
        })),
    }));

    const allWonderlandBySuit = frenchSuits.map((suit) => ({
      suit,
      items: wonderland
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Wonderland · Standard 52 · ${suit}`,
          caption:
            card.numericValue >= 11
              ? `${suit} Court`
              : card.suit === 'Hearts' || card.suit === 'Diamonds'
              ? 'Tudor-rose crimson ink pip plate'
              : 'Lampblack burin ink pip plate',
          note:
            card.numericValue >= 11
              ? `Pen-and-ink wood-engraved court study for ${card.name}.`
              : 'Crisp Tenniel-inspired Victorian pip plate inside a double-ruled gilt inner frame on solid matte ivory cardstock.',
          ...withLore(card),
        })),
    }));

    const euchreSpotlight: ExhibitionItem[] = [
      backs.find((b) => b.kind === 'back' && b.backId === 'euchre') ?? backs[0],
      ...[
        findEuc('Spades', 'A'),
        findEuc('Hearts', 'A'),
        findEuc('Clubs', 'A'),
        findEuc('Diamonds', 'A'),
        findEuc('Diamonds', '9'),
        findEuc('Clubs', '10'),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Victorian · Euchre 24 · Parlor Edition',
        caption:
          card.id === 'euc-spades-a'
            ? 'Victorian plum-blossom woodblock Ace'
            : card.id === 'euc-hearts-a'
            ? 'Burgundy water-ring woodblock Ace'
            : card.id === 'euc-clubs-a'
            ? 'Slate-teal plumwood bud woodblock Ace'
            : card.id === 'euc-diamonds-a'
            ? 'Ring-prong crimson ember woodblock Ace'
            : 'Parlor pip plate over quatrefoil watermark',
        note:
          card.shortRank === 'A'
            ? 'Victorian woodblock Ace plate cut for the Victorian · Euchre 24 edition, pairing dense plum-blossom trellis scrollwork with burnished antique brass.'
            : 'Distinct Victorian suit glyphs sit over a Victorian quatrefoil damask watermark.',
        ...withLore(card),
      })),
    ];

    const euchreCourtsBySuit = frenchSuits.map((suit) => ({
      suit,
      items: euchre
        .filter((c) => c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Victorian · Euchre 24 · ${suit} Court`,
          caption: `${card.suit} Court`,
          note: getEuchreCourtNote(card),
          ...withLore(card),
        })),
    }));

    const allEuchreBySuit = frenchSuits.map((suit) => ({
      suit,
      items: euchre
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Victorian · Euchre 24 · ${suit}`,
          caption: card.numericValue >= 11 ? `${suit} Court` : `${suit} Pip Plate`,
          note:
            card.numericValue >= 11
              ? getEuchreCourtNote(card)
              : 'Engraved Victorian plum, burgundy, slate-teal, or antique-brass pip over damask watermark.',
          ...withLore(card),
        })),
    }));

    const spanishSpotlight: ExhibitionItem[] = [
      backs.find((b) => b.kind === 'back' && b.backId === 'spanish') ?? backs[0],
      ...[
        findEsp('Oros', 1),
        findEsp('Copas', 1),
        findEsp('Espadas', 1),
        findEsp('Bastos', 1),
        findEsp('Oros', 3),
        findEsp('Espadas', 5),
      ].map((card): ExhibitionItem => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Spanish · Baraja 48 · Highlights',
        caption:
          card.suit === 'Oros' && card.numericValue === 1
            ? 'Six-pointed star solar woodblock Ace'
            : card.suit === 'Copas' && card.numericValue === 1
            ? 'Mudéjar arch & chalice woodblock Ace'
            : card.suit === 'Espadas' && card.numericValue === 1
            ? 'Crowned Toledo rapier woodblock Ace'
            : card.suit === 'Bastos' && card.numericValue === 1
            ? 'Live-oak ironwood club woodblock Ace'
            : 'Mudéjar rosette watermark',
        note:
          card.suit === 'Oros' && card.numericValue === 1
            ? 'Castilian woodblock plate featuring the six-pointed star (hexagram) and meteorite mint-mark inside a crowned sunburst coin, framed by an uninterrupted la pinta border.'
            : card.numericValue === 1
            ? `Hand-colored Iberian woodblock Ace plate framed by the traditional interrupted la pinta border (${
                card.suit === 'Copas' ? '1 break' : card.suit === 'Espadas' ? '2 breaks' : '3 breaks'
              }).`
            : `Framed by the traditional interrupted border line (la pinta — ${
                card.suit === 'Oros' ? 'zero breaks' : card.suit === 'Copas' ? '1 break' : card.suit === 'Espadas' ? '2 breaks' : '3 breaks'
              }) with woodcut suit marks and burin-hatched bevels.`,
        ...withLore(card),
      })),
    ];

    const spanishSuits = ['Oros', 'Copas', 'Espadas', 'Bastos'] as const;
    const spanishCourtsBySuit = spanishSuits.map((suit) => ({
      suit,
      items: spanish
        .filter((c) => c.suit === suit && c.numericValue >= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Spanish · Baraja 48 · ${suit} Court`,
          caption: `${suit} Court`,
          note: getSpanishCourtNote(card),
          ...withLore(card),
        })),
    }));

    const allSpanishBySuit = spanishSuits.map((suit) => ({
      suit,
      items: spanish
        .filter((c) => c.suit === suit)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Spanish · Baraja 48 · ${suit}`,
          caption: card.numericValue >= 10 ? `${suit} Court` : `${suit} Pip Plate`,
          note: card.numericValue >= 10 ? getSpanishCourtNote(card) : 'Hand-engraved Spanish emblem over subtle rosette paper watermark.',
          ...withLore(card),
        })),
    }));

    const majorArcana: ExhibitionItem[] = tarot
      .filter((c) => c.isMajorArcana)
      .map((card) => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Arcadian · Tarot 78 · Major Arcana',
        caption: card.uprightMeaning ?? '',
        note: `Major Arcana ${card.arcanaNumeral} — ${
          LUNAR_MAJOR_INDICES.has(card.numericValue) ? 'lunar' : 'solar'
        }-framed woodblock plate (one of 22 individual archetypal trumps).`,
        ...withLore(card),
      }));

    const tarotSuits = ['Wands', 'Cups', 'Swords', 'Pentacles'] as const;
    const tarotCourtsBySuit = tarotSuits.map((suit) => ({
      suit,
      items: tarot
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Arcadian · Tarot 78 · ${suit} Court`,
          caption: `${suit} Court`,
          note: getTarotCourtNote(card),
          ...withLore(card),
        })),
    }));

    const tarotAces: ExhibitionItem[] = tarotSuits.map((suit) => {
      const card = findTarot(suit, 'A');
      return {
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Arcadian · Tarot 78 · Minor Aces',
        caption: 'Woodblock Ace plate',
        note: `Hand-colored woodblock Ace of ${suit} rendered in the Arcadian woodcut tradition of Virgil · Arcadian, Tarot 78 on warm rag paper.`,
        ...withLore(card),
      };
    });

    const tarotMinorPipsBySuit = tarotSuits.map((suit) => ({
      suit,
      items: tarot
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue <= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Arcadian · Tarot 78 · ${suit}`,
          caption: `Minor Arcana · ${suit}`,
          note: `Engraved ${suit} pip plate rendered on unified rag paper with beveled vector shading and astrolabe watermark.`,
          ...withLore(card),
        })),
    }));

    const thothMajors: ExhibitionItem[] = thoth
      .filter((c) => c.isMajorArcana)
      .map((card) => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Meridian · Tarot 78 · Major Arcana',
        caption: `${card.arcanaNumeral} · ${card.name}`,
        note: `Architectural meridian trump from The Brass Meridian cycle with hairline antique-brass framing and margin astrolabe mark.`,
        ...withLore(card),
      }));

    const thothSuits = ['Wands', 'Cups', 'Swords', 'Disks'] as const;
    const thothCourtsBySuit = thothSuits.map((suit) => ({
      suit,
      items: thoth
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Meridian · Tarot 78 · ${suit} Court`,
          caption: `${suit} Court`,
          note: `Sculpted modernist court plate for the ${card.name} featuring crisp elemental iconography and weathered jewel pigments.`,
          ...withLore(card),
        })),
    }));

    const thothAces: ExhibitionItem[] = thothSuits.map((suit) => {
      const card = thoth.find((c) => c.suit === suit && c.shortRank === 'A')!;
      return {
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Meridian · Tarot 78 · Minor Aces',
        caption: 'Monumental drafting Ace',
        note: `Architectural meridian Ace of ${suit} framed on warm ivory cardstock with antique-brass double hairlines.`,
        ...withLore(card),
      };
    });

    const thothMinorPipsBySuit = thothSuits.map((suit) => ({
      suit,
      items: thoth
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue <= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Meridian · Tarot 78 · ${suit}`,
          caption: card.esotericTitle ? `${card.esotericTitle} · ${suit}` : `Minor Arcana · ${suit}`,
          note: `Rhythmic drafted ${suit} pip plate paired with its traditional terse title (${card.esotericTitle ?? 'Root'}) in parlor serif typography.`,
          ...withLore(card),
        })),
    }));

    const venetiaMajors: ExhibitionItem[] = venetia
      .filter((c) => c.isMajorArcana)
      .map((card) => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Bauta · Tarot 78 · Major Arcana',
        caption: `${card.arcanaNumeral} · ${card.name}`,
        note: `15th-century Venetian Renaissance tarocchi intaglio plate for ${card.arcanaNumeral} — ${card.name}, set in the locked Florentine double-gilt cartouche and bottom ribbon frame.`,
        ...withLore(card),
      }));

    const venetiaSuits = ['Wands', 'Cups', 'Swords', 'Pentacles'] as const;
    const venetiaCourtsBySuit = venetiaSuits.map((suit) => ({
      suit,
      items: venetia
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Bauta · Tarot 78 · ${suit} Court`,
          caption: `${suit} Court`,
          note: `Venetian intaglio court portrait for the ${card.name}, uniting oxblood silk drapery, Verdigris pigment, and warm laid-parchment relief.`,
          ...withLore(card),
        })),
    }));

    const venetiaAces: ExhibitionItem[] = venetiaSuits.map((suit) => {
      const card = venetia.find((c) => c.suit === suit && c.shortRank === 'A')!;
      return {
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Bauta · Tarot 78 · Minor Aces',
        caption: 'Renaissance intaglio Ace',
        note: `Bespoke 15th-century Venetian engraved Ace of ${suit} rendered in iron-gall ink, antique gold leaf, and warm parchment plate borders.`,
        ...withLore(card),
      };
    });

    const venetiaMinorPipsBySuit = venetiaSuits.map((suit) => ({
      suit,
      items: venetia
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue <= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Bauta · Tarot 78 · ${suit}`,
          caption: `Minor Arcana · ${suit}`,
          note:
            card.numericValue === 1
              ? `Engraved Ace of ${suit} from the Bauta Venetian tarocchi press.`
              : `Symmetrical 15th-century tarocchi ${suit} pip plate with antique gold leaf, laid-paper hatching, and matching corner indices.`,
          ...withLore(card),
        })),
    }));

    const benDayMajors: ExhibitionItem[] = benDay
      .filter((c) => c.isMajorArcana)
      .map((card) => ({
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Golden Age · Tarot 78 · Major Arcana',
        caption: `${card.arcanaNumeral} · ${card.name}`,
        note: `Pop-art comic halftone centerpiece plate for ${card.arcanaNumeral} — ${card.name}, featuring dynamic angles, high-contrast ink line art, and CMYK dot screening on warm newsprint stock.`,
        ...withLore(card),
      }));

    const benDaySuits = ['Wands', 'Cups', 'Swords', 'Pentacles'] as const;
    const benDayCourtsBySuit = benDaySuits.map((suit) => ({
      suit,
      items: benDay
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue >= 11)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Golden Age · Tarot 78 · ${suit} Court`,
          caption: `${suit} Court`,
          note: `Comic pop-art court portrait for the ${card.name}, featuring bold dynamic inkwork, vivid 4-color process palette, and dot halftone textures.`,
          ...withLore(card),
        })),
    }));

    const benDayAces: ExhibitionItem[] = benDaySuits.map((suit) => {
      const card = benDay.find((c) => c.suit === suit && c.shortRank === 'A')!;
      return {
        kind: 'card',
        id: card.id,
        card,
        sectionLabel: 'Golden Age · Tarot 78 · Minor Aces',
        caption: 'Pop-Art Comic Ace',
        note: `Bespoke full-bleed pop-art Ace of ${suit} rendered in bold comic blackline, process inks, and Ben-Day dot screening.`,
        ...withLore(card),
      };
    });

    const benDayMinorPipsBySuit = benDaySuits.map((suit) => ({
      suit,
      items: benDay
        .filter((c) => !c.isMajorArcana && c.suit === suit && c.numericValue <= 10)
        .map((card): ExhibitionItem => ({
          kind: 'card',
          id: card.id,
          card,
          sectionLabel: `Golden Age · Tarot 78 · ${suit}`,
          caption: `Minor Arcana · ${suit}`,
          note:
            card.numericValue === 1
              ? `Pop-art Ace of ${suit} from the Ben-Day Tarot 78 press.`
              : `Symmetrical pop-art comic ${suit} pip plate with balanced geometric coordinates, dual corner indices, and comic ink separation.`,
          ...withLore(card),
        })),
    }));

    const tarotBack = backs.find((b) => b.kind === 'back' && b.backId === 'tarot') ?? backs[0];
    const thothBack = backs.find((b) => b.kind === 'back' && b.backId === 'thoth') ?? backs[0];
    const venetiaBack = backs.find((b) => b.kind === 'back' && b.backId === 'venetia') ?? backs[0];
    const benDayBack = backs.find((b) => b.kind === 'back' && b.backId === 'ben-day') ?? backs[0];
    const armillaryBack = backs.find((b) => b.kind === 'back' && b.backId === 'armillary') ?? backs[0];
    const heroFan: ExhibitionItem[] = [
      armillaryBack,
      {
        kind: 'card',
        id: `hero-${findEsp('Oros', 1).id}`,
        card: findEsp('Oros', 1),
        sectionLabel: 'Featured Specimen',
        caption: 'As de Oros · Six-pointed star',
        note: 'Flagship gold coin plate from Spanish · Baraja 48 featuring the six-pointed star hexagram.',
        ...withLore(findEsp('Oros', 1)),
      },
      {
        kind: 'card',
        id: `hero-${findStd('Spades', 'A').id}`,
        card: findStd('Spades', 'A'),
        sectionLabel: 'Featured Specimen',
        caption: 'Ace of Spades',
        note: 'Central woodcut engraving with an engraved eye in the bosom of the spade and an interlocking antique-gold RR cipher in the lower shield.',
        ...withLore(findStd('Spades', 'A')),
      },
      {
        kind: 'card',
        id: `hero-${findEuc('Spades', 'A').id}`,
        card: findEuc('Spades', 'A'),
        sectionLabel: 'Featured Specimen',
        caption: 'Victorian Ace of Spades',
        note: 'Victorian plum-blossom Ace cut for the Victorian · Euchre 24 edition.',
        ...withLore(findEuc('Spades', 'A')),
      },
      {
        kind: 'card',
        id: `hero-${findTarot('Major Arcana', 'XIX').id}`,
        card: findTarot('Major Arcana', 'XIX'),
        sectionLabel: 'Featured Specimen',
        caption: 'XIX · The Sun',
        note: 'Solar woodcut trump from Arcadian · Tarot 78.',
        ...withLore(findTarot('Major Arcana', 'XIX')),
      },
    ];

    const counts = {
      uniqueFaces:
        standard.length +
        tarija.length +
        mizan.length +
        wonderland.length +
        thousandIslands.length +
        cimarron.length +
        euchre.length +
        adirondack.length +
        providence.length +
        spanish.length +
        tarot.length +
        thoth.length +
        venetia.length +
        benDay.length +
        jokers.length,
      bespokeAces:
        standard.filter((c) => c.shortRank === 'A').length +
        tarija.filter((c) => c.numericValue === 1).length +
        mizan.filter((c) => c.numericValue === 1).length +
        wonderland.filter((c) => c.shortRank === 'A').length +
        thousandIslands.filter((c) => c.shortRank === 'A').length +
        cimarron.filter((c) => c.shortRank === 'A').length +
        euchre.filter((c) => c.shortRank === 'A').length +
        adirondack.filter((c) => c.shortRank === 'A').length +
        providence.filter((c) => c.shortRank === 'A').length +
        spanish.filter((c) => c.numericValue === 1).length +
        tarotAces.length +
        thothAces.length +
        venetiaAces.length +
        benDayAces.length,
      uniqueCourts:
        frenchCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        tarijaCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        mizanCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        wonderlandCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        thousandIslandsCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        cimarronCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        euchreCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        adirondackCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        providenceCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        spanishCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        tarotCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        thothCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        venetiaCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0) +
        benDayCourtsBySuit.reduce((sum, g) => sum + g.items.length, 0),
      majorArcana: majorArcana.length + thothMajors.length + venetiaMajors.length + benDayMajors.length,
      backs: backs.length,
      jokers: jokers.length,
    };

    const itemsByCardId = new Map<string, ExhibitionItem>();
    const cardsById = new Map<string, PlayingCard>();
    const registerCardItems = (list: ExhibitionItem[]) => {
      for (const item of list) {
        if (
          item.kind === 'card' &&
          (item.card.deckType === 'wonderland' || !isInDevelopmentDeck(item.card.deckType)) &&
          !itemsByCardId.has(item.card.id)
        ) {
          itemsByCardId.set(item.card.id, item);
          cardsById.set(item.card.id, item.card);
        }
      }
    };
    registerCardItems(jokers);
    registerCardItems(frenchCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allStandardBySuit.flatMap((g) => g.items));
    registerCardItems(tarijaCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allTarijaBySuit.flatMap((g) => g.items));
    registerCardItems(mizanCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allMizanBySuit.flatMap((g) => g.items));
    registerCardItems(wonderlandCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allWonderlandBySuit.flatMap((g) => g.items));
    registerCardItems(thousandIslandsCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allThousandIslandsBySuit.flatMap((g) => g.items));
    registerCardItems(cimarronCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allCimarronBySuit.flatMap((g) => g.items));
    registerCardItems(euchreCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allEuchreBySuit.flatMap((g) => g.items));
    registerCardItems(adirondackCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allAdirondackBySuit.flatMap((g) => g.items));
    registerCardItems(providenceCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allProvidenceBySuit.flatMap((g) => g.items));
    registerCardItems(spanishCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(allSpanishBySuit.flatMap((g) => g.items));
    registerCardItems(majorArcana);
    registerCardItems(tarotCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(tarotMinorPipsBySuit.flatMap((g) => g.items));
    registerCardItems(thothMajors);
    registerCardItems(thothCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(thothMinorPipsBySuit.flatMap((g) => g.items));
    registerCardItems(venetiaMajors);
    registerCardItems(venetiaCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(venetiaMinorPipsBySuit.flatMap((g) => g.items));
    registerCardItems(benDayMajors);
    registerCardItems(benDayCourtsBySuit.flatMap((g) => g.items));
    registerCardItems(benDayMinorPipsBySuit.flatMap((g) => g.items));

    return {
      backs,
      inDevelopmentTeaserBacks,
      jokers,
      heroFan,
      counts,
      itemsByCardId,
      cardsById,
      standardSpotlight,
      frenchCourtsBySuit,
      allStandardBySuit,
      adirondackSpotlight,
      adirondackCourtsBySuit,
      allAdirondackBySuit,
      providenceSpotlight,
      providenceCourtsBySuit,
      allProvidenceBySuit,
      thousandIslandsSpotlight,
      thousandIslandsCourtsBySuit,
      allThousandIslandsBySuit,
      cimarronSpotlight,
      cimarronCourtsBySuit,
      allCimarronBySuit,
      tarijaSpotlight,
      tarijaCourtsBySuit,
      allTarijaBySuit,
      mizanSpotlight,
      mizanCourtsBySuit,
      allMizanBySuit,
      laTigraSpotlight,
      laTigraCourtsBySuit,
      allLaTigraBySuit,
      wonderlandSpotlight,
      wonderlandCourtsBySuit,
      allWonderlandBySuit,
      euchreSpotlight,
      euchreCourtsBySuit,
      allEuchreBySuit,
      spanishSpotlight,
      spanishCourtsBySuit,
      allSpanishBySuit,
      tarotBack,
      majorArcana,
      tarotCourtsBySuit,
      tarotAces,
      tarotMinorPipsBySuit,
      thothBack,
      thothMajors,
      thothCourtsBySuit,
      thothAces,
      thothMinorPipsBySuit,
      venetiaBack,
      venetiaMajors,
      venetiaCourtsBySuit,
      venetiaAces,
      venetiaMinorPipsBySuit,
      benDayBack,
      benDayMajors,
      benDayCourtsBySuit,
      benDayAces,
      benDayMinorPipsBySuit,
    };
  }, []);

  // Full canonical plate sequences per deck (back -> highlights -> courts -> all pips -> jokers)
  const deckSequences = useMemo<Partial<Record<DeckType, ExhibitionItem[]>>>(() => {
    const jokersFor = (dt: DeckType) =>
      archive.jokers.filter((j) => j.kind === 'card' && j.card.deckType === dt);

    return {
      standard: buildGalleryDeckSequence({
        spotlight: archive.standardSpotlight,
        courts: archive.frenchCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allStandardBySuit.flatMap((g) => g.items),
        jokers: jokersFor('standard'),
      }),
      adirondack: buildGalleryDeckSequence({
        spotlight: archive.adirondackSpotlight,
        courts: archive.adirondackCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allAdirondackBySuit.flatMap((g) => g.items),
        jokers: jokersFor('adirondack'),
      }),
      providence: buildGalleryDeckSequence({
        spotlight: archive.providenceSpotlight,
        courts: archive.providenceCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allProvidenceBySuit.flatMap((g) => g.items),
        jokers: jokersFor('providence'),
      }),
      'thousand-islands': buildGalleryDeckSequence({
        spotlight: archive.thousandIslandsSpotlight,
        courts: archive.thousandIslandsCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allThousandIslandsBySuit.flatMap((g) => g.items),
        jokers: jokersFor('thousand-islands'),
      }),
      cimarron: buildGalleryDeckSequence({
        spotlight: archive.cimarronSpotlight,
        courts: archive.cimarronCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allCimarronBySuit.flatMap((g) => g.items),
        jokers: jokersFor('cimarron'),
      }),
      tarija: buildGalleryDeckSequence({
        spotlight: archive.tarijaSpotlight,
        courts: archive.tarijaCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allTarijaBySuit.flatMap((g) => g.items),
        jokers: jokersFor('tarija'),
      }),
      mizan: buildGalleryDeckSequence({
        spotlight: archive.mizanSpotlight,
        courts: archive.mizanCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allMizanBySuit.flatMap((g) => g.items),
        jokers: jokersFor('mizan'),
      }),
      'la-tigra': buildGalleryDeckSequence({
        spotlight: archive.laTigraSpotlight,
        courts: archive.laTigraCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allLaTigraBySuit.flatMap((g) => g.items),
        jokers: jokersFor('la-tigra'),
      }),
      wonderland: buildGalleryDeckSequence({
        spotlight: archive.wonderlandSpotlight,
        courts: archive.wonderlandCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allWonderlandBySuit.flatMap((g) => g.items),
        jokers: jokersFor('wonderland'),
      }),
      euchre: buildGalleryDeckSequence({
        spotlight: archive.euchreSpotlight,
        courts: archive.euchreCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allEuchreBySuit.flatMap((g) => g.items),
        jokers: jokersFor('euchre'),
      }),
      spanish: buildGalleryDeckSequence({
        spotlight: archive.spanishSpotlight,
        courts: archive.spanishCourtsBySuit.flatMap((g) => g.items),
        allCards: archive.allSpanishBySuit.flatMap((g) => g.items),
        jokers: jokersFor('spanish'),
      }),
      tarot: buildTarotGalleryDeckSequence({
        back: archive.tarotBack,
        majors: archive.majorArcana,
        courts: archive.tarotCourtsBySuit.flatMap((g) => g.items),
        aces: archive.tarotAces,
        minors: archive.tarotMinorPipsBySuit.flatMap((g) => g.items),
        jokers: jokersFor('tarot'),
      }),
      thoth: buildTarotGalleryDeckSequence({
        back: archive.thothBack,
        majors: archive.thothMajors,
        courts: archive.thothCourtsBySuit.flatMap((g) => g.items),
        aces: archive.thothAces,
        minors: archive.thothMinorPipsBySuit.flatMap((g) => g.items),
        jokers: jokersFor('thoth'),
      }),
      venetia: buildTarotGalleryDeckSequence({
        back: archive.venetiaBack,
        majors: archive.venetiaMajors,
        courts: archive.venetiaCourtsBySuit.flatMap((g) => g.items),
        aces: archive.venetiaAces,
        minors: archive.venetiaMinorPipsBySuit.flatMap((g) => g.items),
        jokers: jokersFor('venetia'),
      }),
      'ben-day': buildTarotGalleryDeckSequence({
        back: archive.benDayBack,
        majors: archive.benDayMajors,
        courts: archive.benDayCourtsBySuit.flatMap((g) => g.items),
        aces: archive.benDayAces,
        minors: archive.benDayMinorPipsBySuit.flatMap((g) => g.items),
        jokers: jokersFor('ben-day'),
      }),
    };
  }, [archive]);

  // Flat sequence for Inspector Previous / Next stepping across every plate in the active wing/deck
  const defaultSequence = useMemo<ExhibitionItem[]>(() => {
    if (activeWing === 'backs') {
      return dedupeExhibitionItems([...archive.backs, ...archive.jokers]);
    }
    if (activeWing === 'playing') {
      return deckSequences[activePlayingDeck] ?? [];
    }
    if (activeWing === 'tarot') {
      return deckSequences[activeTarotDeck] ?? [];
    }
    return dedupeExhibitionItems([
      ...archive.heroFan,
      ...archive.backs,
      ...archive.jokers,
      ...archive.standardSpotlight,
      ...archive.wonderlandSpotlight,
      ...archive.thousandIslandsSpotlight,
      ...archive.cimarronSpotlight,
      ...archive.euchreSpotlight,
      ...archive.providenceSpotlight,
      ...archive.spanishSpotlight,
      ...archive.majorArcana,
      ...archive.thothMajors,
      ...archive.venetiaMajors,
      ...archive.benDayMajors,
    ]);
  }, [activeWing, activePlayingDeck, activeTarotDeck, archive, deckSequences]);

  const sequence = customSequence ?? defaultSequence;

  const activeIndex = useMemo(() => {
    if (!activeItem) return -1;
    const exact = sequence.findIndex((i) => i.id === activeItem.id);
    if (exact !== -1) return exact;
    return sequence.findIndex(
      (i) =>
        i.kind === 'card' &&
        activeItem.kind === 'card' &&
        i.card.id === activeItem.card.id
    );
  }, [activeItem, sequence]);

  // Smart background prefetching: prioritize actively inspected card immediately,
  // then defer card back & adjacent sequence neighbors (respecting Save-Data).
  useEffect(() => {
    if (!activeItem || !shouldAllowBackgroundPrefetch()) return;

    prefetchExhibitionItemFullRes(activeItem, {
      includeBack: false,
      priority: 'high',
    });

    const neighborTimer = window.setTimeout(() => {
      if (!shouldAllowBackgroundPrefetch()) return;
      // Warm active item's card back for smooth flip inspection
      prefetchExhibitionItemFullRes(activeItem, {
        includeBack: true,
        priority: 'low',
      });
      if (activeIndex >= 0 && sequence.length > 1) {
        const nextIndex = (activeIndex + 1) % sequence.length;
        const prevIndex = (activeIndex - 1 + sequence.length) % sequence.length;
        if (sequence[nextIndex] && sequence[nextIndex].id !== activeItem.id) {
          prefetchExhibitionItemFullRes(sequence[nextIndex], {
            includeBack: false,
            priority: 'low',
          });
        }
        if (
          sequence[prevIndex] &&
          sequence[prevIndex].id !== activeItem.id &&
          prevIndex !== nextIndex
        ) {
          prefetchExhibitionItemFullRes(sequence[prevIndex], {
            includeBack: false,
            priority: 'low',
          });
        }
      }
    }, GALLERY_NEIGHBOR_PREFETCH_DELAY_MS);

    return () => {
      window.clearTimeout(neighborTimer);
    };
  }, [activeItem, activeIndex, sequence]);

  const [expandedTieId, setExpandedTieId] = useState<string | null>(null);
  const [dailyModalOpen, setDailyModalOpen] = useState(false);
  const [activeWalkId, setActiveWalkId] = useState<string>(EXHIBITION_WALKS[0].id);

  const dailyBroadside = useMemo(
    () => generateDailyBroadside(archive.cardsById),
    [archive.cardsById]
  );
  const activeWalk = useMemo(
    () => EXHIBITION_WALKS.find((w) => w.id === activeWalkId) ?? EXHIBITION_WALKS[0],
    [activeWalkId]
  );

  // Miniature specimen previews for the Atrium Wing Directory plaques
  const wingDirectoryPreviews = useMemo(() => {
    const pickCard = (id: string) => archive.itemsByCardId.get(id);
    const pickBack = (backId: CardBackId) =>
      archive.backs.find((b) => b.kind === 'back' && b.backId === backId);

    return {
      backs: [
        pickBack('azulejo'),
        pickBack('observatory'),
        pickBack('marbled'),
      ].filter((x): x is ExhibitionItem => Boolean(x)),
      playing: [
        pickCard('std-spades-a'),
        pickCard('euc-spades-a'),
        pickCard('esp-oros-1'),
      ].filter((x): x is ExhibitionItem => Boolean(x)),
      tarot: [
        pickCard('tarot-major-17'),
        pickCard('thoth-major-19'),
        pickCard('bauta-major-2'),
        pickCard('bnd-major-0'),
      ].filter((x): x is ExhibitionItem => Boolean(x)),
      curations: [
        pickCard('euc-hearts-q'),
        pickCard('joker-standard-1'),
        pickCard('thoth-major-0'),
      ].filter((x): x is ExhibitionItem => Boolean(x)),
    };
  }, [archive]);

  const scrollGalleryTop = useCallback((instant = false) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: instant || prefersReduced ? 'auto' : 'smooth' });
  }, []);

  const enterWing = useCallback(
    (
      wing: GalleryWingId,
      options?: {
        playingDeck?: PlayingDeckRoomId;
        tarotDeck?: TarotDeckRoomId;
        curationRoom?: CurationRoomId;
        skipScroll?: boolean;
      }
    ) => {
      setActiveWing(wing);
      if (options?.playingDeck) setActivePlayingDeck(options.playingDeck);
      if (options?.tarotDeck) setActiveTarotDeck(options.tarotDeck);
      if (options?.curationRoom) setActiveCurationRoom(options.curationRoom);

      const wingMeta = GALLERY_WINGS.find((w) => w.id === wing);
      const roomNote =
        wing === 'playing'
          ? PLAYING_DECK_ROOMS.find((r) => r.id === (options?.playingDeck ?? activePlayingDeck))?.title
          : wing === 'tarot'
          ? TAROT_DECK_ROOMS.find((r) => r.id === (options?.tarotDeck ?? activeTarotDeck))?.title
          : wing === 'curations'
          ? CURATION_ROOMS.find((r) => r.id === (options?.curationRoom ?? activeCurationRoom))?.title
          : undefined;
      setWingStatusAnnouncement(
        roomNote ? `${wingMeta?.fullTitle ?? wing} · ${roomNote}` : wingMeta?.fullTitle ?? wing
      );
      if (!options?.skipScroll) {
        scrollGalleryTop(true);
      }
    },
    [activePlayingDeck, activeTarotDeck, activeCurationRoom, scrollGalleryTop]
  );

  const closeLightbox = useCallback(() => {
    setActiveItem(null);
    setLightboxFlipped(false);
    setLightboxRotated180(false);
    setExpandedTieId(null);
  }, []);

  const openInspect = useCallback((item: ExhibitionItem, list?: ExhibitionItem[]) => {
    setLightboxFlipped(false);
    setLightboxRotated180(false);
    setExpandedTieId(null);
    setCustomSequence(list ?? null);
    setActiveItem(item);
  }, []);

  const openInspectDeckInGallery = useCallback(
    (deckType: DeckType, preferredLead?: ExhibitionItem) => {
      const baseSeq = deckSequences[deckType] ?? [];
      const seq = preferredLead
        ? dedupeExhibitionItems([preferredLead, ...baseSeq])
        : baseSeq;
      const leadItem = preferredLead ?? seq[0];
      if (!leadItem) return;
      openInspect(leadItem, seq.length > 0 ? seq : undefined);
    },
    [deckSequences, openInspect]
  );

  const openInspectByCardId = useCallback(
    (cardId: string) => {
      const target = archive.itemsByCardId.get(cardId);
      if (!target) return;
      setLightboxFlipped(false);
      setLightboxRotated180(false);
      setExpandedTieId(null);
      const targetDeckSeq =
        target.kind === 'card' ? deckSequences[target.card.deckType] : undefined;
      const inCurrentCustom = customSequence?.some((i) => i.id === target.id) ?? false;
      const inDefault = defaultSequence.some((i) => i.id === target.id);
      if (!inCurrentCustom) {
        setCustomSequence(inDefault ? null : targetDeckSeq ?? null);
      }
      setActiveItem(target);
    },
    [archive.itemsByCardId, customSequence, deckSequences, defaultSequence]
  );

  const stepLightbox = useCallback(
    (delta: number) => {
      if (sequence.length === 0) return;
      const baseIdx = activeIndex === -1 ? 0 : activeIndex;
      const nextIdx = (baseIdx + delta + sequence.length) % sequence.length;
      setLightboxFlipped(false);
      setLightboxRotated180(false);
      setExpandedTieId(null);
      setActiveItem(sequence[nextIdx]);
    },
    [activeIndex, sequence]
  );

  const headerRef = useRef<HTMLElement | null>(null);

  // Reading progress bar (compositor-only scaleX) scoped to the active museum wing
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, window.scrollY / docHeight));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeWing, activePlayingDeck, activeTarotDeck, activeCurationRoom]);

  useSwipeDownToClose({
    isOpen: Boolean(activeItem),
    dialogRef,
    scrollContainerRef: lightboxScrollRef,
    backdropRef: lightboxBackdropRef,
    zoomRef: lightboxZoomRef,
    reducedMotion: prefersReducedMotion,
    onClose: closeLightbox,
  });

  // Lightbox keyboard navigation & focus management (zoom +/-/0 shortcuts handled by LoupePanZoomStage)
  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (
        (e.key === ' ' || e.key === 'f' || e.key === 'F') &&
        activeItem.kind === 'card' &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        setLightboxFlipped((f) => !f);
      } else if (
        (e.key === 'r' || e.key === 'R') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        setLightboxRotated180((r) => !r);
      }
    };

    const syncViewport = () => {
      setLightboxViewport((prev) =>
        prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { width: window.innerWidth, height: window.innerHeight }
      );
    };
    syncViewport();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, [activeItem, closeLightbox, stepLightbox]);

  const scrollToDailyBroadside = useCallback((instant = false) => {
    const performScroll = () => {
      const el = document.getElementById('daily-broadside');
      if (!el) return;
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 64;
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight - 20);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: targetY,
        behavior: instant || prefersReduced ? 'auto' : 'smooth',
      });
    };

    if (activeWing !== 'lobby') {
      setActiveWing('lobby');
      window.requestAnimationFrame(() => window.requestAnimationFrame(performScroll));
    } else {
      performScroll();
    }
  }, [activeWing]);

  useEffect(() => {
    if (!focusBroadsideSignal) return;
    setActiveWing('lobby');
    const rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById('daily-broadside');
        if (!el) return;
        const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 64;
        const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight - 20);
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: targetY, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [focusBroadsideSignal]);

  const curationsNavRef = useRef<HTMLDivElement>(null);
  const walksNavRef = useRef<HTMLDivElement>(null);

  const activeWingIdx = GALLERY_WINGS.findIndex((w) => w.id === activeWing);
  const prevWing = activeWingIdx > 0 ? GALLERY_WINGS[activeWingIdx - 1] : null;
  const nextWing =
    activeWingIdx >= 0 && activeWingIdx < GALLERY_WINGS.length - 1
      ? GALLERY_WINGS[activeWingIdx + 1]
      : null;

  useLineEndSeparatorVisibility(curationsNavRef, `${activeWing}-${activeCurationRoom}`);
  useLineEndSeparatorVisibility(walksNavRef, `${activeWing}-${activeCurationRoom}-${activeWalkId}`);

  return (
    <GalleryInspectDeckContext.Provider value={openInspectDeckInGallery}>
    <GalleryPlayContext.Provider value={onPlayDeck}>
    <div
      data-testid="artwork-gallery"
      className="relative min-h-screen bg-[#0D0B09] text-[#F5EFE2]"
    >
      {/* Polite screen-reader / refreshable Braille wing announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {wingStatusAnnouncement}
      </div>

      {/* Subtle warm gallery lamp ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 50% at 50% 0%, rgba(122,88,42,0.16) 0%, rgba(28,22,16,0.12) 45%, rgba(10,9,7,0.92) 100%)',
        }}
      />

      {/* Sticky 3-zone Editorial Header */}
      <header ref={headerRef} className="rr-top-header sticky top-0 z-40 border-b border-[#C89B54]/22 bg-[#0E0C09]/92 backdrop-blur-md transition-[padding-top] duration-200 ease-out">
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] w-full origin-left bg-[#D4AB60]"
          style={{ transform: 'scaleX(0)' }}
        />
        <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 xl:px-8">
          <button
            type="button"
            onClick={onReturnToFoyer ?? onBackToTable}
            className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
            aria-label={onReturnToFoyer ? 'Riffleroller — return to foyer' : 'Riffleroller — back to table'}
          >
            <RifflerollerWordmark variant="gallery" />
          </button>

          <nav
            aria-label="Museum wings"
            className="hidden md:flex items-center gap-3 lg:gap-3.5"
          >
            {GALLERY_WINGS.map((wing, idx) => {
              const isCurrent = activeWing === wing.id;
              return (
                <React.Fragment key={wing.id}>
                  {idx > 0 && <BrassLozengeSeparator />}
                  <button
                    type="button"
                    onClick={() => enterWing(wing.id)}
                    aria-current={isCurrent ? 'page' : undefined}
                    data-active={isCurrent ? 'true' : 'false'}
                    className="rr-nav-link"
                  >
                    {wing.id !== 'lobby' && (
                      <span className="mr-1.5 font-mono text-[10px] opacity-60">{wing.numeral}</span>
                    )}
                    {wing.label}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onBackToTable}
            data-testid="back-to-table-btn"
            className="rr-btn-secondary min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm shrink-0"
          >
            <ArrowLeft className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
            <span>Back to Table</span>
          </button>
        </div>

        {/* Compact single-row museum wing strip on narrow mobile viewports */}
        <nav
          aria-label="Museum wings mobile"
          className="scrollbar-none flex md:hidden items-center justify-between gap-1.5 overflow-x-auto border-t border-[#C89B54]/14 px-4 py-1.5"
        >
          {GALLERY_WINGS.map((wing, idx) => {
            const isCurrent = activeWing === wing.id;
            return (
              <React.Fragment key={wing.id}>
                {idx > 0 && <BrassLozengeSeparator size={4} />}
                <button
                  type="button"
                  onClick={() => enterWing(wing.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  data-active={isCurrent ? 'true' : 'false'}
                  className="rr-nav-link !min-h-[30px] !text-[10px] !tracking-[0.12em] shrink-0"
                >
                  {wing.shortLabel}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-[1560px] px-4 pb-24 sm:px-6 xl:px-8">
        {/* WING 00: GALLERY ATRIUM (Overview, Wing Directory & Today's Broadside) */}
        {activeWing === 'lobby' && (
          <>
            {/* Hero Frontispiece */}
            <section className="pt-12 pb-12 sm:pt-16 sm:pb-16 text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#CFA962] uppercase">
            Riffleroller™ Exhibition Catalogue
          </p>
          <h1 className="mt-3 font-display optical-align text-4xl sm:text-6xl font-semibold text-[#FAF5E8]">
            The Woodblock Gallery
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#C9C0B0]">
            Every playing card back, custom-cut court portrait, engraved minor pip, and celestial watermark pressed for the parlor table. Select any plate to magnify, flip front to back, and step through the collection.
          </p>
          <blockquote className="mx-auto mt-4 max-w-xl font-display italic text-[13.5px] leading-relaxed text-[#D8BC84]/90">
            “{ARCHIVE_EPIGRAPH}”
          </blockquote>
          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[11px] tracking-[0.06em] text-[#B9B0A0] tabular-nums">
            <span className="whitespace-nowrap">
              {COLLECTION_STATS.playableDecks} playable decks ({COLLECTION_STATS.playingDecks} playing · {COLLECTION_STATS.tarotDecks} Tarot)
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {COLLECTION_STATS.uniqueFaces} card faces ({COLLECTION_STATS.bespokeFrontPlates} woodblock fronts + {COLLECTION_STATS.minorPipFaces} pips)
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {COLLECTION_STATS.bespokeAces} Aces · {COLLECTION_STATS.uniqueCourts} courts · {COLLECTION_STATS.majorArcana} Majors · {COLLECTION_STATS.jokers} Jokers
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {COLLECTION_STATS.releasedBacks} backs (+ {COLLECTION_STATS.previewBacks} preview)
            </span>
          </p>

          {/* Fanned Hero Centerpiece */}
          <ImageLoadingContext.Provider value="eager">
            <ImageFetchPriorityContext.Provider value="high">
              <ImageDecodingContext.Provider value="sync">
                <div className="mt-6 sm:mt-11 flex items-center justify-center overflow-x-clip px-2">
                  <div className="flex items-end justify-center -space-x-10 sm:-space-x-4 py-6 scale-[0.78] sm:scale-100 origin-center">
                    {archive.heroFan.map((item, idx) => {
                      const angles = [-14, -7, 0, 7, 14];
                      const lifts = [22, 8, -10, 8, 22];
                      const zOrder = [10, 20, 30, 20, 10];
                      const title =
                          item.kind === 'card' && item.card.deckType === 'euchre'
                          ? `${item.card.name} (Victorian)`
                          : item.kind === 'card'
                          ? item.card.name
                          : item.title;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openInspect(item)}
                          aria-label={`Inspect featured plate: ${title}`}
                          style={{
                            transform: `translateY(${lifts[idx]}px) rotate(${angles[idx]}deg)`,
                            zIndex: zOrder[idx],
                          }}
                          className={`group relative rounded-[12px] shadow-[0_24px_50px_rgba(0,0,0,0.72)] transition-transform duration-200 hover:-translate-y-4 hover:z-40 focus-visible:z-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] ${
                            idx === 0 || idx === 4 ? 'hidden sm:block' : ''
                          }`}
                        >
                          <ScaledCardPlate item={item} scale={idx === 2 ? 1.14 : 1.0} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </ImageDecodingContext.Provider>
            </ImageFetchPriorityContext.Provider>
          </ImageLoadingContext.Provider>
        </section>

            {/* Museum Wing Directory — Four Curated Architectural Wings */}
            <section
              aria-labelledby="museum-directory-heading"
              data-testid="museum-wing-directory"
              className="pb-16 sm:pb-20"
            >
              <div className="mb-8 flex flex-col items-start justify-between gap-2 border-b border-[#C89B54]/22 pb-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#CFA962]">
                    Museum Directory
                  </p>
                  <h2
                    id="museum-directory-heading"
                    className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FAF5E8]"
                  >
                    Four Curated Wings
                  </h2>
                </div>
                <p className="max-w-md text-xs sm:text-[13px] leading-relaxed text-[#B9B0A0]">
                  Enter any wing to browse its full-scale plates without loading the entire archive at once.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
                {/* Wing I: Card Backs & Parlor Jokers */}
                <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B54]/26 bg-[linear-gradient(155deg,rgba(28,22,15,0.92)_0%,rgba(16,13,10,0.96)_100%)] p-6 sm:p-7 shadow-[0_18px_42px_rgba(0,0,0,0.46)] transition-colors duration-200 hover:border-[#D4AB60]/52">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
                        Wing I · Press &amp; Reverse Plates
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#FAF5E8]">
                        Card Backs &amp; Parlor Jokers
                      </h3>
                      <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#C4BAA8]">
                        {COLLECTION_STATS.houseDecks} classic House Editions, {COLLECTION_STATS.alternateBackPlates} Alternate Plates, {COLLECTION_STATS.releasedSignatureDecks} released Signature Editions, and deck-specific Jokers.
                      </p>
                      <p className="font-mono text-[11px] tracking-[0.04em] text-[#9E9484] tabular-nums">
                        {COLLECTION_STATS.releasedBacks} card backs · {COLLECTION_STATS.jokers} Jokers · {COLLECTION_STATS.previewBacks} preview backs
                      </p>
                    </div>
                    <ImageLoadingContext.Provider value="lazy">
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-end justify-center -space-x-6 py-2 sm:pr-2"
                      >
                        {wingDirectoryPreviews.backs.map((item, idx) => (
                          <div
                            key={item.id}
                            style={{
                              transform: `translateY(${idx === 1 ? -6 : 4}px) rotate(${idx === 0 ? -9 : idx === 2 ? 9 : 0}deg)`,
                              zIndex: idx === 1 ? 20 : 10,
                            }}
                            className="rounded-[8px] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1"
                          >
                            <ScaledCardPlate item={item} scale={0.44} />
                          </div>
                        ))}
                      </div>
                    </ImageLoadingContext.Provider>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/14 pt-4">
                    <span className="font-mono text-[10.5px] text-[#9E9484]">
                      Emerald Filigree · Azulejo Tilework · Brass Sextant
                    </span>
                    <button
                      type="button"
                      onClick={() => enterWing('backs')}
                      data-testid="enter-wing-backs"
                      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#E6C580] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                    >
                      <span>Enter Wing I</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>

                {/* Wing II: Playing Card Editions */}
                <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B54]/26 bg-[linear-gradient(155deg,rgba(28,22,15,0.92)_0%,rgba(16,13,10,0.96)_100%)] p-6 sm:p-7 shadow-[0_18px_42px_rgba(0,0,0,0.46)] transition-colors duration-200 hover:border-[#D4AB60]/52">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
                        Wing II · Standard, Regional &amp; Heritage
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#FAF5E8]">
                        Playing Card Editions
                      </h3>
                      <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#C4BAA8]">
                        {COLLECTION_STATS.playingDecks} distinct parlor, storybook, and heritage editions—each housed in its own focused viewing room with courts, Aces, and full-deck plates.
                      </p>
                      <p className="font-mono text-[11px] tracking-[0.04em] text-[#9E9484] tabular-nums">
                        {COLLECTION_STATS.playingDecks} editions · {COLLECTION_STATS.playingDeckCardFaces} deck faces · {COLLECTION_STATS.playingCourts} courts
                      </p>
                    </div>
                    <ImageLoadingContext.Provider value="lazy">
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-end justify-center -space-x-6 py-2 sm:pr-2"
                      >
                        {wingDirectoryPreviews.playing.map((item, idx) => (
                          <div
                            key={item.id}
                            style={{
                              transform: `translateY(${idx === 1 ? -6 : 4}px) rotate(${idx === 0 ? -9 : idx === 2 ? 9 : 0}deg)`,
                              zIndex: idx === 1 ? 20 : 10,
                            }}
                            className="rounded-[8px] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1"
                          >
                            <ScaledCardPlate item={item} scale={0.44} />
                          </div>
                        ))}
                      </div>
                    </ImageLoadingContext.Provider>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/14 pt-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {PLAYING_DECK_ROOMS.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => enterWing('playing', { playingDeck: room.id })}
                          className="font-mono text-[10.5px] text-[#B9B0A0] underline-offset-4 transition-colors hover:text-[#F0D18D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                        >
                          {room.title}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => enterWing('playing')}
                      data-testid="enter-wing-playing"
                      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#E6C580] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                    >
                      <span>Enter Wing II</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>

                {/* Wing III: Tarot Hall */}
                <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B54]/26 bg-[linear-gradient(155deg,rgba(28,22,15,0.92)_0%,rgba(16,13,10,0.96)_100%)] p-6 sm:p-7 shadow-[0_18px_42px_rgba(0,0,0,0.46)] transition-colors duration-200 hover:border-[#D4AB60]/52">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
                        Wing III · Major &amp; Minor Arcana
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#FAF5E8]">
                        Tarot Hall
                      </h3>
                      <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#C4BAA8]">
                        {COLLECTION_STATS.tarotDecks} complete 78-card tarot editions—{getDeckDefinition('tarot').label} (Arcadian), {getDeckDefinition('thoth').label} (Meridian), {getDeckDefinition('venetia').label} (15th-Century Venetian Tarocchi), and {getDeckDefinition('ben-day').label} (Heroes &amp; Halftone)—with {COLLECTION_STATS.tarotMajors} Major Arcana plates and {COLLECTION_STATS.tarotCourts} bespoke courts.
                      </p>
                      <p className="font-mono text-[11px] tracking-[0.04em] text-[#9E9484] tabular-nums">
                        {COLLECTION_STATS.tarotDecks} editions · {COLLECTION_STATS.tarotDeckCardFaces} deck faces · {COLLECTION_STATS.tarotMajors} Major Arcana
                      </p>
                    </div>
                    <ImageLoadingContext.Provider value="lazy">
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-end justify-center -space-x-6 py-2 sm:pr-2"
                      >
                        {wingDirectoryPreviews.tarot.map((item, idx) => (
                          <div
                            key={item.id}
                            style={{
                              transform: `translateY(${idx === 1 ? -6 : 4}px) rotate(${idx === 0 ? -9 : idx === 2 ? 9 : 0}deg)`,
                              zIndex: idx === 1 ? 20 : 10,
                            }}
                            className="rounded-[8px] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1"
                          >
                            <ScaledCardPlate item={item} scale={0.44} />
                          </div>
                        ))}
                      </div>
                    </ImageLoadingContext.Provider>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/14 pt-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {TAROT_DECK_ROOMS.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => enterWing('tarot', { tarotDeck: room.id })}
                          className="font-mono text-[10.5px] text-[#B9B0A0] underline-offset-4 transition-colors hover:text-[#F0D18D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                        >
                          {room.title} · {room.subtitle}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => enterWing('tarot')}
                      data-testid="enter-wing-tarot"
                      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#E6C580] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                    >
                      <span>Enter Wing III</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>

                {/* Wing IV: Curations & Ledger */}
                <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B54]/26 bg-[linear-gradient(155deg,rgba(28,22,15,0.92)_0%,rgba(16,13,10,0.96)_100%)] p-6 sm:p-7 shadow-[0_18px_42px_rgba(0,0,0,0.46)] transition-colors duration-200 hover:border-[#D4AB60]/52">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
                        Wing IV · Cross-Edition Studies
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#FAF5E8]">
                        Curations &amp; Ledger
                      </h3>
                      <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#C4BAA8]">
                        Follow {COLLECTION_STATS.walksCount} cross-edition Curator’s Walks, trace {COLLECTION_STATS.relationshipsCount} parlor ties and {COLLECTION_STATS.markedHandsCount} Marked Hands, or study every suit glyph up close.
                      </p>
                      <p className="font-mono text-[11px] tracking-[0.04em] text-[#9E9484] tabular-nums">
                        {COLLECTION_STATS.walksCount} walks · {COLLECTION_STATS.relationshipsCount} parlor ties · {EMBLEM_SPECIMENS.length} macro glyphs
                      </p>
                    </div>
                    <ImageLoadingContext.Provider value="lazy">
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-end justify-center -space-x-6 py-2 sm:pr-2"
                      >
                        {wingDirectoryPreviews.curations.map((item, idx) => (
                          <div
                            key={item.id}
                            style={{
                              transform: `translateY(${idx === 1 ? -6 : 4}px) rotate(${idx === 0 ? -9 : idx === 2 ? 9 : 0}deg)`,
                              zIndex: idx === 1 ? 20 : 10,
                            }}
                            className="rounded-[8px] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1"
                          >
                            <ScaledCardPlate item={item} scale={0.44} />
                          </div>
                        ))}
                      </div>
                    </ImageLoadingContext.Provider>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/14 pt-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {CURATION_ROOMS.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => enterWing('curations', { curationRoom: room.id })}
                          className="font-mono text-[10.5px] text-[#B9B0A0] underline-offset-4 transition-colors hover:text-[#F0D18D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                        >
                          {room.title}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => enterWing('curations')}
                      data-testid="enter-wing-curations"
                      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#E6C580] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                    >
                      <span>Enter Wing IV</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>
            </section>

            {/* Teaser Showcase — Decks in Development (Reverse Plates Only) */}
            <section
              id="decks-in-development-teaser"
              data-testid="decks-in-development-teaser"
              className="pb-14"
            >
              <div className="rounded-2xl border border-[#C89B54]/24 bg-[linear-gradient(155deg,rgba(26,20,14,0.92)_0%,rgba(14,11,9,0.96)_100%)] p-6 sm:p-8 shadow-[0_18px_42px_rgba(0,0,0,0.46)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#C89B54]/14 pb-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
                      In the Pressroom · Reverse Plates Only
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FAF5E8]">
                      Decks in Development
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-xs sm:text-[13.5px] leading-relaxed text-[#C4BAA8]">
                      Early card-back proofs for upcoming editions currently on the bench—now selectable at any parlor table paired with your active deck or game faces while custom court and pip plates are finalized.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => enterWing('backs')}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-auto font-mono text-[11px] uppercase tracking-[0.12em] text-[#E6C580] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
                  >
                    <span>See All Backs in Wing I</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
                  {archive.inDevelopmentTeaserBacks.map((item, idx) => (
                    <GalleryCardTile
                      key={item.id}
                      item={item}
                      onInspect={(it) => openInspect(it, archive.inDevelopmentTeaserBacks)}
                      plateNumber={`DEV · ${String(idx + 1).padStart(2, '0')}`}
                      title={item.kind === 'back' ? item.title : ''}
                      subtitle={
                        item.kind === 'back' ? (
                          <DeckFullLabel
                            deck={item.deckType}
                            tier={CARD_BACKS[item.backId]?.tier}
                            nameClassName="font-display font-medium text-[#EFE6D2]"
                          />
                        ) : (
                          ''
                        )
                      }
                      inspectLabel={
                        item.kind === 'back'
                          ? `Inspect ${item.title} teaser card back (${getDeckDefinition(item.deckType).ariaLabel})`
                          : undefined
                      }
                      compact
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Today's Broadside — Date-seeded frontispiece drawing */}
            <section id="daily-broadside" className="pb-16" data-testid="daily-broadside-section">
          <div className="relative mx-auto max-w-[1200px] rounded-2xl border border-[#C89B54]/40 bg-[#F4EEE0] px-5 py-6 sm:px-8 sm:py-7 lg:px-10 lg:py-8 text-[#1E1711] shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_0_46px_rgba(120,88,36,0.12)]">
            <AlmanacWatermark variant="banner" dateKey={dailyBroadside.vignette.dateKey} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[8px] rounded-[11px] border border-[#8A682D]/30"
            />
            <div className="relative grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5 flex items-center justify-center -space-x-7 sm:-space-x-5 lg:-space-x-6 py-2">
                {dailyBroadside.cards.map((card, idx) => {
                  const rot = idx === 0 ? -7 : idx === 1 ? 0 : 7;
                  const lift = idx === 1 ? -6 : 6;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => openInspectByCardId(card.id)}
                      aria-label={`Inspect ${card.name}`}
                      style={{ transform: `translateY(${lift}px) rotate(${rot}deg)` }}
                      className="group relative rounded-[10px] shadow-[0_14px_30px_rgba(24,16,8,0.34)] transition-transform duration-200 hover:-translate-y-2 hover:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A682D]"
                    >
                      <ScaledCardPlate
                        item={{
                          kind: 'card',
                          id: `daily-${card.id}`,
                          card,
                          sectionLabel: "Today's Broadside",
                          caption: card.name,
                        }}
                        scale={idx === 1 ? 0.80 : 0.72}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-3 text-center lg:text-left">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A5B24]">
                    <span>Today’s Broadside</span>
                    <span aria-hidden="true">·</span>
                    <span>{dailyBroadside.vignette.serial}</span>
                  </div>
                  <p
                    data-testid="daily-almanac-dateline"
                    className="flex flex-wrap xl:flex-nowrap items-center justify-center lg:justify-start gap-x-1.5 gap-y-0.5 font-mono text-[10px] xl:text-[10.5px] tracking-[0.02em] text-[#6A5026]"
                  >
                    <AlmanacDatesDisplay
                      dates={dailyBroadside.almanacDates}
                      parenClassName="opacity-75 tracking-normal"
                    />
                  </p>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A130D]">
                  {dailyBroadside.vignette.title}
                </h2>
                <p className="text-xs text-[#5B4936]">
                  {dailyBroadside.vignette.subtitle} · {dailyBroadside.vignette.tone.label} Register
                </p>
                <p className="font-display italic text-[15px] leading-relaxed text-[#2B2219]">
                  “{dailyBroadside.vignette.coda}”
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    data-testid="open-daily-broadside-btn"
                    onClick={() => setDailyModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1A130D] px-4 py-2 text-xs font-medium text-[#F4D99B] hover:bg-[#2A1F15] transition-colors"
                  >
                    <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Full Proof</span>
                  </button>
                  <RRMonogramMark
                    variant="wax-seal"
                    surface="paper"
                    className="h-11 w-11 shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
            </section>

            {/* Closing Printer's Colophon in the Atrium */}
            <figure
              aria-label="An Artisan’s Parlor manifesto"
              data-testid="gallery-colophon"
              className="mx-auto mt-6 max-w-xl pt-4 text-center sm:mt-10"
            >
              <div className="mx-auto flex max-w-xs items-center justify-center gap-4">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B54]/45"
                />
                <RRVectorMonogram tone="foil" className="h-6 w-6 shrink-0 opacity-85" />
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B54]/45"
                />
              </div>

              <figcaption className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#B89352]/85">
                An Artisan’s Parlor
              </figcaption>

              <blockquote className="mt-3.5 space-y-3 font-display text-base leading-relaxed text-[#EFE5D0] sm:text-lg">
                <p className="space-y-0.5 italic text-[#DED2BA]">
                  <span className="block">“The illustrations are heirlooms.</span>
                  <span className="block">The materials are artifacts.</span>
                  <span className="block">The glyphs are language.”</span>
                </p>
                <p className="font-medium tracking-[0.03em] text-[#E6C580]">
                  Equal craftsmanship. Distinct purposes.
                </p>
              </blockquote>

              <div
                aria-hidden="true"
                className="mx-auto mt-6 h-px max-w-[140px] bg-gradient-to-r from-transparent via-[#C89B54]/40 to-transparent"
              />
            </figure>
          </>
        )}

        {/* Active Exhibition Wing Top Bar & Sub-Room Switcher */}
        {activeWing !== 'lobby' && (
          <div className="pt-8 sm:pt-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C89B54]/20 pb-4">
              <button
                type="button"
                onClick={() => enterWing('lobby')}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#CFA962] transition-colors hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gallery Atrium</span>
              </button>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9E9484]">
                {GALLERY_WINGS[activeWingIdx]?.fullTitle}
              </p>
            </div>

            {activeWing === 'playing' && (
              <GalleryGroupedDeckNav
                ariaLabel="Playing card editions"
                groups={PLAYING_DECK_GROUPS}
                activeId={activePlayingDeck}
                testIdPrefix="playing-room"
                onSelect={(id) => enterWing('playing', { playingDeck: id, skipScroll: true })}
              />
            )}

            {activeWing === 'tarot' && (
              <GalleryGroupedDeckNav
                ariaLabel="Tarot editions"
                groups={TAROT_DECK_GROUPS}
                activeId={activeTarotDeck}
                testIdPrefix="tarot-room"
                onSelect={(id) => enterWing('tarot', { tarotDeck: id, skipScroll: true })}
              />
            )}

            {activeWing === 'curations' && (
              <div
                ref={curationsNavRef}
                role="tablist"
                aria-label="Curations rooms"
                className="mt-4 flex flex-wrap items-center gap-x-3 sm:gap-x-3.5 gap-y-2 border-b border-[#FAF5E8]/12 pb-2"
              >
                {CURATION_ROOMS.map((room, idx) => {
                  const selected = activeCurationRoom === room.id;
                  return (
                    <span
                      key={room.id}
                      role="none"
                      data-lozenge-slot="true"
                      className="inline-flex items-center gap-x-3 sm:gap-x-3.5"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`${room.title} (${room.subtitle})`}
                        data-testid={`curation-room-${room.id}`}
                        onClick={() => enterWing('curations', { curationRoom: room.id, skipScroll: true })}
                        className={`group relative pb-1.5 text-left whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded ${
                          selected ? 'text-[#FAF5E8]' : 'text-[#A69C8C] hover:text-[#EFE6D2]'
                        }`}
                      >
                        <span className="font-display text-[17px] sm:text-[18.5px] font-semibold">
                          {room.title}
                        </span>
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AB60]"
                          />
                        )}
                      </button>
                      {idx < CURATION_ROOMS.length - 1 && (
                        <BrassLozengeSeparator className="pb-1.5" />
                      )}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Active Wing Exhibition Plates — lazy-decoded & mounted only for the open wing/room */}
        <ImageLoadingContext.Provider value="lazy">
        {/* WING I: Backs & Jokers */}
        {activeWing === 'backs' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-backs"
            chapterNum="Wing I"
            title="Card Backs & Parlor Jokers"
            cycleTitle={DECK_LORE_META.jokers.cycleTitle}
            meta={`${COLLECTION_STATS.releasedBacks} card backs · ${COLLECTION_STATS.jokers} deck-specific Jokers`}
            description={`${COLLECTION_STATS.houseDecks} classic House Editions, ${COLLECTION_STATS.alternateBackPlates} Alternate Plates, and ${COLLECTION_STATS.releasedSignatureDecks} released Signature Editions distinguish each deck on the baize, paired with Jokers cut individually for each finished deck’s world.`}
          />

          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4">
            {archive.backs.map((item, idx) => (
              <GalleryCardTile
                key={item.id}
                item={item}
                onInspect={openInspect}
                plateNumber={`B · ${String(idx + 1).padStart(2, '0')}`}
                title={item.kind === 'back' ? item.title : ''}
                subtitle={
                  item.kind === 'back' ? (
                    <DeckFullLabel
                      deck={item.deckType}
                      tier={CARD_BACKS[item.backId]?.tier}
                      nameClassName="font-display font-medium text-[#EFE6D2]"
                    />
                  ) : (
                    ''
                  )
                }
                inspectLabel={
                  item.kind === 'back'
                    ? `Inspect ${item.title} card back (${getDeckDefinition(item.deckType).ariaLabel})`
                    : undefined
                }
                compact
              />
            ))}
          </div>

          <div className="mt-12 border-t border-[#FAF7F0]/10 pt-8">
            <h3 className="font-display text-lg text-[#F4D9A2] mb-6">
              Deck-Specific Parlor Jokers — Two Per Edition
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 lg:grid-cols-4">
              {archive.jokers.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={openInspect}
                  plateNumber={`J · ${String(idx + 1).padStart(2, '0')}`}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle={
                    item.kind === 'card' ? (
                      <DeckFullLabel deck={item.card.deckType} nameClassName="font-display font-medium text-[#EFE6D2]" />
                    ) : (
                      ''
                    )
                  }
                  compact
                />
              ))}
            </div>
          </div>

          {/* Upcoming Editions Teaser — Decks in Development (Backs Only) */}
          <div
            data-testid="wing-backs-in-development"
            className="mt-14 border-t border-[#C89B54]/22 pt-9"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#CFA962]">
                  In the Pressroom · Reverse Plates Only
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#FAF5E8]">
                  Decks in Development
                </h3>
                <p className="mt-1.5 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#C4BAA8]">
                  Advance card-back proofs for upcoming editions—now playable at any parlor table paired with your active deck or game faces, while custom faces and Jokers remain in press.
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E9484] tabular-nums shrink-0">
                {archive.inDevelopmentTeaserBacks.length} upcoming backs
              </span>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
              {archive.inDevelopmentTeaserBacks.map((item, idx) => (
                <GalleryCardTile
                  key={`wing-${item.id}`}
                  item={item}
                  onInspect={(it) => openInspect(it, archive.inDevelopmentTeaserBacks)}
                  plateNumber={`DEV · ${String(idx + 1).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : ''}
                  subtitle={
                    item.kind === 'back' ? (
                      <DeckFullLabel
                        deck={item.deckType}
                        tier={CARD_BACKS[item.backId]?.tier}
                        nameClassName="font-display font-medium text-[#EFE6D2]"
                      />
                    ) : (
                      ''
                    )
                  }
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} teaser card back (${getDeckDefinition(item.deckType).ariaLabel})`
                      : undefined
                  }
                  compact
                />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* WING II · ROOM A: French · Standard 52 */}
        {activeWing === 'playing' && activePlayingDeck === 'standard' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-standard"
            chapterNum="Wing II · Room I"
            deckType="standard"
            cycleTitle={DECK_LORE_META.standard.cycleTitle}
            meta="52 cards · 4 woodblock Aces · 12 unique upright courts · Emerald Filigree"
            description="Copperplate French pips rest over a subtle oval compass-rose watermark impressed across warm rag paper. All twelve Jacks, Queens, and Kings portray individual upright characters with matching inverted suit indices, paired with the Emerald Filigree back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Emerald Filigree Back, Aces &amp; Engraved Minor Studies
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 xl:grid-cols-8">
              {archive.standardSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'S · BK' : `S · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="standard" tier="House Edition" /> : undefined}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('standard').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('standard').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The French Court — Twelve Distinct Portraits
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.frenchCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <FrenchSuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.standard.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      J · Q · K
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllStandard((v) => !v)}
              aria-expanded={showAllStandard}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllStandard ? 'Hide Full 52-Card Plate' : 'Show All 52 Cards'}
            </button>
            {showAllStandard && (
              <div className="mt-10 space-y-12">
                {archive.allStandardBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <FrenchSuitGlyph suit={group.suit} className="h-5 w-5" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (full deck)` : undefined}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM VI: Barkeater · Adirondack, Euchre 24 (Charcoal Linocut & Brick-Crimson Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'adirondack' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-adirondack"
            chapterNum="Wing II · Room VI"
            deckType="adirondack"
            cycleTitle={DECK_LORE_META.adirondack.cycleTitle}
            meta="24 cards · Charcoal linocut & brick-crimson · 4 Aces · 12 courts · 8 pips"
            description="A charcoal linocut and muted brick-crimson woodcut edition celebrating the Adirondack High Peaks, northern timber, and verifiable Kanien’kehá:ka and Western Abenaki history behind the name Adirondack (ratirón:taks). Paired with the Snowshoe & Birch card back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Snowshoe &amp; Birch Back, Monumental Aces &amp; Carved Pip Studies
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.adirondackSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'ADK · BK' : `ADK · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="adirondack" tier="Signature Edition" /> : 'Charcoal Linocut'}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('adirondack').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('adirondack').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Adirondack Court — Wildlife, Craft &amp; Historical Figures
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.adirondackCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F6EFE0] p-0.5 shrink-0">
                        <AdirondackSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.adirondack.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Hearts' || group.suit === 'Diamonds' ? 'Open ink · J · Q · K' : 'Solid ink · J · Q · K'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (${getDeckDefinition('adirondack').ariaLabel})`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllAdirondack((v) => !v)}
              aria-expanded={showAllAdirondack}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllAdirondack ? 'Hide Full 24-Card Plate' : 'Show All 24 Barkeater Cards'}
            </button>
            {showAllAdirondack && (
              <div className="mt-10 space-y-12">
                {archive.allAdirondackBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F6EFE0] p-0.5 shrink-0">
                        <AdirondackSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 6 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (Adirondack full deck)` : undefined}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM VII: Looff · Providence, Euchre 24 (Gilded Newport & Wampum Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'providence' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-providence"
            chapterNum="Wing II · Room VII"
            deckType="providence"
            cycleTitle={DECK_LORE_META.providence.cycleTitle}
            meta="52 plates (Euchre 24 ready) · 5-layer architecture · 4 illustrated Aces · 12 courts · Carousel & Wampum"
            description="A gilded Rhode Island craft edition uniting Narragansett quahog wampum beadwork, storm-navy conservatory ironwork, broadsheet slate, and Charles I. D. Looff’s Crescent Park carousel carvings—paired with the Carousel & Wampum card back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Carousel &amp; Wampum Back, Illustrated Aces &amp; Beaded Pip Plates
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.providenceSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'LOF · BK' : `LOF · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="providence" tier="Signature Edition" /> : 'Gilded Newport'}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('providence').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('providence').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Providence Court — Twelve Illustrated Newport &amp; Harbor Portraits
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.providenceCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EEE0] p-0.5 shrink-0">
                        <LooffSuitGlyph suit={group.suit} faceted className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.providence.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Hearts'
                        ? 'Wampum claret · J · Q · K'
                        : group.suit === 'Diamonds'
                        ? 'Deep amethyst · J · Q · K'
                        : group.suit === 'Clubs'
                        ? 'Harbor slate · J · Q · K'
                        : 'Storm navy · J · Q · K'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (${getDeckDefinition('providence').ariaLabel})`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllProvidence((v) => !v)}
              aria-expanded={showAllProvidence}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllProvidence ? 'Hide Full 52-Card Plate' : 'Show All 52 Looff Cards'}
            </button>
            {showAllProvidence && (
              <div className="mt-10 space-y-12">
                {archive.allProvidenceBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EEE0] p-0.5 shrink-0">
                        <LooffSuitGlyph suit={group.suit} faceted className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (Looff full deck)` : undefined}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM C: Thousand Islands · Standard 52 (Freshwater River-Atlas Lithograph Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'thousand-islands' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-thousand-islands"
            chapterNum="Wing II · Room VII"
            deckType="thousand-islands"
            cycleTitle={DECK_LORE_META['thousand-islands'].cycleTitle}
            meta="52 cards · River-atlas woodcut engraving · 4 Aces · 12 courts · 2 Jokers"
            description="A warm-ivory freshwater river-atlas edition celebrating Les Mille-Îles and the upper St. Lawrence borderlands from Wolfe Island and Cape Vincent through Clayton, Alexandria Bay, Gananoque, and Brockville. Crisp river-slate Spades, verdigris-teal Clubs, crimson-rust Hearts, and amber-ochre Diamonds frame woodcut wildlife courts, radial compass-tick corner arcs, and the Heron & Span back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Heron &amp; Span Back, River-Atlas Aces, Pips &amp; Jokers
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
              {archive.thousandIslandsSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'TI · BK' : `TI · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={
                    item.kind === 'back'
                      ? <DeckFullLabel deck="thousand-islands" tier="Signature Edition" />
                      : item.card.isJoker
                      ? item.caption
                      : 'River Atlas'
                  }
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('thousand-islands').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('thousand-islands').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Les Mille-Îles Court — Twelve River Wildlife Plates
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.thousandIslandsCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F4EDE0] p-0.5 shrink-0">
                        <ThousandIslandsSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META['thousand-islands'].suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Hearts' || group.suit === 'Diamonds'
                        ? 'Terracotta red · J · Q · K'
                        : 'Channel indigo · J · Q · K'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (Thousand Islands)`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllThousandIslands((v) => !v)}
              aria-expanded={showAllThousandIslands}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllThousandIslands ? 'Hide Full 52-Card Plate' : 'Show All 52 Thousand Islands Cards'}
            </button>
            {showAllThousandIslands && (
              <div className="mt-10 space-y-12">
                {archive.allThousandIslandsBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F4EDE0] p-0.5 shrink-0">
                        <ThousandIslandsSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Thousand Islands full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · Cimarron · Standard 52 (High-Desert to Thin-Air Starfield Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'cimarron' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-cimarron"
            chapterNum="Wing II · Room IV"
            deckType="cimarron"
            cycleTitle={DECK_LORE_META.cimarron.cycleTitle}
            meta="52 cards + 2 Jokers · 5-layer risograph & contour · Complete 18 illustrated plates · Vertical JOKER pilot"
            description="A sun-bleached high-desert and mountain-starlight edition built on Riffleroller’s 5-layer framework: Tooth of Time silhouettes, red-sandstone canyons, Cerrillos turquoise, prickly-pear pads, and peeled Milky Way skies framed on warm gypsum cotton-rag cardstock with collector Pueblo-filigree Jokers and vertical JOKER edge indices."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Tooth &amp; Starfield Back, Illustrated Aces, Pips &amp; Vertical-Index Jokers
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
              {archive.cimarronSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'CIM · BK' : `CIM · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={
                    item.kind === 'back'
                      ? <DeckFullLabel deck="cimarron" tier="Signature Edition" />
                      : item.card.isJoker
                      ? item.caption
                      : 'High Desert'
                  }
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('cimarron').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('cimarron').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Cimarron Court — Twelve High-Desert Monarchs &amp; Scouts
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.cimarronCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F4ECE0] p-0.5 shrink-0">
                        <CimarronSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.cimarron.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Hearts'
                        ? 'Canyon terracotta · J · Q · K'
                        : group.suit === 'Diamonds'
                        ? 'Mesa vermilion · J · Q · K'
                        : group.suit === 'Clubs'
                        ? 'Ponderosa sage · J · Q · K'
                        : 'Obsidian ink · J · Q · K'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (${getDeckDefinition('cimarron').ariaLabel})`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllCimarron((v) => !v)}
              aria-expanded={showAllCimarron}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllCimarron ? 'Hide Full 52-Card Plate' : 'Show All 52 Cimarron Cards'}
            </button>
            {showAllCimarron && (
              <div className="mt-10 space-y-12">
                {archive.allCimarronBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F4ECE0] p-0.5 shrink-0">
                        <CimarronSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Cimarron full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM D: Chapaco · Baraja 48 (Bolivian Andes & Chapaco Textile Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'tarija' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-tarija"
            chapterNum="Wing II · Room IV"
            deckType="tarija"
            cycleTitle={DECK_LORE_META.tarija.cycleTitle}
            meta="48 cards · Woven wool textile & woodcut · 4 Ases · 12 courts"
            description="A handcrafted natural-dye textile and woodcut edition uniting southern Bolivia’s Tarija valley (La Chura Tarija — Chunchos de San Roque, Carnaval Chapaco, erke, caja, comadres baskets, high-altitude vineyards, and rosy lapacho blossoms) with high-Altiplano Cordillera Real icons including Mount Illimani, llamas and alpacas adorned with t’ika wool tassels, condor wings, and stepped chakana geometry."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Aguayo &amp; Toqapu Back, Andean Ases &amp; Hand-Cut Baraja Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.tarijaSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'CHP · BK' : `CHP · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="tarija" tier="Signature Edition" /> : 'Andean Textile'}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('tarija').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('tarija').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              La Chura Tarija &amp; Altiplano Court — Herders, Chunchos, Vintners &amp; Master Weavers
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.tarijaCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F3E8D0] p-0.5 shrink-0">
                        <TarijaSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.tarija.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Oros'
                        ? 'Antique Inti gold · 10 · 11 · 12'
                        : group.suit === 'Copas'
                        ? 'Cochineal crimson · 10 · 11 · 12'
                        : group.suit === 'Espadas'
                        ? 'Deep Andean indigo · 10 · 11 · 12'
                        : 'Highland emerald · 10 · 11 · 12'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` de ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (Chapaco)`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllTarija((v) => !v)}
              aria-expanded={showAllTarija}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllTarija ? 'Hide Full 48-Card Plate' : 'Show All 48 Chapaco Cards'}
            </button>
            {showAllTarija && (
              <div className="mt-10 space-y-12">
                {archive.allTarijaBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EFE1] p-0.5 shrink-0">
                        <TarijaSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 12 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Chapaco full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM D2: Mīzān · Baraja 48 (Abbasid / House of Wisdom) */}
        {activeWing === 'playing' && activePlayingDeck === 'mizan' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-mizan"
            chapterNum="Wing II · Baraja 48"
            deckType="mizan"
            cycleTitle={DECK_LORE_META.mizan.cycleTitle}
            meta="48 cards · Aniconic Abbasid manuscript · Coins · Goblets · Scimitars · Polo Sticks"
            description="A strictly aniconic illuminated manuscript edition rooted in Abbasid Baghdad’s House of Wisdom. Oiled camel-leather borders, carved plaster girih latticework, Persian turquoise, midnight lapis, and burnished brass astrolabes pair the traditional 48-card Baraja structure with Coins, Goblets, Scimitars, and Polo Sticks."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Shamsa &amp; Girih Back, Illuminated Aces &amp; Geometric Baraja Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.mizanSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'MZN · BK' : `MZN · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : getMizanCardDisplayTitle(item.card)}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="mizan" tier="Signature Edition" /> : 'Abbasid / House of Wisdom'}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('mizan').ariaLabel})`
                      : `Inspect ${getMizanCardDisplayTitle(item.card)} (${getDeckDefinition('mizan').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              House of Wisdom Courts — Sota (10), Caballo (11) &amp; Rey (12)
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.mizanCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F2E5CE] p-0.5 shrink-0">
                        <MizanSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {getMizanAbbasidSuitName(group.suit)}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.mizan.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Oros'
                        ? 'Burnished brass · 0 breaks · 10 · 11 · 12'
                        : group.suit === 'Copas'
                        ? 'Persian turquoise · 1 break · 10 · 11 · 12'
                        : group.suit === 'Espadas'
                        ? 'Damascus crimson · 2 breaks · 10 · 11 · 12'
                        : 'Walnut emerald · 3 breaks · 10 · 11 · 12'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? getMizanCardDisplayTitle(item.card) : ''}
                          subtitle={item.kind === 'card' ? `Rank ${item.card.shortRank} · ${group.suit}` : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${getMizanCardDisplayTitle(item.card)} (Mīzān)`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllMizan((v) => !v)}
              aria-expanded={showAllMizan}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllMizan ? 'Hide Full 48-Card Plate' : 'Show All 48 Mīzān Cards'}
            </button>
            {showAllMizan && (
              <div className="mt-10 space-y-12">
                {archive.allMizanBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F2E5CE] p-0.5 shrink-0">
                        <MizanSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 12 {getMizanAbbasidSuitName(group.suit)} ({group.suit})
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? getMizanCardDisplayTitle(item.card) : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${getMizanCardDisplayTitle(item.card)} (Mīzān full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM E: La Tigra · Standard 52 (Honduran Cloud-Forest & Hardwood Lithograph Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'la-tigra' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-la-tigra"
            chapterNum="Wing II · Preview Room"
            deckType="la-tigra"
            cycleTitle={DECK_LORE_META['la-tigra'].cycleTitle}
            meta="48 cards · Hardwood engraving & cloud-forest lithograph · 4 Ases · 12 courts"
            description="A handcrafted hardwood-engraving and botanical cloud-forest lithograph edition celebrating Honduras’s La Tigra de El Hatillo — pairing dense mahogany, rosewood, cedar, and lignum vitae woodgrain textures with Resplendent Quetzals, Scarlet Macaws (guacamayas rojas), highland jaguars (balam), mossy Copán limestone relief accents, hanging wild orchids, and drifting mountain mist."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Quetzal &amp; Mahogany Back, Cloud-Forest Aces &amp; Hardwood Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.laTigraSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'LTG · BK' : `LTG · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="la-tigra" tier="Signature Edition" /> : 'Cloud-Forest Plate'}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('la-tigra').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('la-tigra').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              El Hatillo Canopy Court — Botanists, Rangers, Carvers &amp; Forest Folklore
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.laTigraCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EFE0] p-0.5 shrink-0">
                        <LaTigraSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META['la-tigra'].suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      {group.suit === 'Hearts'
                        ? 'Scarlet macaw vermilion · J · Q · K'
                        : group.suit === 'Diamonds'
                        ? 'Amber copper & cobalt · J · Q · K'
                        : group.suit === 'Clubs'
                        ? 'Quetzal emerald · J · Q · K'
                        : 'Mahogany & rosewood · J · Q · K'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (La Tigra)`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllLaTigra((v) => !v)}
              aria-expanded={showAllLaTigra}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllLaTigra ? 'Hide Full 52-Card Plate' : 'Show All 52 La Tigra Cards'}
            </button>
            {showAllLaTigra && (
              <div className="mt-10 space-y-12">
                {archive.allLaTigraBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EFE0] p-0.5 shrink-0">
                        <LaTigraSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (La Tigra full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM W: Wonderland · Standard 52 (Victorian Pen-and-Ink Edition) */}
        {activeWing === 'playing' && activePlayingDeck === 'wonderland' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-wonderland"
            chapterNum="Wing II · Room II"
            deckType="wonderland"
            cycleTitle={DECK_LORE_META.wonderland.cycleTitle}
            meta="52 cards · Victorian pen-and-ink wood engraving · 4 Aces · 12 courts · 2 Jokers"
            description="A 19th-century John Tenniel-inspired pen-and-ink wood engraving edition tinted with sparing English-rose carmine, boxwood sage, and warm brass watercolor washes on solid matte ivory cotton-rag stock—paired with the symmetrical Watch & Topiary card back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Watch &amp; Topiary Back, Engraved Aces, Pips &amp; Jokers
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
              {archive.wonderlandSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'WND · BK' : `WND · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={
                    item.kind === 'back'
                      ? <DeckFullLabel deck="wonderland" tier="Signature Edition" />
                      : item.card.isJoker
                      ? item.caption
                      : 'Victorian Pen & Ink'
                  }
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('wonderland').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('wonderland').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Wonderland Court — Twelve Engraved Portraits
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.wonderlandCourtsBySuit.map((group) => (
                <div key={group.suit} className="border-t border-[#FAF5E8]/12 pt-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EED8] p-0.5 shrink-0">
                        <WonderlandSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.wonderland.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      J · Q · K
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''} (Wonderland)`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllWonderland((v) => !v)}
              aria-expanded={showAllWonderland}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllWonderland ? 'Hide Full 52-Card Plate' : 'Show All 52 Wonderland Cards'}
            </button>
            {showAllWonderland && (
              <div className="mt-10 space-y-12">
                {archive.allWonderlandBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F5EED8] p-0.5 shrink-0">
                        <WonderlandSuitGlyph suit={group.suit} className="h-4.5 w-4.5" />
                      </span>
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 13 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Wonderland full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM F: Victorian · Euchre 24 */}
        {activeWing === 'playing' && activePlayingDeck === 'euchre' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-euchre"
            chapterNum="Wing II · Room V"
            deckType="euchre"
            cycleTitle={DECK_LORE_META.euchre.cycleTitle}
            meta="24 cards · 4 woodblock Aces · 12 unique courts · Plum Medallion"
            description="Every face in the Victoria (Victorian · Euchre 24) short deck (9 through Ace) is drawn exclusively for this edition. Plum, burgundy, slate-teal, and antique-brass glyphs sit over a quatrefoil damask watermark, paired with the Plum Medallion back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Plum Medallion Back, Woodblock Aces &amp; Parlor Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.euchreSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'EU · BK' : `EU · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="euchre" tier="House Edition" /> : getDeckDefinition('euchre').contextSubtitle}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('euchre').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('euchre').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Victorian Court — Twelve Exclusive Portraits
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.euchreCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <EuchreSuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.euchre.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      J · Q · K
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Euchre)${item.character ? ` — ${item.character}` : ''}`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllEuchre((v) => !v)}
              aria-expanded={showAllEuchre}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllEuchre ? 'Hide Full 24-Card Plate' : 'Show All 24 Euchre Cards'}
            </button>
            {showAllEuchre && (
              <div className="mt-10 space-y-12">
                {archive.allEuchreBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <EuchreSuitGlyph suit={group.suit} className="h-5 w-5" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 6 {group.suit} (9 – A)
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-6">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name} (Euchre, full deck)`
                              : undefined
                          }
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING II · ROOM G: Spanish · Baraja 48 */}
        {activeWing === 'playing' && activePlayingDeck === 'spanish' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-spanish"
            chapterNum="Wing II · Room III"
            deckType="spanish"
            cycleTitle={DECK_LORE_META.spanish.cycleTitle}
            meta="48 cards · 4 woodblock Aces · 12 unique courts · Six-pointed Oros · Crimson Alhambra"
            description="Built in the classic Iberian Baraja Española tradition with visible la pinta border markings (uninterrupted Oros, 1 break Copas, 2 Espadas, 3 Bastos), burin-hatched coins, chalices, swords, and oak cudgels over Mudéjar eight-point rosette watermarks. Every Oros coin bears a six-pointed star hexagram, paired with the Crimson Alhambra back."
          />

          <div className="mt-10">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Crimson Alhambra Back, Suit Aces &amp; Watermark Plates
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-7">
              {archive.spanishSpotlight.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={idx === 0 ? 'E · BK' : `E · ${String(idx).padStart(2, '0')}`}
                  title={item.kind === 'back' ? item.title : item.card.name}
                  subtitle={item.kind === 'back' ? <DeckFullLabel deck="spanish" tier="House Edition" /> : undefined}
                  inspectLabel={
                    item.kind === 'back'
                      ? `Inspect ${item.title} card back (${getDeckDefinition('spanish').ariaLabel})`
                      : `Inspect ${item.card.name} (${getDeckDefinition('spanish').ariaLabel})`
                  }
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-14 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Spanish Court — Sota, Caballo &amp; Rey
            </h3>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
              {archive.spanishCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <SpanishSuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.spanish.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      10 · 11 · 12
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-4">
                    {group.items.map((item, idx) => (
                      <div key={item.id} className={idx === 2 ? 'col-span-2 flex justify-center sm:col-span-1 sm:block' : ''}>
                        <GalleryCardTile
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.name.replace(` de ${group.suit}`, '') : ''}
                          subtitle={item.kind === 'card' ? item.character : undefined}
                          inspectLabel={
                            item.kind === 'card'
                              ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                              : undefined
                          }
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-[#FAF5E8]/10 pt-7">
            <button
              type="button"
              onClick={() => setShowAllSpanish((v) => !v)}
              aria-expanded={showAllSpanish}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
            >
              {showAllSpanish ? 'Hide Full 48-Card Plate' : 'Show All 48 Cards'}
            </button>
            {showAllSpanish && (
              <div className="mt-10 space-y-12">
                {archive.allSpanishBySuit.map((group) => (
                  <div key={group.suit}>
                    <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                      <SpanishSuitGlyph suit={group.suit} className="h-5 w-5" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        All 12 {group.suit}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-6">
                      {group.items.map((item) => (
                        <GalleryCardTile
                          key={`full-${item.id}`}
                          item={item}
                          onInspect={(it) => openInspect(it)}
                          title={item.kind === 'card' ? item.card.shortRank : ''}
                          subtitle={item.kind === 'card' ? item.card.name : ''}
                          inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (full deck)` : undefined}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* WING III · ROOM A: Arcadian · Tarot 78 */}
        {activeWing === 'tarot' && activeTarotDeck === 'tarot' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-tarot"
            chapterNum="Wing III · Room I"
            deckType="tarot"
            cycleTitle={DECK_LORE_META.tarot.cycleTitle}
            meta="22 Major Arcana plates · 16 unique courts · 4 woodblock Aces · 36 minor pips · Astral Indigo"
            description="Twenty-two individual woodblock plates inspired by Virgil’s Eclogues compose the Major Arcana across balanced solar and lunar border editions. Beneath them sit sixteen unique Minor Arcana court characters, four woodblock Aces, and thirty-six engraved minor pip cards framed over celestial astrolabe watermarks, paired with the Astral Indigo back."
          />

          <div className="mt-10 border-t border-[#FAF5E8]/12 pt-7">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              House Edition Card Back — Astral Indigo
            </h3>
            <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="w-[162px] shrink-0">
                <GalleryCardTile
                  item={archive.tarotBack}
                  onInspect={(it) => openInspect(it)}
                  plateNumber="T · BK"
                  title={archive.tarotBack.kind === 'back' ? archive.tarotBack.title : ''}
                  subtitle={<DeckFullLabel deck="tarot" tier="House Edition" />}
                  inspectLabel={
                    archive.tarotBack.kind === 'back'
                      ? `Inspect ${archive.tarotBack.title} card back (${getDeckDefinition('tarot').ariaLabel})`
                      : undefined
                  }
                  compact
                />
              </div>
              {archive.tarotBack.kind === 'back' && (
                <div className="max-w-xl space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA962]">
                    {archive.tarotBack.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-[#C9C0B0]">
                    {archive.tarotBack.note}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-14">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Major Arcana (0 – XXI)
              <span className="ml-2 font-display italic text-[14px] font-normal text-[#C8A86C]">
                — {DECK_LORE_META.tarot.suitSubtitles['Major Arcana']}
              </span>
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {archive.majorArcana.map((item) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={item.kind === 'card' ? item.card.arcanaNumeral : undefined}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle={item.kind === 'card' ? item.card.uprightMeaning : undefined}
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-16 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Arcadian Court — Sixteen Unique Figures
            </h3>
            <div className="space-y-10">
              {archive.tarotCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <TarotSuitEmblem suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.tarot.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      Page · Knight · Queen · King
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-4 sm:gap-4">
                    {group.items.map((item) => (
                      <GalleryCardTile
                        key={item.id}
                        item={item}
                        onInspect={(it) => openInspect(it)}
                        title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                        subtitle={item.kind === 'card' ? item.character : undefined}
                        inspectLabel={
                          item.kind === 'card'
                            ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                            : undefined
                        }
                        compact
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Minor Arcana Aces &amp; Astrolabe Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
              {archive.tarotAces.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={`T · A${idx + 1}`}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle="Woodblock Ace"
                />
              ))}
            </div>

            <div className="mt-10 border-t border-[#FAF5E8]/10 pt-7">
              <button
                type="button"
                onClick={() => setShowAllTarotMinor((v) => !v)}
                aria-expanded={showAllTarotMinor}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
              >
                {showAllTarotMinor ? 'Hide Minor Pip Plates' : 'Show All 40 Minor Pips'}
              </button>
              {showAllTarotMinor && (
                <div className="mt-10 space-y-12">
                  {archive.tarotMinorPipsBySuit.map((group) => (
                    <div key={group.suit}>
                      <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                        <TarotSuitEmblem suit={group.suit} className="h-5 w-5" />
                        <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                          {group.suit} (Ace – 10)
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-5">
                        {group.items.map((item) => (
                          <GalleryCardTile
                            key={`full-${item.id}`}
                            item={item}
                            onInspect={(it) => openInspect(it)}
                            title={item.kind === 'card' ? item.card.name : ''}
                            inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (minor grid)` : undefined}
                            compact
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* WING III · ROOM B: Meridian · Tarot 78 */}
        {activeWing === 'tarot' && activeTarotDeck === 'thoth' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-thoth"
            chapterNum="Wing III · Room II"
            deckType="thoth"
            cycleTitle={DECK_LORE_META.thoth.cycleTitle}
            meta="22 original Majors · 16 courts (Princess–Knight) · 4 Aces · 36 titled pips · Solar Lithograph"
            description="An original Tarot 78 edition cast in architectural meridian drafting from the same Riffleroller pressroom—warm ivory cardstock, fine hairline antique-brass rules, weathered jewel pigments, and a 180° symmetrical Solar Lithograph back."
          />

          <div className="mt-10 border-t border-[#FAF5E8]/12 pt-7">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Signature Edition Card Back — Solar Lithograph
            </h3>
            <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="w-[162px] shrink-0">
                <GalleryCardTile
                  item={archive.thothBack}
                  onInspect={(it) => openInspect(it)}
                  plateNumber="D · BK"
                  title={archive.thothBack.kind === 'back' ? archive.thothBack.title : ''}
                  subtitle={<DeckFullLabel deck="thoth" tier="Signature Edition" />}
                  inspectLabel={
                    archive.thothBack.kind === 'back'
                      ? `Inspect ${archive.thothBack.title} card back (${getDeckDefinition('thoth').ariaLabel})`
                      : undefined
                  }
                  compact
                />
              </div>
              {archive.thothBack.kind === 'back' && (
                <div className="max-w-xl space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA962]">
                    {archive.thothBack.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-[#C9C0B0]">
                    {archive.thothBack.note}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-14">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Major Arcana (0 – XXI)
              <span className="ml-2 font-display italic text-[14px] font-normal text-[#C8A86C]">
                — {DECK_LORE_META.thoth.suitSubtitles['Major Arcana']}
              </span>
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {archive.thothMajors.map((item) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={item.kind === 'card' ? item.card.arcanaNumeral : undefined}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle={item.kind === 'card' ? item.card.uprightMeaning : undefined}
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-16 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Elemental Court — Princess, Prince, Queen &amp; Knight
            </h3>
            <div className="space-y-10">
              {archive.thothCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <ThothSuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.thoth.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      Princess · Prince · Queen · Knight
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-4 sm:gap-4">
                    {group.items.map((item) => (
                      <GalleryCardTile
                        key={item.id}
                        item={item}
                        onInspect={(it) => openInspect(it)}
                        title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                        subtitle={item.kind === 'card' ? item.character : undefined}
                        inspectLabel={
                          item.kind === 'card'
                            ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                            : undefined
                        }
                        compact
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Minor Arcana Aces &amp; Titled Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
              {archive.thothAces.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={`TH · A${idx + 1}`}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle="Meridian Ace"
                />
              ))}
            </div>

            <div className="mt-10 border-t border-[#FAF5E8]/10 pt-7">
              <button
                type="button"
                onClick={() => setShowAllThothMinor((v) => !v)}
                aria-expanded={showAllThothMinor}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
              >
                {showAllThothMinor ? 'Hide Meridian Minor Pips' : 'Show All 40 Meridian Pips'}
              </button>
              {showAllThothMinor && (
                <div className="mt-10 space-y-12">
                  {archive.thothMinorPipsBySuit.map((group) => (
                    <div key={group.suit}>
                      <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                        <ThothSuitGlyph suit={group.suit} className="h-5 w-5" />
                        <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                          {group.suit} (Ace – 10)
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-5">
                        {group.items.map((item) => (
                          <GalleryCardTile
                            key={`thoth-full-${item.id}`}
                            item={item}
                            onInspect={(it) => openInspect(it)}
                            title={item.kind === 'card' ? item.card.name : ''}
                            subtitle={item.kind === 'card' ? item.card.esotericTitle : undefined}
                            inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (Meridian minor grid)` : undefined}
                            compact
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* WING III · ROOM C: Bauta · Venetia, Tarot 78 */}
        {activeWing === 'tarot' && activeTarotDeck === 'venetia' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-venetia"
            chapterNum="Wing III · Room III"
            deckType="venetia"
            cycleTitle={DECK_LORE_META.venetia.cycleTitle}
            meta="22 Majors · 16 courts (Page–King) · 4 Aces · 36 Venetian pips · Lagoon & Mirror"
            description="A complete 78-card 15th-century Italian Renaissance tarocchi deck pressed in aged iron-gall sepia ink, muted antique gold leaf, Venetian oxblood crimson, and lagoon verdigris slate—pairing 42 bespoke intaglio plates with 36 symmetrically drafted tarocchi pip plates and the Lagoon & Mirror reverse."
          />

          <div className="mt-10 border-t border-[#FAF5E8]/12 pt-7">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Signature Edition Card Back — Lagoon &amp; Mirror
            </h3>
            <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="w-[162px] shrink-0">
                <GalleryCardTile
                  item={archive.venetiaBack}
                  onInspect={(it) => openInspect(it)}
                  plateNumber="D · BK"
                  title={archive.venetiaBack.kind === 'back' ? archive.venetiaBack.title : ''}
                  subtitle={<DeckFullLabel deck="venetia" tier="Signature Edition" />}
                  inspectLabel={
                    archive.venetiaBack.kind === 'back'
                      ? `Inspect ${archive.venetiaBack.title} card back (${getDeckDefinition('venetia').ariaLabel})`
                      : undefined
                  }
                  compact
                />
              </div>
              {archive.venetiaBack.kind === 'back' && (
                <div className="max-w-xl space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA962]">
                    {archive.venetiaBack.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-[#C9C0B0]">
                    {archive.venetiaBack.note}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-14">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Major Arcana (0 – XXI)
              <span className="ml-2 font-display italic text-[14px] font-normal text-[#C8A86C]">
                — {DECK_LORE_META.venetia.suitSubtitles['Major Arcana']}
              </span>
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {archive.venetiaMajors.map((item) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={item.kind === 'card' ? item.card.arcanaNumeral : undefined}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle={item.kind === 'card' ? item.card.uprightMeaning : undefined}
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-16 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Venetian Court — Page, Knight, Queen &amp; King
            </h3>
            <div className="space-y-10">
              {archive.venetiaCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BautaSuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META.venetia.suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      Page · Knight · Queen · King
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-4 sm:gap-4">
                    {group.items.map((item) => (
                      <GalleryCardTile
                        key={item.id}
                        item={item}
                        onInspect={(it) => openInspect(it)}
                        title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                        subtitle={item.kind === 'card' ? item.character : undefined}
                        inspectLabel={
                          item.kind === 'card'
                            ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                            : undefined
                        }
                        compact
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Minor Arcana Aces &amp; Venetian Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
              {archive.venetiaAces.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={`BA · A${idx + 1}`}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle="Intaglio Ace"
                />
              ))}
            </div>

            <div className="mt-10 border-t border-[#FAF5E8]/10 pt-7">
              <button
                type="button"
                onClick={() => setShowAllVenetiaMinor((v) => !v)}
                aria-expanded={showAllVenetiaMinor}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
              >
                {showAllVenetiaMinor ? 'Hide Venetian Minor Pips' : 'Show All 40 Venetian Pips'}
              </button>
              {showAllVenetiaMinor && (
                <div className="mt-10 space-y-12">
                  {archive.venetiaMinorPipsBySuit.map((group) => (
                    <div key={group.suit}>
                      <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                        <BautaSuitGlyph suit={group.suit} className="h-5 w-5" />
                        <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                          {group.suit} (Ace – 10)
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-5">
                        {group.items.map((item) => (
                          <GalleryCardTile
                            key={`venetia-full-${item.id}`}
                            item={item}
                            onInspect={(it) => openInspect(it)}
                            title={item.kind === 'card' ? item.card.name : ''}
                            subtitle={item.kind === 'card' ? `${item.card.shortRank} · ${group.suit}` : undefined}
                            inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (Venetian minor grid)` : undefined}
                            compact
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* WING III · ROOM IV: Ben-Day · Tarot 78 */}
        {activeWing === 'tarot' && activeTarotDeck === 'ben-day' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-ben-day"
            chapterNum="Wing III · Room IV"
            deckType="ben-day"
            cycleTitle={DECK_LORE_META['ben-day'].cycleTitle}
            meta="22 Majors · 16 courts (Page–King) · 4 Aces · 36 halftone pips · Heroes & Halftone"
            description="A complete 78-card pop-art comic tarot edition in vibrant 4-color process inks, dynamic low angles, bold ink line art, and authentic dot halftone screening on warm vintage newsprint stock—featuring 42 bespoke illustrated centerpiece plates, 36 balanced geometric pip layouts, and the symmetrical Heroes & Halftone reverse."
          />

          <div className="mt-10 border-t border-[#FAF5E8]/12 pt-7">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Signature Edition Card Back — Heroes &amp; Halftone
            </h3>
            <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="w-[162px] shrink-0">
                <GalleryCardTile
                  item={archive.benDayBack}
                  onInspect={(it) => openInspect(it)}
                  plateNumber="BND · BK"
                  title={archive.benDayBack.kind === 'back' ? archive.benDayBack.title : ''}
                  subtitle={<DeckFullLabel deck="ben-day" tier="Signature Edition" />}
                  inspectLabel={
                    archive.benDayBack.kind === 'back'
                      ? `Inspect ${archive.benDayBack.title} card back (${getDeckDefinition('ben-day').ariaLabel})`
                      : undefined
                  }
                  compact
                />
              </div>
              {archive.benDayBack.kind === 'back' && (
                <div className="max-w-xl space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA962]">
                    {archive.benDayBack.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-[#C9C0B0]">
                    {archive.benDayBack.note}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-14">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Major Arcana (0 – XXI)
              <span className="ml-2 font-display italic text-[14px] font-normal text-[#C8A86C]">
                — {DECK_LORE_META['ben-day'].suitSubtitles['Major Arcana']}
              </span>
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {archive.benDayMajors.map((item) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={item.kind === 'card' ? item.card.arcanaNumeral : undefined}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle={item.kind === 'card' ? item.card.uprightMeaning : undefined}
                  compact
                />
              ))}
            </div>
          </div>

          <div className="mt-16 space-y-12">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              The Comic Court — Page, Knight, Queen &amp; King
            </h3>
            <div className="space-y-10">
              {archive.benDayCourtsBySuit.map((group) => (
                <div
                  key={group.suit}
                  className="border-t border-[#FAF5E8]/12 pt-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BenDaySuitGlyph suit={group.suit} className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                        {group.suit}
                        <span className="font-display italic text-[13px] font-normal text-[#C8A86C]">
                          {' — '}
                          {DECK_LORE_META['ben-day'].suitSubtitles[group.suit]}
                        </span>
                      </h4>
                    </div>
                    <span className="font-mono text-[11px] text-[#A9A091] shrink-0">
                      Page · Knight · Queen · King
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-4 sm:gap-4">
                    {group.items.map((item) => (
                      <GalleryCardTile
                        key={item.id}
                        item={item}
                        onInspect={(it) => openInspect(it)}
                        title={item.kind === 'card' ? item.card.name.replace(` of ${group.suit}`, '') : ''}
                        subtitle={item.kind === 'card' ? item.character : undefined}
                        inspectLabel={
                          item.kind === 'card'
                            ? `Inspect ${item.card.name}${item.character ? ` — ${item.character}` : ''}`
                            : undefined
                        }
                        compact
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <h3 className="font-display text-lg font-medium text-[#EFE6D2]">
              Minor Arcana Aces &amp; Halftone Pips
            </h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
              {archive.benDayAces.map((item, idx) => (
                <GalleryCardTile
                  key={item.id}
                  item={item}
                  onInspect={(it) => openInspect(it)}
                  plateNumber={`BND · A${idx + 1}`}
                  title={item.kind === 'card' ? item.card.name : ''}
                  subtitle="Pop-Art Ace"
                />
              ))}
            </div>

            <div className="mt-10 border-t border-[#FAF5E8]/10 pt-7">
              <button
                type="button"
                onClick={() => setShowAllBenDayMinor((v) => !v)}
                aria-expanded={showAllBenDayMinor}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C89B54]/45 bg-[#C89B54]/10 px-5 py-2 text-xs sm:text-sm font-medium text-[#F3D89A] hover:bg-[#C89B54]/20 transition-colors"
              >
                {showAllBenDayMinor ? 'Hide Ben-Day Minor Pips' : 'Show All 40 Ben-Day Pips'}
              </button>
              {showAllBenDayMinor && (
                <div className="mt-10 space-y-12">
                  {archive.benDayMinorPipsBySuit.map((group) => (
                    <div key={group.suit}>
                      <div className="mb-5 flex items-center gap-2.5 border-b border-[#FAF5E8]/10 pb-2">
                        <BenDaySuitGlyph suit={group.suit} className="h-5 w-5" />
                        <h4 className="font-display text-base font-medium text-[#F5EFE2]">
                          {group.suit} (Ace – 10)
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-5">
                        {group.items.map((item) => (
                          <GalleryCardTile
                            key={`bnd-full-${item.id}`}
                            item={item}
                            onInspect={(it) => openInspect(it)}
                            title={item.kind === 'card' ? item.card.name : ''}
                            subtitle={item.kind === 'card' ? `${item.card.shortRank} · ${group.suit}` : undefined}
                            inspectLabel={item.kind === 'card' ? `Inspect ${item.card.name} (Ben-Day minor grid)` : undefined}
                            compact
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* WING IV · ROOM A: Curator's Walks (Cross-Edition Exhibitions) */}
        {activeWing === 'curations' && activeCurationRoom === 'walks' && (
        <section className="pb-16" data-testid="curators-walks-section">
          <SectionHeader
            id="chapter-walks"
            chapterNum="Wing IV · Room I"
            title="Curator’s Walks"
            cycleTitle="Four Thematic Rooms Across All Editions"
            meta={`${COLLECTION_STATS.walksCount} cross-edition walks · ${COLLECTION_STATS.walkPlatesCount} featured plates`}
            description="Step outside any single deck to follow recurring obsessions across Lyon (French), Victoria (Victorian), Majo (Spanish), Virgil (Arcadian), and Ferriss (Meridian)—eyes that return your gaze, unmapped doors, uncollected debts, and the wild keepers after closing."
          />

          <div className="mt-8 space-y-6">
            <div
              ref={walksNavRef}
              role="tablist"
              aria-label="Curator's Walks"
              className="flex flex-wrap items-center gap-x-3 sm:gap-x-3.5 gap-y-2.5 border-b border-[#FAF5E8]/12 pb-3"
            >
              {EXHIBITION_WALKS.map((walk, idx) => {
                const active = walk.id === activeWalk.id;
                return (
                  <span
                    key={walk.id}
                    role="none"
                    data-lozenge-slot="true"
                    className="inline-flex items-center gap-x-3 sm:gap-x-3.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveWalkId(walk.id)}
                      className={`relative pb-1.5 text-xs font-medium tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                        active ? 'text-[#F0D18D]' : 'text-[#A9A091] hover:text-[#F5EFE2]'
                      }`}
                    >
                      <span className="mr-1.5 font-mono text-[10px] opacity-75">{walk.roman}.</span>
                      {walk.title}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-[13px] h-[1.5px] bg-[#D4AB60]"
                        />
                      )}
                    </button>
                    {idx < EXHIBITION_WALKS.length - 1 && (
                      <BrassLozengeSeparator className="pb-1.5" size={4} />
                    )}
                  </span>
                );
              })}
            </div>

            <div className="max-w-2xl space-y-1">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#CFA962]">
                {activeWalk.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-[#C9C0B0]">
                {activeWalk.curatorialNote}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
              {activeWalk.cardIds.map((cid) => {
                const card = archive.cardsById.get(cid);
                if (!card) return null;
                const lore = getCardLore(cid);
                return (
                  <div key={`${activeWalk.id}-${cid}`} className="flex flex-col items-center text-center">
                    <button
                      type="button"
                      onClick={() => openInspectByCardId(cid)}
                      className="group rounded-[12px] transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                    >
                      <ScaledCardPlate
                        item={{
                          kind: 'card',
                          id: `walk-${cid}`,
                          card,
                          sectionLabel: activeWalk.title,
                          caption: lore?.character ?? card.name,
                        }}
                        scale={0.82}
                      />
                    </button>
                    <p className="mt-3 font-display text-[13.5px] font-medium text-[#EFE6D2]">
                      {lore?.character ?? card.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#A89E8E]">
                      {activeWalk.captions[cid] ?? lore?.lore ?? ''}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        )}

        {/* WING IV · ROOM B: Parlor Ledger & Marked Hands */}
        {activeWing === 'curations' && activeCurationRoom === 'ledger' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-ledger"
            chapterNum="Wing IV · Room II"
            title="Parlor Ledger & Marked Hands"
            cycleTitle="Shared Debts, Vows & Curated Sequences"
            meta={`${COLLECTION_STATS.relationshipsCount} ties across all editions · ${COLLECTION_STATS.markedHandsCount} Marked Hands`}
            description="Every court figure across Lyon (French · Standard 52), Majo (Spanish · Baraja 48), Virgil (Arcadian · Tarot 78), Ferriss (Meridian · Tarot 78), and Victoria (Victorian · Euchre 24) carries quiet business with others at the table. Trace their mutual ties across the watchmaker’s ledger, open the interactive Constellation thread map, or flip through curated Marked Hands beat by beat."
          />

          <ParlorLedgerSection
            cardsById={archive.cardsById}
            onInspectCardId={openInspectByCardId}
          />
        </section>
        )}

        {/* WING IV · ROOM C: Macro Emblem Study */}
        {activeWing === 'curations' && activeCurationRoom === 'emblems' && (
        <section className="pb-16">
          <SectionHeader
            id="chapter-emblems"
            chapterNum="Wing IV · Room III"
            title="Macro Emblem Study"
            meta={`${EMBLEM_SPECIMENS.length} engraved suit glyphs`}
            description="Every minor icon across our released deck editions scaled up on warm rag-paper specimen plates to reveal its copperplate gradients, monochrome charcoal hatchwork, vector burin lines, geometric enamel facets, and Renaissance gold highlights."
          />

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {EMBLEM_SPECIMENS.map((spec) => (
              <div
                key={`${spec.group}-${spec.suit}`}
                className="flex flex-col items-center rounded-xl border border-[#C89B54]/28 bg-[#F6EFE0] px-4 py-6 text-center shadow-[0_12px_28px_rgba(0,0,0,0.42)]"
              >
                <div className="flex h-24 w-24 items-center justify-center">
                  {spec.render('h-20 w-20')}
                </div>
                <p className="mt-4 font-display text-base font-semibold text-[#1E1912]">
                  {spec.label}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#6B5434]">
                  {spec.detail}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-[#6B5434] uppercase">
                  {spec.group}
                </p>
              </div>
            ))}
          </div>
        </section>
        )}
        </ImageLoadingContext.Provider>

        {/* Bottom Wing Transition Bar for non-Atrium wings */}
        {activeWing !== 'lobby' && (
          <nav
            aria-label="Adjacent museum wings"
            className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#C89B54]/20 pt-8"
          >
            {prevWing ? (
              <button
                type="button"
                onClick={() => enterWing(prevWing.id)}
                className="group inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
              >
                <ArrowLeft className="h-4 w-4 text-[#CFA962] transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E9484]">
                    Previous
                  </span>
                  <span className="font-display text-base font-medium text-[#EFE6D2] group-hover:text-[#F0D18D]">
                    {prevWing.fullTitle}
                  </span>
                </span>
              </button>
            ) : (
              <span />
            )}

            {nextWing ? (
              <button
                type="button"
                onClick={() => enterWing(nextWing.id)}
                className="group inline-flex items-center gap-2.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
              >
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E9484]">
                    Next Wing
                  </span>
                  <span className="font-display text-base font-medium text-[#EFE6D2] group-hover:text-[#F0D18D]">
                    {nextWing.fullTitle}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#CFA962] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => enterWing('lobby')}
                className="group inline-flex items-center gap-2.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] rounded"
              >
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E9484]">
                    Return
                  </span>
                  <span className="font-display text-base font-medium text-[#EFE6D2] group-hover:text-[#F0D18D]">
                    Gallery Atrium
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#CFA962] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            )}
          </nav>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-[#C89B54]/18 px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-[1560px] flex-col gap-3 text-xs text-[#B9B0A0]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>Riffleroller™ Woodblock Gallery · All plates rendered directly from the live deck engine.</span>
            <div className="flex flex-wrap items-center gap-3">
              {onOpenAccount && (
                <>
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    data-testid="gallery-account-btn"
                    className="rr-link-subtle text-xs font-medium whitespace-nowrap"
                  >
                    {parlorIdentity ? (
                      <>
                        Account · <BidiName name={parlorIdentity.displayName} />
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                  <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
                </>
              )}
              <button
                type="button"
                onClick={onBackToTable}
                className="rr-link text-xs font-medium whitespace-nowrap"
              >
                Return to Card Table
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/10 pt-3">
            <FooterAlmanacDateline
              onOpenTodayBroadside={() => scrollToDailyBroadside(false)}
              className="justify-start"
            />
            <FooterImprint className="text-[#8F8778]" onOpenPrivacy={onOpenPrivacy} />
          </div>
        </div>
      </footer>

      {/* Unified Pan-and-Zoom Card Inspector */}
      {activeItem && (() => {
        const isBack = activeItem.kind === 'back';
        const isTarot78 = isBack
          ? isTarot78Format(activeItem.deckType) || isTarot78BackId(activeItem.backId)
          : isTarot78Format(activeItem.card.deckType);
        const viewportClassName = resolveGalleryLightboxViewportClass({ isBack, isTarot78 });
        const lightboxFrame = computeGalleryLightboxFrame({
          viewportWidth: lightboxViewport.width,
          viewportHeight: lightboxViewport.height,
          isBack,
          isTarot78,
        });
        const baseIdx = activeIndex === -1 ? 0 : activeIndex;
        const prevItem =
          sequence.length > 1 ? sequence[(baseIdx - 1 + sequence.length) % sequence.length] : null;
        const nextItem =
          sequence.length > 1 ? sequence[(baseIdx + 1) % sequence.length] : null;

        const renderLightboxSlide = (slideItem: ExhibitionItem) => {
          const slideIsBack = slideItem.kind === 'back';
          const slideIsTarot78 = slideIsBack
            ? isTarot78Format(slideItem.deckType) || isTarot78BackId(slideItem.backId)
            : isTarot78Format(slideItem.card.deckType);
          const slideFrame = computeGalleryLightboxFrame({
            viewportWidth: lightboxViewport.width,
            viewportHeight: lightboxViewport.height,
            isBack: slideIsBack,
            isTarot78: slideIsTarot78,
          });
          return (
            <div className="pointer-events-none select-none">
              <ScaledCardPlate
                item={slideItem}
                responsiveMode="lightbox"
                frameOverride={slideFrame}
                flipped={false}
              />
            </div>
          );
        };

        return (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4"
          onClick={closeLightbox}
        >
          <div
            ref={lightboxBackdropRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#060504]/86 backdrop-blur-md"
          />
          <div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex max-h-[94dvh] w-full max-w-[1240px] flex-col overflow-hidden rounded-2xl border border-[#C89B54]/42 bg-[#0E0C09]/[0.96] shadow-[0_32px_80px_rgba(0,0,0,0.88)] focus:outline-none will-change-transform"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close plate inspector"
              data-testid="gallery-lightbox-close-btn"
              className="absolute right-2.5 top-2 z-30 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0E0C09]/85 text-[#C9C0B0] backdrop-blur-sm hover:bg-[#FAF5E8]/12 hover:text-[#FAF5E8] transition-colors sm:right-3.5 sm:top-3.5"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              ref={lightboxScrollRef}
              className="scrollbar-quiet flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-2.5 pt-12 pb-5 sm:px-6 sm:pt-12 sm:pb-6 md:flex-row md:items-start md:gap-8 md:p-6 lg:gap-10 lg:p-7"
            >
            {/* Magnified Pan-and-Zoom Plate Column */}
            <div className="flex flex-col items-center justify-center shrink-0 md:sticky md:top-0">
              <LoupePanZoomStage
                resetKey={activeItem.id}
                isOpen={Boolean(activeItem)}
                rotated180={lightboxRotated180}
                reducedMotion={prefersReducedMotion}
                viewportClassName={viewportClassName}
                viewportStyle={{ width: lightboxFrame.width, height: lightboxFrame.height }}
                roundedClassName="rounded-[12px]"
                onSwipePrev={sequence.length > 1 ? () => stepLightbox(-1) : undefined}
                onSwipeNext={sequence.length > 1 ? () => stepLightbox(1) : undefined}
                onZoomChange={handleLightboxZoomChange}
                prevSlide={prevItem ? renderLightboxSlide(prevItem) : undefined}
                nextSlide={nextItem ? renderLightboxSlide(nextItem) : undefined}
              >
                <div className="pointer-events-none select-none">
                  <ScaledCardPlate
                    item={activeItem}
                    responsiveMode="lightbox"
                    frameOverride={lightboxFrame}
                    flipped={lightboxFlipped}
                  />
                </div>
              </LoupePanZoomStage>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                {activeItem.kind === 'card' && (
                  <button
                    type="button"
                    onClick={() => setLightboxFlipped((f) => !f)}
                    data-testid="lightbox-flip-btn"
                    title="Flip between front face and card back (Space or F)"
                    className="rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>{lightboxFlipped ? 'Show Front' : 'Flip Back'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxRotated180((r) => !r)}
                  data-testid="lightbox-rotate-btn"
                  aria-pressed={lightboxRotated180}
                  title="Rotate plate 180° (R)"
                  className={`rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs ${
                    lightboxRotated180 ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Rotate 180°</span>
                </button>
              </div>
            </div>

            {/* Accession Details Column */}
            <div className="flex-1 min-w-0 pr-1 md:pr-10">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#CFA962] uppercase tabular-nums">
                {activeItem.sectionLabel}
                {activeIndex !== -1 && (
                  <>
                    {' '}
                    &nbsp;·&nbsp; {activeIndex + 1} / {sequence.length}
                  </>
                )}
              </p>

              <h2
                id="lightbox-title"
                className="mt-2 font-display optical-align text-2xl sm:text-3xl font-semibold text-[#FAF5E8]"
              >
                {activeItem.kind === 'back' ? activeItem.title : activeItem.card.name}
              </h2>

              <p className="mt-2 text-sm text-[#D4CBB9]">
                {activeItem.kind === 'back' ? (
                  <>
                    <DeckFullLabel
                      deck={activeItem.deckType}
                      tier={CARD_BACKS[activeItem.backId]?.tier}
                      nameClassName="font-display font-medium text-[#FAF5E8]"
                    />
                    {activeItem.subtitle.includes('—') ? (
                      <span> — {activeItem.subtitle.split('—').slice(1).join('—').trim()}</span>
                    ) : null}
                  </>
                ) : (
                  activeItem.caption
                )}
              </p>

              {(() => {
                const inDevSpec =
                  activeItem.kind === 'back'
                    ? getInDevMonographSpec(activeItem.deckType)
                    : null;
                const isInDevMonograph = Boolean(inDevSpec);
                return (
                  <>
                    {activeItem.lore && (
                      <blockquote
                        className={`${
                          isInDevMonograph
                            ? 'mt-3.5 py-2.5 text-[15px] leading-snug'
                            : 'mt-5 py-3.5 text-[16px] sm:text-[17px] leading-relaxed'
                        } border-t border-b border-[#C89B54]/24 font-display italic text-[#F2E5C6]`}
                      >
                        “{activeItem.lore}”
                      </blockquote>
                    )}

                    {!isInDevMonograph && (
                      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                        <div>
                          <dt className="font-mono uppercase tracking-[0.12em] text-[#9F9584]">
                            Edition
                          </dt>
                          <dd className="mt-0.5 font-medium text-[#F5EFE2]">
                            <DeckFullLabel deck={activeItem.kind === 'back' ? activeItem.deckType : activeItem.card.deckType} />
                          </dd>
                        </div>
                        {activeItem.kind === 'card' && (
                          <>
                            <div>
                              <dt className="font-mono uppercase tracking-[0.12em] text-[#9F9584]">
                                Suit
                              </dt>
                              <dd className="mt-0.5 font-medium text-[#F5EFE2]">
                                {activeItem.card.suit}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-mono uppercase tracking-[0.12em] text-[#9F9584]">
                                Rank
                              </dt>
                              <dd className="mt-0.5 font-medium text-[#F5EFE2] tabular-nums">
                                {activeItem.card.arcanaNumeral ?? activeItem.card.shortRank}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-mono uppercase tracking-[0.12em] text-[#9F9584]">
                                {activeItem.character ? 'Character' : 'Surface'}
                              </dt>
                              <dd className={`mt-0.5 font-medium ${activeItem.character ? 'text-[#F0D18D]' : 'text-[#F5EFE2]'}`}>
                                {activeItem.character ?? 'Warm Rag Paper'}
                              </dd>
                            </div>
                          </>
                        )}
                      </dl>
                    )}

                    {inDevSpec && <InDevMonographPanel deckType={inDevSpec.deckType} />}
                  </>
                );
              })()}

              {activeItem.kind === 'card' && (() => {
                const ties = getRelationshipsForCard(activeItem.card.id);
                if (ties.length === 0) return null;
                return (
                  <div
                    data-testid="lightbox-ledger-ties"
                    className="mt-5 border-t border-[#FAF5E8]/12 pt-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                        Ledger Ties
                      </h3>
                      <span className="font-mono text-[10.5px] text-[#9F9584] tabular-nums">
                        {ties.length} {ties.length === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>
                    <ul className="mt-2.5 divide-y divide-[#FAF5E8]/10 border-t border-b border-[#FAF5E8]/10">
                      {ties.map((tie) => {
                        const counterpartItem = archive.itemsByCardId.get(tie.counterpartId);
                        const counterpartLore = getCardLore(tie.counterpartId);
                        const counterpartName =
                          counterpartLore?.character ??
                          (counterpartItem?.kind === 'card' ? counterpartItem.card.name : tie.counterpartId);
                        const counterpartCardName =
                          counterpartItem?.kind === 'card' ? counterpartItem.card.name : '';
                        const isExpanded = expandedTieId === tie.relationship.id;
                        return (
                          <li key={tie.relationship.id} className="py-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs text-[#E7DEC8]">
                                  <button
                                    type="button"
                                    onClick={() => openInspectByCardId(tie.counterpartId)}
                                    data-testid={`dossier-jump-${tie.counterpartId}`}
                                    className="rr-link font-display text-[14px] font-semibold !text-[#F5DFAD] hover:!text-[#FFF0CC]"
                                  >
                                    {counterpartName}
                                  </button>
                                  {counterpartCardName && counterpartLore?.character && (
                                    <span className="ml-1.5 text-[11px] text-[#9F9584]">
                                      ({counterpartCardName})
                                    </span>
                                  )}
                                  <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">
                                    ·
                                  </span>
                                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#CFA962]">
                                    {RELATIONSHIP_CATEGORY_LABELS[tie.relationship.category]}
                                  </span>
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#C9C0B0]">
                                  {tie.stanceLabel}
                                </p>
                              </div>

                              <div className="flex items-center gap-3 shrink-0 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedTieId((prev) =>
                                      prev === tie.relationship.id ? null : tie.relationship.id
                                    )
                                  }
                                  aria-expanded={isExpanded}
                                  className="rr-link-subtle text-[11px] font-medium whitespace-nowrap"
                                >
                                  {isExpanded ? 'Hide' : 'Scene'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openInspectByCardId(tie.counterpartId)}
                                  aria-label={`Jump to ${counterpartName} plate`}
                                  className="rr-link text-[11px] font-medium whitespace-nowrap"
                                >
                                  <span>Plate</span>
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                            {isExpanded && (
                              <p className="mt-2 border-t border-[#FAF5E8]/8 pt-2 font-display italic text-[13.5px] leading-relaxed text-[#E9DBBA]">
                                “{tie.relationship.scene}”
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })()}

              {activeItem.kind === 'card' && activeItem.card.isMajorArcana && (
                <div className="mt-5 space-y-2 border-t border-[#FAF5E8]/12 pt-4 text-xs leading-relaxed">
                  <p className="text-[#E7DEC8]">
                    <span className="font-mono uppercase tracking-[0.1em] text-[#CFA962] mr-2">
                      Upright
                    </span>
                    {activeItem.card.uprightMeaning}
                  </p>
                  <p className="text-[#B9B0A0]">
                    <span className="font-mono uppercase tracking-[0.1em] text-[#9F9584] mr-2">
                      Reversed
                    </span>
                    {activeItem.card.reversedMeaning}
                  </p>
                </div>
              )}

              {activeItem.note && !(activeItem.kind === 'back' && Boolean(getInDevMonographSpec(activeItem.deckType))) && (
                <p className="mt-5 border-t border-[#FAF5E8]/12 pt-4 text-xs sm:text-[13px] leading-relaxed text-[#C9C0B0]">
                  {activeItem.note}
                </p>
              )}

              <div className={`${activeItem.kind === 'back' && Boolean(getInDevMonographSpec(activeItem.deckType)) ? 'mt-4 pt-1' : 'mt-6 pt-2'} flex items-center justify-between gap-3`}>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous plate"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#FAF5E8]/16 px-3.5 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#C89B54]/60 hover:bg-[#FAF5E8]/[0.06] transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next plate"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#FAF5E8]/16 px-3.5 py-1.5 text-xs font-medium text-[#F5EFE2] hover:border-[#C89B54]/60 hover:bg-[#FAF5E8]/[0.06] transition-colors"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="hidden sm:inline font-mono text-[10px] text-[#8E8575]">
                  ← / → step · Double-click or +/- zoom (up to 500%) · Space/F flip · R rotate 180° · 0 reset · Esc close
                </span>
              </div>
            </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Daily Broadside Full Proof & Chapbook Modal */}
      {dailyModalOpen && (
        <Suspense fallback={null}>
          <BroadsidePressModal
            open={dailyModalOpen}
            parlorUid={parlorIdentity?.uid ?? null}
            cards={dailyBroadside.cards}
            cardsById={archive.cardsById}
            source="daily"
            dateKey={dailyBroadside.vignette.dateKey}
            initialToneId={dailyBroadside.vignette.tone.id}
            onChapbookChange={onChapbookChange}
            onInspectCard={(card) => {
              setDailyModalOpen(false);
              openInspectByCardId(card.id);
            }}
            onClose={() => setDailyModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
    </GalleryPlayContext.Provider>
    </GalleryInspectDeckContext.Provider>
  );
};
