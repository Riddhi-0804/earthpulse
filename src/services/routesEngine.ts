import type { EvaluatedZone, RiskZoneDefinition } from '../types/commandCentre';
import type {
  AccessibilityStatus,
  CorridorEvaluation,
  CorridorStatus,
  HospitalDefinition,
  HospitalEvaluation,
  RoadCorridorDefinition,
  RoutePathResult,
  RoutesOperationalSummary,
  RoutesSimulationState,
  SafeRouteRecommendation,
  SettlementAccessEvaluation,
  ShelterCapacityConfig,
  ShelterCapacityStatus,
  ShelterDefinition,
  ShelterEvaluation,
  VehicleSuitability,
} from '../types/routesShelters';
import {
  CONNECTOR_EDGES,
  DEFAULT_SHELTER_CAPACITY_CONFIG,
  HOSPITAL_DEFINITIONS,
  ROAD_CORRIDORS,
  ROUTE_SETTLEMENTS,
  SHELTER_DEFINITIONS,
} from '../data/routesSheltersData';

interface GraphEdge {
  id: string;
  code: string;
  name: string;
  from: string;
  to: string;
  distanceKm: number;
  travelTimeMin: number;
  status: CorridorStatus;
  vehicleSuitability: VehicleSuitability;
  isDiversion: boolean;
  isMonitored: boolean;
}

function buildGraphEdges(corridorEvals: CorridorEvaluation[]): GraphEdge[] {
  const monitored: GraphEdge[] = corridorEvals.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    from: c.fromNodeId,
    to: c.toNodeId,
    distanceKm: c.distanceKm,
    travelTimeMin: c.travelTimeMin,
    status: c.status,
    vehicleSuitability: c.vehicleSuitability,
    isDiversion: c.isDiversionCorridor,
    isMonitored: true,
  }));

  const connectors: GraphEdge[] = CONNECTOR_EDGES.map((e) => ({
    id: e.id,
    code: e.code,
    name: e.name,
    from: e.fromNodeId,
    to: e.toNodeId,
    distanceKm: e.distanceKm,
    travelTimeMin: e.travelTimeMin,
    status: 'open',
    vehicleSuitability: 'All Vehicles',
    isDiversion: false,
    isMonitored: false,
  }));

  return [...monitored, ...connectors];
}

function getSuitabilityForStatus(
  status: CorridorStatus,
  defaultSuitability: VehicleSuitability
): VehicleSuitability {
  if (status === 'blocked') return 'No Access';
  if (status === 'restricted') {
    return defaultSuitability === 'No Access'
      ? '4x4 / Heavy Vehicles Only'
      : defaultSuitability;
  }
  if (status === 'at_risk') return '4x4 / Heavy Vehicles Only';
  return 'All Vehicles';
}

function getMinSuitability(a: VehicleSuitability, b: VehicleSuitability): VehicleSuitability {
  const rank: Record<VehicleSuitability, number> = {
    'All Vehicles': 0,
    '4x4 / Heavy Vehicles Only': 1,
    'Foot Access Only': 2,
    'Airlift Required': 3,
    'No Access': 4,
  };
  return rank[b] > rank[a] ? b : a;
}

/**
 * Deterministic Dijkstra shortest-path solver over the undirected road graph.
 * When `ignoreBlockages` is true, computes the nominal shortest baseline route
 * so diversion penalties (+km / +min) are computed honestly from graph edges.
 */
function findShortestPath(
  edges: GraphEdge[],
  startNodeId: string,
  endNodeId: string,
  options: { ignoreBlockages?: boolean; avoidRestricted?: boolean } = {}
): {
  found: boolean;
  nodeIds: string[];
  usedEdges: GraphEdge[];
  totalDistanceKm: number;
  totalTravelTimeMin: number;
} {
  if (startNodeId === endNodeId) {
    return {
      found: true,
      nodeIds: [startNodeId],
      usedEdges: [],
      totalDistanceKm: 0,
      totalTravelTimeMin: 0,
    };
  }

  const adj = new Map<string, { next: string; edge: GraphEdge }[]>();
  for (const edge of edges) {
    if (!options.ignoreBlockages && edge.status === 'blocked') continue;
    if (options.avoidRestricted && edge.status === 'restricted') continue;

    if (!adj.has(edge.from)) adj.set(edge.from, []);
    if (!adj.has(edge.to)) adj.set(edge.to, []);
    adj.get(edge.from)!.push({ next: edge.to, edge });
    adj.get(edge.to)!.push({ next: edge.from, edge });
  }

  const dist = new Map<string, number>([[startNodeId, 0]]);
  const prev = new Map<string, { node: string; edge: GraphEdge }>();
  const visited = new Set<string>();
  const queue: { node: string; cost: number }[] = [{ node: startNodeId, cost: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!;
    if (visited.has(current.node)) continue;
    visited.add(current.node);
    if (current.node === endNodeId) break;

    for (const { next, edge } of adj.get(current.node) ?? []) {
      if (visited.has(next)) continue;
      // Slight routing penalty on restricted/at_risk edges so open diversions are preferred when safe
      const penalty =
        !options.ignoreBlockages && edge.status === 'restricted'
          ? 25
          : !options.ignoreBlockages && edge.status === 'at_risk'
            ? 8
            : 0;
      const candidate = current.cost + edge.distanceKm + penalty;
      if (candidate < (dist.get(next) ?? Infinity)) {
        dist.set(next, candidate);
        prev.set(next, { node: current.node, edge });
        queue.push({ node: next, cost: candidate });
      }
    }
  }

  if (!prev.has(endNodeId)) {
    return {
      found: false,
      nodeIds: [],
      usedEdges: [],
      totalDistanceKm: 0,
      totalTravelTimeMin: 0,
    };
  }

  const nodeIds: string[] = [endNodeId];
  const usedEdges: GraphEdge[] = [];
  let cursor = endNodeId;
  while (cursor !== startNodeId) {
    const step = prev.get(cursor)!;
    usedEdges.unshift(step.edge);
    nodeIds.unshift(step.node);
    cursor = step.node;
  }

  return {
    found: true,
    nodeIds,
    usedEdges,
    totalDistanceKm: Number(
      usedEdges.reduce((sum, e) => sum + e.distanceKm, 0).toFixed(1)
    ),
    totalTravelTimeMin: Math.round(
      usedEdges.reduce((sum, e) => sum + e.travelTimeMin, 0)
    ),
  };
}

/**
 * Computes the route between two nodes, comparing the safest accessible path
 * against the nominal shortest path to report accurate diversion deltas.
 */
export function computeRoute(
  corridorEvals: CorridorEvaluation[],
  startNodeId: string,
  endNodeId: string
): RoutePathResult {
  const edges = buildGraphEdges(corridorEvals);
  const nominal = findShortestPath(edges, startNodeId, endNodeId, {
    ignoreBlockages: true,
  });
  const accessible = findShortestPath(edges, startNodeId, endNodeId, {
    ignoreBlockages: false,
  });

  const blockedCorridorsOnShortest = nominal.usedEdges
    .filter((e) => e.status === 'blocked' && e.isMonitored)
    .map((e) => e.name);

  if (!accessible.found) {
    return {
      reachable: false,
      nodeIds: [],
      corridorIds: [],
      corridorNames: [],
      totalDistanceKm: 0,
      totalTravelTimeMin: 0,
      usedDiversion: false,
      usedRestricted: false,
      usedAtRisk: false,
      blockedCorridorsOnShortest,
      additionalDistanceKm: 0,
      additionalTimeMin: 0,
      vehicleSuitability: 'No Access',
    };
  }

  const usedRestricted = accessible.usedEdges.some((e) => e.status === 'restricted');
  const usedAtRisk = accessible.usedEdges.some((e) => e.status === 'at_risk');
  const usedDiversion =
    blockedCorridorsOnShortest.length > 0 ||
    accessible.usedEdges.some((e) => e.isDiversion && nominal.usedEdges.every((n) => n.id !== e.id));

  let suitability: VehicleSuitability = 'All Vehicles';
  for (const edge of accessible.usedEdges) {
    suitability = getMinSuitability(suitability, edge.vehicleSuitability);
  }

  return {
    reachable: true,
    nodeIds: accessible.nodeIds,
    corridorIds: accessible.usedEdges.map((e) => e.id),
    corridorNames: accessible.usedEdges.map((e) => e.name),
    totalDistanceKm: accessible.totalDistanceKm,
    totalTravelTimeMin: accessible.totalTravelTimeMin,
    usedDiversion,
    usedRestricted,
    usedAtRisk,
    blockedCorridorsOnShortest,
    additionalDistanceKm: nominal.found
      ? Math.max(0, Number((accessible.totalDistanceKm - nominal.totalDistanceKm).toFixed(1)))
      : 0,
    additionalTimeMin: nominal.found
      ? Math.max(0, accessible.totalTravelTimeMin - nominal.totalTravelTimeMin)
      : 0,
    vehicleSuitability: suitability,
  };
}

export function evaluateCorridors(
  zones: RiskZoneDefinition[],
  zoneEvaluations: EvaluatedZone[],
  simState: RoutesSimulationState,
  corridorDefs: RoadCorridorDefinition[] = ROAD_CORRIDORS
): CorridorEvaluation[] {
  const initialEvals: CorridorEvaluation[] = corridorDefs.map((def) => {
    const zone = zones.find((z) => z.id === def.hazardZoneId);
    const zEval = zoneEvaluations.find((e) => e.zoneId === def.hazardZoneId);
    const override = simState.corridorStatusOverrides[def.id];
    const status: CorridorStatus = override ?? def.defaultStatus;
    const isOverridden = override !== undefined && override !== def.defaultStatus;

    let causeText = def.defaultCause;
    if (status === 'open' && isOverridden) {
      causeText = `Simulated as cleared by operator (${zone?.code ?? ''} debris review pending in field)`;
    } else if (status === 'blocked' && isOverridden) {
      causeText = `Simulated closure due to ${zone?.code ?? 'hazard'} slope/flood instability`;
    }

    let triggerReading = 'Nominal corridor conditions (simulated)';
    if (zEval) {
      if (def.hazardCategory === 'landslide') {
        triggerReading = `Soil Saturation: ${zEval.simulatedSoilMoisturePct}% · Rain: ${zEval.simulatedRainfallMm} mm`;
      } else if (def.hazardCategory === 'flood') {
        triggerReading = `Rainfall: ${zEval.simulatedRainfallMm} mm · Risk Index: ${zEval.riskScore}/100`;
      } else if (def.hazardCategory === 'wildfire') {
        triggerReading = `Dry Spell: ${zEval.simulatedDrySpellDays} d · Peak: ${zEval.simulatedTemperatureC} °C`;
      } else {
        triggerReading = `Risk Index: ${zEval.riskScore}/100 · Soil Moisture: ${zEval.simulatedSoilMoisturePct}%`;
      }
    }

    return {
      id: def.id,
      code: def.code,
      name: def.name,
      type: def.type,
      status,
      isOverridden,
      hazardZoneId: def.hazardZoneId,
      hazardZoneCode: zone?.code ?? 'Z-00',
      hazardZoneName: zone?.name ?? 'Unknown Zone',
      hazardCategory: def.hazardCategory,
      causeText,
      triggerReading,
      vehicleSuitability: getSuitabilityForStatus(status, def.defaultVehicleSuitability),
      distanceKm: def.distanceKm,
      travelTimeMin: def.travelTimeMin,
      diversionActive: simState.activeDiversionIds.includes(def.id),
      recommendedDiversion: null,
      coordinates: def.coordinates,
      fromNodeId: def.fromNodeId,
      toNodeId: def.toNodeId,
      isDiversionCorridor: Boolean(def.isDiversionCorridor),
    };
  });

  // Compute graph-verified alternative diversion metrics for every non-open corridor
  return initialEvals.map((c) => {
    const def = corridorDefs.find((d) => d.id === c.id)!;
    if (c.status === 'open') return c;

    const altRoute = computeRoute(initialEvals, c.fromNodeId, c.toNodeId);
    if (altRoute.reachable && altRoute.corridorIds.length > 0) {
      const monitoredDiversionId =
        def.recommendedDiversionId && altRoute.corridorIds.includes(def.recommendedDiversionId)
          ? def.recommendedDiversionId
          : altRoute.corridorIds.find((id) => ROAD_CORRIDORS.some((r) => r.id === id)) ??
            altRoute.corridorIds[0];

      const primaryAlt = initialEvals.find((x) => x.id === monitoredDiversionId);
      const label = primaryAlt
        ? `Divert via ${primaryAlt.name}`
        : `Divert via ${altRoute.corridorNames[0]}`;

      return {
        ...c,
        recommendedDiversion: {
          corridorId: monitoredDiversionId,
          label,
          additionalDistanceKm: Math.max(
            0,
            Number((altRoute.totalDistanceKm - c.distanceKm).toFixed(1))
          ),
          additionalTimeMin: Math.max(0, altRoute.totalTravelTimeMin - c.travelTimeMin),
          isAccessible: true,
          corridorIds: altRoute.corridorIds,
        },
      };
    }

    return {
      ...c,
      recommendedDiversion: null,
    };
  });
}

function deriveAccessibility(route: RoutePathResult): AccessibilityStatus {
  if (!route.reachable) return 'Cut Off';
  if (route.usedRestricted) return 'Restricted Access';
  if (route.usedDiversion) return 'Reachable with Diversion';
  return 'Reachable';
}

export function getShelterCapacityStatus(
  occupancy: number,
  maxCapacity: number,
  config: ShelterCapacityConfig = DEFAULT_SHELTER_CAPACITY_CONFIG
): ShelterCapacityStatus {
  const pct = maxCapacity > 0 ? Math.round((occupancy / maxCapacity) * 100) : 100;
  if (occupancy >= maxCapacity || pct >= config.fullThresholdPct) return 'FULL';
  if (pct >= config.fillingFastThresholdPct) return 'FILLING FAST';
  return 'OPEN';
}

export function evaluateShelters(
  corridorEvals: CorridorEvaluation[],
  selectedSettlementNodeId: string,
  simState: RoutesSimulationState,
  shelterDefs: ShelterDefinition[] = SHELTER_DEFINITIONS,
  config: ShelterCapacityConfig = DEFAULT_SHELTER_CAPACITY_CONFIG
): ShelterEvaluation[] {
  const list: ShelterEvaluation[] = shelterDefs.map((s) => {
    const rawOcc = simState.shelterOccupancies[s.id] ?? s.initialOccupancy;
    const occupancy = Math.max(0, Math.min(s.maxCapacity, rawOcc));
    const occupancyPct = Math.round((occupancy / s.maxCapacity) * 100);
    const route = computeRoute(corridorEvals, selectedSettlementNodeId, s.nodeId);

    return {
      id: s.id,
      name: s.name,
      facilityType: s.facilityType,
      location: s.location,
      zoneId: s.zoneId,
      nodeId: s.nodeId,
      coordinates: s.coordinates,
      occupancy,
      maxCapacity: s.maxCapacity,
      availableBeds: Math.max(0, s.maxCapacity - occupancy),
      occupancyPct,
      capacityStatus: getShelterCapacityStatus(occupancy, s.maxCapacity, config),
      accessibility: deriveAccessibility(route),
      distanceFromSelectedKm: route.reachable ? route.totalDistanceKm : null,
      travelTimeFromSelectedMin: route.reachable ? route.totalTravelTimeMin : null,
      route,
      readiness: s.readiness,
      isRecommended: false,
    };
  });

  // Sort primarily by accessibility rank, secondarily by distance
  const accessRank: Record<AccessibilityStatus, number> = {
    Reachable: 0,
    'Reachable with Diversion': 1,
    'Restricted Access': 2,
    'Cut Off': 3,
  };

  list.sort((a, b) => {
    if (accessRank[a.accessibility] !== accessRank[b.accessibility]) {
      return accessRank[a.accessibility] - accessRank[b.accessibility];
    }
    const distA = a.distanceFromSelectedKm ?? Number.POSITIVE_INFINITY;
    const distB = b.distanceFromSelectedKm ?? Number.POSITIVE_INFINITY;
    return distA - distB;
  });

  // Flag nearest reachable non-full shelter as recommended
  const firstSuitable = list.find(
    (sh) => sh.accessibility !== 'Cut Off' && sh.capacityStatus !== 'FULL'
  );
  if (firstSuitable) {
    firstSuitable.isRecommended = true;
  }

  return list;
}

export function evaluateHospitals(
  zones: RiskZoneDefinition[],
  corridorEvals: CorridorEvaluation[],
  selectedSettlementNodeId: string,
  simState: RoutesSimulationState,
  hospitalDefs: HospitalDefinition[] = HOSPITAL_DEFINITIONS
): HospitalEvaluation[] {
  return hospitalDefs.map((h) => {
    const zone = zones.find((z) => z.id === h.zoneId);
    const bedOverride = simState.hospitalBedOverrides[h.id];
    const traumaFree = bedOverride
      ? Math.max(0, Math.min(h.traumaBeds.total, bedOverride.traumaFree))
      : h.traumaBeds.free;
    const generalFree = bedOverride
      ? Math.max(0, Math.min(h.generalBeds.total, bedOverride.generalFree))
      : h.generalBeds.free;

    const route = computeRoute(corridorEvals, selectedSettlementNodeId, h.nodeId);
    const accessibility = deriveAccessibility(route);

    const blockedApproaches = h.approachCorridorIds
      .map((id) => corridorEvals.find((c) => c.id === id))
      .filter((c): c is CorridorEvaluation => Boolean(c && c.status === 'blocked'));

    let accessWarning: string | null = null;
    if (accessibility === 'Cut Off') {
      accessWarning = 'No currently accessible approach road from selected settlement (Cut Off).';
    } else if (blockedApproaches.length > 0 && h.hazardExposureNote) {
      accessWarning = `${h.hazardExposureNote} · ${blockedApproaches[0].code} blocked — diversion required.`;
    } else if (h.hazardExposureNote) {
      accessWarning = h.hazardExposureNote;
    } else if (blockedApproaches.length > 0) {
      accessWarning = `Approach advisory: ${blockedApproaches.map((c) => c.name).join(', ')} currently blocked.`;
    }

    const approachStatusSummary =
      accessibility === 'Cut Off'
        ? 'Approach Severed — No Verified Route'
        : accessibility === 'Reachable with Diversion'
          ? `Accessible via Diversion (${route.totalDistanceKm} km)`
          : accessibility === 'Restricted Access'
            ? `Restricted Approach (${route.vehicleSuitability})`
            : `Direct Access Open (${route.totalDistanceKm} km)`;

    return {
      id: h.id,
      name: h.name,
      zoneId: h.zoneId,
      zoneCode: zone?.code ?? 'Z-00',
      zoneName: zone?.name ?? 'Basin Sector',
      nodeId: h.nodeId,
      coordinates: h.coordinates,
      traumaBeds: { free: traumaFree, total: h.traumaBeds.total },
      generalBeds: { free: generalFree, total: h.generalBeds.total },
      oxygen: h.oxygen,
      generator: h.generator,
      ambulances: h.ambulances,
      accessibility,
      distanceFromSelectedKm: route.reachable ? route.totalDistanceKm : null,
      travelTimeFromSelectedMin: route.reachable ? route.totalTravelTimeMin : null,
      route,
      approachStatusSummary,
      accessWarning,
      accessGateNote: h.accessGateNote,
      hazardExposureNote: h.hazardExposureNote,
    };
  });
}

export function evaluateSettlements(
  corridorEvals: CorridorEvaluation[],
  simState: RoutesSimulationState,
  shelterDefs: ShelterDefinition[] = SHELTER_DEFINITIONS,
  hospitalDefs: HospitalDefinition[] = HOSPITAL_DEFINITIONS
): SettlementAccessEvaluation[] {
  return ROUTE_SETTLEMENTS.map((s) => {
    const blockedAdjacent = corridorEvals
      .filter(
        (c) =>
          c.status === 'blocked' &&
          (c.fromNodeId === s.nodeId || c.toNodeId === s.nodeId)
      )
      .map((c) => c.name);

    const reachableOpenShelters = shelterDefs.filter((sh) => {
      const occ = simState.shelterOccupancies[sh.id] ?? sh.initialOccupancy;
      if (occ >= sh.maxCapacity) return false;
      return computeRoute(corridorEvals, s.nodeId, sh.nodeId).reachable;
    });

    const reachableHospitals = hospitalDefs.filter(
      (h) => computeRoute(corridorEvals, s.nodeId, h.nodeId).reachable
    );

    // Strictly isolated if no accessible route reaches either an open shelter or a hospital
    const isIsolated =
      reachableOpenShelters.length === 0 && reachableHospitals.length === 0;

    return {
      settlementId: s.id,
      settlementName: s.name,
      zoneId: s.zoneId,
      zoneCode: s.zoneCode,
      nodeId: s.nodeId,
      coordinates: s.coordinates,
      population: s.population,
      isIsolated,
      blockedCorridorNames: blockedAdjacent,
      reachableShelterCount: reachableOpenShelters.length,
      reachableHospitalCount: reachableHospitals.length,
    };
  });
}

export function computeSafeRouteRecommendation(
  settlement: SettlementAccessEvaluation,
  shelters: ShelterEvaluation[],
  hospitals: HospitalEvaluation[],
  corridorEvals: CorridorEvaluation[]
): SafeRouteRecommendation {
  const nearestShelter =
    shelters.find(
      (sh) => sh.accessibility !== 'Cut Off' && sh.capacityStatus !== 'FULL'
    ) ?? null;

  const reachableHospitals = hospitals
    .filter((h) => h.accessibility !== 'Cut Off')
    .sort(
      (a, b) =>
        (a.distanceFromSelectedKm ?? Infinity) -
        (b.distanceFromSelectedKm ?? Infinity)
    );
  const nearestHospital = reachableHospitals[0] ?? null;

  const blockedCorridorsAll = corridorEvals
    .filter((c) => c.status === 'blocked')
    .map((c) => c.name);

  if (!nearestShelter && !nearestHospital) {
    return {
      settlement,
      nearestShelter: null,
      nearestHospital: null,
      safestRoute: null,
      noSafeDestination: true,
      blockedConnections:
        settlement.blockedCorridorNames.length > 0
          ? settlement.blockedCorridorNames
          : blockedCorridorsAll,
      explanation: `No verified accessible shelter or medical facility can be reached from ${settlement.settlementName} under the current simulated road network. Human review and coordination through official emergency procedures is required.`,
    };
  }

  // Prefer the shelter route for evacuation guidance; fall back to hospital route if shelters are full/cut off
  const chosenRoute = nearestShelter?.route ?? nearestHospital?.route ?? null;
  const targetLabel = nearestShelter
    ? nearestShelter.name
    : nearestHospital?.name ?? 'Medical Facility';

  return {
    settlement,
    nearestShelter,
    nearestHospital,
    safestRoute: chosenRoute
      ? {
          targetLabel,
          corridorIds: chosenRoute.corridorIds,
          corridorNames: chosenRoute.corridorNames,
          blockedSegmentsAvoided: chosenRoute.blockedCorridorsOnShortest,
          totalDistanceKm: chosenRoute.totalDistanceKm,
          totalTravelTimeMin: chosenRoute.totalTravelTimeMin,
          additionalDistanceKm: chosenRoute.additionalDistanceKm,
          additionalTimeMin: chosenRoute.additionalTimeMin,
          usedDiversion: chosenRoute.usedDiversion,
          vehicleSuitability: chosenRoute.vehicleSuitability,
        }
      : null,
    noSafeDestination: false,
    blockedConnections: chosenRoute?.blockedCorridorsOnShortest ?? [],
    explanation: nearestShelter
      ? `Recommended evacuation path routes ${settlement.settlementName} to ${nearestShelter.name}${nearestShelter.accessibility === 'Reachable with Diversion' ? ' via an accessible bypass' : ''}.`
      : `No open accessible shelter found. Nearest reachable medical facility is ${nearestHospital?.name}.`,
  };
}

export function computeRoutesOperationalSummary(
  corridors: CorridorEvaluation[],
  settlements: SettlementAccessEvaluation[],
  shelters: ShelterEvaluation[],
  hospitals: HospitalEvaluation[]
): RoutesOperationalSummary {
  const totalShelterOccupied = shelters.reduce((sum, s) => sum + s.occupancy, 0);
  const totalShelterCapacity = shelters.reduce((sum, s) => sum + s.maxCapacity, 0);

  return {
    blockedCount: corridors.filter((c) => c.status === 'blocked').length,
    atRiskCount: corridors.filter((c) => c.status === 'at_risk').length,
    restrictedCount: corridors.filter((c) => c.status === 'restricted').length,
    openCount: corridors.filter((c) => c.status === 'open').length,
    isolatedSettlements: settlements.filter((s) => s.isIsolated),
    totalShelterOccupied,
    totalShelterCapacity,
    shelterOccupancyPct:
      totalShelterCapacity > 0
        ? Math.round((totalShelterOccupied / totalShelterCapacity) * 100)
        : 0,
    totalTraumaBedsFree: hospitals.reduce((sum, h) => sum + h.traumaBeds.free, 0),
    totalTraumaBedsTotal: hospitals.reduce((sum, h) => sum + h.traumaBeds.total, 0),
    totalGeneralBedsFree: hospitals.reduce((sum, h) => sum + h.generalBeds.free, 0),
    totalGeneralBedsTotal: hospitals.reduce((sum, h) => sum + h.generalBeds.total, 0),
  };
}
