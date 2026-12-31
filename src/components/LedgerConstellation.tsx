import React, { useMemo, useState } from 'react';
import type { DeckType, PlayingCard } from '../engine/decks';
import { getDeckDefinition } from '../engine/decks';
import { getCardLore } from '../data/lore';
import {
  formatCardFallbackTitle,
  getCardDisplayName,
  PREFIX_TO_DECK,
  RELATIONSHIP_CATEGORIES,
  RELATIONSHIP_CATEGORY_LABELS,
  type CardRelationship,
  type RelationshipCategory,
} from '../data/relationships';

export interface LedgerConstellationProps {
  relationships: readonly CardRelationship[];
  cardsById: Map<string, PlayingCard>;
  selectedTieId?: string;
  onSelectTie: (tieId: string) => void;
  isAllEditions?: boolean;
  deckFilter?: DeckType | 'all';
  onSelectDeck?: (deck: DeckType | 'all') => void;
}

const CATEGORY_COLORS: Record<RelationshipCategory, string> = {
  debt: '#D6AE5E',
  vow: '#EAE0C9',
  rival: '#C8605C',
  unspoken: '#7E9DC8',
  instrument: '#64B28E',
};

interface PositionedLabel {
  id: string;
  tx: number;
  ty: number;
  anchor: 'start' | 'middle' | 'end';
  shifted: boolean;
}

function relaxColumnY(
  items: Array<{ id: string; y: number }>,
  minY: number,
  maxY: number,
  minGap: number
): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  const ys = sorted.map((item) => item.y);

  // Forward pass: push overlapping labels downward
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] - ys[i - 1] < minGap) {
      ys[i] = ys[i - 1] + minGap;
    }
  }
  // Backward pass: pull back inside lower bound without breaking gaps
  if (ys.length > 0 && ys[ys.length - 1] > maxY) {
    ys[ys.length - 1] = maxY;
    for (let i = ys.length - 2; i >= 0; i--) {
      if (ys[i + 1] - ys[i] < minGap) {
        ys[i] = ys[i + 1] - minGap;
      }
    }
  }
  // Clamp top edge cleanly
  if (ys.length > 0 && ys[0] < minY) {
    ys[0] = minY;
    for (let i = 1; i < ys.length; i++) {
      if (ys[i] - ys[i - 1] < minGap) {
        ys[i] = ys[i - 1] + minGap;
      }
    }
  }

  const out = new Map<string, number>();
  for (let i = 0; i < sorted.length; i++) {
    out.set(sorted[i].id, ys[i]);
  }
  return out;
}

/**
 * Ordered list of all 27 deck editions grouped by format for the chord ring.
 */
const FORMAT_ORDERED_DECKS: readonly DeckType[] = [
  // Euchre (24)
  'euchre',
  // Baraja (48)
  'spanish',
  'tarija',
  'mizan',
  // Standard (52)
  'standard',
  'adirondack',
  'thousand-islands',
  'cimarron',
  'la-tigra',
  'quiet-hours',
  'wilder',
  'grimm',
  'wonderland',
  'edo',
  'providence',
  'observatory-52',
  'encore',
  'audubon',
  'amenhotep',
  'urnes',
  // Tarot (78)
  'tarot',
  'thoth',
  'venetia',
  'ben-day',
  'masorah',
  'harvey',
  'sweetgrass',
];

function resolveCardDeckType(cardId: string, card?: PlayingCard): DeckType {
  if (card?.deckType) return card.deckType;
  if (cardId.startsWith('joker-')) {
    const parts = cardId.split('-');
    const candidate = parts.slice(1, -1).join('-') as DeckType;
    if (candidate in PREFIX_TO_DECK) return candidate;
  }
  const prefix = cardId.split('-')[0];
  if (prefix in PREFIX_TO_DECK) {
    return PREFIX_TO_DECK[prefix];
  }
  return 'standard';
}

/**
 * Interactive dark-parlor relationship constellation map.
 * In Single-Edition mode: plots figures along an engraved compass ellipse with collision-relaxed leader lines.
 * In All-Editions mode: plots figures along a wide, un-pinched circular chord ring grouped into 27 edition clusters,
 * with perimeter edition brackets, center-crossing ink threads, and a central celestial rosette callout.
 */
export const LedgerConstellation: React.FC<LedgerConstellationProps> = ({
  relationships,
  cardsById,
  selectedTieId,
  onSelectTie,
  isAllEditions = false,
  deckFilter,
  onSelectDeck,
}) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredDeckId, setHoveredDeckId] = useState<DeckType | null>(null);
  const [pinnedNodeId, setPinnedNodeId] = useState<string | null>(null);

  const activeNodeId = hoveredNodeId ?? pinnedNodeId;
  const isAllMode = Boolean(isAllEditions || deckFilter === 'all' || relationships.length > 40);

  // Compute node degrees across the filtered relationships
  const degreeMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of relationships) {
      map.set(r.cards[0], (map.get(r.cards[0]) ?? 0) + 1);
      map.set(r.cards[1], (map.get(r.cards[1]) ?? 0) + 1);
    }
    return map;
  }, [relationships]);

  // Set of card IDs directly tied to the active figure
  const connectedToActive = useMemo(() => {
    if (!activeNodeId) return null;
    const set = new Set<string>([activeNodeId]);
    for (const r of relationships) {
      if (r.cards[0] === activeNodeId) set.add(r.cards[1]);
      if (r.cards[1] === activeNodeId) set.add(r.cards[0]);
    }
    return set;
  }, [activeNodeId, relationships]);

  // Selected or active relationship details for center callout
  const activeTie = useMemo(() => {
    if (selectedTieId) {
      return relationships.find((r) => r.id === selectedTieId) ?? null;
    }
    if (activeNodeId) {
      return relationships.find((r) => r.cards[0] === activeNodeId || r.cards[1] === activeNodeId) ?? null;
    }
    return null;
  }, [selectedTieId, activeNodeId, relationships]);

  // ─────────────────────────────────────────────────────────────────────────
  // ALL-EDITIONS CIRCULAR CHORD RING GEOMETRY
  // ─────────────────────────────────────────────────────────────────────────
  const chordRingData = useMemo(() => {
    if (!isAllMode) return null;

    const w = 1000;
    const h = 1000;
    const cx = 500;
    const cy = 500;
    const rNode = 360;
    const rArc = 380;
    const rLabel = 408;

    // Collect all unique card IDs
    const idSet = new Set<string>();
    for (const r of relationships) {
      idSet.add(r.cards[0]);
      idSet.add(r.cards[1]);
    }

    // Group card IDs by deck
    const deckCardsMap = new Map<DeckType, string[]>();
    for (const cardId of idSet) {
      const card = cardsById.get(cardId);
      const deck = resolveCardDeckType(cardId, card);
      if (!deckCardsMap.has(deck)) {
        deckCardsMap.set(deck, []);
      }
      deckCardsMap.get(deck)!.push(cardId);
    }

    // Order active decks based on FORMAT_ORDERED_DECKS
    const activeDecks = FORMAT_ORDERED_DECKS.filter((d) => deckCardsMap.has(d) && deckCardsMap.get(d)!.length > 0);
    // Include any active deck not in the static list
    for (const d of deckCardsMap.keys()) {
      if (!activeDecks.includes(d)) {
        activeDecks.push(d);
      }
    }

    const totalActiveCards = Array.from(deckCardsMap.values()).reduce((sum, list) => sum + list.length, 0);
    const numDecks = activeDecks.length;
    // Small gap angle between decks (approx 1.5 - 2 degrees)
    const gapAngle = numDecks > 1 ? Math.min(0.042, (Math.PI * 0.35) / numDecks) : 0;
    const totalGap = numDecks * gapAngle;
    const totalAngleForCards = Math.PI * 2 - totalGap;
    const anglePerCard = totalActiveCards > 0 ? totalAngleForCards / totalActiveCards : 0;

    let currentAngle = -Math.PI / 2; // Start at top 12 o'clock

    interface DeckCluster {
      deckType: DeckType;
      label: string;
      cardCount: number;
      tieCount: number;
      startAngle: number;
      endAngle: number;
      midAngle: number;
      arcPath: string;
      labelX: number;
      labelY: number;
      labelAnchor: 'start' | 'middle' | 'end';
    }

    interface ChordNode {
      id: string;
      deckType: DeckType;
      angle: number;
      x: number;
      y: number;
      displayName: string;
      shortTitle: string;
      isMajor: boolean;
      degree: number;
    }

    const clusters: DeckCluster[] = [];
    const nodeMap = new Map<string, ChordNode>();
    const nodes: ChordNode[] = [];

    for (const deck of activeDecks) {
      const cardIds = deckCardsMap.get(deck) ?? [];
      // Sort cards stably
      cardIds.sort((a, b) => a.localeCompare(b));

      const deckCardCount = cardIds.length;
      const deckSpan = deckCardCount * anglePerCard;
      const startAngle = currentAngle;
      const endAngle = startAngle + deckSpan;
      const midAngle = (startAngle + endAngle) / 2;

      // Arc bracket path along rArc
      const aStart = startAngle + 0.005;
      const aEnd = endAngle - 0.005;
      const ax1 = cx + Math.cos(aStart) * rArc;
      const ay1 = cy + Math.sin(aStart) * rArc;
      const ax2 = cx + Math.cos(aEnd) * rArc;
      const ay2 = cy + Math.sin(aEnd) * rArc;
      const largeArc = aEnd - aStart > Math.PI ? 1 : 0;
      const arcPath = `M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${rArc} ${rArc} 0 ${largeArc} 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}`;

      // Perimeter label coordinates
      const labelX = cx + Math.cos(midAngle) * rLabel;
      const labelY = cy + Math.sin(midAngle) * rLabel;
      const cosMid = Math.cos(midAngle);
      const labelAnchor: 'start' | 'middle' | 'end' =
        cosMid > 0.38 ? 'start' : cosMid < -0.38 ? 'end' : 'middle';

      let defLabel = deck.toUpperCase();
      try {
        const def = getDeckDefinition(deck);
        defLabel = def.label;
      } catch {
        // fallback to uppercase deck slug
      }

      // Count ties belonging to this deck
      let tieCount = 0;
      for (const r of relationships) {
        if (r.deckType === deck) tieCount++;
      }

      clusters.push({
        deckType: deck,
        label: defLabel,
        cardCount: deckCardCount,
        tieCount,
        startAngle,
        endAngle,
        midAngle,
        arcPath,
        labelX,
        labelY,
        labelAnchor,
      });

      // Position individual nodes along rNode
      for (let i = 0; i < deckCardCount; i++) {
        const id = cardIds[i];
        const angle = startAngle + (i + 0.5) * (deckSpan / deckCardCount);
        const x = cx + Math.cos(angle) * rNode;
        const y = cy + Math.sin(angle) * rNode;
        const card = cardsById.get(id);
        const fallback = formatCardFallbackTitle(id, card);
        const isMajor = id.includes('major');
        const deg = degreeMap.get(id) ?? 1;

        const nodeObj: ChordNode = {
          id,
          deckType: deck,
          angle,
          x,
          y,
          displayName: fallback.disambiguatedTitle,
          shortTitle: fallback.title,
          isMajor,
          degree: deg,
        };

        nodes.push(nodeObj);
        nodeMap.set(id, nodeObj);
      }

      currentAngle = endAngle + gapAngle;
    }

    // Build center-sweeping Bezier chords
    const chordList = relationships
      .map((rel) => {
        const a = nodeMap.get(rel.cards[0]);
        const b = nodeMap.get(rel.cards[1]);
        if (!a || !b) return null;

        // Quadratic curve pulled toward center (cx, cy)
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const qx = cx * 0.76 + mx * 0.24;
        const qy = cy * 0.76 + my * 0.24;

        return {
          rel,
          a,
          b,
          d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
          color: CATEGORY_COLORS[rel.category],
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return {
      viewW: w,
      viewH: h,
      cx,
      cy,
      rNode,
      rArc,
      clusters,
      nodes,
      chords: chordList,
      totalCards: totalActiveCards,
    };
  }, [isAllMode, relationships, cardsById, degreeMap]);

  // ─────────────────────────────────────────────────────────────────────────
  // SINGLE-EDITION COMPASS ELLIPSE GEOMETRY
  // ─────────────────────────────────────────────────────────────────────────
  const ellipseData = useMemo(() => {
    if (isAllMode) return null;

    const idSet = new Set<string>();
    for (const r of relationships) {
      idSet.add(r.cards[0]);
      idSet.add(r.cards[1]);
    }
    const sortedIds = Array.from(idSet).sort();
    const n = sortedIds.length;

    const w = 900;
    const centerX = w / 2;
    const fSize = n > 30 ? 10 : n > 18 ? 10.8 : 12;
    const minGap = n > 30 ? 16.5 : n > 18 ? 19 : 23;
    const sideMaxCount = Math.ceil(n / 2);
    const radY = Math.max(152, (sideMaxCount * minGap) / 2 + (n > 30 ? 14 : 6));
    const h = Math.max(460, Math.round(radY * 2 + 128));
    const centerY = h / 2;
    const radX = Math.min(252, 165 + n * 1.65);

    const rawNodes = sortedIds.map((id, idx) => {
      const angle = (idx / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radX;
      const y = centerY + Math.sin(angle) * radY;
      const card = cardsById.get(id);
      const label = getCardDisplayName(id, card);
      const short = label.length > 22 ? `${label.slice(0, 20)}…` : label;
      const isMajor = id.includes('major');
      return {
        id,
        angle,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        label,
        short,
        x,
        y,
        isMajor,
      };
    });

    const topApexCandidate = rawNodes
      .filter((nd) => Math.abs(nd.cos) < 0.14 && nd.sin < 0)
      .sort((a, b) => Math.abs(a.cos) - Math.abs(b.cos))[0];
    const bottomApexCandidate = rawNodes
      .filter((nd) => Math.abs(nd.cos) < 0.14 && nd.sin > 0)
      .sort((a, b) => Math.abs(a.cos) - Math.abs(b.cos))[0];

    const topId = topApexCandidate?.id ?? null;
    const bottomId = bottomApexCandidate?.id ?? null;

    const leftItems = rawNodes
      .filter((nd) => nd.id !== topId && nd.id !== bottomId && nd.cos < 0)
      .map((nd) => ({ id: nd.id, y: nd.y }));
    const rightItems = rawNodes
      .filter((nd) => nd.id !== topId && nd.id !== bottomId && nd.cos >= 0)
      .map((nd) => ({ id: nd.id, y: nd.y }));

    const minLabelY = topId ? centerY - radY + 4 : 32;
    const maxLabelY = bottomId ? centerY + radY - 4 : h - 32;
    const leftSolvedY = relaxColumnY(leftItems, minLabelY, maxLabelY, minGap);
    const rightSolvedY = relaxColumnY(rightItems, minLabelY, maxLabelY, minGap);

    const posMap = new Map<string, PositionedLabel>();
    for (const nd of rawNodes) {
      if (nd.id === topId) {
        posMap.set(nd.id, {
          id: nd.id,
          tx: nd.x,
          ty: nd.y - 20,
          anchor: 'middle',
          shifted: false,
        });
      } else if (nd.id === bottomId) {
        posMap.set(nd.id, {
          id: nd.id,
          tx: nd.x,
          ty: nd.y + 24,
          anchor: 'middle',
          shifted: false,
        });
      } else {
        const isRight = nd.cos >= 0;
        const solvedY = (isRight ? rightSolvedY.get(nd.id) : leftSolvedY.get(nd.id)) ?? nd.y;
        const dyMin = Math.max(0, Math.abs(solvedY - centerY) - 9);
        const dyNorm = Math.min(1, dyMin / radY);
        const ellipseHalfW = radX * Math.sqrt(Math.max(0, 1 - dyNorm * dyNorm));
        const labelPad = n > 30 ? 20 : 18;
        const tx = isRight
          ? Math.max(nd.x + 16, centerX + ellipseHalfW + labelPad)
          : Math.min(nd.x - 16, centerX - ellipseHalfW - labelPad);
        const dist = Math.hypot(tx - nd.x, solvedY - nd.y);
        posMap.set(nd.id, {
          id: nd.id,
          tx,
          ty: solvedY,
          anchor: isRight ? 'start' : 'end',
          shifted: dist > 20,
        });
      }
    }

    const nodeList = rawNodes.map((nd) => {
      const pos = posMap.get(nd.id)!;
      return {
        ...nd,
        tx: pos.tx,
        ty: pos.ty,
        anchor: pos.anchor,
        shifted: pos.shifted,
      };
    });

    const nodeMap = new Map(nodeList.map((nd) => [nd.id, nd]));

    const edgeList = relationships
      .map((rel) => {
        const a = nodeMap.get(rel.cards[0]);
        const b = nodeMap.get(rel.cards[1]);
        if (!a || !b) return null;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const qx = mx + (centerX - mx) * 0.34;
        const qy = my + (centerY - my) * 0.34;
        return {
          rel,
          a,
          b,
          d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
          color: CATEGORY_COLORS[rel.category],
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return {
      viewW: w,
      viewH: h,
      cx: centerX,
      cy: centerY,
      rx: radX,
      ry: radY,
      fontSize: fSize,
      nodes: nodeList,
      edges: edgeList,
    };
  }, [isAllMode, relationships, cardsById]);

  // Active hovered node details
  const activeNodeDetails = useMemo(() => {
    if (!activeNodeId) return null;
    const card = cardsById.get(activeNodeId);
    const fallback = formatCardFallbackTitle(activeNodeId, card);
    const ties = relationships.filter(
      (r) => r.cards[0] === activeNodeId || r.cards[1] === activeNodeId
    );
    return {
      id: activeNodeId,
      title: fallback.title,
      character: fallback.character,
      deckName: fallback.deckName,
      editionSubtitle: fallback.editionSubtitle,
      disambiguatedTitle: fallback.disambiguatedTitle,
      tiesCount: ties.length,
      ties,
    };
  }, [activeNodeId, cardsById, relationships]);

  return (
    <div
      data-testid="ledger-constellation"
      className="relative rounded-2xl border border-[#C89B54]/24 bg-[#120F0C] p-3 sm:p-5"
    >
      {/* Legend & Instructions */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          {RELATIONSHIP_CATEGORIES.map((cat) => (
            <span key={cat.id} className="inline-flex items-center gap-1.5 text-[#C8BEAD]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[cat.id] }}
              />
              {cat.label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[#9E9484]">
            {isAllMode
              ? 'Hover any figure or perimeter edition to isolate threads'
              : 'Hover or click a figure to isolate threads'}
          </span>
          {activeNodeId && (
            <button
              type="button"
              onClick={() => {
                setHoveredNodeId(null);
                setPinnedNodeId(null);
              }}
              className="text-[10px] font-mono text-[#D4AB60] hover:text-[#FAF5E8] underline"
            >
              Reset focus
            </button>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          VIEW A: ALL-EDITIONS UN-PINCHED CIRCULAR CHORD RING
          ───────────────────────────────────────────────────────────────────── */}
      {isAllMode && chordRingData ? (
        <div className="relative mx-auto w-full max-w-[880px] aspect-square">
          <svg
            viewBox={`0 0 ${chordRingData.viewW} ${chordRingData.viewH}`}
            className="h-full w-full select-none"
            role="img"
            aria-label="All-Editions interactive circular chord ring"
          >
            {/* Celestial background rings */}
            <circle
              cx={chordRingData.cx}
              cy={chordRingData.cy}
              r={chordRingData.rNode}
              fill="none"
              stroke="rgba(200,155,84,0.12)"
              strokeWidth="0.8"
              strokeDasharray="2 5"
            />
            <circle
              cx={chordRingData.cx}
              cy={chordRingData.cy}
              r={chordRingData.rNode * 0.65}
              fill="none"
              stroke="rgba(200,155,84,0.06)"
              strokeWidth="0.6"
            />
            <circle
              cx={chordRingData.cx}
              cy={chordRingData.cy}
              r={chordRingData.rNode * 0.35}
              fill="none"
              stroke="rgba(200,155,84,0.05)"
              strokeWidth="0.6"
            />

            {/* Perimeter Edition Arcs & Labels */}
            {chordRingData.clusters.map((cluster) => {
              const isDeckHovered = hoveredDeckId === cluster.deckType;
              const hasActiveNode =
                activeNodeId &&
                chordRingData.nodes.some(
                  (n) => n.id === activeNodeId && n.deckType === cluster.deckType
                );

              return (
                <g
                  key={cluster.deckType}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => setHoveredDeckId(cluster.deckType)}
                  onMouseLeave={() => setHoveredDeckId(null)}
                  onClick={() => onSelectDeck?.(cluster.deckType)}
                >
                  <path
                    d={cluster.arcPath}
                    fill="none"
                    stroke={
                      isDeckHovered || hasActiveNode
                        ? '#F3D89A'
                        : 'rgba(200,155,84,0.38)'
                    }
                    strokeWidth={isDeckHovered || hasActiveNode ? 2.4 : 1.2}
                    strokeLinecap="round"
                  />
                  <text
                    x={cluster.labelX}
                    y={cluster.labelY + 3.5}
                    textAnchor={cluster.labelAnchor}
                    fill={isDeckHovered || hasActiveNode ? '#F5DFAD' : '#A89E8D'}
                    fontFamily="Cinzel, Cormorant Garamond, serif"
                    fontSize={9.2}
                    fontWeight={isDeckHovered || hasActiveNode ? '700' : '500'}
                    letterSpacing="0.08em"
                    className="transition-colors duration-150"
                  >
                    {cluster.label.toUpperCase()}
                  </text>
                  <title>
                    {cluster.label} ({cluster.tieCount} ties · {cluster.cardCount} plates) — Click to inspect edition
                  </title>
                </g>
              );
            })}

            {/* Relationship Ink Chords */}
            {chordRingData.chords.map(({ rel, a, b, d, color }) => {
              const isSelected = rel.id === selectedTieId;
              const touchesActive =
                !activeNodeId || rel.cards[0] === activeNodeId || rel.cards[1] === activeNodeId;
              const touchesHoveredDeck =
                !hoveredDeckId || rel.deckType === hoveredDeckId;

              let opacity = 0.22;
              let strokeWidth = 1.0;

              if (isSelected) {
                opacity = 0.98;
                strokeWidth = 2.8;
              } else if (activeNodeId) {
                if (touchesActive) {
                  opacity = 0.92;
                  strokeWidth = 2.0;
                } else {
                  opacity = 0.03;
                  strokeWidth = 0.6;
                }
              } else if (hoveredDeckId) {
                if (touchesHoveredDeck) {
                  opacity = 0.88;
                  strokeWidth = 1.8;
                } else {
                  opacity = 0.04;
                  strokeWidth = 0.6;
                }
              }

              return (
                <path
                  key={rel.id}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  opacity={opacity}
                  onClick={() => onSelectTie(rel.id)}
                  className="cursor-pointer transition-opacity duration-200"
                >
                  <title>
                    {rel.title} ({RELATIONSHIP_CATEGORY_LABELS[rel.category]}) · {a.shortTitle} ↔ {b.shortTitle}
                  </title>
                </path>
              );
            })}

            {/* Card Figure Nodes */}
            {chordRingData.nodes.map((node) => {
              const isFocus = node.id === activeNodeId;
              const isHighlighted = !connectedToActive || connectedToActive.has(node.id);
              const isDeckMatch = !hoveredDeckId || node.deckType === hoveredDeckId;
              const r = isFocus ? 5.8 : node.isMajor ? 3.8 : Math.min(3.6, 2.0 + node.degree * 0.35);

              const opacity = isFocus
                ? 1
                : activeNodeId
                ? isHighlighted
                  ? 0.95
                  : 0.12
                : hoveredDeckId
                ? isDeckMatch
                  ? 0.95
                  : 0.2
                : 0.85;

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onClick={() => {
                    setPinnedNodeId((prev) => (prev === node.id ? null : node.id));
                    const firstTie = relationships.find(
                      (rel) => rel.cards[0] === node.id || rel.cards[1] === node.id
                    );
                    if (firstTie) onSelectTie(firstTie.id);
                  }}
                  className="cursor-pointer"
                  opacity={opacity}
                >
                  {isFocus && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={r + 5}
                      fill="rgba(216,174,94,0.22)"
                      stroke="#E8C882"
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={r}
                    fill={isFocus ? '#F6DE9F' : node.isMajor ? '#C89B54' : '#E7DEC8'}
                    stroke="#18120B"
                    strokeWidth="1.0"
                  />
                  <title>
                    {node.displayName} ({node.degree} {node.degree === 1 ? 'tie' : 'ties'})
                  </title>
                </g>
              );
            })}

            {/* Central Celestial Clearing: Rosette & Focus Callout */}
            <g
              transform={`translate(${chordRingData.cx}, ${chordRingData.cy})`}
              className="pointer-events-none select-none"
            >
              {activeNodeDetails ? (
                /* Focused Figure Details */
                <g textAnchor="middle">
                  <circle
                    r={128}
                    fill="#15120E"
                    stroke="rgba(200,155,84,0.3)"
                    strokeWidth="1"
                    className="shadow-2xl"
                  />
                  <text
                    y={-48}
                    fill="#CFA962"
                    fontFamily="monospace"
                    fontSize={9.5}
                    letterSpacing="0.16em"
                  >
                    {activeNodeDetails.deckName.toUpperCase()}
                  </text>
                  <text
                    y={-22}
                    fill="#FAF5E8"
                    fontFamily="Cinzel, Cormorant Garamond, serif"
                    fontSize={15}
                    fontWeight="600"
                  >
                    {activeNodeDetails.title.length > 22
                      ? `${activeNodeDetails.title.slice(0, 20)}…`
                      : activeNodeDetails.title}
                  </text>
                  {activeNodeDetails.character && (
                    <text
                      y={-3}
                      fill="#C8BEAD"
                      fontFamily="Cormorant Garamond, serif"
                      fontSize={11.5}
                      fontStyle="italic"
                    >
                      {activeNodeDetails.character}
                    </text>
                  )}
                  <line
                    x1={-36}
                    y1={14}
                    x2={36}
                    y2={14}
                    stroke="rgba(200,155,84,0.3)"
                    strokeWidth="0.8"
                  />
                  <text
                    y={32}
                    fill="#D4AB60"
                    fontFamily="monospace"
                    fontSize={10.5}
                    fontWeight="500"
                  >
                    {activeNodeDetails.tiesCount}{' '}
                    {activeNodeDetails.tiesCount === 1 ? 'PARLOR TIE' : 'PARLOR TIES'}
                  </text>
                  <text
                    y={52}
                    fill="#8E8575"
                    fontFamily="sans-serif"
                    fontSize={9}
                  >
                    Click to pin or inspect pairing
                  </text>
                </g>
              ) : activeTie ? (
                /* Active Tie Scene Callout */
                <g textAnchor="middle">
                  <circle
                    r={124}
                    fill="#15120E"
                    stroke="rgba(200,155,84,0.28)"
                    strokeWidth="1"
                  />
                  <text
                    y={-40}
                    fill="#CFA962"
                    fontFamily="monospace"
                    fontSize={9}
                    letterSpacing="0.14em"
                  >
                    {RELATIONSHIP_CATEGORY_LABELS[activeTie.category].toUpperCase()}
                  </text>
                  <text
                    y={-18}
                    fill="#FAF5E8"
                    fontFamily="Cinzel, Cormorant Garamond, serif"
                    fontSize={14}
                    fontWeight="600"
                  >
                    {activeTie.title.length > 24
                      ? `${activeTie.title.slice(0, 22)}…`
                      : activeTie.title}
                  </text>
                  <line
                    x1={-30}
                    y1={2}
                    x2={30}
                    y2={2}
                    stroke="rgba(200,155,84,0.3)"
                    strokeWidth="0.8"
                  />
                  <text
                    y={22}
                    fill="#D4CBB9"
                    fontFamily="Cormorant Garamond, serif"
                    fontSize={11.5}
                    fontStyle="italic"
                  >
                    {getCardDisplayName(activeTie.cards[0], cardsById.get(activeTie.cards[0]))}
                  </text>
                  <text
                    y={38}
                    fill="#C89B54"
                    fontFamily="monospace"
                    fontSize={9}
                  >
                    ◆
                  </text>
                  <text
                    y={54}
                    fill="#D4CBB9"
                    fontFamily="Cormorant Garamond, serif"
                    fontSize={11.5}
                    fontStyle="italic"
                  >
                    {getCardDisplayName(activeTie.cards[1], cardsById.get(activeTie.cards[1]))}
                  </text>
                </g>
              ) : (
                /* Default Celestial Rosette */
                <g textAnchor="middle">
                  {/* Decorative cardinal compass spokes */}
                  <line x1={0} y1={-70} x2={0} y2={-45} stroke="rgba(200,155,84,0.22)" strokeWidth="0.8" />
                  <line x1={0} y1={45} x2={0} y2={70} stroke="rgba(200,155,84,0.22)" strokeWidth="0.8" />
                  <line x1={-70} y1={0} x2={-45} y2={0} stroke="rgba(200,155,84,0.22)" strokeWidth="0.8" />
                  <line x1={45} y1={0} x2={70} y2={0} stroke="rgba(200,155,84,0.22)" strokeWidth="0.8" />

                  <text
                    y={-24}
                    fill="#CFA962"
                    fontFamily="monospace"
                    fontSize={9.5}
                    letterSpacing="0.22em"
                  >
                    ALL EDITIONS
                  </text>
                  <text
                    y={2}
                    fill="#FAF5E8"
                    fontFamily="Cinzel, Cormorant Garamond, serif"
                    fontSize={17}
                    fontWeight="600"
                  >
                    The Parlor Ledger
                  </text>
                  <text
                    y={24}
                    fill="#A89E8D"
                    fontFamily="monospace"
                    fontSize={10}
                  >
                    {relationships.length} TIES · 27 EDITIONS
                  </text>
                  <text
                    y={44}
                    fill="#6E6556"
                    fontFamily="sans-serif"
                    fontSize={8.5}
                    letterSpacing="0.04em"
                  >
                    Hover any node or perimeter bracket
                  </text>
                </g>
              )}
            </g>
          </svg>
        </div>
      ) : ellipseData ? (
        /* ─────────────────────────────────────────────────────────────────────
           VIEW B: SINGLE-EDITION COMPASS ELLIPSE
           ───────────────────────────────────────────────────────────────────── */
        <div className="scrollbar-none w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${ellipseData.viewW} ${ellipseData.viewH}`}
            className="mx-auto block w-full max-w-[900px] select-none"
            role="img"
            aria-label="Interactive single-edition relationship constellation map"
          >
            {/* Compass ellipse outline */}
            <ellipse
              cx={ellipseData.cx}
              cy={ellipseData.cy}
              rx={ellipseData.rx}
              ry={ellipseData.ry}
              fill="none"
              stroke="rgba(200,155,84,0.10)"
              strokeWidth="0.9"
              strokeDasharray="3 6"
            />
            <ellipse
              cx={ellipseData.cx}
              cy={ellipseData.cy}
              rx={ellipseData.rx * 0.52}
              ry={ellipseData.ry * 0.52}
              fill="none"
              stroke="rgba(200,155,84,0.08)"
              strokeWidth="0.7"
            />

            {/* Relationship ink threads */}
            {ellipseData.edges.map(({ rel, d, color }) => {
              const isSelected = rel.id === selectedTieId;
              const touchesActive =
                !activeNodeId || rel.cards[0] === activeNodeId || rel.cards[1] === activeNodeId;
              const opacity = isSelected
                ? 0.95
                : activeNodeId
                ? touchesActive
                  ? 0.88
                  : 0.08
                : 0.34;
              return (
                <path
                  key={rel.id}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={isSelected ? 2.6 : touchesActive && activeNodeId ? 2.0 : 1.1}
                  strokeLinecap="round"
                  opacity={opacity}
                  onClick={() => onSelectTie(rel.id)}
                  className="cursor-pointer transition-opacity duration-200"
                >
                  <title>
                    {rel.title} ({RELATIONSHIP_CATEGORY_LABELS[rel.category]})
                  </title>
                </path>
              );
            })}

            {/* Figure nodes & collision-resolved labels */}
            {ellipseData.nodes.map((node) => {
              const isFocus = node.id === activeNodeId;
              const isHighlighted = !connectedToActive || connectedToActive.has(node.id);
              const deg = degreeMap.get(node.id) ?? 1;
              const r = node.isMajor ? 5.6 : Math.min(6.2, 3.8 + deg * 0.42);
              const leaderEndX =
                node.anchor === 'start'
                  ? node.tx - 5
                  : node.anchor === 'end'
                  ? node.tx + 5
                  : node.tx;

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onClick={() => {
                    setPinnedNodeId((prev) => (prev === node.id ? null : node.id));
                    const firstTie = relationships.find(
                      (rel) => rel.cards[0] === node.id || rel.cards[1] === node.id
                    );
                    if (firstTie) onSelectTie(firstTie.id);
                  }}
                  className="cursor-pointer"
                  opacity={isHighlighted ? 1 : 0.25}
                >
                  {node.shifted && (
                    <line
                      x1={node.x}
                      y1={node.y}
                      x2={leaderEndX}
                      y2={node.ty}
                      stroke={isFocus ? 'rgba(232,200,130,0.58)' : 'rgba(200,155,84,0.22)'}
                      strokeWidth="0.7"
                    />
                  )}
                  {isFocus && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={r + 5}
                      fill="rgba(216,174,94,0.18)"
                      stroke="#E8C882"
                      strokeWidth="0.9"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={r}
                    fill={isFocus ? '#F6DE9F' : node.isMajor ? '#C89B54' : '#E7DEC8'}
                    stroke="#18120B"
                    strokeWidth="1.2"
                  />
                  <text
                    x={node.tx}
                    y={node.ty + 3.5}
                    textAnchor={node.anchor}
                    fill={isFocus ? '#F7E3AE' : '#CFC5B4'}
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontSize={ellipseData.fontSize}
                    fontWeight={isFocus ? '700' : '500'}
                  >
                    {node.short}
                  </text>
                  <title>
                    {node.label} ({deg} {deg === 1 ? 'tie' : 'ties'})
                  </title>
                </g>
              );
            })}
          </svg>
        </div>
      ) : null}
    </div>
  );
};
