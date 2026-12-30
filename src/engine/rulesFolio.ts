import type { DeckType } from './decks';
import { isBarajaDeck, isEuchreDeck, isTarotDeck } from './decks';
import { getDeckFaceGroundColor, getTarotSealTokens, isTarot78Format } from './cardFormat';

export type RulesFolioLocale = 'en' | 'es';

export type RulesFolioSilhouette = 'standard52' | 'baraja48' | 'euchre24' | 'tarot78';

export type RulesFolioGameId =
  | 'golf'
  | 'euchre'
  | 'truco'
  | 'tarot-spreads'
  | 'freestyle-standard'
  | 'freestyle-baraja'
  | 'freestyle-euchre';

export interface RulesFolioSuitLegendItem {
  /** Canonical suit key passed to the active deck's live Layer 3 SVG glyph renderer. */
  suitKey: string;
  /** Localized suit display name. */
  name: string;
  /** Concise note on role, color pairing, or signature cards in this game. */
  note: string;
}

export interface RulesFolioKeyValue {
  label: string;
  value: string;
}

export interface RulesFolioScoringGroup {
  heading: string;
  items: string[];
}

export interface RulesFolioLocaleEntry {
  title: string;
  silhouetteLabel: string;
  objective: string;
  suitLegendTitle: string;
  /** 'compact-row' collapses equal-suit games into one inline pip strip; 'grid' renders detailed per-suit cards. */
  suitLegendLayout?: 'grid' | 'compact-row';
  rankSummary: string;
  suits: RulesFolioSuitLegendItem[];
  keyValues?: RulesFolioKeyValue[];
  turnFlowTitle: string;
  turnFlow: string[];
  winConditionLabel: string;
  winCondition: string;
  scoringDisclosureLabel?: string;
  scoringGroups?: RulesFolioScoringGroup[];
}

export interface RulesFolioGameDefinition {
  id: RulesFolioGameId;
  silhouette: RulesFolioSilhouette;
  defaultLocale: 'en';
  locales: {
    en: RulesFolioLocaleEntry;
  } & Partial<Record<Exclude<RulesFolioLocale, 'en'>, RulesFolioLocaleEntry>>;
}

export interface ResolvedRulesFolio {
  gameId: RulesFolioGameId;
  silhouette: RulesFolioSilhouette;
  resolvedLocale: RulesFolioLocale;
  availableLocales: RulesFolioLocale[];
  hasMultipleLocales: boolean;
  entry: RulesFolioLocaleEntry;
}

export interface FolioPaperGround {
  /** Layer 1 cardstock cream background hex derived from the active deck. */
  background: string;
  /** Subtle warm cardstock border tone. */
  border: string;
  /** Primary espresso ink for headings and body copy. */
  ink: string;
  /** Secondary warm umber ink for notes and captions. */
  mutedInk: string;
  /** Restrained brass rule & L-bracket accent. */
  brass: string;
}

export const RULES_FOLIO_LOCALE_LABELS: Record<RulesFolioLocale, string> = {
  en: 'EN',
  es: 'ES',
};

export const RULES_FOLIO_REGISTRY: Record<RulesFolioGameId, RulesFolioGameDefinition> = {
  golf: {
    id: 'golf',
    silhouette: 'standard52',
    defaultLocale: 'en',
    locales: {
      en: {
        title: '9-Card Golf',
        silhouetteLabel: 'Standard 52',
        objective: 'Build the lowest-scoring 3×3 parlor tableau across nine holes by swapping high cards and cancelling vertical columns.',
        suitLegendTitle: 'Suits & Card Values',
        suitLegendLayout: 'compact-row',
        rankSummary: 'All four suits are equal — only rank values and vertical column triples affect score.',
        suits: [
          { suitKey: 'Spades', name: 'Spades', note: '' },
          { suitKey: 'Hearts', name: 'Hearts', note: '' },
          { suitKey: 'Diamonds', name: 'Diamonds', note: '' },
          { suitKey: 'Clubs', name: 'Clubs', note: '' },
        ],
        keyValues: [
          { label: '2s', value: '−2 pts (default)' },
          { label: 'Kings', value: '0 pts' },
          { label: 'Aces', value: '1 pt' },
          { label: '3–10', value: 'Face value' },
          { label: 'J & Q', value: '10 pts' },
        ],
        turnFlowTitle: 'Turn Flow',
        turnFlow: [
          'Each player starts with 9 cards face down in a 3×3 grid and flips any 2 cards to open the hole.',
          'On your turn, draw either the face-up top Discard or the hidden top card of the Stock.',
          'Swap the drawn card into any of your 9 grid slots (discarding the replaced card), or discard a Stock draw to pass.',
          'Match all 3 cards of the same rank in any vertical column to cancel that column to 0 points.',
        ],
        winConditionLabel: 'Winning',
        winCondition: 'When one player reveals their ninth card, every other player takes one final turn; lowest total after 9 holes wins.',
        scoringDisclosureLabel: 'Scoring & Edge Cases',
        scoringGroups: [
          {
            heading: 'Column Cancellation',
            items: [
              'Three identical ranks in one vertical column (e.g. three 9s or three Queens) score 0 points for the entire column.',
              'By default, cancellation applies to three 2s as well (scoring 0). Toggle Triple 2s = −6 in House Rules to keep the −6 bonus stack instead.',
              'With Jokers enabled (−2 pts each), toggle Wild Jokers On in House Rules to let Jokers match any rank and cancel a vertical column.',
            ],
          },
          {
            heading: 'House Rules & Final Turn',
            items: [
              'Solo and Live tables let you toggle 2s = −2 (or +2), Triple 2s (0 or −6), Jokers & Wild Jokers, choose 3, 9, or 18 holes, and configure "On Discard" flip.',
              'With "On Discard" enabled, discarding a card drawn from Stock lets you flip one of your remaining face-down grid cards.',
              'Ending the hole first does not penalize you, but every opponent still gets one last draw-and-swap before hidden cards are revealed.',
            ],
          },
        ],
      },
    },
  },

  euchre: {
    id: 'euchre',
    silhouette: 'euchre24',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Parlor Euchre',
        silhouetteLabel: 'Euchre 24',
        objective: 'A brisk four-player partnership trick-taking game played with the 9 through Ace where the Jacks lead the trump suit.',
        suitLegendTitle: 'Suits & Trump Hierarchy',
        rankSummary: 'Trump: Right Bower (J of trump) · Left Bower (J of same color) · A · K · Q · 10 · 9. Plain suits: A · K · Q · J · 10 · 9.',
        suits: [
          { suitKey: 'Spades', name: 'Spades', note: 'Black partner of Clubs (J♣ becomes Left Bower)' },
          { suitKey: 'Hearts', name: 'Hearts', note: 'Red partner of Diamonds (J♦ becomes Left Bower)' },
          { suitKey: 'Diamonds', name: 'Diamonds', note: 'Red partner of Hearts (J♥ becomes Left Bower)' },
          { suitKey: 'Clubs', name: 'Clubs', note: 'Black partner of Spades (J♠ becomes Left Bower)' },
        ],
        keyValues: [
          { label: 'Makers (3–4 tricks)', value: '+1 pt' },
          { label: 'March (all 5)', value: '+2 pts' },
          { label: 'Alone March (all 5)', value: '+4 pts' },
          { label: 'Euchre (defenders 3+)', value: '+2 pts' },
        ],
        turnFlowTitle: 'Turn Flow',
        turnFlow: [
          'Five cards are dealt to each player and 1 card is turned face up from the 4-card kitty to propose trump.',
          'Round 1: Starting left of the dealer, pass or Order Up the turned suit (the dealer picks it up and discards 1 card).',
          'Round 2: If all pass, the up-card turns down and players may name any other suit as trump (Stick the Dealer may require the dealer to call).',
          'Follow the led suit whenever able — remember the Left Bower counts as trump, not its printed suit — over 5 tricks.',
        ],
        winConditionLabel: 'Winning',
        winCondition: 'The calling partnership (Makers) must take at least 3 of 5 tricks to score; first partnership to 10 points wins the rubber.',
        scoringDisclosureLabel: 'Scoring & Edge Cases',
        scoringGroups: [
          {
            heading: 'Bower Rules (Most Common Catch)',
            items: [
              'The Right Bower is the Jack of the trump suit and beats every card in the deck.',
              'The Left Bower is the other Jack of the same color (e.g. J♦ when Hearts are trump). It belongs strictly to the trump suit for the entire hand: you must follow trump with it when trump is led, and you cannot use it to follow its printed suit.',
            ],
          },
          {
            heading: 'Going Alone & Euchres',
            items: [
              'After calling trump, the Maker may announce "Going Alone" — their partner sits out the hand face down.',
              'Winning all 5 tricks alone awards 4 points (3–4 tricks alone still awards 1 point).',
              'If the defenders take 3 or more tricks against the Makers, they score a Euchre worth 2 points.',
            ],
          },
        ],
      },
    },
  },

  truco: {
    id: 'truco',
    silhouette: 'baraja48',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Argentine Truco',
        silhouetteLabel: 'Baraja 48',
        objective: 'A fast 3-card Rioplatense bluffing and trick-taking duel played with a 40-card Spanish deck (8s and 9s removed).',
        suitLegendTitle: 'Suits & Top Trumps',
        rankSummary: '40 cards: 1–7 plus court sota (10, Knave), caballo (11, Knight), rey (12, King). Highest cards are the Anchos (1♠, 1♣) and 7s of Espadas & Oros.',
        suits: [
          { suitKey: 'Espadas', name: 'Espadas (Swords)', note: '1 of Espadas is the #1 card (Ancho de Espadas); 7 is #3' },
          { suitKey: 'Bastos', name: 'Bastos (Clubs)', note: '1 of Bastos is the #2 card (Ancho de Bastos)' },
          { suitKey: 'Oros', name: 'Oros (Coins)', note: '7 of Oros is the #4 card (Siete de Oro)' },
          { suitKey: 'Copas', name: 'Copas (Cups)', note: 'High Envido / Flor value; 7 of Copas is a plain 7' },
        ],
        keyValues: [
          { label: 'Truco / Retruco / Vale 4', value: '2 / 3 / 4 pts' },
          { label: 'Envido / Real Envido', value: '2 / 3 pts' },
          { label: 'Flor (3 same suit)', value: '3 pts' },
          { label: 'Match Target', value: '30 pts (15 malas + 15 buenas)' },
        ],
        turnFlowTitle: 'Turn Flow',
        turnFlow: [
          'Each player receives 3 cards; there is no trump suit and no obligation to follow suit.',
          'First trick only: before playing your card, you may call Envido (a 2-card same-suit point challenge) or Flor (3 cards of one suit, when enabled).',
          'At any point on your turn, raise the hand stakes with Truco (2 pts), Retruco (3 pts), or Vale Cuatro (4 pts) — accept (Quiero) or fold (No quiero).',
          'Play up to 3 tricks (first to win 2 tricks takes the hand); the winner of each trick leads the next.',
        ],
        winConditionLabel: 'Winning',
        winCondition: 'Win 2 of 3 tricks (or force a fold) to claim the hand’s points; first side to 30 points — 15 malas (first half) and 15 buenas (second half) — wins.',
        scoringDisclosureLabel: 'Scoring & Edge Cases',
        scoringGroups: [
          {
            heading: 'Argentine Card Hierarchy (Highest → Lowest)',
            items: [
              '1. 1 of Espadas (Ancho de Espadas) · 2. 1 of Bastos (Ancho de Bastos)',
              '3. 7 of Espadas · 4. 7 of Oros',
              '5. All 3s · 6. All 2s · 7. False Aces (1 of Oros & 1 of Copas)',
              '8. 12s (Rey) · 9. 11s (Caballo) · 10. 10s (Sota)',
              '11. False 7s (7 of Copas & 7 of Bastos) · 12. 6s · 13. 5s · 14. 4s',
            ],
          },
          {
            heading: 'Envido & Flor Scoring',
            items: [
              'Envido counts 20 + the two highest cards of the same suit (court cards 10/11/12 count as 0 for Envido; max score is 33 with a 7 + 6). With three different suits, your highest pip card (0–7) is your score.',
              'Calls can chain before acceptance: Envido (2) + Envido (2) + Real Envido (3), or Falta Envido (worth the points needed by the leader to finish the current 15-point half or the match).',
              'Flor (3 cards of the same suit) overrides Envido and scores 20 + all three card values (max 38). Ties in Envido or Flor go to the mano (first player to act).',
            ],
          },
          {
            heading: 'Tied Tricks (Parda)',
            items: [
              'When two cards of equal rank tie a trick, it is a parda (draw).',
              'Parda on trick 1: whoever wins trick 2 wins the hand outright. If trick 2 also ties, trick 3 decides (and if all three tie, mano wins).',
              'Parda on trick 2 or 3: whoever won trick 1 takes the hand immediately.',
            ],
          },
        ],
      },
      es: {
        title: 'Truco Argentino',
        silhouetteLabel: 'Baraja 48',
        objective: 'Duelo rioplatense de 3 cartas, engaño y jerarquía fija jugado con baraja española de 40 cartas (sin 8 ni 9).',
        suitLegendTitle: 'Palos y Cartas Bravas',
        rankSummary: '40 cartas: del 1 al 7 más sota (10), caballo (11) y rey (12). Mandan los Anchos (1 de Espadas y 1 de Bastos) y los sietes bravos.',
        suits: [
          { suitKey: 'Espadas', name: 'Espadas', note: 'El 1 es el Ancho de Espadas (#1); el 7 de Espadas es #3' },
          { suitKey: 'Bastos', name: 'Bastos', note: 'El 1 es el Ancho de Bastos (#2)' },
          { suitKey: 'Oros', name: 'Oros', note: 'El 7 de Oros es la cuarta carta más alta (#4)' },
          { suitKey: 'Copas', name: 'Copas', note: 'Clave para Envido y Flor; el 7 de Copas es falso' },
        ],
        keyValues: [
          { label: 'Truco / Retruco / Vale 4', value: '2 / 3 / 4 pts' },
          { label: 'Envido / Real Envido', value: '2 / 3 pts' },
          { label: 'Flor (3 del mismo palo)', value: '3 pts' },
          { label: 'Partida completa', value: '30 pts (15 malas + 15 buenas)' },
        ],
        turnFlowTitle: 'Desarrollo de la Mano',
        turnFlow: [
          'Se reparten 3 cartas por jugador; no hay palo de triunfo ni obligación de asistir al palo jugado.',
          'Solo en primera baza: antes de tirar, podés cantar Envido (puntos de dos cartas del mismo palo) o Flor (tres del mismo palo, si está activa).',
          'En cualquier turno podés subir la apuesta con Truco (2), Retruco (3) o Vale Cuatro (4): el rival responde Quiero o No quiero.',
          'Se juegan hasta 3 bazas (gana quien se lleva 2); quien gana una baza sale en la siguiente.',
        ],
        winConditionLabel: 'Victoria',
        winCondition: 'Ganá 2 de las 3 bazas (o hacé ir al mazo al rival) para sumar los tantos; gana el primero en llegar a 30 puntos (15 malas y 15 buenas).',
        scoringDisclosureLabel: 'Jerarquía y Puntuación',
        scoringGroups: [
          {
            heading: 'Jerarquía del Truco (De Mayor a Menor)',
            items: [
              '1. 1 de Espadas (Ancho de Espadas) · 2. 1 de Bastos (Ancho de Bastos)',
              '3. 7 de Espadas · 4. 7 de Oros',
              '5. Todos los 3 · 6. Todos los 2 · 7. Anchos falsos (1 de Oros y 1 de Copas)',
              '8. 12 (Rey) · 9. 11 (Caballo) · 10. 10 (Sota)',
              '11. Sietes falsos (7 de Copas y 7 de Bastos) · 12. 6 · 13. 5 · 14. 4',
            ],
          },
          {
            heading: 'Envido y Flor',
            items: [
              'Dos cartas del mismo palo suman 20 + sus valores (figuras 10/11/12 valen 0; máximo 33 con 7 y 6). Con tres palos distintos vale tu carta numérica más alta (0–7).',
              'Se puede encadenar Envido (2) + Envido (2) + Real Envido (3) o Falta Envido (los tantos que le faltan al puntero para cerrar las malas o la partida).',
              'La Flor (3 cartas del mismo palo) anula el Envido y suma 20 + las tres cartas (máximo 38). En caso de empate gana la mano.',
            ],
          },
          {
            heading: 'Empates (Parda)',
            items: [
              'Si dos cartas de igual jerarquía empatan una baza, la baza queda parda.',
              'Parda en primera: gana la mano quien se lleve la segunda (si también es parda, define la tercera; con tres pardas gana la mano).',
              'Parda en segunda o tercera: gana inmediatamente quien ganó la primera baza.',
            ],
          },
        ],
      },
    },
  },

  'tarot-spreads': {
    id: 'tarot-spreads',
    silhouette: 'tarot78',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Tarot Reading Table',
        silhouetteLabel: 'Tarot 78',
        objective: 'Shuffle, cut, and draw structured spreads from a 78-card deck uniting 22 Major Arcana trumps with four elemental Minor suits.',
        suitLegendTitle: 'Arcana & Minor Suits',
        rankSummary: '22 Major Arcana (0–XXI) plus 56 Minor Arcana: Ace–10 and 4 Courts (Page, Knight, Queen, King).',
        suits: [
          { suitKey: 'Wands', name: 'Wands', note: 'Fire — will, enterprise, momentum & creative spark' },
          { suitKey: 'Cups', name: 'Cups', note: 'Water — emotion, ties, intuition & reflection' },
          { suitKey: 'Swords', name: 'Swords', note: 'Air — intellect, truth, clarity & decisive cuts' },
          { suitKey: 'Pentacles', name: 'Pentacles', note: 'Earth — craft, livelihood, home & material grounding' },
        ],
        keyValues: [
          { label: 'Major Arcana', value: '22 Trumps (0–XXI)' },
          { label: 'Minor Arcana', value: '56 Cards (4 × 14)' },
          { label: 'Spreads', value: '1 · 3 · 5 · 10-card layouts' },
          { label: 'Reversals', value: 'Optional (180° inversion)' },
        ],
        turnFlowTitle: 'Table Flow',
        turnFlow: [
          'Choose a deck edition and shuffle via Riffle, Overhand, Wash, or Cut — toggle Reversals before dealing if desired.',
          'Pick a spread template (Single Draw, Three-Card, Five-Card Cross, or Celtic Cross) or draw freely onto the felt.',
          'Click any card to flip it face up or right-click to open the Card Inspector with pan-and-zoom plus upright & reversed keywords.',
          'Switch to Examine mode at any time to browse all 78 plates in canonical Arcana order.',
        ],
        winConditionLabel: 'Reading Focus',
        winCondition: 'Read Major Arcana as overarching themes and Minor Arcana as day-to-day actions; weigh suit dominance across the full spread.',
        scoringDisclosureLabel: 'Spreads & Reversal Notes',
        scoringGroups: [
          {
            heading: 'Classic Spread Positions',
            items: [
              'Three-Card Line: Past · Present · Future (or Situation · Action · Outcome).',
              'Five-Card Cross: Core Theme, Crossing Influence, Root Cause, Recent Past, and Emerging Direction.',
              'Celtic Cross (10 cards): Six-card inner cross of present forces paired with a four-card staff of outlook and outcome.',
            ],
          },
          {
            heading: 'Upright & Reversed Readings',
            items: [
              'Reversals are optional in Table controls; when disabled, every card deals cleanly upright.',
              'When enabled, a reversed (180°) card can signal internalized energy, delay, blockage, or an invitation to revisit a lesson.',
              'Tarot 78 backs are strictly 180°-symmetrical so reversed cards never telegraph orientation while face down.',
            ],
          },
        ],
      },
    },
  },

  'freestyle-standard': {
    id: 'freestyle-standard',
    silhouette: 'standard52',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Standard 52 Parlor Table',
        silhouetteLabel: 'Standard 52',
        objective: 'An open felt sandbox for shuffling, cutting, dealing, and inspecting 52-card French-suited decks (plus optional Jokers).',
        suitLegendTitle: 'Suits & Deck Composition',
        suitLegendLayout: 'compact-row',
        rankSummary: '52 cards across 4 equal suits (13 cards each: Ace, 2–10, Jack, Queen, King) plus up to 2 optional deck-native Jokers.',
        suits: [
          { suitKey: 'Spades', name: 'Spades', note: '' },
          { suitKey: 'Hearts', name: 'Hearts', note: '' },
          { suitKey: 'Diamonds', name: 'Diamonds', note: '' },
          { suitKey: 'Clubs', name: 'Clubs', note: '' },
        ],
        keyValues: [
          { label: 'Core Deck', value: '52 cards' },
          { label: 'Optional Jokers', value: '0–2 native cards' },
        ],
        turnFlowTitle: 'Table Flow',
        turnFlow: [
          'Use Riffle, Overhand, Wash, or Cut to physically mix the deck with deck-native card audio.',
          'Deal single draws, fans, or multi-card layouts directly onto the tabletop surface.',
          'Right-click any card to Inspect, Flip, or Return to Deck, or right-click empty felt to switch surfaces.',
          'Switch to Examine mode to inspect every face, court plate, and pip pattern up close.',
        ],
        winConditionLabel: 'Playable Games',
        winCondition: 'Looking for a scored match? Switch via the top Menu to 9-Card Golf, Parlor Euchre, or Argentine Truco.',
        scoringDisclosureLabel: 'Table Controls & Shortcuts',
        scoringGroups: [
          {
            heading: 'Quick Controls',
            items: [
              'Right-click empty felt (or open Table settings) to choose among 8 tabletop surfaces from Smoked Velvet to Pentelic Stone.',
              'Hold Shift + Right-Click anywhere if you want the native browser menu over the felt.',
              'Use Examine mode + Inspect Plate to zoom up to 500% and pan across illustrated court plates and engraved card backs.',
            ],
          },
        ],
      },
    },
  },

  'freestyle-baraja': {
    id: 'freestyle-baraja',
    silhouette: 'baraja48',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Baraja 48 Parlor Table',
        silhouetteLabel: 'Baraja 48',
        objective: 'Explore a traditional 48-card Spanish-suited deck with numbered 1–9 pips, three royal courts, and authentic la pinta border cues.',
        suitLegendTitle: 'Spanish Suits & La Pinta',
        rankSummary: '48 cards: 1–9 plus sota (10, Knave), caballo (11, Knight), and rey (12, King). Many games (like Truco) remove 8s and 9s for a 40-card pack.',
        suits: [
          { suitKey: 'Oros', name: 'Oros (Coins)', note: 'Solid continuous frame (0 breaks in la pinta)' },
          { suitKey: 'Copas', name: 'Copas (Cups)', note: '1 center break in the top & bottom frame line' },
          { suitKey: 'Espadas', name: 'Espadas (Swords)', note: '2 symmetrical breaks in the frame line' },
          { suitKey: 'Bastos', name: 'Bastos (Clubs)', note: '3 breaks along the top & bottom border line' },
        ],
        keyValues: [
          { label: 'Full Baraja', value: '48 cards (1–12)' },
          { label: 'Truco / Mus Pack', value: '40 cards (no 8s/9s)' },
        ],
        turnFlowTitle: 'Table Flow',
        turnFlow: [
          'Riffle, cut, or fan the Baraja 48 pack to read suits instantly from corner indices or top-edge la pinta breaks.',
          'Deal cards freely to the felt for Brisca, Escoba, Mus, or solo solitaire layouts.',
          'Right-click any card to Inspect (with pan-and-zoom), flip face up/down, or return it to the pack.',
          'Switch to Argentine Truco from the top Menu for a full scored 40-card match.',
        ],
        winConditionLabel: 'Traditional Cue',
        winCondition: 'Read la pinta (the 0, 1, 2, or 3 breaks in the top border rule) to identify Oros, Copas, Espadas, or Bastos while barely fanning your hand.',
        scoringDisclosureLabel: 'Regional Pack Notes',
        scoringGroups: [
          {
            heading: '48-Card vs. 40-Card Traditions',
            items: [
              'Full 48-card decks (1–12 in all four suits) are traditional for Chinchón, Siete y Media variants, and collector display.',
              '40-card packs drop the 8s and 9s and are the standard for Argentine Truco, Brisca, Escoba del 15, and Tute.',
            ],
          },
        ],
      },
    },
  },

  'freestyle-euchre': {
    id: 'freestyle-euchre',
    silhouette: 'euchre24',
    defaultLocale: 'en',
    locales: {
      en: {
        title: 'Euchre 24 Parlor Table',
        silhouetteLabel: 'Euchre 24',
        objective: 'Handle a crisp 24-card Midwest & parlor Euchre pack (9 through Ace in all four suits) plus optional deck-native Jokers.',
        suitLegendTitle: 'Suits & Pack Structure',
        rankSummary: '24 cards across 4 suits: 9, 10, Jack, Queen, King, Ace — tuned for fast five-trick partnerships.',
        suits: [
          { suitKey: 'Spades', name: 'Spades', note: 'Paired in color with Clubs for Bower trumps' },
          { suitKey: 'Hearts', name: 'Hearts', note: 'Paired in color with Diamonds for Bower trumps' },
          { suitKey: 'Diamonds', name: 'Diamonds', note: 'Paired in color with Hearts for Bower trumps' },
          { suitKey: 'Clubs', name: 'Clubs', note: 'Paired in color with Spades for Bower trumps' },
        ],
        keyValues: [
          { label: 'Core Pack', value: '24 cards (9–A)' },
          { label: 'Bower Pair', value: 'Right & Left Jacks' },
        ],
        turnFlowTitle: 'Table Flow',
        turnFlow: [
          'Shuffle, cut, or deal practice 5-card Euchre hands and a 4-card kitty onto the felt.',
          'Right-click any card to Inspect court plates up close, flip, or return to the stack.',
          'Switch to Examine mode to compare all 24 faces side by side.',
          'Launch Parlor Euchre from the top Menu to play a full scored 4-player match to 10 points.',
        ],
        winConditionLabel: 'Playable Game',
        winCondition: 'Ready to deal for keeps? Open Parlor Euchre from the Menu — your active deck choice carries straight to the table.',
        scoringDisclosureLabel: 'Pack Variants & Notes',
        scoringGroups: [
          {
            heading: '24-Card Pack & Benny Variant',
            items: [
              'Standard North American Euchre uses 24 cards (9–A). Adding 1 Joker ("the Benny" or Best Bower) creates the 25-card British/railroad variant.',
              'Both 4-color parlor decks (Euchre 24) and classic 2-color editions (Barkeater, Looff, Standard) keep same-color Bower pairings unmistakable.',
            ],
          },
        ],
      },
    },
  },
};

export function getRulesFolioDefinition(gameId: RulesFolioGameId): RulesFolioGameDefinition {
  return RULES_FOLIO_REGISTRY[gameId];
}

export function getAvailableFolioLocales(gameId: RulesFolioGameId): RulesFolioLocale[] {
  const def = RULES_FOLIO_REGISTRY[gameId];
  return Object.keys(def.locales) as RulesFolioLocale[];
}

/**
 * Resolves a localized Rules Folio entry with guaranteed fallback to English ('en').
 * Also applies subtle deck-native terminology adaptations (e.g. Thoth's Disks & Princess/Prince/Queen/Knight).
 */
export function resolveRulesFolioEntry(
  gameId: RulesFolioGameId,
  requestedLocale?: string | null,
  deckType?: DeckType | null,
): ResolvedRulesFolio {
  const def = RULES_FOLIO_REGISTRY[gameId];
  const availableLocales = getAvailableFolioLocales(gameId);
  const normalized = requestedLocale?.trim().toLowerCase() as RulesFolioLocale | undefined;

  const resolvedLocale: RulesFolioLocale =
    normalized && availableLocales.includes(normalized) ? normalized : def.defaultLocale;

  const baseEntry = def.locales[resolvedLocale] ?? def.locales.en;
  const entry = adaptEntryForDeck(gameId, baseEntry, deckType);

  return {
    gameId: def.id,
    silhouette: def.silhouette,
    resolvedLocale,
    availableLocales,
    hasMultipleLocales: availableLocales.length > 1,
    entry,
  };
}

function adaptEntryForDeck(
  gameId: RulesFolioGameId,
  entry: RulesFolioLocaleEntry,
  deckType?: DeckType | null,
): RulesFolioLocaleEntry {
  if (gameId === 'tarot-spreads' && deckType === 'thoth') {
    return {
      ...entry,
      rankSummary:
        '22 Major Arcana (0–XXI) plus 56 Minor Arcana: Ace–10 and 4 Courts (Princess, Prince, Queen, Knight).',
      suits: entry.suits.map((suit) =>
        suit.suitKey === 'Pentacles'
          ? {
              suitKey: 'Disks',
              name: 'Disks',
              note: 'Earth — craft, architecture, endurance & material grounding',
            }
          : suit,
      ),
    };
  }
  if (deckType === 'mizan' && gameId === 'freestyle-baraja') {
    return {
      ...entry,
      suitLegendTitle: 'Abbasid Suits & La Pinta',
      suits: [
        { suitKey: 'Oros', name: 'Coins (Oros)', note: 'Continuous frame (0 la pinta breaks) · Burnished astrolabe dinars' },
        { suitKey: 'Copas', name: 'Goblets (Copas)', note: '1 center break in the frame · Turquoise & lapis chalices' },
        { suitKey: 'Espadas', name: 'Scimitars (Espadas)', note: '2 symmetrical frame breaks · Damascus steel blades' },
        { suitKey: 'Bastos', name: 'Polo Sticks (Bastos)', note: '3 breaks along the frame · Inlaid walnut mallets' },
      ],
    };
  }
  if (deckType === 'mizan' && gameId === 'truco') {
    return {
      ...entry,
      suitLegendTitle: 'Abbasid Suits & Top Trumps',
      suits: [
        { suitKey: 'Espadas', name: 'Scimitars (Espadas)', note: '1 of Scimitars is #1 (Ancho de Espadas); 7 is #3' },
        { suitKey: 'Bastos', name: 'Polo Sticks (Bastos)', note: '1 of Polo Sticks is #2 (Ancho de Bastos)' },
        { suitKey: 'Oros', name: 'Coins (Oros)', note: '7 of Coins is #4 (Siete de Oro)' },
        { suitKey: 'Copas', name: 'Goblets (Copas)', note: 'High Envido / Flor value; 7 of Goblets is a plain 7' },
      ],
    };
  }
  return entry;
}

/**
 * Resolves the appropriate Rules Folio game ID for the open CardTable based on active deck silhouette.
 */
export function resolveCardTableFolioGameId(deckType: DeckType): RulesFolioGameId {
  if (isTarotDeck(deckType) || isTarot78Format(deckType)) {
    return 'tarot-spreads';
  }
  if (isBarajaDeck(deckType)) {
    return 'freestyle-baraja';
  }
  if (isEuchreDeck(deckType)) {
    return 'freestyle-euchre';
  }
  return 'freestyle-standard';
}

/**
 * Returns the Layer 1 cream paper stock and coordinated espresso/brass ink tokens
 * derived from the active deck so the Rules Folio reads as a printed house insert.
 */
export function getFolioPaperGround(deckType?: DeckType | null): FolioPaperGround {
  if (deckType && isTarot78Format(deckType)) {
    const tarotTokens = getTarotSealTokens(deckType);
    return {
      background: tarotTokens.cardstockBg,
      border: tarotTokens.cardstockBorder,
      ink: '#1E160E',
      mutedInk: '#54412D',
      brass: '#96712E',
    };
  }

  return {
    background: getDeckFaceGroundColor(deckType),
    border: '#C7B593',
    ink: '#1E160E',
    mutedInk: '#54412D',
    brass: '#96712E',
  };
}
