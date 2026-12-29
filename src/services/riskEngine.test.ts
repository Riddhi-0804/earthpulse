import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASELINE_SIMULATION_PARAMS,
  CRITICAL_INFRASTRUCTURE,
  RISK_ZONES,
  SCENARIO_PRESETS,
  SETTLEMENTS,
  TRANSPORT_CORRIDORS,
} from '../data/commandCentreData';
import {
  buildChainReaction,
  compareBaselineToScenario,
  computeCommandSummary,
  computePriorityQueue,
  evaluateAllZones,
  evaluateZone,
} from './riskEngine';

test('evaluateZone is deterministic and produces bounded scores', () => {
  const first = evaluateZone(RISK_ZONES[0], BASELINE_SIMULATION_PARAMS);
  const second = evaluateZone(RISK_ZONES[0], BASELINE_SIMULATION_PARAMS);
  assert.deepEqual(first, second);
  assert.ok(first.riskScore >= 0 && first.riskScore <= 100);
  assert.ok(first.estimatedLikelihoodPct >= 0 && first.estimatedLikelihoodPct <= 100);
  assert.ok(first.confidencePct >= 0 && first.confidencePct <= 100);
});

test('cloudburst preset increases rainfall, regional threat score, and hotspot pressure', () => {
  const baseline = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  const cloudburstPreset = SCENARIO_PRESETS.find((p) => p.id === 'cloudburst')!;
  const cloudburst = evaluateAllZones(RISK_ZONES, cloudburstPreset.params);

  const comparison = compareBaselineToScenario(
    RISK_ZONES,
    baseline,
    cloudburst,
    CRITICAL_INFRASTRUCTURE,
    SETTLEMENTS,
    TRANSPORT_CORRIDORS
  );

  assert.ok(comparison.scenarioScore > comparison.baselineScore);
  assert.ok(comparison.scoreDelta > 0);
  assert.ok(comparison.scenarioHotspots >= comparison.baselineHotspots);
});

test('prolonged drought preset decreases soil moisture and raises drought risk in terrace zone', () => {
  const terrace = RISK_ZONES.find((z) => z.id === 'zone-south-terrace')!;
  const baseEval = evaluateZone(terrace, BASELINE_SIMULATION_PARAMS);
  const droughtPreset = SCENARIO_PRESETS.find((p) => p.id === 'drought')!;
  const droughtEval = evaluateZone(terrace, droughtPreset.params);

  assert.ok(droughtEval.simulatedSoilMoisturePct < baseEval.simulatedSoilMoisturePct);
  assert.ok(droughtEval.contributingScores.drought > baseEval.contributingScores.drought);
});

test('computeCommandSummary reflects hotspots and exposed asset categories coherently', () => {
  const evals = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  const summary = computeCommandSummary(
    RISK_ZONES,
    evals,
    CRITICAL_INFRASTRUCTURE,
    SETTLEMENTS,
    TRANSPORT_CORRIDORS,
    '2026-12-27T07:30:00Z'
  );

  assert.equal(summary.activeHotspotCount, summary.activeHotspotIds.length);
  assert.ok(['NORMAL', 'WATCH', 'CRITICAL'].includes(summary.threatLevel));
  assert.ok(summary.overallScore >= 0 && summary.overallScore <= 100);
  assert.ok(summary.exposedAssets.settlements.length >= 1);
  assert.ok(summary.exposedAssets.highways.length >= 1);
});

test('buildChainReaction generates 5 connected nodes with distinct likelihood and confidence', () => {
  const zone = RISK_ZONES[0];
  const ev = evaluateZone(zone, BASELINE_SIMULATION_PARAMS);
  const pathway = buildChainReaction(
    zone,
    ev,
    CRITICAL_INFRASTRUCTURE,
    SETTLEMENTS,
    TRANSPORT_CORRIDORS
  );

  assert.equal(pathway.nodes.length, 5);
  assert.equal(pathway.zoneId, zone.id);
  assert.ok(pathway.whyItMatters.includes(zone.name));
  pathway.nodes.forEach((node, idx) => {
    assert.equal(node.step, idx + 1);
    assert.ok(node.title.length > 0);
    assert.ok(node.supportingData.length > 0);
  });
});

test('computePriorityQueue sorts strictly by transparent priorityScore and updates acknowledgement status', () => {
  const evals = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  const queue = computePriorityQueue(
    RISK_ZONES,
    evals,
    CRITICAL_INFRASTRUCTURE,
    SETTLEMENTS,
    TRANSPORT_CORRIDORS,
    ['zone-north-slope'],
    ['zone-confluence']
  );

  assert.equal(queue.length, RISK_ZONES.length);
  for (let i = 1; i < queue.length; i++) {
    assert.ok(queue[i - 1].priorityScore >= queue[i].priorityScore);
  }
  const ackItem = queue.find((q) => q.zoneId === 'zone-north-slope')!;
  const advItem = queue.find((q) => q.zoneId === 'zone-confluence')!;
  assert.equal(ackItem.status, 'ACKNOWLEDGED');
  assert.equal(advItem.status, 'ADVISORY SIMULATED');
});
