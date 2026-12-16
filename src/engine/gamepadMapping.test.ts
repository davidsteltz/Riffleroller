import test from 'node:test';
import assert from 'node:assert/strict';
import {
  captureAxisBaseline,
  formatControllerName,
  normalizeGamepadState,
  selectActiveGamepadIndex,
  type AxisBaseline,
  type GamepadButtonLike,
  type GamepadLike,
} from './gamepadMapping';

function makeButtons(count: number, active: Record<number, boolean | number> = {}): GamepadButtonLike[] {
  return Array.from({ length: count }, (_, idx) => {
    const spec = active[idx];
    if (typeof spec === 'number') {
      return { pressed: spec > 0.5, value: spec };
    }
    return { pressed: Boolean(spec), value: spec ? 1 : 0 };
  });
}

test('formatControllerName identifies Stadia controller even when Chrome reports Unknown Gamepad', () => {
  assert.equal(
    formatControllerName('Unknown Gamepad (Vendor: 18d1 Product: 9400)'),
    'Google Stadia Controller'
  );
  assert.equal(
    formatControllerName('18d1-9400-Stadia Controller'),
    'Google Stadia Controller'
  );
  assert.equal(
    formatControllerName('Unknown Gamepad (Vendor: 1234 Product: abcd)'),
    'Gamepad (1234:abcd)'
  );
});

test('selectActiveGamepadIndex prefers Stadia over phantom Unknown Gamepad in slot 0 and hot-switches on input', () => {
  const phantom: GamepadLike = {
    index: 0,
    id: 'Unknown Gamepad (Vendor: 0000 Product: 0000)',
    connected: true,
    mapping: '',
    axes: [0, 0],
    buttons: makeButtons(2),
  };
  const stadia: GamepadLike = {
    index: 1,
    id: 'Unknown Gamepad (Vendor: 18d1 Product: 9400)',
    connected: true,
    mapping: '',
    axes: [0, 0, 0, 0, -1, -1],
    buttons: makeButtons(15),
  };

  const baselines = new Map<number, AxisBaseline>([
    [0, captureAxisBaseline(phantom.axes)],
    [1, captureAxisBaseline(stadia.axes)],
  ]);

  // Even idle, Stadia beats phantom slot 0
  assert.equal(selectActiveGamepadIndex([phantom, stadia], baselines, null, null), 1);

  // If another controller presses a button, it hot-switches immediately
  const xbox: GamepadLike = {
    index: 2,
    id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)',
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: makeButtons(17, { 0: true }),
  };
  baselines.set(2, captureAxisBaseline([0, 0, 0, 0]));
  assert.equal(selectActiveGamepadIndex([phantom, stadia, xbox], baselines, 1, null), 2);
});

test('unmapped Stadia DirectInput controller handles triggers resting at -1 without false pull', () => {
  const restAxes = [0, 0, 0, 0, -1, -1];
  const baseline = captureAxisBaseline(restAxes);

  const atRest = normalizeGamepadState(
    {
      index: 0,
      id: 'Unknown Gamepad (Vendor: 18d1 Product: 9400)',
      connected: true,
      mapping: '',
      axes: restAxes,
      buttons: makeButtons(15),
    },
    baseline
  );

  assert.equal(atRest.displayName, 'Google Stadia Controller');
  assert.equal(atRest.profile, 'stadia-raw-hid');
  assert.equal(atRest.leftThumbPull, 0);
  assert.equal(atRest.rightThumbPull, 0);

  // Pull both analog triggers halfway (0.0 on -1..+1 range = 0.5 normalized)
  const pulled = normalizeGamepadState(
    {
      index: 0,
      id: 'Unknown Gamepad (Vendor: 18d1 Product: 9400)',
      connected: true,
      mapping: '',
      axes: [0, 0, 0, 0, 0, 0],
      buttons: makeButtons(15, { 0: true, 2: 0.9 }),
    },
    baseline
  );

  assert.ok(pulled.leftThumbPull > 0.3 && pulled.leftThumbPull < 0.6);
  assert.ok(pulled.rightThumbPull > 0.3 && pulled.rightThumbPull < 0.6);
  assert.equal(pulled.buttons.primary, true);
  assert.equal(pulled.buttons.tertiary, true);
});

test('unmapped Stadia Windows 6-axis layout with triggers on axes 3/4 and right stick on axes 2/5', () => {
  const restAxes = [0, 0, 0, -1, -1, 0];
  const baseline = captureAxisBaseline(restAxes);

  const restState = normalizeGamepadState(
    {
      index: 0,
      id: 'Unknown Gamepad (Vendor: 18d1 Product: 9400)',
      connected: true,
      mapping: '',
      axes: restAxes,
      buttons: makeButtons(19),
    },
    baseline
  );

  assert.equal(restState.profile, 'stadia-raw-hid');
  assert.equal(restState.leftThumbPull, 0);
  assert.equal(restState.rightThumbPull, 0);

  // Pull Right Stick down via axis 5 and press raw HID X (b3) and R1 (b7)
  const activeState = normalizeGamepadState(
    {
      index: 0,
      id: 'Unknown Gamepad (Vendor: 18d1 Product: 9400)',
      connected: true,
      mapping: '',
      axes: [0, 0, 0, -1, -1, 0.85],
      buttons: makeButtons(19, { 3: true, 7: true }),
    },
    baseline
  );

  assert.ok(activeState.rightThumbPull > 0.7);
  assert.equal(activeState.leftThumbPull, 0);
  assert.equal(activeState.buttons.tertiary, true);
  assert.equal(activeState.buttons.nextTab, true);
});

test('standard mapped gamepad preserves normal A/B/X/Y/LB/RB and analog sticks', () => {
  const baseline = captureAxisBaseline([0, 0, 0, 0]);
  const state = normalizeGamepadState(
    {
      index: 0,
      id: 'Stadia Controller (STANDARD GAMEPAD Vendor: 18d1 Product: 9400)',
      connected: true,
      mapping: 'standard',
      axes: [-0.8, 0, 0.8, 0],
      buttons: makeButtons(17, { 0: true, 5: true }),
    },
    baseline
  );

  assert.equal(state.profile, 'standard');
  assert.equal(state.displayName, 'Google Stadia Controller');
  assert.ok(state.leftThumbPull > 0.65);
  assert.ok(state.rightThumbPull > 0.65);
  assert.equal(state.buttons.primary, true);
  assert.equal(state.buttons.nextTab, true);
});
