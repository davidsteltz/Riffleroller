import type { EuchrePhase, EuchreSuit } from './euchreEngine';
import type { GolfPhase } from './golfEngine';
import type { MtPhase } from './mexicanTrainEngine';
import type { TrucoPhase } from './trucoEngine';

export interface GameplayHudMetric {
  id: string;
  label: string;
  value: string;
  tone?: 'neutral' | 'gold' | 'silver' | 'alert';
}

export interface EuchreHudSummaryInput {
  myTeamLabel: string;
  myScore: number;
  oppTeamLabel: string;
  oppScore: number;
  targetScore: number;
  handNumber: number;
  phase: EuchrePhase;
  completedTricksCount: number;
  tricksWonMyTeam: number;
  tricksWonOppTeam: number;
  trump: EuchreSuit | null;
  ledSuit: EuchreSuit | null;
  dealerName: string;
  turnSeatName: string;
  isMyTurn: boolean;
  aloneSeatName?: string | null;
  makerTeamLabel?: string | null;
}

export interface EuchreHudSummary {
  scoreText: string;
  trickStatus: string;
  leadStatus: string;
  trumpStatus: string;
  tricksWonText: string;
  metrics: GameplayHudMetric[];
}

export interface TrucoHudSummaryInput {
  myTeamLabel: string;
  myScore: number;
  oppTeamLabel: string;
  oppScore: number;
  targetScore: number;
  handNumber: number;
  phase: TrucoPhase;
  completedTricksCount: number;
  currentTrickLeaderName: string | null;
  manoName: string;
  turnSeatName: string;
  isMyTurn: boolean;
  trucoLevel: 0 | 1 | 2 | 3;
  envidoCount: number;
  hasFlor: boolean;
  florEnabled: boolean;
}

export interface TrucoHudSummary {
  scoreText: string;
  trickStatus: string;
  stakeShort: string;
  stakeFull: string;
  leadStatus: string;
  envidoStatus: string;
  metrics: GameplayHudMetric[];
}

export interface GolfHudSummaryInput {
  holeNumber: number;
  totalHoles: number;
  phase: GolfPhase;
  viewerScore: number;
  viewerHasCompletedHoles: boolean;
  leaderName: string | null;
  leaderScore: number | null;
  finalRoundTriggered: boolean;
  deckCount: number;
  isLobbyWaiting: boolean;
}

export interface GolfHudSummary {
  holeStatus: string;
  phaseStatus: string;
  scoreStatus: string;
  leaderStatus: string | null;
  metrics: GameplayHudMetric[];
}

export interface MexicanTrainHudSummaryInput {
  setLabelShort: string;
  roundNumber: number;
  enginePip: number;
  boneyardCount: number;
  viewerScore: number;
  viewerTilesLeft: number;
  isMyTurn: boolean;
  turnSeatName: string;
  hasPendingDouble: boolean;
  mustSatisfyOwnDouble: boolean;
  phase: MtPhase;
}

export interface MexicanTrainHudSummary {
  roundStatus: string;
  engineStatus: string;
  turnStatus: string;
  scoreStatus: string;
  metrics: GameplayHudMetric[];
}

export const EUCHRE_SUIT_GLYPHS: Record<EuchreSuit, string> = {
  Spades: '♠',
  Hearts: '♥',
  Clubs: '♣',
  Diamonds: '♦',
};

const TRUCO_STAKE_SHORT: Record<0 | 1 | 2 | 3, string> = {
  0: 'Simple',
  1: 'Truco',
  2: 'Retruco',
  3: 'Vale 4',
};

const TRUCO_STAKE_FULL: Record<0 | 1 | 2 | 3, string> = {
  0: 'Simple (1 pt)',
  1: 'Truco (2 pts)',
  2: 'Retruco (3 pts)',
  3: 'Vale Cuatro (4 pts)',
};

export function formatTeamScore(
  myLabel: string,
  myScore: number,
  oppLabel: string,
  oppScore: number,
  targetScore?: number
): string {
  const suffix = targetScore ? ` / ${targetScore}` : '';
  return `${myLabel} ${myScore}–${oppScore} ${oppLabel}${suffix}`;
}

export function getEuchreHudSummary(input: EuchreHudSummaryInput): EuchreHudSummary {
  const scoreText = formatTeamScore(
    input.myTeamLabel,
    input.myScore,
    input.oppTeamLabel,
    input.oppScore,
    input.targetScore
  );

  let trickStatus: string;
  switch (input.phase) {
    case 'bidding_r1':
      trickStatus = 'Bid R1';
      break;
    case 'bidding_r2':
      trickStatus = 'Bid R2';
      break;
    case 'dealer_discard':
      trickStatus = 'Dealer Discard';
      break;
    case 'hand_complete':
      trickStatus = 'Hand Complete';
      break;
    case 'match_complete':
      trickStatus = 'Match Complete';
      break;
    case 'trick_complete':
      trickStatus = `Trick ${Math.min(5, Math.max(1, input.completedTricksCount))}/5`;
      break;
    case 'playing':
    default:
      trickStatus = `Trick ${Math.min(5, input.completedTricksCount + 1)}/5`;
      break;
  }

  const trumpStatus = input.trump
    ? `${EUCHRE_SUIT_GLYPHS[input.trump]} ${input.trump}`
    : 'No trump yet';

  let leadStatus: string;
  if (input.ledSuit) {
    leadStatus = `Led ${EUCHRE_SUIT_GLYPHS[input.ledSuit]} ${input.ledSuit}`;
  } else if (input.phase === 'playing') {
    leadStatus = input.isMyTurn ? 'Your lead' : `${input.turnSeatName} leads`;
  } else if (input.phase === 'bidding_r1' || input.phase === 'bidding_r2') {
    leadStatus = input.isMyTurn ? 'Your call' : `${input.turnSeatName} to call`;
  } else if (input.phase === 'dealer_discard') {
    leadStatus = `${input.dealerName} discards`;
  } else {
    leadStatus = `Dealer: ${input.dealerName}`;
  }

  const tricksWonText = `${input.tricksWonMyTeam}–${input.tricksWonOppTeam}`;

  const metrics: GameplayHudMetric[] = [
    { id: 'hand', label: 'Hand', value: `#${input.handNumber}`, tone: 'silver' },
    { id: 'trick', label: 'Stage', value: trickStatus, tone: 'neutral' },
    {
      id: 'trump',
      label: 'Trump',
      value: input.makerTeamLabel && input.trump ? `${trumpStatus} (${input.makerTeamLabel})` : trumpStatus,
      tone: input.trump ? 'gold' : 'silver',
    },
    { id: 'lead', label: 'Lead', value: leadStatus, tone: input.ledSuit ? 'neutral' : 'silver' },
    { id: 'tricks', label: 'Tricks', value: tricksWonText, tone: 'neutral' },
    { id: 'dealer', label: 'Dealer', value: input.dealerName, tone: 'silver' },
  ];

  if (input.aloneSeatName) {
    metrics.push({
      id: 'alone',
      label: 'Lone Hand',
      value: input.aloneSeatName,
      tone: 'gold',
    });
  }

  return {
    scoreText,
    trickStatus,
    leadStatus,
    trumpStatus,
    tricksWonText,
    metrics,
  };
}

export function getTrucoHudSummary(input: TrucoHudSummaryInput): TrucoHudSummary {
  const scoreText = formatTeamScore(
    input.myTeamLabel,
    input.myScore,
    input.oppTeamLabel,
    input.oppScore,
    input.targetScore
  );

  let trickStatus: string;
  if (input.phase === 'hand_complete') {
    trickStatus = 'Hand Complete';
  } else if (input.phase === 'match_complete') {
    trickStatus = 'Match Complete';
  } else if (input.phase === 'awaiting_envido') {
    trickStatus = 'Envido Call';
  } else if (input.phase === 'awaiting_truco') {
    trickStatus = 'Truco Call';
  } else {
    trickStatus = `Trick ${Math.min(3, input.completedTricksCount + 1)}/3`;
  }

  const stakeShort = TRUCO_STAKE_SHORT[input.trucoLevel];
  const stakeFull = TRUCO_STAKE_FULL[input.trucoLevel];

  let leadStatus: string;
  if (input.currentTrickLeaderName) {
    leadStatus = `Led by ${input.currentTrickLeaderName}`;
  } else if (input.phase === 'playing') {
    leadStatus = input.isMyTurn ? 'Your lead' : `${input.turnSeatName} leads`;
  } else {
    leadStatus = `Mano: ${input.manoName}`;
  }

  const envidoStatus =
    input.florEnabled && input.hasFlor
      ? `Envido ${input.envidoCount} · Flor`
      : `Envido ${input.envidoCount}`;

  const metrics: GameplayHudMetric[] = [
    { id: 'hand', label: 'Hand', value: `#${input.handNumber}`, tone: 'silver' },
    { id: 'trick', label: 'Round', value: trickStatus, tone: 'neutral' },
    { id: 'stake', label: 'Stake', value: stakeFull, tone: input.trucoLevel > 0 ? 'gold' : 'neutral' },
    { id: 'lead', label: 'Lead', value: leadStatus, tone: 'silver' },
    { id: 'mano', label: 'Mano', value: input.manoName, tone: 'silver' },
    {
      id: 'envido',
      label: 'Your Hand',
      value: envidoStatus,
      tone: input.florEnabled && input.hasFlor ? 'gold' : 'neutral',
    },
  ];

  return {
    scoreText,
    trickStatus,
    stakeShort,
    stakeFull,
    leadStatus,
    envidoStatus,
    metrics,
  };
}

export function getGolfHudSummary(input: GolfHudSummaryInput): GolfHudSummary {
  const holeStatus = `Hole ${input.holeNumber}/${input.totalHoles}`;

  let phaseStatus: string;
  if (input.isLobbyWaiting) {
    phaseStatus = 'Waiting for Players';
  } else if (input.phase === 'opening_flip') {
    phaseStatus = 'Opening Flip';
  } else if (input.phase === 'hole_complete') {
    phaseStatus = 'Hole Complete';
  } else if (input.phase === 'match_complete') {
    phaseStatus = 'Match Complete';
  } else if (input.finalRoundTriggered) {
    phaseStatus = 'Final Round';
  } else {
    phaseStatus = 'In Play';
  }

  const scoreLabelPrefix = input.viewerHasCompletedHoles ? 'Total' : 'Visible';
  const scoreStatus = `${input.viewerScore} pts`;
  const leaderStatus =
    input.leaderName && input.leaderScore !== null
      ? `${input.leaderName} (${input.leaderScore})`
      : null;

  const metrics: GameplayHudMetric[] = [
    { id: 'hole', label: 'Course', value: holeStatus, tone: 'gold' },
    {
      id: 'phase',
      label: 'Phase',
      value: phaseStatus,
      tone: input.finalRoundTriggered ? 'alert' : 'neutral',
    },
    { id: 'score', label: `Your ${scoreLabelPrefix}`, value: scoreStatus, tone: 'neutral' },
  ];

  if (leaderStatus) {
    metrics.push({ id: 'leader', label: 'Low Score', value: leaderStatus, tone: 'silver' });
  }
  if (input.deckCount > 1) {
    metrics.push({ id: 'decks', label: 'Shoe', value: `${input.deckCount} Decks`, tone: 'silver' });
  }

  return {
    holeStatus,
    phaseStatus,
    scoreStatus,
    leaderStatus,
    metrics,
  };
}

export function getMexicanTrainHudSummary(
  input: MexicanTrainHudSummaryInput
): MexicanTrainHudSummary {
  const roundStatus = `Round ${input.roundNumber}`;
  const engineStatus = `Engine ${input.enginePip}·${input.enginePip}`;
  const scoreStatus = `${input.viewerScore} pts`;

  let turnStatus: string;
  if (input.phase === 'match_complete') {
    turnStatus = 'Match Complete';
  } else if (input.phase === 'round_complete') {
    turnStatus = 'Round Complete';
  } else if (input.hasPendingDouble) {
    turnStatus = input.mustSatisfyOwnDouble ? 'Cover your double' : 'Open double active';
  } else {
    turnStatus = input.isMyTurn ? 'Your turn' : `${input.turnSeatName}'s turn`;
  }

  const metrics: GameplayHudMetric[] = [
    { id: 'set', label: 'Set', value: input.setLabelShort, tone: 'silver' },
    { id: 'round', label: 'Round', value: `#${input.roundNumber}`, tone: 'neutral' },
    { id: 'engine', label: 'Engine', value: `${input.enginePip}·${input.enginePip}`, tone: 'gold' },
    { id: 'boneyard', label: 'Boneyard', value: `${input.boneyardCount}`, tone: 'neutral' },
    {
      id: 'turn',
      label: 'Active',
      value: turnStatus,
      tone: input.hasPendingDouble ? 'alert' : input.isMyTurn ? 'gold' : 'silver',
    },
    {
      id: 'viewer',
      label: 'Your Tally',
      value: `${input.viewerScore} pts (${input.viewerTilesLeft} tiles)`,
      tone: 'neutral',
    },
  ];

  return {
    roundStatus,
    engineStatus,
    turnStatus,
    scoreStatus,
    metrics,
  };
}

/**
 * Pure helper determining whether a keyboard press should collapse an expanded HUD.
 * Only collapses on Escape when focus is not inside a text input/select/textarea.
 */
export function shouldCollapseHudOnKey(
  key: string,
  expanded: boolean,
  targetTagName?: string | null
): boolean {
  if (!expanded || key !== 'Escape') return false;
  const tag = (targetTagName ?? '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
  return true;
}
