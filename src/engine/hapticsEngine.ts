/**
 * Unified haptic engine driving Gamepad dual-rumble actuators and Web Vibration API.
 */

interface DualRumbleActuator {
  playEffect?: (
    type: string,
    params: {
      startDelay?: number;
      duration: number;
      weakMagnitude: number;
      strongMagnitude: number;
    }
  ) => Promise<string>;
}

interface LegacyHapticActuator {
  pulse?: (value: number, duration: number) => Promise<boolean> | boolean;
}

class TactileHapticsEngine {
  private enabled = true;
  private intensity = 0.8;

  public configure(enabled: boolean, intensity: number) {
    this.enabled = enabled;
    this.intensity = Math.max(0, Math.min(1, intensity));
  }

  private trigger(durationMs: number, weak: number, strong: number) {
    if (!this.enabled || this.intensity <= 0.01 || typeof navigator === 'undefined') return;

    const scaledWeak = Math.min(1, Math.max(0, weak * this.intensity));
    const scaledStrong = Math.min(1, Math.max(0, strong * this.intensity));

    // 1. Gamepad Dual-Rumble API (Xbox, PlayStation DualSense/DualShock, Steam Controller/Deck, Switch Pro, etc.)
    if (typeof navigator.getGamepads === 'function') {
      try {
        const pads = navigator.getGamepads();
        for (const pad of pads) {
          if (!pad) continue;
          const extendedPad = pad as unknown as {
            vibrationActuator?: DualRumbleActuator;
            hapticActuators?: readonly LegacyHapticActuator[];
          };
          const actuator = extendedPad.vibrationActuator;
          if (actuator && typeof actuator.playEffect === 'function') {
            void actuator
              .playEffect('dual-rumble', {
                startDelay: 0,
                duration: durationMs,
                weakMagnitude: scaledWeak,
                strongMagnitude: scaledStrong,
              })
              .catch(() => {});
          } else {
            const legacy = extendedPad.hapticActuators?.[0];
            if (legacy && typeof legacy.pulse === 'function') {
              const pulseMag = Math.max(scaledWeak, scaledStrong);
              const res = legacy.pulse(pulseMag, durationMs);
              if (res && typeof (res as Promise<boolean>).catch === 'function') {
                void (res as Promise<boolean>).catch(() => {});
              }
            }
          }
        }
      } catch {
        // Ignore gamepad security/sandbox restrictions
      }
    }

    // 2. Mobile / Tablet Web Vibration API fallback
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(Math.max(8, Math.round(durationMs * (0.5 + this.intensity * 0.5))));
      } catch {
        // Ignore unsupported vibration environments
      }
    }
  }

  /** Crisp single-leaf micro-tick during manual riffle interleave */
  public pulseCardLeaf(side: 'left' | 'right') {
    if (side === 'left') {
      this.trigger(16, 0.34, 0.08);
    } else {
      this.trigger(16, 0.24, 0.14);
    }
  }

  /** Proportional subtle resistance as the user pulls deck halves apart */
  public pulseDeckTension(tension: number) {
    const t = Math.min(1, Math.max(0.1, tension));
    this.trigger(24, 0.18 * t, 0.08 * t);
  }

  /** Bridge arch & deck square completion thump */
  public pulseBridgeSnap() {
    this.trigger(72, 0.62, 0.45);
  }

  /** Single card draw or flip tactile tap */
  public pulseCardTap() {
    this.trigger(20, 0.28, 0.1);
  }

  /** Dice clacking inside the shaker cup */
  public pulseDiceRattle(energy: number) {
    const e = Math.min(1, Math.max(0.2, energy));
    this.trigger(28, 0.5 * e, 0.28 * e);
  }

  /** Dice hitting the felt table */
  public pulseDiceCast(energy: number) {
    const e = Math.min(1, Math.max(0.25, energy));
    this.trigger(85, 0.68 * e, 0.52 * e);
  }

  /** Crisp bone-on-bone domino clack */
  public pulseDominoClack(intensity = 0.7) {
    const e = Math.min(1, Math.max(0.2, intensity));
    this.trigger(22, 0.42 * e, 0.18 * e);
  }

  /** Gentle magnetic alignment detents when two tiles snap cleanly */
  public pulseDominoSnap() {
    this.trigger(18, 0.32, 0.12);
  }

  /** Sequential domino chain topple knock */
  public pulseDominoTopple() {
    this.trigger(15, 0.28, 0.1);
  }

  /** Ultra-light 8ms haptic tick on inspect-view card swipe advance */
  public pulseSwipeTick() {
    if (!this.enabled || this.intensity <= 0.01 || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch {
        // Ignore unsupported vibration environments
      }
    }
  }

  /** Soft 12ms bump when a deliberate swipe hits a hard first/last boundary */
  public pulseBoundaryBump() {
    if (!this.enabled || this.intensity <= 0.01 || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignore unsupported vibration environments
      }
    }
  }
}

export const hapticsEngine = new TactileHapticsEngine();
