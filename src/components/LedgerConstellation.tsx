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
 * Interactive dark-parlor thread map plotting every connected figure in the
 * current Ledger filter around a compass ellipse with adaptive vertical label
 * spacing and hairline leader ticks so names never collide.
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

  const { viewW, viewH, cx, cy, rx, ry, fontSize, nodes, edges } = useMemo(() => {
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
      const label = getNodeLabel(id, cardsById.get(id));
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

    // Identify at most one true top apex and one true bottom apex label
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
        // Place every side label strictly outside the ellipse envelope across its
        // full cap-height band so shoulder labels never touch neighboring dots.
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

      <div className="scrollbar-none w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          className="mx-auto block w-full max-w-[900px] select-none"
          role="img"
          aria-label="Interactive relationship constellation map"
        >
          {/* Delicate engraved parlor compass ellipse */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="rgba(200,155,84,0.10)"
            strokeWidth="0.9"
            strokeDasharray="3 6"
          />
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx * 0.52}
            ry={ry * 0.52}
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

          {/* Figure nodes & collision-resolved labels */}
          {nodes.map((node) => {
            const isFocus = node.id === activeNodeId;
            const isHighlighted = !connectedToActive || connectedToActive.has(node.id);
            const deg = degreeMap.get(node.id) ?? 1;
            const r = node.isMajor ? 5.6 : Math.min(6.2, 3.8 + deg * 0.42);
            const leaderEndX = node.anchor === 'start' ? node.tx - 5 : node.anchor === 'end' ? node.tx + 5 : node.tx;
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
                  fontSize={fontSize}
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
