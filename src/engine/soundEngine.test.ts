import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMicroPitchFactor,
  computeVelocityGainScale,
  getSurfaceAcousticProfile,
  getSurfaceCardFilterMultiplier,
} from './soundEngine';

test('computeMicroPitchFactor stays inside ±4–7% randomized range', () => {
  assert.equal(computeMicroPitchFactor(() => 0, 0.06), 0.94);
  assert.equal(computeMicroPitchFactor(() => 1, 0.06), 1.06);
  assert.equal(computeMicroPitchFactor(() => 0.5, 0.06), 1);
  // Clamps spread safely between 4% and 7%
  assert.equal(computeMicroPitchFactor(() => 1, 0.01), 1.04);
  assert.equal(computeMicroPitchFactor(() => 1, 0.15), 1.07);
});

test('computeVelocityGainScale scales gently with impact velocity', () => {
  const soft = computeVelocityGainScale(0.2);
  const firm = computeVelocityGainScale(0.95);
  assert.ok(firm > soft);
  assert.ok(soft >= 0.5 && firm <= 1.2);
});

test('surface audio filters differentiate Saddle/Cognac Leather from Emerald/Claret Baize and Velvet', () => {
  const leather = getSurfaceAcousticProfile('leather');
  const baize = getSurfaceAcousticProfile('baize');
  const velvet = getSurfaceAcousticProfile('velvet');

  assert.ok(leather.tableCutoffHz > baize.tableCutoffHz);
  assert.ok(baize.tableCutoffHz > velvet.tableCutoffHz);

  const leatherCard = getSurfaceCardFilterMultiplier('leather');
  const baizeCard = getSurfaceCardFilterMultiplier('baize');
  const velvetCard = getSurfaceCardFilterMultiplier('velvet');

  assert.ok(leatherCard.cutoffMult > baizeCard.cutoffMult);
  assert.ok(baizeCard.cutoffMult > velvetCard.cutoffMult);
});
