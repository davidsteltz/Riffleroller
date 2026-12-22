import React, { useMemo, useState } from 'react';
import type { PlayingCard } from '../engine/decks';
import { getCardLore } from '../data/lore';
import {
  RELATIONSHIP_CATEGORIES,
  type CardRelationship,
  type RelationshipCategory,
} from '../data/relationships';

interface LedgerConstellationProps {
  relationships: readonly CardRelationship[];
  cardsById: Map<string, PlayingCard>;
  selectedTieId?: string;
  onSelectTie: (tieId: string) => void;
}

const CATEGORY_COLORS: Record<RelationshipCategory, string> = {
  debt: '#D6AE5E',
  vow: '#EAE0C9',
  rival: '#C8605C',
  unspoken: '#7E9DC8',
  instrument: '#64B28E',
};

function getNodeLabel(cardId: string, card?: PlayingCard): string {
  const lore = getCardLore(cardId);
  if (lore?.character) return lore.character;
  if (!card) return cardId;
  return card.name.replace(/^The\s+/i, '');
}

/**
 * Interactive dark-parlor thread map plotting every connected figure in the
 * current Ledger filter around a compass circle. Hovering or clicking any node
 * illuminates its debts, vows, rivals, unspoken bonds, and instruments.
 */
export const LedgerConstellation: React.FC<LedgerConstellationProps> = ({
  relationships,
  cardsById,
  selectedTieId,
  onSelectTie,
}) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [pinnedNodeId, setPinnedNodeId] = useState<string | null>(null);

  const activeNodeId = hoveredNodeId ?? pinnedNodeId;

  const { nodes, edges } = useMemo(() => {
    const idSet = new Set<string>();
    for (const r of relationships) {
      idSet.add(r.cards[0]);
      idSet.add(r.cards[1]);
    }
    const sortedIds = Array.from(idSet).sort();
    const cx = 360;
    const cy = 225;
    const rx = Math.min(272, 170 + sortedIds.length * 4.5);
    const ry = Math.min(168, 128 + sortedIds.length * 1.8);

    const nodeList = sortedIds.map((id, idx) => {
      const angle = (idx / Math.max(1, sortedIds.length)) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;
      const label = getNodeLabel(id, cardsById.get(id));
      const short = label.length > 22 ? `${label.slice(0, 20)}…` : label;
      const isRight = Math.cos(angle) >= 0;
      const tx = cx + Math.cos(angle) * (rx + 18);
      const ty = cy + Math.sin(angle) * (ry + 16);
      const isMajor = id.includes('major');
      return {
        id,
        label,
        short,
        x,
        y,
        tx,
        ty,
        anchor: Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : isRight ? 'start' : 'end',
        isMajor,
      };
    });

    const nodeMap = new Map(nodeList.map((n) => [n.id, n]));

    const edgeList = relationships
      .map((rel) => {
        const a = nodeMap.get(rel.cards[0]);
        const b = nodeMap.get(rel.cards[1]);
        if (!a || !b) return null;
        // Gently pull quadratic control point toward center for clean parlor arc bundles
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const qx = mx + (cx - mx) * 0.34;
        const qy = my + (cy - my) * 0.34;
        return {
          rel,
          a,
          b,
          d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
          color: CATEGORY_COLORS[rel.category],
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { nodes: nodeList, edges: edgeList };
  }, [relationships, cardsById]);

  const degreeMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of relationships) {
      map.set(r.cards[0], (map.get(r.cards[0]) ?? 0) + 1);
      map.set(r.cards[1], (map.get(r.cards[1]) ?? 0) + 1);
    }
    return map;
  }, [relationships]);

  const connectedToActive = useMemo(() => {
    if (!activeNodeId) return null;
    const set = new Set<string>([activeNodeId]);
    for (const r of relationships) {
      if (r.cards[0] === activeNodeId) set.add(r.cards[1]);
      if (r.cards[1] === activeNodeId) set.add(r.cards[0]);
    }
    return set;
  }, [activeNodeId, relationships]);

  return (
    <div
      data-testid="ledger-constellation"
      className="rounded-xl border border-[#C89B54]/24 bg-[#120F0C] p-3 sm:p-5"
    >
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
        <span className="font-mono text-[10px] text-[#9E9484]">
          Hover or click a figure to isolate threads
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 720 450"
          className="mx-auto block w-full max-w-[720px] select-none"
          role="img"
          aria-label="Interactive relationship constellation map"
        >
          {/* Delicate engraved parlor compass ring */}
          <circle
            cx="360"
            cy="225"
            r="166"
            fill="none"
            stroke="rgba(200,155,84,0.10)"
            strokeWidth="0.9"
            strokeDasharray="3 6"
          />
          <circle
            cx="360"
            cy="225"
            r="84"
            fill="none"
            stroke="rgba(200,155,84,0.08)"
            strokeWidth="0.7"
          />

          {/* Relationship ink threads */}
          {edges.map(({ rel, d, color }) => {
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
                  {rel.title} ({rel.category})
                </title>
              </path>
            );
          })}

          {/* Figure nodes */}
          {nodes.map((node) => {
            const isFocus = node.id === activeNodeId;
            const isHighlighted = !connectedToActive || connectedToActive.has(node.id);
            const deg = degreeMap.get(node.id) ?? 1;
            const r = node.isMajor ? 5.8 : Math.min(6.4, 3.8 + deg * 0.45);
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
                  textAnchor={node.anchor as 'start' | 'middle' | 'end'}
                  fill={isFocus ? '#F7E3AE' : '#CFC5B4'}
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize={nodes.length > 18 ? '9.5' : '11.5'}
                  fontWeight={isFocus ? '700' : '500'}
                >
                  {node.short}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
