import { useCallback, useEffect, useRef, useState } from 'react';
import {
  captureAxisBaseline,
  detectControllerProfile,
  formatControllerName,
  hasPadInputActivity,
  isStadiaGamepadId,
  isSteamGamepadId,
  normalizeGamepadState,
  selectActiveGamepadIndex,
  type AxisBaseline,
  type ControllerProfile,
  type GamepadLike,
  type NormalizedGamepadButtons,
} from '../engine/gamepadMapping';

export interface GamepadAnalogFrame {
  connected: boolean;
  /** 0..1 independent continuous left thumb pull (Left Stick left/down or L2), rescaled past deadzone */
  leftThumbPull: number;
  /** 0..1 independent continuous right thumb pull (Right Stick right/down or R2), rescaled past deadzone */
  rightThumbPull: number;
  /** 0..1 outward pull apart from opposing sticks (Left stick left + Right stick right) or L2+R2 */
  spread: number;
  /** -1..+1 relative hand bias (negative = left leads, positive = right leads) */
  bias: number;
  /** 0..1 instantaneous stick motion velocity for dice cup shaking */
  shakeVelocity: number;
  /** -1..+1 horizontal aim axis for deck cut positioning */
  cutAxis: number;
}

export interface GamepadButtonEvents {
  onPrimaryAction?: () => void; // A / Cross
  onSecondaryAction?: () => void; // B / Circle
  onTertiaryAction?: () => void; // X / Square
  onResetAction?: () => void; // Y / Triangle
  onPrevTab?: () => void; // LB / L1
  onNextTab?: () => void; // RB / R1
  onDpadLeft?: () => void;
  onDpadRight?: () => void;
  onDpadDown?: () => void;
}

export interface ConnectedControllerInfo {
  index: number;
  name: string;
  profile: ControllerProfile;
  isStadia: boolean;
  isSteam: boolean;
  isStandardMapping: boolean;
  active: boolean;
}

type ButtonKey =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'reset'
  | 'prevTab'
  | 'nextTab'
  | 'dpadLeft'
  | 'dpadRight'
  | 'dpadDown';

interface SlotMotionState {
  prevLx: number;
  prevLy: number;
  prevRx: number;
  prevRy: number;
  prevButtons: Record<ButtonKey, boolean>;
}

function emptyButtons(): Record<ButtonKey, boolean> {
  return {
    primary: false,
    secondary: false,
    tertiary: false,
    reset: false,
    prevTab: false,
    nextTab: false,
    dpadLeft: false,
    dpadRight: false,
    dpadDown: false,
  };
}

/**
 * Polls all connected slots from navigator.getGamepads() smoothly inside requestAnimationFrame
 * without triggering 60Hz React state updates. Automatically prioritizes standard and Stadia
 * (18d1:9400) controllers over phantom "Unknown Gamepad" HID devices, calibrates resting trigger
 * axes, and hot-switches to whichever controller receives live input.
 */
export function useGamepadInput(
  onAnalogFrame: (frame: GamepadAnalogFrame) => void,
  events: GamepadButtonEvents
) {
  const [controllerName, setControllerName] = useState<string | null>(null);
  const [controllers, setControllers] = useState<ConnectedControllerInfo[]>([]);
  const [selectedControllerIndex, setSelectedControllerIndex] = useState<number | null>(null);
  const [hasReceivedInput, setHasReceivedInput] = useState(false);

  const analogRef = useRef(onAnalogFrame);
  const eventsRef = useRef(events);
  const preferredIndexRef = useRef<number | null>(null);
  analogRef.current = onAnalogFrame;
  eventsRef.current = events;

  const selectController = useCallback((index: number | null) => {
    preferredIndexRef.current = index;
    setSelectedControllerIndex(index);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }

    let rafId = 0;
    let idleIntervalId = 0;
    let currentActiveIndex: number | null = null;
    let prevName: string | null = null;
    let prevRosterKey = '';
    let seenInput = false;

    const baselines = new Map<number, AxisBaseline>();
    const motionBySlot = new Map<number, SlotMotionState>();

    const getConnectedPads = (): GamepadLike[] => {
      const result: GamepadLike[] = [];
      try {
        const pads = navigator.getGamepads();
        for (const p of pads) {
          if (p && p.connected) {
            result.push(p);
          }
        }
      } catch {
        // Ignore browser sandbox/permissions restrictions
      }
      return result;
    };

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resetDisconnectedState = () => {
      currentActiveIndex = null;
      baselines.clear();
      motionBySlot.clear();
      if (prevName !== null) {
        prevName = null;
        setControllerName(null);
      }
      if (prevRosterKey !== '') {
        prevRosterKey = '';
        setControllers([]);
        setSelectedControllerIndex(null);
      }
      if (seenInput) {
        seenInput = false;
        setHasReceivedInput(false);
      }
      analogRef.current({
        connected: false,
        leftThumbPull: 0,
        rightThumbPull: 0,
        spread: 0,
        bias: 0,
        shakeVelocity: 0,
        cutAxis: 0,
      });
    };

    const syncRoster = (pads: GamepadLike[], activeIdx: number | null) => {
      const nextList: ConnectedControllerInfo[] = pads.map((pad) => ({
        index: pad.index,
        name: formatControllerName(pad.id),
        profile: detectControllerProfile(pad),
        isStadia: isStadiaGamepadId(pad.id),
        isSteam: isSteamGamepadId(pad.id),
        isStandardMapping: pad.mapping === 'standard',
        active: pad.index === activeIdx,
      }));
      const key = nextList.map((c) => `${c.index}:${c.name}:${c.active ? 1 : 0}`).join('|');
      if (key !== prevRosterKey) {
        prevRosterKey = key;
        setControllers(nextList);
        setSelectedControllerIndex(activeIdx);
      }
    };

    const poll = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const connectedPads = getConnectedPads();
      if (connectedPads.length === 0) {
        stopRaf();
        resetDisconnectedState();
        return;
      }

      // Prune disconnected slots and initialize axis baselines for newly seen pads
      const liveIndices = new Set(connectedPads.map((p) => p.index));
      for (const idx of baselines.keys()) {
        if (!liveIndices.has(idx)) {
          baselines.delete(idx);
          motionBySlot.delete(idx);
        }
      }
      for (const pad of connectedPads) {
        if (!baselines.has(pad.index)) {
          baselines.set(pad.index, captureAxisBaseline(pad.axes));
        }
        if (!motionBySlot.has(pad.index)) {
          motionBySlot.set(pad.index, {
            prevLx: 0,
            prevLy: 0,
            prevRx: 0,
            prevRy: 0,
            prevButtons: emptyButtons(),
          });
        }
      }

      if (preferredIndexRef.current !== null && !liveIndices.has(preferredIndexRef.current)) {
        preferredIndexRef.current = null;
      }

      const activeIdx = selectActiveGamepadIndex(
        connectedPads,
        baselines,
        currentActiveIndex,
        preferredIndexRef.current
      );
      currentActiveIndex = activeIdx;
      const activePad = connectedPads.find((p) => p.index === activeIdx) ?? connectedPads[0];
      const activeBaseline = baselines.get(activePad.index) ?? captureAxisBaseline(activePad.axes);
      const activeMotion = motionBySlot.get(activePad.index)!;

      const normalized = normalizeGamepadState(activePad, activeBaseline);

      if (normalized.displayName !== prevName) {
        prevName = normalized.displayName;
        setControllerName(normalized.displayName);
      }
      syncRoster(connectedPads, activePad.index);

      if (!seenInput && hasPadInputActivity(activePad, activeBaseline)) {
        seenInput = true;
        setHasReceivedInput(true);
      }

      const velocity = Math.min(
        1,
        (Math.hypot(normalized.lx - activeMotion.prevLx, normalized.ly - activeMotion.prevLy) +
          Math.hypot(normalized.rx - activeMotion.prevRx, normalized.ry - activeMotion.prevRy)) *
          1.8
      );

      activeMotion.prevLx = normalized.lx;
      activeMotion.prevLy = normalized.ly;
      activeMotion.prevRx = normalized.rx;
      activeMotion.prevRy = normalized.ry;

      analogRef.current({
        connected: true,
        leftThumbPull: normalized.leftThumbPull,
        rightThumbPull: normalized.rightThumbPull,
        spread: normalized.spread,
        bias: normalized.bias,
        shakeVelocity: velocity,
        cutAxis: normalized.cutAxis,
      });

      const curBtns: NormalizedGamepadButtons = normalized.buttons;
      const prevBtns = activeMotion.prevButtons;
      const edge = (key: ButtonKey) => curBtns[key] && !prevBtns[key];

      if (edge('primary')) eventsRef.current.onPrimaryAction?.();
      if (edge('secondary')) eventsRef.current.onSecondaryAction?.();
      if (edge('tertiary')) eventsRef.current.onTertiaryAction?.();
      if (edge('reset')) eventsRef.current.onResetAction?.();
      if (edge('prevTab')) eventsRef.current.onPrevTab?.();
      if (edge('nextTab')) eventsRef.current.onNextTab?.();
      if (edge('dpadLeft')) eventsRef.current.onDpadLeft?.();
      if (edge('dpadRight')) eventsRef.current.onDpadRight?.();
      if (edge('dpadDown')) eventsRef.current.onDpadDown?.();

      // Update previous button state for active slot (and keep inactive slots synced)
      activeMotion.prevButtons = {
        primary: curBtns.primary,
        secondary: curBtns.secondary,
        tertiary: curBtns.tertiary,
        reset: curBtns.reset,
        prevTab: curBtns.prevTab,
        nextTab: curBtns.nextTab,
        dpadLeft: curBtns.dpadLeft,
        dpadRight: curBtns.dpadRight,
        dpadDown: curBtns.dpadDown,
      };

      for (const pad of connectedPads) {
        if (pad.index === activePad.index) continue;
        const base = baselines.get(pad.index);
        const motion = motionBySlot.get(pad.index);
        if (!base || !motion) continue;
        const other = normalizeGamepadState(pad, base);
        motion.prevLx = other.lx;
        motion.prevLy = other.ly;
        motion.prevRx = other.rx;
        motion.prevRy = other.ry;
        motion.prevButtons = {
          primary: other.buttons.primary,
          secondary: other.buttons.secondary,
          tertiary: other.buttons.tertiary,
          reset: other.buttons.reset,
          prevTab: other.buttons.prevTab,
          nextTab: other.buttons.nextTab,
          dpadLeft: other.buttons.dpadLeft,
          dpadRight: other.buttons.dpadRight,
          dpadDown: other.buttons.dpadDown,
        };
      }

      rafId = window.requestAnimationFrame(poll);
    };

    const startIfConnected = () => {
      if (document.hidden || rafId) return;
      if (getConnectedPads().length > 0) {
        rafId = window.requestAnimationFrame(poll);
      }
    };

    const handleDisconnect = () => {
      if (getConnectedPads().length === 0) {
        stopRaf();
        resetDisconnectedState();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopRaf();
      } else {
        startIfConnected();
      }
    };

    window.addEventListener('gamepadconnected', startIfConnected);
    window.addEventListener('gamepaddisconnected', handleDisconnect);
    document.addEventListener('visibilitychange', handleVisibility);

    // Lightweight check for already-connected controllers on load/wake without 60Hz idle spin
    startIfConnected();
    idleIntervalId = window.setInterval(startIfConnected, 450);

    return () => {
      window.removeEventListener('gamepadconnected', startIfConnected);
      window.removeEventListener('gamepaddisconnected', handleDisconnect);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(idleIntervalId);
      stopRaf();
    };
  }, []);

  return {
    controllerName,
    controllers,
    selectedControllerIndex,
    selectController,
    hasReceivedInput,
  };
}
