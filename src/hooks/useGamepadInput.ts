import { useEffect, useRef, useState } from 'react';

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
  onPrevTab?: () => void; // LB
  onNextTab?: () => void; // RB
}

/**
 * Polls navigator.getGamepads() smoothly inside requestAnimationFrame without triggering
 * React state updates at 60Hz. Passes analog frames through a stable callback ref.
 */
export function useGamepadInput(
  onAnalogFrame: (frame: GamepadAnalogFrame) => void,
  events: GamepadButtonEvents
) {
  const [controllerName, setControllerName] = useState<string | null>(null);

  const analogRef = useRef(onAnalogFrame);
  const eventsRef = useRef(events);
  analogRef.current = onAnalogFrame;
  eventsRef.current = events;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }

    let rafId = 0;
    let idleIntervalId = 0;
    let prevName: string | null = null;
    let prevLeftX = 0;
    let prevLeftY = 0;
    let prevRightX = 0;
    let prevRightY = 0;
    const prevButtons: boolean[] = [];

    const deadzone = (v: number, threshold = 0.14) => (Math.abs(v) < threshold ? 0 : v);
    const rescalePull = (raw: number, threshold = 0.14) => {
      if (raw <= threshold) return 0;
      const linear = Math.min(1, (raw - threshold) / (1 - threshold));
      // Gentle precision curve: extra thumb resolution in the first half of travel
      return Math.pow(linear, 1.35);
    };

    const findActivePad = (): Gamepad | null => {
      try {
        const pads = navigator.getGamepads();
        for (const p of pads) {
          if (p && p.connected) return p;
        }
      } catch {
        // Ignore browser sandbox/permissions restrictions
      }
      return null;
    };

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resetDisconnectedState = () => {
      if (prevName !== null) {
        prevName = null;
        setControllerName(null);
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

    const poll = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const activePad = findActivePad();
      if (!activePad) {
        stopRaf();
        resetDisconnectedState();
        return;
      }

      const nextName = activePad.id.replace(/\s*\(.*?\)\s*/g, ' ').trim().slice(0, 34);
      if (nextName !== prevName) {
        prevName = nextName;
        setControllerName(nextName);
      }

      const rawLx = activePad.axes[0] ?? 0;
      const rawLy = activePad.axes[1] ?? 0;
      const rawRx = activePad.axes[2] ?? 0;
      const rawRy = activePad.axes[3] ?? 0;

      const lx = deadzone(rawLx);
      const ly = deadzone(rawLy);
      const rx = deadzone(rawRx);
      const ry = deadzone(rawRy);

      const lTrigger = activePad.buttons[6]?.value ?? 0;
      const rTrigger = activePad.buttons[7]?.value ?? 0;

      // Independent continuous 0..1 thumb release travel: pull stick outward/downward or squeeze L2/R2
      const leftThumbPull = Math.max(
        rescalePull(-rawLx, 0.14),
        rescalePull(rawLy, 0.14),
        rescalePull(lTrigger, 0.06)
      );
      const rightThumbPull = Math.max(
        rescalePull(rawRx, 0.14),
        rescalePull(rawRy, 0.14),
        rescalePull(rTrigger, 0.06)
      );

      const spread = Math.min(
        1,
        Math.max((leftThumbPull + rightThumbPull) * 0.65, Math.max(leftThumbPull, rightThumbPull) * 0.92)
      );
      const bias = Math.max(-1, Math.min(1, rightThumbPull - leftThumbPull));

      const velocity = Math.min(
        1,
        (Math.hypot(lx - prevLeftX, ly - prevLeftY) + Math.hypot(rx - prevRightX, ry - prevRightY)) * 1.8
      );

      prevLeftX = lx;
      prevLeftY = ly;
      prevRightX = rx;
      prevRightY = ry;

      analogRef.current({
        connected: true,
        leftThumbPull,
        rightThumbPull,
        spread,
        bias,
        shakeVelocity: velocity,
        cutAxis: lx !== 0 ? lx : rx,
      });

      const pressedNow = (idx: number) => Boolean(activePad.buttons[idx]?.pressed);
      const edge = (idx: number) => pressedNow(idx) && !prevButtons[idx];

      if (edge(0)) eventsRef.current.onPrimaryAction?.();
      if (edge(1)) eventsRef.current.onSecondaryAction?.();
      if (edge(2)) eventsRef.current.onTertiaryAction?.();
      if (edge(3)) eventsRef.current.onResetAction?.();
      if (edge(4)) eventsRef.current.onPrevTab?.();
      if (edge(5)) eventsRef.current.onNextTab?.();

      for (let i = 0; i < 8; i++) {
        prevButtons[i] = pressedNow(i);
      }

      rafId = window.requestAnimationFrame(poll);
    };

    const startIfConnected = () => {
      if (document.hidden || rafId) return;
      if (findActivePad()) {
        rafId = window.requestAnimationFrame(poll);
      }
    };

    const handleDisconnect = () => {
      if (!findActivePad()) {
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

  return { controllerName };
}
