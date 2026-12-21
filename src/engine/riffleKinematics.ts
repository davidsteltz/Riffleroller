/**
 * Pure 3D riffle kinematics for realistic tabletop card-bending, corner-to-corner
 * diamond interlock geometry, thumb-press tension shading, split-seam thickness glints,
 * and the three-beat bow-up bridge waterfall finale.
 */

export type RiffleVisualPhase = 'idle' | 'splitting' | 'cascading' | 'bridging' | 'overhand' | 'cutting' | 'washing';

export interface RiffleKinematicsInput {
  splitProgress: number; // 0..1
  cascadeProgress: number; // 0..1
  splitRatio: number; // 0.25..0.75 (fraction of deck in left half)
  leftThumbProgress: number; // 0..1 (fraction of left half already dropped)
  rightThumbProgress: number; // 0..1 (fraction of right half already dropped)
  phase: RiffleVisualPhase;
  bridgeProgress: number; // 0..1 during 'bridging'
}

export interface PacketPose {
  /** Multiplier applied to responsive --riffle-spread (-1..+1) */
  spreadFactor: number;
  /** Vertical lift in pixels (negative = lifted off felt) */
  liftPx: number;
  /** In-plane V-angle rotation (degrees) for true corner-to-corner interlock */
  rotateZDeg: number;
  /** 3D inward bow/arch rotation around Y axis (degrees) */
  rotateYDeg: number;
  /** 3D thumb-corner lift rotation around X axis (degrees) */
  rotateXDeg: number;
  /** Live thumb tension & corner-curl intensity (0..1) */
  curlTension: number;
  /** Overhead warm thumb-press shadow opacity (0..1) */
  thumbShadowOpacity: number;
  /** Cream card-edge seam glint intensity (0..1) */
  seamGlintOpacity: number;
  /** Scale factor for crisp settle cushion */
  scale: number;
  /** Visibility opacity (0..1) */
  opacity: number;
}

export interface RiffleKinematicsOutput {
  left: PacketPose;
  right: PacketPose;
  /** Central woven diamond stack lift & scale */
  bridgeLiftPx: number;
  bridgeArchXDeg: number;
  bridgeScale: number;
  /** 0..1 intensity of the spine crease highlight during the bow-up bridge */
  bridgeSpineGlow: number;
  /** 0..1 progress specifically through the rapid waterfall drop beat (0.32..0.84) */
  waterfallProgress: number;
  /** Dynamic ground shadow horizontal stretch & opacity */
  shadowScaleX: number;
  shadowOffsetY: number;
  shadowOpacity: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

export function computeRiffleKinematics(input: RiffleKinematicsInput): RiffleKinematicsOutput {
  const split = clamp01(input.splitProgress);
  const cascade = clamp01(input.cascadeProgress);
  const ratio = Math.max(0.25, Math.min(0.75, input.splitRatio));
  const leftReleased = clamp01(input.leftThumbProgress);
  const rightReleased = clamp01(input.rightThumbProgress);
  const bp = clamp01(input.bridgeProgress);

  // Beat 1 (0..0.34): Bow upward into arched bridge spine
  // Beat 2 (0.34..0.82): Rapid center waterfall cascade
  // Beat 3 (0.82..1.0): Cushioned felt micro-settle
  if (input.phase === 'bridging') {
    const bowBell = bp < 0.36 ? Math.sin((bp / 0.36) * (Math.PI / 2)) : Math.max(0, 1 - (bp - 0.36) / 0.52);
    const waterfall = clamp01((bp - 0.24) / 0.58);
    // Subtle cushion bounce on landing (0.82..1.0)
    const settleT = clamp01((bp - 0.8) / 0.2);
    const settleScale = settleT > 0 ? 1 - Math.sin(settleT * Math.PI) * 0.018 : 1 + bowBell * 0.036;

    const halfSpread = 0.24 * (1 - waterfall * 0.94);
    const liftPx = -14 * bowBell + (settleT > 0 ? Math.sin(settleT * Math.PI) * 2.0 : 0);
    const archY = 26 * bowBell;
    const archZ = 7.5 * bowBell;
    const packetFade = clamp01(1 - (bp - 0.48) / 0.32);

    return {
      left: {
        spreadFactor: -halfSpread,
        liftPx,
        rotateZDeg: -archZ,
        rotateYDeg: archY,
        rotateXDeg: 11 * bowBell,
        curlTension: bowBell * 0.95,
        thumbShadowOpacity: bowBell * 0.72,
        seamGlintOpacity: bowBell * 0.5,
        scale: settleScale,
        opacity: packetFade,
      },
      right: {
        spreadFactor: halfSpread,
        liftPx,
        rotateZDeg: archZ,
        rotateYDeg: -archY,
        rotateXDeg: 11 * bowBell,
        curlTension: bowBell * 0.95,
        thumbShadowOpacity: bowBell * 0.72,
        seamGlintOpacity: bowBell * 0.5,
        scale: settleScale,
        opacity: packetFade,
      },
      bridgeLiftPx: -12 * bowBell + (settleT > 0 ? Math.sin(settleT * Math.PI) * 1.8 : 0),
      bridgeArchXDeg: 14 * bowBell,
      bridgeScale: settleScale,
      bridgeSpineGlow: bowBell,
      waterfallProgress: waterfall,
      shadowScaleX: 1 + halfSpread * 1.12 + bowBell * 0.1,
      shadowOffsetY: 6 + bowBell * 10,
      shadowOpacity: 0.64 - bowBell * 0.16,
    };
  }

  // Splitting & Cascading: clean part with gleaming seam, then corner-to-corner diamond V-interlock + independent hand un-curl
  const isWeaving = input.phase === 'cascading' || cascade > 0.01;
  // Part cleanly while splitting, then tuck inward smoothly into true corner-to-corner diamond overlap while weaving
  const weaveTuck = isWeaving ? 0.68 + 0.16 * (1 - cascade) : 1.0;
  const effectiveSpread = split * weaveTuck;

  // Keep split halves crisp and non-colliding during split, then angle inward into a V-interlock during weave
  const vAngleBase = split * (isWeaving ? 11.5 : 4.5);

  // Live corner-curl tension builds with split and smoothly relaxes per-hand as that thumb releases cards
  const leftTension = clamp01(split * (1 - leftReleased * 0.85));
  const rightTension = clamp01(split * (1 - rightReleased * 0.85));

  // Balance weight subtly biases seam glint toward the thicker half
  const leftBalanceBoost = 0.75 + ratio * 0.5;
  const rightBalanceBoost = 0.75 + (1 - ratio) * 0.5;
  const seamEnvelope = clamp01(split * 1.4) * (1 - cascade * 0.6);

  return {
    left: {
      spreadFactor: -effectiveSpread,
      liftPx: -split * 5 - leftTension * 4,
      rotateZDeg: -vAngleBase * (0.45 + leftTension * 0.55),
      rotateYDeg: leftTension * 20,
      rotateXDeg: leftTension * 8,
      curlTension: leftTension,
      thumbShadowOpacity: leftTension * 0.85,
      seamGlintOpacity: clamp01(seamEnvelope * leftBalanceBoost),
      scale: 1,
      opacity: 1,
    },
    right: {
      spreadFactor: effectiveSpread,
      liftPx: -split * 5 - rightTension * 4,
      rotateZDeg: vAngleBase * (0.45 + rightTension * 0.55),
      rotateYDeg: -rightTension * 20,
      rotateXDeg: rightTension * 8,
      curlTension: rightTension,
      thumbShadowOpacity: rightTension * 0.85,
      seamGlintOpacity: clamp01(seamEnvelope * rightBalanceBoost),
      scale: 1,
      opacity: 1,
    },
    bridgeLiftPx: isWeaving ? 4 - cascade * 4 : 4,
    bridgeArchXDeg: isWeaving ? 4 : 0,
    bridgeScale: isWeaving ? 0.995 : 1,
    bridgeSpineGlow: 0,
    waterfallProgress: 0,
    shadowScaleX: 1 + effectiveSpread * 1.38,
    shadowOffsetY: 6 + split * 4,
    shadowOpacity: 0.64 - split * 0.08,
  };
}
