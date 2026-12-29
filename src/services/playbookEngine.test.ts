import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASELINE_SIMULATION_PARAMS,
  RISK_ZONES,
  SCENARIO_PRESETS,
} from '../data/commandCentreData';
import {
  PLAYBOOK_DEFINITIONS,
  createInitialPlaybookState,
} from '../data/emergencyPlaybookData';
import { evaluateAllZones } from './riskEngine';
import {
  applyActivatePlaybook,
  applyClosePlaybook,
  applyDeactivatePlaybook,
  applyToggleSopTask,
  canClosePlaybook,
  computePhaseProgress,
  computePlaybookSummary,
  evaluatePlaybooks,
} from './playbookEngine';

test('baseline state has 4 playbooks, 2 active (Landslide & Flash Flood), and 0 completed tasks', () => {
  const zones = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  const state = createInitialPlaybookState();
  const playbooks = evaluatePlaybooks(
    zones,
    BASELINE_SIMULATION_PARAMS,
    'baseline',
    state
  );
  const summary = computePlaybookSummary(playbooks);

  assert.equal(playbooks.length, 4);
  assert.equal(summary.activePlaybookCount, 2);
  assert.deepEqual(summary.activePlaybookNames, [
    'Landslide Cascade',
    'Flash Flood',
  ]);
  assert.equal(summary.totalCompletedSteps, 0);
  assert.equal(summary.totalSteps, 24);
  assert.equal(summary.overallProgressPct, 0);
  assert.ok(summary.activeAgencyCount >= 7);

  const drought = playbooks.find((p) => p.id === 'drought')!;
  const compound = playbooks.find((p) => p.id === 'compound')!;
  assert.equal(drought.status, 'STANDBY');
  assert.equal(compound.status, 'STANDBY');
});

test('every task across all 4 playbooks has a short action title and description', () => {
  for (const pb of PLAYBOOK_DEFINITIONS) {
    assert.equal(pb.phases.length, 3);
    for (const task of pb.tasks) {
      assert.ok(task.title.trim().length > 4, `missing title on ${task.id}`);
      assert.ok(
        task.title.length <= 55,
        `title too long (${task.title.length}) on ${task.id}: ${task.title}`
      );
      assert.ok(
        task.description.trim().length > 10,
        `missing description on ${task.id}`
      );
    }
  }
});

test('PROLONGED DROUGHT preset recommends Drought SOP without auto-activating or completing tasks', () => {
  const preset = SCENARIO_PRESETS.find((p) => p.id === 'drought')!;
  const zones = evaluateAllZones(RISK_ZONES, preset.params);
  const state = createInitialPlaybookState();
  const playbooks = evaluatePlaybooks(zones, preset.params, 'drought', state);

  const drought = playbooks.find((p) => p.id === 'drought')!;
  assert.equal(drought.isRecommended, true);
  assert.equal(drought.status, 'RECOMMENDED NOW');
  assert.equal(drought.isActivated, false);
  assert.equal(drought.completedCount, 0);
});

test('EXTREME COMPOUND EVENT preset recommends Compound SOP', () => {
  const preset = SCENARIO_PRESETS.find((p) => p.id === 'compound')!;
  const zones = evaluateAllZones(RISK_ZONES, preset.params);
  const state = createInitialPlaybookState();
  const playbooks = evaluatePlaybooks(zones, preset.params, 'compound', state);

  const compound = playbooks.find((p) => p.id === 'compound')!;
  assert.equal(compound.isRecommended, true);
  assert.equal(compound.status, 'RECOMMENDED NOW');
});

test('checking and unchecking tasks updates timestamps, phase progress, and overall summary', () => {
  const zones = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  let state = createInitialPlaybookState();

  state = applyToggleSopTask(state, 'ls-p1-1', 'DEMO ANALYST', '08:12 UTC');
  assert.equal(state.taskStates['ls-p1-1'].completed, true);
  assert.equal(state.taskStates['ls-p1-1'].completedAt, '08:12 UTC');
  assert.equal(state.taskStates['ls-p1-1'].completedBy, 'DEMO ANALYST');

  const landslideDef = PLAYBOOK_DEFINITIONS.find((p) => p.id === 'landslide')!;
  const phase1 = computePhaseProgress(landslideDef, 1, state.taskStates);
  assert.equal(phase1.completedCount, 1);
  assert.equal(phase1.totalCount, 4);
  assert.equal(phase1.progressPct, 25);

  const summaryAfterCheck = computePlaybookSummary(
    evaluatePlaybooks(zones, BASELINE_SIMULATION_PARAMS, 'baseline', state)
  );
  assert.equal(summaryAfterCheck.totalCompletedSteps, 1);
  assert.equal(summaryAfterCheck.overallProgressPct, 4);

  state = applyToggleSopTask(state, 'ls-p1-1', 'DEMO ANALYST', '08:14 UTC');
  assert.equal(state.taskStates['ls-p1-1'].completed, false);
  assert.equal(state.taskStates['ls-p1-1'].completedAt, null);
  assert.equal(state.taskStates['ls-p1-1'].completedBy, null);
});

test('playbook closure requires ALL tasks completed', () => {
  const flashDef = PLAYBOOK_DEFINITIONS.find((p) => p.id === 'flash_flood')!;
  let state = createInitialPlaybookState();

  let check = canClosePlaybook(flashDef, state.taskStates);
  assert.equal(check.canClose, false);
  assert.equal(check.pendingTaskCount, 12);
  assert.equal(
    applyClosePlaybook(state, 'flash_flood', '09:00 UTC').playbookRecords
      .flash_flood.closed,
    false
  );

  for (const task of flashDef.tasks) {
    state = applyToggleSopTask(state, task.id, 'DEMO ANALYST', '08:40 UTC');
  }
  check = canClosePlaybook(flashDef, state.taskStates);
  assert.equal(check.canClose, true);
  assert.equal(check.reason, null);

  state = applyClosePlaybook(state, 'flash_flood', '08:50 UTC');
  assert.equal(state.playbookRecords.flash_flood.closed, true);
  assert.equal(state.playbookRecords.flash_flood.closedAt, '08:50 UTC');
});

test('activate and deactivate playbook updates operational status and summary counts', () => {
  const zones = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  let state = createInitialPlaybookState();

  state = applyActivatePlaybook(state, 'drought', '08:30 UTC');
  let playbooks = evaluatePlaybooks(
    zones,
    BASELINE_SIMULATION_PARAMS,
    'baseline',
    state
  );
  let summary = computePlaybookSummary(playbooks);
  assert.equal(summary.activePlaybookCount, 3);
  assert.equal(summary.totalSteps, 33);

  state = applyDeactivatePlaybook(state, 'drought');
  playbooks = evaluatePlaybooks(
    zones,
    BASELINE_SIMULATION_PARAMS,
    'baseline',
    state
  );
  summary = computePlaybookSummary(playbooks);
  assert.equal(summary.activePlaybookCount, 2);
  assert.equal(summary.totalSteps, 24);
});
