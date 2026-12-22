export interface GamepadButtonLike {
  pressed: boolean;
  value: number;
}

export interface GamepadLike {
  index: number;
  id: string;
  connected: boolean;
  mapping: string;
  axes: readonly number[];
  buttons: readonly GamepadButtonLike[];
}

export type ControllerProfile =
  | 'standard'
  | 'stadia-raw-hid'
  | 'stadia-directinput'
  | 'steam-hid'
  | 'generic-unmapped';

export interface NormalizedGamepadButtons {
  primary: boolean; // A / Cross
  secondary: boolean; // B / Circle
  tertiary: boolean; // X / Square
  reset: boolean; // Y / Triangle
  prevTab: boolean; // LB / L1
  nextTab: boolean; // RB / R1
  dpadLeft: boolean;
  dpadRight: boolean;
  dpadDown: boolean;
  anyPressedIndex: number | null;
}

export interface NormalizedGamepadState {
  profile: ControllerProfile;
  displayName: string;
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  leftTrigger: number; // 0..1
  rightTrigger: number; // 0..1
  leftThumbPull: number; // 0..1
  rightThumbPull: number; // 0..1
  spread: number; // 0..1
  bias: number; // -1..+1
  cutAxis: number; // -1..+1
  buttons: NormalizedGamepadButtons;
}

export interface AxisBaseline {
  rest: number[];
  /** Indices whose rest value was near -1 (typical DirectInput analog trigger axis) */
  negativeRestAxes: Set<number>;
}

/**
 * Extracts Vendor and Product hex IDs from common Chromium/Firefox/Safari gamepad.id strings.
 * Examples:
 * - "Unknown Gamepad (Vendor: 18d1 Product: 9400)"
 * - "Stadia Controller (STANDARD GAMEPAD Vendor: 18d1 Product: 9400)"
 * - "18d1-9400-Stadia Controller"
 */
export function parseVendorProduct(id: string): { vendor: string | null; product: string | null } {
  const vendorMatch = id.match(/vendor:\s*([0-9a-f]{4})/i);
  const productMatch = id.match(/product:\s*([0-9a-f]{4})/i);
  if (vendorMatch && productMatch) {
    return {
      vendor: vendorMatch[1].toLowerCase(),
      product: productMatch[1].toLowerCase(),
    };
  }
  const firefoxMatch = id.match(/^([0-9a-f]{4})-([0-9a-f]{4})-/i);
  if (firefoxMatch) {
    return {
      vendor: firefoxMatch[1].toLowerCase(),
      product: firefoxMatch[2].toLowerCase(),
    };
  }
  return { vendor: null, product: null };
}

export function isStadiaGamepadId(id: string): boolean {
  const { vendor, product } = parseVendorProduct(id);
  if (vendor === '18d1' && product === '9400') return true;
  return /\bstadia\b/i.test(id);
}

/**
 * Identifies Valve Steam Controllers (wired 28de:1102, wireless dongle 28de:1142,
 * BLE 28de:1106), Steam Virtual Gamepad (28de:11ff), and Steam Deck (28de:1205).
 */
export function isSteamGamepadId(id: string): boolean {
  const { vendor } = parseVendorProduct(id);
  if (vendor === '28de') return true;
  return /\bsteam\s*(controller|virtual\s*gamepad|deck)\b/i.test(id) || /\bvalve\s*software\b/i.test(id);
}

/**
 * Produces a clean, human-readable controller name, rescuing Stadia, Valve Steam,
 * and other controllers that Chromium labels as "Unknown Gamepad (Vendor: xxxx Product: yyyy)".
 */
export function formatControllerName(id: string): string {
  const { vendor, product } = parseVendorProduct(id);

  if ((vendor === '18d1' && product === '9400') || /\bstadia\b/i.test(id)) {
    return 'Google Stadia Controller';
  }
  if (vendor === '28de') {
    if (product === '1205') return 'Steam Deck Controller';
    if (product === '11ff') return 'Steam Virtual Gamepad';
    if (product === '1106') return 'Valve Steam Controller (BLE)';
    if (product === '1142') return 'Valve Steam Controller (Wireless)';
    return 'Valve Steam Controller';
  }
  if (/\bsteam\s*deck\b/i.test(id)) {
    return 'Steam Deck Controller';
  }
  if (/\bsteam\s*virtual\s*gamepad\b/i.test(id)) {
    return 'Steam Virtual Gamepad';
  }
  if (/\bsteam\s*controller\b/i.test(id) || /\bvalve\s*software\b/i.test(id)) {
    return 'Valve Steam Controller';
  }
  if (vendor === '054c' && (product === '0ce6' || product === '0df2')) {
    return 'DualSense Controller';
  }
  if (vendor === '054c' && (product === '05c4' || product === '09cc')) {
    return 'DualShock 4 Controller';
  }
  if (vendor === '057e' && product === '2009') {
    return 'Nintendo Switch Pro';
  }
  if (vendor === '045e') {
    return 'Xbox Controller';
  }

  const stripped = id
    .replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped || /^unknown gamepad$/i.test(stripped)) {
    if (vendor && product) {
      return `Gamepad (${vendor}:${product})`;
    }
    return 'Unknown Gamepad';
  }

  return stripped.slice(0, 34);
}

/**
 * Determines which button/axis profile best matches a connected Gamepad.
 */
export function detectControllerProfile(pad: GamepadLike): ControllerProfile {
  if (pad.mapping === 'standard') {
    return 'standard';
  }
  if (isStadiaGamepadId(pad.id)) {
    // Unmapped Windows Stadia BLE HID descriptors expose 15..19 buttons with usage gaps
    // (b0=A, b1=B, [b2 gap], b3=X, b4=Y, [b5 gap], b6=L1, b7=R1).
    if (pad.buttons.length >= 15) {
      return 'stadia-raw-hid';
    }
    return 'stadia-directinput';
  }
  if (isSteamGamepadId(pad.id)) {
    return 'steam-hid';
  }
  return 'generic-unmapped';
}

export function isButtonActive(btn: GamepadButtonLike | undefined): boolean {
  if (!btn) return false;
  return Boolean(btn.pressed) || (typeof btn.value === 'number' && Number.isFinite(btn.value) && btn.value > 0.5);
}

export function readButtonValue(btn: GamepadButtonLike | undefined): number {
  if (!btn) return 0;
  if (typeof btn.value === 'number' && Number.isFinite(btn.value) && btn.value > 0) {
    return Math.min(1, btn.value);
  }
  return btn.pressed ? 1 : 0;
}

/**
 * Captures resting axis positions when a gamepad is first seen so triggers resting
 * at -1.0 (common on Windows DirectInput / Stadia BLE) are never misread as full stick deflection.
 */
export function captureAxisBaseline(axes: readonly number[]): AxisBaseline {
  const rest: number[] = [];
  const negativeRestAxes = new Set<number>();
  for (let i = 0; i < axes.length; i++) {
    const val = Number.isFinite(axes[i]) ? axes[i] : 0;
    rest.push(val);
    // Axes resting below -0.75 (typically -1.0) on indices >= 2 are almost always triggers or uncentered hats
    if (i >= 2 && val < -0.75) {
      negativeRestAxes.add(i);
    }
  }
  return { rest, negativeRestAxes };
}

/**
 * Detects whether a gamepad is currently producing real user input (any button pressed
 * or any axis moved meaningfully away from its resting baseline).
 */
export function hasPadInputActivity(pad: GamepadLike, baseline: AxisBaseline): boolean {
  for (let i = 0; i < pad.buttons.length; i++) {
    if (isButtonActive(pad.buttons[i])) return true;
  }
  for (let i = 0; i < pad.axes.length; i++) {
    const v = Number.isFinite(pad.axes[i]) ? pad.axes[i] : 0;
    const r = baseline.rest[i] ?? 0;
    if (Math.abs(v - r) > 0.22) return true;
  }
  return false;
}

/**
 * Scores connected gamepads so known/standard controllers always beat phantom
 * "Unknown Gamepad" USB keyboard/mouse HID entries when idle.
 */
export function scoreGamepad(pad: GamepadLike): number {
  let score = 0;
  if (pad.mapping === 'standard') score += 50;
  if (isStadiaGamepadId(pad.id)) score += 45;
  if (isSteamGamepadId(pad.id)) score += 45;
  const { vendor } = parseVendorProduct(pad.id);
  if (vendor === '045e' || vendor === '054c' || vendor === '057e') score += 40;
  if (!/^unknown gamepad$/i.test(formatControllerName(pad.id))) score += 15;
  if (pad.buttons.length >= 10) score += 15;
  else if (pad.buttons.length >= 4) score += 6;
  else score -= 30; // Likely a non-gamepad HID device
  if (pad.axes.length >= 4) score += 10;
  else if (pad.axes.length >= 2) score += 4;
  return score;
}

/**
 * Chooses the best active gamepad index among all connected slots.
 * - Explicit user override wins if still connected.
 * - Any pad with live input activity immediately takes focus (fixes phantom slot-0 lockouts).
 * - Otherwise keeps current valid high-scoring pad or picks the highest-scoring connected pad.
 */
export function selectActiveGamepadIndex(
  pads: readonly GamepadLike[],
  baselines: ReadonlyMap<number, AxisBaseline>,
  currentIndex: number | null,
  preferredIndex: number | null
): number | null {
  if (pads.length === 0) return null;

  if (preferredIndex !== null && pads.some((p) => p.index === preferredIndex)) {
    return preferredIndex;
  }

  // Hot-switch to any controller actively sending button/axis input
  for (const pad of pads) {
    const base = baselines.get(pad.index);
    if (base && hasPadInputActivity(pad, base)) {
      return pad.index;
    }
  }

  // Otherwise pick the highest-scoring connected controller (tie-break: keep currentIndex)
  let best = pads[0];
  let bestScore = scoreGamepad(best);
  for (let i = 1; i < pads.length; i++) {
    const candidate = pads[i];
    const candidateScore = scoreGamepad(candidate);
    if (
      candidateScore > bestScore ||
      (candidateScore === bestScore && candidate.index === currentIndex)
    ) {
      best = candidate;
      bestScore = candidateScore;
    }
  }
  return best.index;
}

function deadzone(v: number, threshold = 0.14): number {
  return Math.abs(v) < threshold ? 0 : v;
}

function rescalePull(raw: number, threshold = 0.14): number {
  if (raw <= threshold) return 0;
  const linear = Math.min(1, (raw - threshold) / (1 - threshold));
  // Gentle precision curve: extra thumb resolution in the first half of travel
  return Math.pow(linear, 1.35);
}

function normalizeTriggerAxis(raw: number | undefined, restsNegative: boolean): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  if (restsNegative) {
    // DirectInput trigger axis: -1 (released) -> +1 (fully pressed)
    return Math.max(0, Math.min(1, (raw + 1) / 2));
  }
  return Math.max(0, Math.min(1, raw));
}

function safeAxis(axes: readonly number[], index: number, baseline: AxisBaseline): number {
  const v = axes[index];
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  // Never treat an uncentered (-1 resting) trigger/hat axis as a thumbstick axis
  if (baseline.negativeRestAxes.has(index)) return 0;
  return v;
}

function readHatSwitchDpad(
  axes: readonly number[],
  baseline: AxisBaseline
): { left: boolean; right: boolean; down: boolean } {
  // DirectInput hat switch is often exposed as the last axis (e.g., axes[9] or axes[6]/axes[7])
  // with neutral > 1.0 or ~3.2857, and cardinal values around -1 (up), -0.43 (right), +0.14 (down), +0.71 (left)
  if (axes.length < 7) return { left: false, right: false, down: false };
  const lastIdx = axes.length - 1;
  // Never misinterpret an analog trigger resting at -1 (e.g., Linux hid-steam ABS_HAT2Y on axes[7]) as a hat switch
  if (baseline.negativeRestAxes.has(lastIdx)) {
    return { left: false, right: false, down: false };
  }
  const hat = axes[lastIdx];
  if (typeof hat !== 'number' || !Number.isFinite(hat) || Math.abs(hat) > 1.05) {
    return { left: false, right: false, down: false };
  }
  // Only interpret as DirectInput hat switch if value sits near standard 8-way discrete steps
  const near = (target: number) => Math.abs(hat - target) < 0.08;
  return {
    right: near(-0.42857) || near(-0.71429) || near(-0.14286),
    down: near(0.14286) || near(-0.14286) || near(0.42857),
    left: near(0.71429) || near(0.42857) || near(1.0),
  };
}

/**
 * Normalizes any standard, Stadia (18d1:9400), Valve Steam (28de:*), or generic DirectInput Gamepad
 * into uniform sticks, triggers, thumb pulls, and semantic action buttons.
 */
export function normalizeGamepadState(
  pad: GamepadLike,
  baseline: AxisBaseline
): NormalizedGamepadState {
  const profile = detectControllerProfile(pad);
  const displayName = formatControllerName(pad.id);
  const axes = pad.axes;
  const btns = pad.buttons;

  let rawLx = safeAxis(axes, 0, baseline);
  let rawLy = safeAxis(axes, 1, baseline);
  let rawRx = 0;
  let rawRy = 0;
  let leftTrigger = 0;
  let rightTrigger = 0;

  if (profile === 'standard') {
    rawRx = safeAxis(axes, 2, baseline);
    rawRy = safeAxis(axes, 3, baseline);
    leftTrigger = readButtonValue(btns[6]);
    rightTrigger = readButtonValue(btns[7]);
  } else if (
    // Linux hid-steam 8-axis layout (28de:1102/1142/1106/1205):
    // axes[0,1]=Left Stick, axes[2,3]=Right Trackpad, axes[4,5]=Left Trackpad,
    // axes[6]=Right Trigger (ABS_HAT2X, rests -1), axes[7]=Left Trigger (ABS_HAT2Y, rests -1)
    profile === 'steam-hid' &&
    axes.length >= 8 &&
    (baseline.negativeRestAxes.has(6) || baseline.negativeRestAxes.has(7))
  ) {
    // Allow either the Left Stick (axes[0,1]) or Left Trackpad (axes[4,5]) to drive left thumb control
    const padLx = safeAxis(axes, 4, baseline);
    const padLy = safeAxis(axes, 5, baseline);
    if (Math.hypot(padLx, padLy) > Math.hypot(rawLx, rawLy)) {
      rawLx = padLx;
      rawLy = padLy;
    }
    rawRx = safeAxis(axes, 2, baseline);
    rawRy = safeAxis(axes, 3, baseline);
    const axisRT = normalizeTriggerAxis(axes[6], baseline.negativeRestAxes.has(6));
    const axisLT = normalizeTriggerAxis(axes[7], baseline.negativeRestAxes.has(7));
    leftTrigger = Math.max(axisLT, readButtonValue(btns[6]));
    rightTrigger = Math.max(axisRT, readButtonValue(btns[7]));
  } else {
    // Unmapped DirectInput / Linux evdev / Stadia BLE / Steam Virtual Gamepad axis resolution:
    // Case 1: Linux xpad / Steam Virtual Gamepad (28de:11ff) 6-axis layout:
    // axes[2]=Left Trigger (rests -1), axes[3,4]=Right Stick/Trackpad, axes[5]=Right Trigger (rests -1)
    if (
      axes.length >= 6 &&
      baseline.negativeRestAxes.has(2) &&
      baseline.negativeRestAxes.has(5) &&
      !baseline.negativeRestAxes.has(3) &&
      !baseline.negativeRestAxes.has(4)
    ) {
      rawRx = safeAxis(axes, 3, baseline);
      rawRy = safeAxis(axes, 4, baseline);
      leftTrigger = Math.max(normalizeTriggerAxis(axes[2], true), readButtonValue(btns[6]));
      rightTrigger = Math.max(normalizeTriggerAxis(axes[5], true), readButtonValue(btns[7]));
    } else if (
      // Case 2: axes[3] & axes[4] rest at -1 (triggers), so Right Stick is axes[2] & axes[5]
      axes.length >= 6 &&
      baseline.negativeRestAxes.has(3) &&
      baseline.negativeRestAxes.has(4) &&
      !baseline.negativeRestAxes.has(5)
    ) {
      rawRx = safeAxis(axes, 2, baseline);
      rawRy = safeAxis(axes, 5, baseline);
      leftTrigger = normalizeTriggerAxis(axes[3], true);
      rightTrigger = normalizeTriggerAxis(axes[4], true);
    } else if (
      // Case 3: axes[4] & axes[5] rest at -1 (standard Linux/SDL/DirectInput Stadia triggers), Right Stick is axes[2] & axes[3]
      axes.length >= 6 &&
      (baseline.negativeRestAxes.has(4) || baseline.negativeRestAxes.has(5))
    ) {
      rawRx = safeAxis(axes, 2, baseline);
      rawRy = safeAxis(axes, 3, baseline);
      leftTrigger = normalizeTriggerAxis(axes[5], baseline.negativeRestAxes.has(5));
      rightTrigger = normalizeTriggerAxis(axes[4], baseline.negativeRestAxes.has(4));
    } else {
      // Case 4: Standard 4-axis stick layout + optional trigger buttons or axes[4..5]
      rawRx = safeAxis(axes, 2, baseline);
      rawRy = safeAxis(axes, 3, baseline);
      const axisLT = axes.length >= 5 ? normalizeTriggerAxis(axes[4], baseline.negativeRestAxes.has(4)) : 0;
      const axisRT = axes.length >= 6 ? normalizeTriggerAxis(axes[5], baseline.negativeRestAxes.has(5)) : 0;
      const btnLT = profile === 'stadia-raw-hid' ? readButtonValue(btns[8]) : readButtonValue(btns[6]);
      const btnRT = profile === 'stadia-raw-hid' ? readButtonValue(btns[9]) : readButtonValue(btns[7]);
      leftTrigger = Math.max(axisLT, btnLT);
      rightTrigger = Math.max(axisRT, btnRT);
    }
  }

  // Guard against completely disconnected/uncentered left stick axes
  if (Math.abs(baseline.rest[0] ?? 0) > 0.75) rawLx = 0;
  if (Math.abs(baseline.rest[1] ?? 0) > 0.75) rawLy = 0;

  const lx = deadzone(rawLx);
  const ly = deadzone(rawLy);
  const rx = deadzone(rawRx);
  const ry = deadzone(rawRy);

  const leftThumbPull = Math.max(
    rescalePull(-rawLx, 0.14),
    rescalePull(rawLy, 0.14),
    rescalePull(leftTrigger, 0.08)
  );
  const rightThumbPull = Math.max(
    rescalePull(rawRx, 0.14),
    rescalePull(rawRy, 0.14),
    rescalePull(rightTrigger, 0.08)
  );

  const spread = Math.min(
    1,
    Math.max((leftThumbPull + rightThumbPull) * 0.65, Math.max(leftThumbPull, rightThumbPull) * 0.92)
  );
  const bias = Math.max(-1, Math.min(1, rightThumbPull - leftThumbPull));

  // Button normalization by profile
  let primary = false;
  let secondary = false;
  let tertiary = false;
  let reset = false;
  let prevTab = false;
  let nextTab = false;
  let dpadLeft = false;
  let dpadRight = false;
  let dpadDown = false;

  if (profile === 'stadia-raw-hid') {
    // Raw HID usage-page layout on Windows where b2 and b5 are unused gaps:
    // b0=A, b1=B, b3=X, b4=Y, b6=L1, b7=R1 (with compact b2/b5 fallbacks)
    primary = isButtonActive(btns[0]);
    secondary = isButtonActive(btns[1]);
    tertiary = isButtonActive(btns[3]) || isButtonActive(btns[2]);
    reset = isButtonActive(btns[4]);
    prevTab = isButtonActive(btns[6]);
    nextTab = isButtonActive(btns[7]) || isButtonActive(btns[5]);
    const hat = readHatSwitchDpad(axes, baseline);
    dpadDown = isButtonActive(btns[13]) || hat.down;
    dpadLeft = isButtonActive(btns[14]) || hat.left;
    dpadRight = isButtonActive(btns[15]) || hat.right;
  } else if (profile === 'stadia-directinput') {
    // DirectInput / SDL Stadia layout:
    // b0=A, b1=B, b2=X, b3=Y, b4=L1, b5=R1
    primary = isButtonActive(btns[0]);
    secondary = isButtonActive(btns[1]);
    tertiary = isButtonActive(btns[2]);
    reset = isButtonActive(btns[3]);
    prevTab = isButtonActive(btns[4]);
    nextTab = isButtonActive(btns[5]);
    const hat = readHatSwitchDpad(axes, baseline);
    dpadDown = isButtonActive(btns[13]) || hat.down;
    dpadLeft = isButtonActive(btns[14]) || hat.left;
    dpadRight = isButtonActive(btns[15]) || hat.right;
  } else {
    // Standard W3C Gamepad API, Steam HID, & generic unmapped fallback
    primary = isButtonActive(btns[0]);
    secondary = isButtonActive(btns[1]);
    tertiary = isButtonActive(btns[2]);
    reset = isButtonActive(btns[3]);
    prevTab = isButtonActive(btns[4]);
    nextTab = isButtonActive(btns[5]);
    const hat =
      profile === 'generic-unmapped'
        ? readHatSwitchDpad(axes, baseline)
        : { left: false, right: false, down: false };
    dpadDown = isButtonActive(btns[13]) || hat.down;
    dpadLeft = isButtonActive(btns[14]) || hat.left;
    dpadRight = isButtonActive(btns[15]) || hat.right;
  }

  let anyPressedIndex: number | null = null;
  for (let i = 0; i < btns.length; i++) {
    if (isButtonActive(btns[i])) {
      anyPressedIndex = i;
      break;
    }
  }

  return {
    profile,
    displayName,
    lx,
    ly,
    rx,
    ry,
    leftTrigger,
    rightTrigger,
    leftThumbPull,
    rightThumbPull,
    spread,
    bias,
    cutAxis: lx !== 0 ? lx : rx,
    buttons: {
      primary,
      secondary,
      tertiary,
      reset,
      prevTab,
      nextTab,
      dpadLeft,
      dpadRight,
      dpadDown,
      anyPressedIndex,
    },
  };
}
