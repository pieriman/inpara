import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardStats,
  isModuleUnlocked,
  parseImportedTeacherConfig,
  resolveModuleConfig,
} from './storage';
import type { ModuleDefinition } from '../types/module';

function makeMockModule(id: string, order: number): ModuleDefinition {
  return {
    id,
    macroArea: 'composizione',
    order,
    defaultConfig: {
      id,
      title: `Livello ${order}`,
      subtitle: 'Sottotitolo',
      difficulty: 'Base',
      estimatedMinutes: 5,
      passingScore: 60,
      brief: 'Brief predefinito',
      theoryCards: [],
      steps: [],
      params: { tolerance: 3 },
    },
    WorkspaceComponent: () => null,
  };
}

test('isModuleUnlocked allows order 0 and locks subsequent levels until passed', () => {
  const m0 = makeMockModule('m0', 0);
  const m1 = makeMockModule('m1', 1);
  const list = [m0, m1];

  assert.equal(isModuleUnlocked(m0, list, {}, false), true);
  assert.equal(isModuleUnlocked(m1, list, {}, false), false);
  assert.equal(
    isModuleUnlocked(
      m1,
      list,
      { m0: { moduleId: 'm0', score: 50, passed: false, completedAt: '2026-01-01' } },
      false
    ),
    false
  );
  assert.equal(
    isModuleUnlocked(
      m1,
      list,
      { m0: { moduleId: 'm0', score: 80, passed: true, completedAt: '2026-01-01' } },
      false
    ),
    true
  );
  assert.equal(isModuleUnlocked(m1, list, {}, true), true);
});

test('computeDashboardStats computes completed count and average score', () => {
  const m0 = makeMockModule('m0', 0);
  const m1 = makeMockModule('m1', 1);
  const stats = computeDashboardStats([m0, m1], {
    m0: { moduleId: 'm0', score: 85, passed: true, completedAt: '2026-01-01' },
  });
  assert.equal(stats.totalModules, 2);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.passedCount, 1);
  assert.equal(stats.averageScore, 85);
});

test('resolveModuleConfig merges teacher overrides cleanly', () => {
  const m0 = makeMockModule('m0', 0);
  const resolved = resolveModuleConfig(m0, {
    m0: {
      ...m0.defaultConfig,
      title: 'Titolo Personalizzato',
      passingScore: 70,
    },
  });
  assert.equal(resolved.title, 'Titolo Personalizzato');
  assert.equal(resolved.passingScore, 70);
  assert.equal(resolved.params.tolerance, 3);
});

test('parseImportedTeacherConfig validates JSON structure', () => {
  const valid = parseImportedTeacherConfig(
    JSON.stringify({
      unlockAllLevels: true,
      customConfigs: {
        m0: {
          id: 'm0',
          title: 'Nuovo Titolo',
          brief: 'Nuovo Brief',
        },
      },
    })
  );
  assert.equal(valid.unlockAllLevels, true);
  assert.equal(valid.customConfigs.m0.title, 'Nuovo Titolo');

  assert.throws(() => parseImportedTeacherConfig('{"foo":"bar"}'));
  assert.throws(() => parseImportedTeacherConfig('not json'));
});
