import {
  LANDSLIDE_RAINFALL_TRIGGER_MM,
  PLAYBOOK_DEFINITIONS,
} from '../data/emergencyPlaybookData';
import type {
  EvaluatedZone,
  ScenarioPreset,
  SimulationParams,
} from '../types/commandCentre';
import type {
  DepartmentId,
  EvaluatedPlaybook,
  PhaseProgressSummary,
  PlaybookActivationStatus,
  PlaybookClosureCheck,
  PlaybookDefinition,
  PlaybookId,
  PlaybookOperationalSummary,
  PlaybookSimulationState,
  PlaybookTaskState,
} from '../types/emergencyPlaybook';

function deriveTriggerConditions(
  playbookId: PlaybookId,
  zoneEvaluations: EvaluatedZone[],
  simParams: SimulationParams,
  activePresetId: ScenarioPreset['id'] | 'custom'
): { isRecommended: boolean; reasons: string[] } {
  const z01 = zoneEvaluations.find((z) => z.zoneId === 'zone-north-slope');
  const z02 = zoneEvaluations.find((z) => z.zoneId === 'zone-confluence');
  const z04 = zoneEvaluations.find((z) => z.zoneId === 'zone-south-terrace');

  const reasons: string[] = [];

  if (playbookId === 'landslide') {
    if (z01 && z01.riskScore >= 55) {
      reasons.push(`Z-01 landslide risk is ${Math.round(z01.riskScore)}/100`);
    }
    if (z01 && z01.simulatedSoilMoisturePct >= 80) {
      reasons.push(
        `Z-01 soil is ${Math.round(z01.simulatedSoilMoisturePct)}% wet`
      );
    }
    if (z01 && z01.simulatedRainfallMm >= LANDSLIDE_RAINFALL_TRIGGER_MM) {
      reasons.push(
        `Z-01 rain is ${Math.round(z01.simulatedRainfallMm)} mm / 24h`
      );
    }
    return { isRecommended: reasons.length > 0, reasons };
  }

  if (playbookId === 'flash_flood') {
    if (z02 && z02.riskScore >= 55) {
      reasons.push(`Z-02 flood risk is ${Math.round(z02.riskScore)}/100`);
    }
    if (z02 && z02.simulatedRainfallMm >= 100) {
      reasons.push(
        `Z-02 rain is ${Math.round(z02.simulatedRainfallMm)} mm / 24h`
      );
    }
    if (z02 && z02.simulatedSoilMoisturePct >= 80) {
      reasons.push(
        `Z-02 soil is ${Math.round(z02.simulatedSoilMoisturePct)}% wet`
      );
    }
    return { isRecommended: reasons.length > 0, reasons };
  }

  if (playbookId === 'drought') {
    if (activePresetId === 'drought') {
      reasons.push('FutureScope PROLONGED DROUGHT scenario is active');
    }
    if (simParams.drySpellDaysDelta >= 12) {
      reasons.push(`Dry spell increased by +${simParams.drySpellDaysDelta} days`);
    }
    if (z04 && z04.contributingScores.drought >= 70) {
      reasons.push(
        `Z-04 drought risk is ${Math.round(z04.contributingScores.drought)}/100`
      );
    }
    return { isRecommended: reasons.length > 0, reasons };
  }

  // compound
  if (activePresetId === 'compound') {
    reasons.push('FutureScope EXTREME COMPOUND EVENT scenario is active');
  }
  const overlappingHighRisk =
    Boolean(z01 && z01.riskScore >= 70) && Boolean(z02 && z02.riskScore >= 70);
  const multiStress =
    simParams.additionalRainfallMm >= 40 &&
    (simParams.temperatureDeltaC >= 2 || simParams.drySpellDaysDelta >= 5);

  if (overlappingHighRisk && multiStress) {
    reasons.push(
      `Both Z-01 (${Math.round(z01?.riskScore ?? 0)}) and Z-02 (${Math.round(z02?.riskScore ?? 0)}) are under high stress`
    );
  }
  return { isRecommended: reasons.length > 0, reasons };
}

export function evaluatePlaybooks(
  zoneEvaluations: EvaluatedZone[],
  simParams: SimulationParams,
  activePresetId: ScenarioPreset['id'] | 'custom',
  state: PlaybookSimulationState
): EvaluatedPlaybook[] {
  return PLAYBOOK_DEFINITIONS.map((def) => {
    const record = state.playbookRecords[def.id] ?? {
      activated: false,
      activatedAt: null,
      closed: false,
      closedAt: null,
    };

    const { isRecommended, reasons } = deriveTriggerConditions(
      def.id,
      zoneEvaluations,
      simParams,
      activePresetId
    );

    const totalCount = def.tasks.length;
    const completedCount = def.tasks.filter(
      (t) => state.taskStates[t.id]?.completed
    ).length;
    const progressPct =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const deptSet = new Set<DepartmentId>();
    for (const task of def.tasks) {
      for (const d of task.departments) {
        deptSet.add(d);
      }
    }

    let status: PlaybookActivationStatus;
    if (record.closed) {
      status = 'COMPLETED';
    } else if (record.activated) {
      status = 'ACTIVE';
    } else if (isRecommended) {
      status = 'RECOMMENDED NOW';
    } else {
      status = 'STANDBY';
    }

    return {
      ...def,
      status,
      isRecommended,
      isActivated: record.activated,
      isClosed: record.closed,
      triggerConditions: reasons,
      completedCount,
      totalCount,
      progressPct,
      activeDepartments: Array.from(deptSet),
    };
  });
}

export function computePhaseProgress(
  playbook: PlaybookDefinition,
  phaseNumber: 1 | 2 | 3,
  taskStates: Record<string, PlaybookTaskState>
): PhaseProgressSummary {
  const phaseTasks = playbook.tasks.filter((t) => t.phaseNumber === phaseNumber);
  const totalCount = phaseTasks.length;
  const completedCount = phaseTasks.filter(
    (t) => taskStates[t.id]?.completed
  ).length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { phaseNumber, completedCount, totalCount, progressPct };
}

export function computePlaybookSummary(
  evaluatedPlaybooks: EvaluatedPlaybook[]
): PlaybookOperationalSummary {
  const activePlaybooks = evaluatedPlaybooks.filter(
    (p) => p.isActivated && !p.isClosed
  );
  const recommendedOnlyCount = evaluatedPlaybooks.filter(
    (p) => p.status === 'RECOMMENDED NOW'
  ).length;

  const totalCompletedSteps = activePlaybooks.reduce(
    (sum, p) => sum + p.completedCount,
    0
  );
  const totalSteps = activePlaybooks.reduce((sum, p) => sum + p.totalCount, 0);
  const overallProgressPct =
    totalSteps > 0 ? Math.round((totalCompletedSteps / totalSteps) * 100) : 0;

  const activeAgencySet = new Set<DepartmentId>();
  for (const pb of activePlaybooks) {
    for (const dept of pb.activeDepartments) {
      activeAgencySet.add(dept);
    }
  }
  const activeAgencies = Array.from(activeAgencySet);

  return {
    activePlaybookCount: activePlaybooks.length,
    activePlaybookNames: activePlaybooks.map((p) => p.shortName),
    recommendedOnlyCount,
    totalCompletedSteps,
    totalSteps,
    overallProgressPct,
    activeAgencies,
    activeAgencyCount: activeAgencies.length,
  };
}

/**
 * Checks whether a playbook can be closed.
 * Always counts ALL tasks regardless of active department filter.
 */
export function canClosePlaybook(
  playbook: PlaybookDefinition,
  taskStates: Record<string, PlaybookTaskState>
): PlaybookClosureCheck {
  const pendingTaskCount = playbook.tasks.filter(
    (t) => !taskStates[t.id]?.completed
  ).length;

  if (pendingTaskCount === 0) {
    return {
      canClose: true,
      pendingTaskCount: 0,
      reason: null,
    };
  }

  return {
    canClose: false,
    pendingTaskCount,
    reason: `Complete ${pendingTaskCount} remaining task${
      pendingTaskCount === 1 ? '' : 's'
    } to close this playbook.`,
  };
}

export function applyToggleSopTask(
  state: PlaybookSimulationState,
  taskId: string,
  actorName: string,
  timestamp: string
): PlaybookSimulationState {
  const prev = state.taskStates[taskId] ?? {
    completed: false,
    completedAt: null,
    completedBy: null,
  };
  const nextCompleted = !prev.completed;

  return {
    ...state,
    taskStates: {
      ...state.taskStates,
      [taskId]: nextCompleted
        ? {
            completed: true,
            completedAt: timestamp,
            completedBy: actorName,
          }
        : {
            completed: false,
            completedAt: null,
            completedBy: null,
          },
    },
  };
}

export function applyActivatePlaybook(
  state: PlaybookSimulationState,
  playbookId: PlaybookId,
  timestamp: string
): PlaybookSimulationState {
  return {
    ...state,
    playbookRecords: {
      ...state.playbookRecords,
      [playbookId]: {
        activated: true,
        activatedAt: timestamp,
        closed: false,
        closedAt: null,
      },
    },
  };
}

export function applyDeactivatePlaybook(
  state: PlaybookSimulationState,
  playbookId: PlaybookId
): PlaybookSimulationState {
  const existing = state.playbookRecords[playbookId];
  return {
    ...state,
    playbookRecords: {
      ...state.playbookRecords,
      [playbookId]: {
        ...existing,
        activated: false,
        activatedAt: null,
        closed: false,
        closedAt: null,
      },
    },
  };
}

export function applyClosePlaybook(
  state: PlaybookSimulationState,
  playbookId: PlaybookId,
  timestamp: string
): PlaybookSimulationState {
  const playbook = PLAYBOOK_DEFINITIONS.find((p) => p.id === playbookId);
  if (!playbook) return state;

  const check = canClosePlaybook(playbook, state.taskStates);
  if (!check.canClose) return state;

  const existing = state.playbookRecords[playbookId];
  return {
    ...state,
    playbookRecords: {
      ...state.playbookRecords,
      [playbookId]: {
        ...existing,
        activated: true,
        closed: true,
        closedAt: timestamp,
      },
    },
  };
}
