import type {
  CascadeNodeData,
  ChainReactionPathway,
  CommandSummary,
  CriticalInfrastructure,
  EvaluatedZone,
  HazardCategory,
  HazardSeverity,
  PreparednessRecommendation,
  PriorityQueueItem,
  PriorityTier,
  RiskZoneDefinition,
  ScenarioComparisonResult,
  Settlement,
  SimulationParams,
  ThreatClassification,
  TransportCorridor,
} from '../types/commandCentre';

export const HOTSPOT_THRESHOLD = 55;
export const CRITICAL_THRESHOLD = 75;

const HAZARD_LABELS: Record<HazardCategory, string> = {
  flood: 'Flood',
  landslide: 'Landslide',
  heatwave: 'Heatwave',
  drought: 'Drought',
  wildfire: 'Wildfire',
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function classifySeverity(score: number): HazardSeverity {
  if (score >= CRITICAL_THRESHOLD) return 'critical';
  if (score >= HOTSPOT_THRESHOLD) return 'high';
  if (score >= 35) return 'moderate';
  return 'low';
}

export function classifyRegionalThreat(score: number): ThreatClassification {
  if (score >= 70) return 'CRITICAL';
  if (score >= 42) return 'WATCH';
  return 'NORMAL';
}

export function getConfidenceLabel(confidencePct: number): 'High' | 'Moderate' | 'Low' {
  if (confidencePct >= 76) return 'High';
  if (confidencePct >= 62) return 'Moderate';
  return 'Low';
}

/**
 * Transparent, deterministic rule-based demonstration model.
 * NOT a trained AI model or official forecast. Designed with clean inputs/outputs
 * so calibrated physical/ML hazard models can replace it directly later.
 */
export function evaluateZone(
  zone: RiskZoneDefinition,
  params: SimulationParams
): EvaluatedZone {
  const b = zone.baseline;
  const rainAdd = Math.max(0, params.additionalRainfallMm);
  const tempAdd = Math.max(0, params.temperatureDeltaC);
  const dryAdd = Math.max(0, params.drySpellDaysDelta);

  const simulatedRainfallMm = round1(b.rainfallMm + rainAdd);
  const simulatedTemperatureC = round1(b.temperatureC + tempAdd);
  const simulatedDrySpellDays = Math.round(b.drySpellDays + dryAdd);

  // Soil moisture increases with rainfall and declines with dry spell + elevated heat
  const moistureGain = rainAdd * 0.24;
  const moistureLoss = dryAdd * 1.45 + tempAdd * 1.3;
  const simulatedSoilMoisturePct = Math.round(
    clamp(b.soilMoisturePct + moistureGain - moistureLoss, 8, 99)
  );

  // Vegetation stress responds to prolonged dry spells & heat
  const vegDecline = dryAdd * 0.009 + tempAdd * 0.015;
  const simulatedVegetationIdx = round1(clamp(b.vegetationIdx - vegDecline, 0.12, 0.92));

  // Sub-hazard transparent indices (0 - 100)
  const slopeFactor = clamp(b.slopeDeg / 40, 0.15, 1.0);
  const floodRaw =
    clamp((simulatedRainfallMm / 210) * 62 + (simulatedSoilMoisturePct / 100) * 38, 0, 100) *
    (0.45 + 0.55 * zone.susceptibility.floodWeight);

  // Preceding dry-spell crusting slightly amplifies flash runoff landslide risk if heavy rain hits
  const crustBonus = rainAdd >= 60 && simulatedDrySpellDays >= 6 ? 7 : 0;
  const landslideRaw =
    clamp(
      (simulatedSoilMoisturePct / 100) * 48 +
        (simulatedRainfallMm / 200) * 30 +
        slopeFactor * 22 +
        crustBonus,
      0,
      100
    ) * (0.4 + 0.6 * zone.susceptibility.landslideWeight);

  const heatRaw =
    clamp(((simulatedTemperatureC - 16) / 26) * 85 + simulatedDrySpellDays * 0.8, 0, 100) *
    (0.35 + 0.65 * zone.susceptibility.heatWeight);

  const droughtRaw =
    clamp(
      simulatedDrySpellDays * 3.1 +
        ((100 - simulatedSoilMoisturePct) / 100) * 42 +
        Math.max(0, simulatedTemperatureC - 22) * 1.4 -
        rainAdd * 0.35,
      0,
      100
    ) * (0.35 + 0.65 * zone.susceptibility.droughtWeight);

  const wildfireRaw =
    clamp(
      ((100 - simulatedSoilMoisturePct) / 100) * 36 +
        simulatedDrySpellDays * 2.5 +
        Math.max(0, simulatedTemperatureC - 20) * 2.0 +
        (1 - simulatedVegetationIdx) * 18 -
        rainAdd * 0.4,
      0,
      100
    ) * (0.3 + 0.7 * zone.susceptibility.wildfireWeight);

  const contributingScores: Record<HazardCategory, number> = {
    flood: Math.round(clamp(floodRaw, 4, 98)),
    landslide: Math.round(clamp(landslideRaw, 4, 98)),
    heatwave: Math.round(clamp(heatRaw, 4, 98)),
    drought: Math.round(clamp(droughtRaw, 4, 98)),
    wildfire: Math.round(clamp(wildfireRaw, 4, 98)),
  };

  // Pick dominant hazard dynamically
  let dominantHazard: HazardCategory = zone.primaryHazard;
  let maxHazardScore = -1;
  (Object.keys(contributingScores) as HazardCategory[]).forEach((haz) => {
    if (contributingScores[haz] > maxHazardScore) {
      maxHazardScore = contributingScores[haz];
      dominantHazard = haz;
    }
  });

  // Compound interaction modifier when multiple hazards are elevated simultaneously
  const elevatedCount = Object.values(contributingScores).filter((v) => v >= 55).length;
  const compoundBonus = elevatedCount >= 2 ? Math.min(8, (elevatedCount - 1) * 4) : 0;
  const riskScore = Math.round(clamp(maxHazardScore + compoundBonus, 5, 99));
  const severity = classifySeverity(riskScore);

  // Likelihood is explicitly separated from data confidence
  const estimatedLikelihoodPct = Math.round(clamp(riskScore * 0.88 + (elevatedCount > 1 ? 3 : -2), 8, 95));

  // Confidence gently drops as simulation pushes further away from baseline observations
  const stressDistance = rainAdd / 160 + tempAdd / 8 + dryAdd / 21;
  const confidencePct = Math.round(clamp(zone.dataConfidencePct - stressDistance * 6, 42, 92));

  let triggerSummary = '';
  let thresholdNote = '';
  if (dominantHazard === 'landslide') {
    triggerSummary =
      simulatedSoilMoisturePct >= 80
        ? 'Soil saturation exceeds configured susceptibility threshold.'
        : 'Combined rainfall and slope angle drive moderate instability.';
    thresholdNote = `Illustrative threshold: 80% soil moisture (current: ${simulatedSoilMoisturePct}%)`;
  } else if (dominantHazard === 'flood') {
    triggerSummary =
      simulatedRainfallMm >= 110
        ? 'Cumulative 24h rainfall exceeds basin drainage threshold.'
        : 'Elevated runoff observed across valley confluence catchment.';
    thresholdNote = `Illustrative threshold: 110 mm / 24h (current: ${simulatedRainfallMm} mm)`;
  } else if (dominantHazard === 'wildfire') {
    triggerSummary =
      simulatedDrySpellDays >= 10
        ? 'Prolonged dry spell and low litter moisture raise ignition potential.'
        : 'Warm ridge conditions dry surface pine fuels.';
    thresholdNote = `Illustrative threshold: 10 dry days (current: ${simulatedDrySpellDays} days)`;
  } else if (dominantHazard === 'drought') {
    triggerSummary =
      simulatedSoilMoisturePct <= 35
        ? 'Root-zone soil moisture drops below terrace irrigation reserve threshold.'
        : 'Warm evaporative demand constrains seasonal recharge.';
    thresholdNote = `Illustrative threshold: ≤35% soil moisture (current: ${simulatedSoilMoisturePct}%)`;
  } else {
    triggerSummary =
      simulatedTemperatureC >= 34
        ? 'Daytime surface temperature exceeds sustained heat-stress threshold.'
        : 'Elevated ambient temperatures increase thermal exposure.';
    thresholdNote = `Illustrative threshold: 34°C peak (current: ${simulatedTemperatureC}°C)`;
  }

  return {
    zoneId: zone.id,
    riskScore,
    severity,
    primaryHazard: dominantHazard,
    dominantHazardLabel: HAZARD_LABELS[dominantHazard],
    estimatedLikelihoodPct,
    confidencePct,
    confidenceLabel: getConfidenceLabel(confidencePct),
    simulatedRainfallMm,
    simulatedSoilMoisturePct,
    simulatedTemperatureC,
    simulatedDrySpellDays,
    simulatedVegetationIdx,
    isHotspot: riskScore >= HOTSPOT_THRESHOLD,
    triggerSummary,
    thresholdNote,
    contributingScores,
  };
}

export function evaluateAllZones(
  zones: RiskZoneDefinition[],
  params: SimulationParams
): EvaluatedZone[] {
  return zones.map((z) => evaluateZone(z, params));
}

export function computeCommandSummary(
  zones: RiskZoneDefinition[],
  evaluations: EvaluatedZone[],
  infrastructure: CriticalInfrastructure[],
  settlements: Settlement[],
  corridors: TransportCorridor[],
  lastUpdated: string
): CommandSummary {
  const evalMap = new Map(evaluations.map((e) => [e.zoneId, e]));
  const sorted = [...evaluations].sort((a, b) => b.riskScore - a.riskScore);
  const top = sorted[0];
  const topZone = zones.find((z) => z.id === top?.zoneId);

  const avgScore =
    evaluations.reduce((sum, e) => sum + e.riskScore, 0) / Math.max(1, evaluations.length);
  // Operational regional threat score blends peak catchment severity (60%) and basin average (40%)
  const overallScore = Math.round(clamp((top?.riskScore ?? 0) * 0.6 + avgScore * 0.4, 0, 100));

  const activeHotspots = evaluations.filter((e) => e.isHotspot);
  const activeHotspotIds = activeHotspots.map((e) => e.zoneId);
  const hotspotSet = new Set(activeHotspotIds);

  const exposedSettlements = settlements.filter((s) => hotspotSet.has(s.zoneId));
  const exposedCorridors = corridors.filter((c) =>
    c.intersectingZoneIds.some((id) => hotspotSet.has(id))
  );
  const exposedInfra = infrastructure.filter((inf) => hotspotSet.has(inf.zoneId));
  const waterAssets = exposedInfra.filter((inf) => inf.category === 'water');
  const criticalFacilities = exposedInfra.filter(
    (inf) => inf.category === 'hospital' || inf.category === 'dam' || inf.category === 'power'
  );

  // Build highest hazard label (include top two if second is close)
  const second = sorted[1];
  let highestHazardLabel = top?.dominantHazardLabel ?? 'None';
  if (top && second && second.dominantHazardLabel !== top.dominantHazardLabel && second.riskScore >= 60) {
    highestHazardLabel = `${top.dominantHazardLabel} / ${second.dominantHazardLabel}`;
  }

  return {
    threatLevel: classifyRegionalThreat(overallScore),
    overallScore,
    highestHazardLabel,
    highestZoneId: top?.zoneId ?? '',
    highestZoneName: topZone?.name ?? 'Unknown Zone',
    activeHotspotIds,
    activeHotspotCount: activeHotspots.length,
    exposedAssets: {
      settlements: exposedSettlements,
      highways: exposedCorridors,
      criticalFacilities,
      waterAssets,
      allExposedInfrastructure: exposedInfra,
    },
    lastUpdated,
  };
}

export function buildChainReaction(
  zone: RiskZoneDefinition,
  evaluation: EvaluatedZone,
  infrastructure: CriticalInfrastructure[],
  settlements: Settlement[],
  corridors: TransportCorridor[]
): ChainReactionPathway {
  const zoneInfra = infrastructure.filter((inf) => inf.zoneId === zone.id);
  const zoneSettlements = settlements.filter((s) => s.zoneId === zone.id);
  const zoneCorridors = corridors.filter((c) => c.intersectingZoneIds.includes(zone.id));

  const primaryCorridor = zoneCorridors[0];
  const primaryInfra = zoneInfra[0];
  const totalPop = zoneSettlements.reduce((sum, s) => sum + s.population, 0);
  const communityText =
    zoneSettlements.length > 0
      ? `${zoneSettlements.length} Settlement${zoneSettlements.length > 1 ? 's' : ''} (${totalPop.toLocaleString()})`
      : 'Sparse catchment';

  const corridorText = primaryCorridor
    ? `${primaryCorridor.code} (${primaryCorridor.type})`
    : primaryInfra
      ? primaryInfra.name
      : 'Local access routes';

  const stepLikelihood = (offset: number) =>
    Math.round(clamp(evaluation.estimatedLikelihoodPct + offset, 10, 96));
  const stepConfidence = (offset: number) =>
    Math.round(clamp(evaluation.confidencePct + offset, 40, 94));

  let nodes: CascadeNodeData[] = [];
  let whyItMatters = '';

  if (evaluation.primaryHazard === 'landslide' || evaluation.primaryHazard === 'flood') {
    const isLandslide = evaluation.primaryHazard === 'landslide';
    nodes = [
      {
        id: `${zone.id}-n1`,
        step: 1,
        stageLabel: 'Trigger',
        title: 'HEAVY RAINFALL',
        measurement: `${evaluation.simulatedRainfallMm} mm / 24h`,
        severity: classifySeverity(clamp(evaluation.simulatedRainfallMm * 0.55, 10, 98)),
        explanation: `Cumulative precipitation over ${zone.name} increases surface runoff and infiltration into shallow soil layers.`,
        precedingTrigger: 'Atmospheric moisture & orographic lifting (baseline or simulated)',
        downstreamConsequence: isLandslide
          ? 'Pore-water pressure rises rapidly across steep terrain.'
          : 'Tributary inflow surges into the central river channel.',
        supportingData: `${zone.dataSource} · Slope ${zone.baseline.slopeDeg}° · Elevation ${zone.baseline.elevationM} m`,
        likelihoodPct: stepLikelihood(6),
        confidencePct: stepConfidence(4),
        provenance: 'simulated',
      },
      {
        id: `${zone.id}-n2`,
        step: 2,
        stageLabel: 'Terrain State',
        title: isLandslide ? 'SOIL SATURATION' : 'RUNOFF CONVERGENCE',
        measurement: `${evaluation.simulatedSoilMoisturePct}%`,
        severity: classifySeverity(clamp(evaluation.simulatedSoilMoisturePct * 0.96, 10, 98)),
        explanation: isLandslide
          ? 'Saturated regolith loses shear cohesion along fractured bedding planes.'
          : 'Saturated valley floor absorbs little additional rain, converting rainfall directly to surface flow.',
        precedingTrigger: `Heavy rainfall (${evaluation.simulatedRainfallMm} mm) over ${zone.baseline.vegetationIdx.toFixed(2)} veg index`,
        downstreamConsequence: isLandslide
          ? 'Increased debris-flow and shallow-slide susceptibility.'
          : 'Elevated overbank water depth near treatment and bridge assets.',
        supportingData: `Soil moisture proxy · Configured illustrative threshold: 80%`,
        likelihoodPct: stepLikelihood(2),
        confidencePct: stepConfidence(0),
        provenance: 'derived',
      },
      {
        id: `${zone.id}-n3`,
        step: 3,
        stageLabel: 'Hazard',
        title: isLandslide ? 'LANDSLIDE SUSCEPTIBILITY' : 'FLOOD SUSCEPTIBILITY',
        measurement: `${evaluation.riskScore}/100`,
        severity: evaluation.severity,
        explanation: isLandslide
          ? 'Steep slope geometry combined with high saturation creates elevated potential for slope movement.'
          : 'Sustained inflow elevates localized inundation and bank-scour susceptibility.',
        precedingTrigger: evaluation.triggerSummary,
        downstreamConsequence: `Potential exposure of ${corridorText} and adjacent assets.`,
        supportingData: `Rule-based demonstration index: ${evaluation.riskScore}/100 (NOT official warning)`,
        likelihoodPct: evaluation.estimatedLikelihoodPct,
        confidencePct: evaluation.confidencePct,
        provenance: 'model_prediction',
      },
      {
        id: `${zone.id}-n4`,
        step: 4,
        stageLabel: 'Asset Exposure',
        title: primaryCorridor ? 'CORRIDOR EXPOSURE' : 'INFRASTRUCTURE EXPOSURE',
        measurement: primaryCorridor ? primaryCorridor.code : primaryInfra?.name ?? 'Local Asset',
        severity:
          evaluation.riskScore >= 60 ? (evaluation.riskScore >= 78 ? 'critical' : 'high') : 'moderate',
        explanation: primaryCorridor
          ? `${primaryCorridor.name} intersects this zone. Predicted disruption is distinct from a confirmed road closure.`
          : `Located within the evaluated boundary; requires field inspection before confirming operational impact.`,
        precedingTrigger: `${evaluation.dominantHazardLabel} susceptibility score of ${evaluation.riskScore}/100`,
        downstreamConsequence: 'Potential delay to emergency response, medical access, and supply continuity.',
        supportingData: primaryCorridor
          ? primaryCorridor.alternativeRouteNote
          : `${zoneInfra.length} mapped asset(s) inside zone boundary.`,
        likelihoodPct: stepLikelihood(-7),
        confidencePct: stepConfidence(-4),
        provenance: 'derived',
      },
      {
        id: `${zone.id}-n5`,
        step: 5,
        stageLabel: 'Community',
        title: 'COMMUNITY EXPOSURE',
        measurement: communityText,
        severity:
          zoneSettlements.length > 0 && evaluation.riskScore >= 55
            ? evaluation.riskScore >= 78
              ? 'critical'
              : 'high'
            : 'moderate',
        explanation:
          zoneSettlements.length > 0
            ? `Mapped settlements rely on ${zoneSettlements[0].dependencies.slice(0, 2).join(' and ')} for essential access.`
            : 'No dense settlement centroid falls directly inside this polygon.',
        precedingTrigger: `Potential disruption of ${corridorText}`,
        downstreamConsequence: 'Increased preparedness priority for local coordination and health access.',
        supportingData: `Synthetic census estimate · Requires authorised local verification`,
        likelihoodPct: stepLikelihood(-11),
        confidencePct: stepConfidence(-6),
        provenance: 'simulated',
      },
    ];

    whyItMatters = isLandslide
      ? `High rainfall can raise soil saturation across ${zone.name}'s ${zone.baseline.slopeDeg}° slopes. In susceptible terrain, this may trigger slope instability, potentially disrupting ${corridorText} and restricting emergency access for ${communityText.toLowerCase()}.`
      : `Concentrated runoff inside ${zone.name} reduces soil infiltration capacity and elevates flood susceptibility along the valley floor, potentially affecting ${zoneInfra.map((i) => i.name).slice(0, 2).join(' and ') || 'local assets'} and delaying connectivity for ${communityText.toLowerCase()}.`;
  } else {
    const isWildfire = evaluation.primaryHazard === 'wildfire';
    nodes = [
      {
        id: `${zone.id}-n1`,
        step: 1,
        stageLabel: 'Trigger',
        title: isWildfire ? 'PROLONGED DRY SPELL' : 'THERMAL & DRY STRESS',
        measurement: `${evaluation.simulatedDrySpellDays} dry days · ${evaluation.simulatedTemperatureC}°C`,
        severity: classifySeverity(clamp(evaluation.simulatedDrySpellDays * 4.5, 10, 96)),
        explanation: `Extended low-precipitation conditions paired with ${evaluation.simulatedTemperatureC}°C daytime heat elevate evaporative loss.`,
        precedingTrigger: 'Sustained anticyclonic ridge & rainfall deficit (synthetic / simulated)',
        downstreamConsequence: 'Depletion of shallow root-zone and litter moisture.',
        supportingData: `${zone.dataSource} · Elevation ${zone.baseline.elevationM} m`,
        likelihoodPct: stepLikelihood(5),
        confidencePct: stepConfidence(3),
        provenance: 'simulated',
      },
      {
        id: `${zone.id}-n2`,
        step: 2,
        stageLabel: 'Terrain State',
        title: 'MOISTURE DEPLETION',
        measurement: `${evaluation.simulatedSoilMoisturePct}%`,
        severity: classifySeverity(clamp(100 - evaluation.simulatedSoilMoisturePct, 10, 96)),
        explanation: `Low soil moisture and vegetation stress (${evaluation.simulatedVegetationIdx.toFixed(2)} index) lower landscape resilience.`,
        precedingTrigger: `${evaluation.simulatedDrySpellDays} consecutive dry days`,
        downstreamConsequence: isWildfire
          ? 'Dry surface pine needles increase flammability.'
          : 'Spring discharge and canal supply reserves decline.',
        supportingData: `NDVI-equivalent proxy: ${evaluation.simulatedVegetationIdx.toFixed(2)}`,
        likelihoodPct: stepLikelihood(1),
        confidencePct: stepConfidence(-2),
        provenance: 'derived',
      },
      {
        id: `${zone.id}-n3`,
        step: 3,
        stageLabel: 'Hazard',
        title: isWildfire ? 'WILDFIRE SUSCEPTIBILITY' : evaluation.primaryHazard === 'heatwave' ? 'HEATWAVE EXPOSURE' : 'DROUGHT STRESS',
        measurement: `${evaluation.riskScore}/100`,
        severity: evaluation.severity,
        explanation: evaluation.triggerSummary,
        precedingTrigger: evaluation.thresholdNote,
        downstreamConsequence: `Potential strain on ${primaryInfra?.name ?? 'local utilities'} and surrounding communities.`,
        supportingData: `Rule-based demonstration index: ${evaluation.riskScore}/100`,
        likelihoodPct: evaluation.estimatedLikelihoodPct,
        confidencePct: evaluation.confidencePct,
        provenance: 'model_prediction',
      },
      {
        id: `${zone.id}-n4`,
        step: 4,
        stageLabel: 'Asset Exposure',
        title: isWildfire ? 'GRID & CORRIDOR RISK' : 'WATER & HEALTH STRESS',
        measurement: primaryInfra ? primaryInfra.name : corridorText,
        severity: evaluation.riskScore >= 55 ? 'high' : 'moderate',
        explanation: primaryInfra
          ? `${primaryInfra.name} (${primaryInfra.capacityNote}) faces elevated operational stress if conditions persist.`
          : `${corridorText} could face localized smoke or visibility impacts.`,
        precedingTrigger: `Elevated ${evaluation.dominantHazardLabel.toLowerCase()} index (${evaluation.riskScore}/100)`,
        downstreamConsequence: isWildfire
          ? 'Potential precautionary feeder curtailment or access restrictions.'
          : 'Increased demand for potable water trucking and clinic cooling.',
        supportingData: `${zoneInfra.length} mapped asset(s) inside zone boundary.`,
        likelihoodPct: stepLikelihood(-8),
        confidencePct: stepConfidence(-5),
        provenance: 'derived',
      },
      {
        id: `${zone.id}-n5`,
        step: 5,
        stageLabel: 'Community',
        title: 'COMMUNITY EXPOSURE',
        measurement: communityText,
        severity:
          zoneSettlements.length > 0 && evaluation.riskScore >= 55 ? 'high' : 'moderate',
        explanation:
          zoneSettlements.length > 0
            ? `Agricultural and residential groups in ${zoneSettlements.map((s) => s.name).join(', ')} may require preparedness support.`
            : 'Scattered forest margin dwellings.',
        precedingTrigger: `Utility or access stress near ${primaryInfra?.name ?? zone.name}`,
        downstreamConsequence: 'Elevated need for water-reserve monitoring and public guidance.',
        supportingData: 'Synthetic population estimate · Subject to local verification',
        likelihoodPct: stepLikelihood(-12),
        confidencePct: stepConfidence(-7),
        provenance: 'simulated',
      },
    ];

    whyItMatters = isWildfire
      ? `Extended dry spells lower fuel moisture across ${zone.name}. Even modest wind shifts can elevate ignition risk near ${primaryInfra?.name ?? 'overhead power lines'} and limit safe egress for ${communityText.toLowerCase()}.`
      : `Sustained heat and drying soil reduce irrigation and potable water reserves across ${zone.name}, placing combined pressure on ${primaryInfra?.name ?? 'water supply assets'} and rural livelihoods for ${communityText.toLowerCase()}.`;
  }

  return {
    zoneId: zone.id,
    zoneName: zone.name,
    headline: `${evaluation.dominantHazardLabel} Cascade · ${zone.code}`,
    triggerCondition: evaluation.triggerSummary,
    configuredThreshold: evaluation.thresholdNote,
    currentValue:
      evaluation.primaryHazard === 'landslide'
        ? `${evaluation.simulatedSoilMoisturePct}% soil moisture`
        : evaluation.primaryHazard === 'flood'
          ? `${evaluation.simulatedRainfallMm} mm / 24h`
          : evaluation.primaryHazard === 'heatwave'
            ? `${evaluation.simulatedTemperatureC}°C peak`
            : `${evaluation.simulatedDrySpellDays} dry days`,
    estimatedLikelihoodPct: evaluation.estimatedLikelihoodPct,
    confidencePct: evaluation.confidencePct,
    confidenceLabel: evaluation.confidenceLabel,
    dataSource: `${zone.dataSource} (Simulated Estimate)`,
    whyItMatters,
    nodes,
  };
}

function buildRecommendations(
  zone: RiskZoneDefinition,
  evaluation: EvaluatedZone,
  zoneInfra: CriticalInfrastructure[],
  zoneSettlements: Settlement[],
  zoneCorridors: TransportCorridor[]
): PreparednessRecommendation[] {
  const recs: PreparednessRecommendation[] = [];

  if (evaluation.primaryHazard === 'landslide' || evaluation.primaryHazard === 'flood') {
    recs.push({
      id: `${zone.id}-rec-drainage`,
      text: `Review drainage capacity and culvert clearance across ${zone.name}.`,
      rationale: 'Clearing surface runoff channels reduces pore-water build-up and localized ponding before peak flow.',
      department: 'Public Works & Drainage',
      supportingIndicator: `Rainfall ${evaluation.simulatedRainfallMm} mm · Soil moisture ${evaluation.simulatedSoilMoisturePct}%`,
    });
  }

  if (zoneCorridors.length > 0) {
    recs.push({
      id: `${zone.id}-rec-corridor`,
      text: `Inspect vulnerable segments of ${zoneCorridors[0].name} (${zoneCorridors[0].code}).`,
      rationale: 'Early geotechnical or patrol checks verify whether predicted disruption warrants advisory signage or detour readiness.',
      department: 'Transport & Highways',
      supportingIndicator: `${evaluation.dominantHazardLabel} score ${evaluation.riskScore}/100 · Intersecting corridor`,
    });
  }

  if (zoneInfra.some((i) => i.category === 'hospital')) {
    recs.push({
      id: `${zone.id}-rec-health`,
      text: `Verify road accessibility and backup power readiness for ${zoneInfra.find((i) => i.category === 'hospital')?.name}.`,
      rationale: 'Healthcare continuity depends on clear emergency ingress and reliable utility supply.',
      department: 'Health Operations',
      supportingIndicator: `Critical health facility inside ${zone.code}`,
    });
  }

  if (evaluation.primaryHazard === 'drought' || evaluation.primaryHazard === 'heatwave') {
    recs.push({
      id: `${zone.id}-rec-water`,
      text: `Review potable water reserves and irrigation scheduling for ${zone.name}.`,
      rationale: 'Proactive allocation reduces acute shortfall risk if the dry spell extends beyond current projections.',
      department: 'Water Supply & Irrigation',
      supportingIndicator: `Soil moisture ${evaluation.simulatedSoilMoisturePct}% · ${evaluation.simulatedDrySpellDays} dry days`,
    });
  }

  if (evaluation.primaryHazard === 'wildfire') {
    recs.push({
      id: `${zone.id}-rec-fire`,
      text: `Coordinate forest-line firebreak review and utility clearance near ${zone.name}.`,
      rationale: 'Managing dry surface litter lowers cascading risk to nearby transmission assets and access tracks.',
      department: 'Forest & Power Utility',
      supportingIndicator: `${evaluation.simulatedDrySpellDays} dry days · Veg index ${evaluation.simulatedVegetationIdx.toFixed(2)}`,
    });
  }

  if (zoneSettlements.length > 0) {
    recs.push({
      id: `${zone.id}-rec-comms`,
      text: `Prepare public awareness communication for ${zoneSettlements.map((s) => s.name).join(', ')} (pending authorised review).`,
      rationale: 'Clear, human-reviewed preparedness messaging helps residents plan safely without issuing unverified alerts.',
      department: 'District Coordination Cell',
      supportingIndicator: `Est. population ${zoneSettlements.reduce((a, b) => a + b.population, 0).toLocaleString()}`,
    });
  }

  return recs.slice(0, 3);
}

/**
 * Transparent prioritisation model ranking zones into P1 / P2 / P3 based on:
 * - Hazard severity (30%)
 * - Estimated likelihood (20%)
 * - Population exposure (20%)
 * - Critical infrastructure exposure (15%)
 * - Cascading consequence count (10%)
 * - Data confidence (5%)
 */
export function computePriorityQueue(
  zones: RiskZoneDefinition[],
  evaluations: EvaluatedZone[],
  infrastructure: CriticalInfrastructure[],
  settlements: Settlement[],
  corridors: TransportCorridor[],
  acknowledgedZoneIds: string[],
  advisorySentZoneIds: string[]
): PriorityQueueItem[] {
  const evalMap = new Map(evaluations.map((e) => [e.zoneId, e]));
  const ackSet = new Set(acknowledgedZoneIds);
  const advSet = new Set(advisorySentZoneIds);

  const items: PriorityQueueItem[] = zones.map((zone) => {
    const ev = evalMap.get(zone.id)!;
    const zoneInfra = infrastructure.filter((i) => i.zoneId === zone.id);
    const zoneSettlements = settlements.filter((s) => s.zoneId === zone.id);
    const zoneCorridors = corridors.filter((c) => c.intersectingZoneIds.includes(zone.id));

    const exposedPopulation = zoneSettlements.reduce((sum, s) => sum + s.population, 0);
    const infraScore = clamp(
      zoneInfra.reduce((sum, i) => sum + i.criticalityWeight * 16, 0),
      0,
      100
    );
    const popScore = clamp((exposedPopulation / 6500) * 100, 0, 100);
    const cascadingConsequenceCount =
      zoneCorridors.length + (zoneInfra.length > 0 ? 1 : 0) + (zoneSettlements.length > 0 ? 1 : 0);
    const cascadeScore = clamp((cascadingConsequenceCount / 4) * 100, 0, 100);

    const severityWeight = round1(ev.riskScore * 0.3);
    const likelihoodWeight = round1(ev.estimatedLikelihoodPct * 0.2);
    const populationWeight = round1(popScore * 0.2);
    const infrastructureWeight = round1(infraScore * 0.15);
    const cascadeWeight = round1(cascadeScore * 0.1);
    const confidenceWeight = round1(ev.confidencePct * 0.05);

    const priorityScore = Math.round(
      clamp(
        severityWeight +
          likelihoodWeight +
          populationWeight +
          infrastructureWeight +
          cascadeWeight +
          confidenceWeight,
        5,
        100
      )
    );

    let priority: PriorityTier = 'P3';
    if (priorityScore >= 68 || ev.riskScore >= 76) {
      priority = 'P1';
    } else if (priorityScore >= 46 || ev.riskScore >= 52) {
      priority = 'P2';
    }

    const status = advSet.has(zone.id)
      ? 'ADVISORY SIMULATED'
      : ackSet.has(zone.id)
        ? 'ACKNOWLEDGED'
        : 'PENDING REVIEW';

    return {
      zoneId: zone.id,
      zoneCode: zone.code,
      zoneName: zone.name,
      sector: zone.sector,
      hazardLabel: ev.dominantHazardLabel,
      riskScore: ev.riskScore,
      priorityScore,
      estimatedLikelihoodPct: ev.estimatedLikelihoodPct,
      confidencePct: ev.confidencePct,
      priority,
      exposedPopulation,
      exposedSettlementNames: zoneSettlements.map((s) => s.name),
      exposedInfrastructureNames: zoneInfra.map((i) => i.name),
      cascadingConsequenceCount,
      status,
      recommendations: buildRecommendations(zone, ev, zoneInfra, zoneSettlements, zoneCorridors),
      rankingFactors: {
        severityWeight,
        likelihoodWeight,
        populationWeight,
        infrastructureWeight,
        cascadeWeight,
        confidenceWeight,
      },
    };
  });

  return items.sort((a, b) => b.priorityScore - a.priorityScore || b.riskScore - a.riskScore);
}

export function compareBaselineToScenario(
  zones: RiskZoneDefinition[],
  baselineEvals: EvaluatedZone[],
  scenarioEvals: EvaluatedZone[],
  infrastructure: CriticalInfrastructure[],
  settlements: Settlement[],
  corridors: TransportCorridor[]
): ScenarioComparisonResult {
  const baseSummary = computeCommandSummary(
    zones,
    baselineEvals,
    infrastructure,
    settlements,
    corridors,
    ''
  );
  const scenSummary = computeCommandSummary(
    zones,
    scenarioEvals,
    infrastructure,
    settlements,
    corridors,
    ''
  );

  const baseHot = new Set(baseSummary.activeHotspotIds);
  const newlyAffectedZones = scenSummary.activeHotspotIds
    .filter((id) => !baseHot.has(id))
    .map((id) => zones.find((z) => z.id === id)?.name ?? id);

  const baselineExposedPopulation = baseSummary.exposedAssets.settlements.reduce(
    (s, x) => s + x.population,
    0
  );
  const scenarioExposedPopulation = scenSummary.exposedAssets.settlements.reduce(
    (s, x) => s + x.population,
    0
  );

  const baseCorridorIds = new Set(baseSummary.exposedAssets.highways.map((h) => h.id));
  const baseInfraIds = new Set(baseSummary.exposedAssets.allExposedInfrastructure.map((i) => i.id));
  const newCascadingImpacts: string[] = [];

  scenSummary.exposedAssets.highways.forEach((h) => {
    if (!baseCorridorIds.has(h.id)) {
      newCascadingImpacts.push(`Potential corridor exposure on ${h.name} (${h.code}).`);
    }
  });
  scenSummary.exposedAssets.allExposedInfrastructure.forEach((inf) => {
    if (!baseInfraIds.has(inf.id)) {
      newCascadingImpacts.push(`Newly exposed asset: ${inf.name}.`);
    }
  });

  // Also capture dominant hazard shifts across existing zones
  const baseMap = new Map(baselineEvals.map((e) => [e.zoneId, e]));
  scenarioEvals.forEach((ev) => {
    const prev = baseMap.get(ev.zoneId);
    if (prev && prev.dominantHazardLabel !== ev.dominantHazardLabel && ev.riskScore >= HOTSPOT_THRESHOLD) {
      const zName = zones.find((z) => z.id === ev.zoneId)?.name ?? ev.zoneId;
      newCascadingImpacts.push(
        `${zName} shifted dominant hazard from ${prev.dominantHazardLabel} to ${ev.dominantHazardLabel}.`
      );
    }
  });

  return {
    baselineScore: baseSummary.overallScore,
    scenarioScore: scenSummary.overallScore,
    scoreDelta: scenSummary.overallScore - baseSummary.overallScore,
    baselineHotspots: baseSummary.activeHotspotCount,
    scenarioHotspots: scenSummary.activeHotspotCount,
    newlyAffectedZones,
    baselineExposedPopulation,
    scenarioExposedPopulation,
    populationDelta: scenarioExposedPopulation - baselineExposedPopulation,
    baselineExposedInfraCount: baseSummary.exposedAssets.allExposedInfrastructure.length,
    scenarioExposedInfraCount: scenSummary.exposedAssets.allExposedInfrastructure.length,
    infraDelta:
      scenSummary.exposedAssets.allExposedInfrastructure.length -
      baseSummary.exposedAssets.allExposedInfrastructure.length,
    newCascadingImpacts,
  };
}
