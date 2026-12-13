import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLevelSummaryScore, evaluateOpticalPlacement } from './logic';
import type { ExerciseStepConfig } from '../../../types/module';

const circleStep: ExerciseStepConfig = {
  id: 'step-1-circle',
  label: 'Cerchio su Poster',
  brief: 'Posiziona il cerchio al centro ottico.',
  targetXPercent: 50,
  targetYPercent: 46,
  tolerancePercent: 2.5,
};

test('evaluateOpticalPlacement gives 100 at exact optical center', () => {
  const res = evaluateOpticalPlacement({ x: 50, y: 46 }, circleStep, 60);
  assert.equal(res.score, 100);
  assert.equal(res.passed, true);
  assert.equal(res.diagnosis, 'balanced');
  assert.equal(res.stars, 3);
  assert.equal(res.dyFromGeometric, -4);
});

test('evaluateOpticalPlacement detects mathematical center falling effect', () => {
  const res = evaluateOpticalPlacement({ x: 50, y: 50 }, circleStep, 60);
  assert.equal(res.diagnosis, 'too-low');
  assert.match(res.headline, /caduta/i);
  assert.ok(res.score < 90);
});

test('evaluateOpticalPlacement detects over-compensation when too high', () => {
  const res = evaluateOpticalPlacement({ x: 50, y: 36 }, circleStep, 60);
  assert.equal(res.diagnosis, 'too-high');
  assert.equal(res.passed, false);
});

test('evaluateOpticalPlacement detects off-axis horizontal shift', () => {
  const res = evaluateOpticalPlacement({ x: 65, y: 46 }, circleStep, 60);
  assert.equal(res.diagnosis, 'off-axis');
});

test('computeLevelSummaryScore averages completed steps and checks passing threshold', () => {
  const step2: ExerciseStepConfig = {
    ...circleStep,
    id: 'step-2-triangle',
    targetYPercent: 44.5,
  };
  const r1 = evaluateOpticalPlacement({ x: 50, y: 46 }, circleStep, 60);
  const r2 = evaluateOpticalPlacement({ x: 50, y: 44.5 }, step2, 60);
  const summary = computeLevelSummaryScore(
    { [circleStep.id]: r1, [step2.id]: r2 },
    [circleStep, step2],
    60
  );
  assert.equal(summary.averageScore, 100);
  assert.equal(summary.passed, true);
  assert.equal(summary.completedSteps, 2);
});
