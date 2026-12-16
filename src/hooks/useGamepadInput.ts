import { useEffect, useRef, useState } from 'react';

export interface GamepadAnalogFrame {
  connected: boolean;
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
    let prevName: string | null = null;
    let prevLeftX = 0;
    let prevLeftY = 0;
    let prevRightX = 0;
    let prevRightY = 0;
    const prevButtons: boolean[] = [];

    const deadzone = (v: number, threshold = 0.14) => (Math.abs(v) < threshold ? 0 : v);

    const poll = () => {
      const pads = navigator.getGamepads();
      let activePad: Gamepad | null = null;
      for (const p of pads) {
        if (p && p.connected) {
          activePad = p;
          break;
        }
      }

      const nextName = activePad ? activePad.id.replace(/\s*\(.*?\)\s*/g, ' ').trim().slice(0, 34) : null;
      if (nextName !== prevName) {
        prevName = nextName;
        setControllerName(nextName);
      }

      if (activePad) {
        const lx = deadzone(activePad.axes[0] ?? 0);
        const ly = deadzone(activePad.axes[1] ?? 0);
        const rx = deadzone(activePad.axes[2] ?? 0);
        const ry = deadzone(activePad.axes[3] ?? 0);

        const lTrigger = activePad.buttons[6]?.value ?? 0;
        const rTrigger = activePad.buttons[7]?.value ?? 0;

        // Pulling left stick left (negative) and right stick right (positive), OR squeezing L2+R2
        const leftPull = Math.max(0, -lx, lTrigger);
        const rightPull = Math.max(0, rx, rTrigger);
        // Also allow single-stick outward pull on either stick for one-handed accessibility
        const spread = Math.min(1, Math.max((leftPull + rightPull) * 0.65, Math.max(leftPull, rightPull) * 0.92));
        const bias = Math.max(-1, Math.min(1, rightPull - leftPull));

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
          spread,
          bias,
          shakeVelocity: velocity,
          cutAxis: lx !== 0 ? lx : rx,
        });

        const pressedNow = (idx: number) => Boolean(activePad?.buttons[idx]?.pressed);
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
      }

      rafId = window.requestAnimationFrame(poll);
    };

    const handleConnect = () => {
      if (!rafId) rafId = window.requestAnimationFrame(poll);
    };

    window.addEventListener('gamepadconnected', handleConnect);
    rafId = window.requestAnimationFrame(poll);

    return () => {
      window.removeEventListener('gamepadconnected', handleConnect);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return { controllerName };
}
