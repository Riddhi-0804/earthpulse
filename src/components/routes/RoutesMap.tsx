import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin } from 'lucide-react';
import { DEMO_REGION_META } from '../../data/commandCentreData';
import { CONNECTOR_EDGES } from '../../data/routesSheltersData';
import type { EvaluatedZone, RiskZoneDefinition } from '../../types/commandCentre';
import type {
  CorridorEvaluation,
  HospitalEvaluation,
  SafeRouteRecommendation,
  SettlementAccessEvaluation,
  ShelterEvaluation,
} from '../../types/routesShelters';
import { SEVERITY_META } from '../command/hazardTheme';
import { CORRIDOR_STATUS_META, SHELTER_STATUS_META } from './routeTheme';

interface RoutesMapProps {
  zones: RiskZoneDefinition[];
  zoneEvaluations: EvaluatedZone[];
  corridors: CorridorEvaluation[];
  settlements: SettlementAccessEvaluation[];
  shelters: ShelterEvaluation[];
  hospitals: HospitalEvaluation[];
  selectedCorridorId: string | null;
  selectedSettlementId: string;
  safeRoute: SafeRouteRecommendation;
  onSelectCorridor: (corridorId: string) => void;
  onSelectShelter: (shelterId: string) => void;
  onSelectHospital: (hospitalId: string) => void;
  onSelectSettlement: (settlementId: string) => void;
}

function getPolylineMidpoint(coords: [number, number][]): [number, number] {
  if (coords.length === 0) return DEMO_REGION_META.center;
  if (coords.length === 1) return coords[0];

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < coords.length - 1; i++) {
    const dLat = coords[i + 1][0] - coords[i][0];
    const dLng = coords[i + 1][1] - coords[i][1];
    const len = Math.hypot(dLat, dLng);
    segLens.push(len);
    totalLen += len;
  }

  const half = totalLen / 2;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= half && segLens[i] > 0) {
      const t = (half - acc) / segLens[i];
      return [
        coords[i][0] + (coords[i + 1][0] - coords[i][0]) * t,
        coords[i][1] + (coords[i + 1][1] - coords[i][1]) * t,
      ];
    }
    acc += segLens[i];
  }
  return coords[Math.floor(coords.length / 2)];
}

function getDirectionalChevrons(
  coords: [number, number][]
): { position: [number, number]; angleDeg: number }[] {
  if (coords.length < 2) return [];
  const points: { position: [number, number]; angleDeg: number }[] = [];

  for (let i = 0; i < coords.length - 1; i++) {
    const [lat1, lng1] = coords[i];
    const [lat2, lng2] = coords[i + 1];
    // Screen-space angle: +X is East (+lng), +Y is South (-lat)
    const dx = lng2 - lng1;
    const dy = -(lat2 - lat1);
    const len = Math.hypot(dx, dy);
    if (len < 0.008) continue;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    points.push({
      position: [(lat1 + lat2) / 2, (lng1 + lng2) / 2],
      angleDeg,
    });
  }
  return points;
}

function createBlockedHazardIcon(): L.DivIcon {
  return L.divIcon({
    className: 'ep-route-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div class="ep-route-blocked-badge" aria-label="Blocked route hazard marker">X</div>`,
  });
}

function createChevronIcon(angleDeg: number): L.DivIcon {
  return L.divIcon({
    className: 'ep-route-marker',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `<div class="ep-route-chevron" style="display:flex;align-items:center;justify-content:center;width:18px;height:18px;transform:rotate(${angleDeg.toFixed(1)}deg);">&rsaquo;</div>`,
  });
}

function createShelterIcon(statusColor: string, isRecommended: boolean): L.DivIcon {
  const ring = isRecommended ? '0 0 0 3px rgba(183,228,122,0.45), ' : '';
  return L.divIcon({
    className: 'ep-route-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:7px;background:#071713;border:2px solid ${statusColor};box-shadow:${ring}0 4px 12px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;color:${statusColor};">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>
    </div>`,
  });
}

function createHospitalIcon(isCutOff: boolean): L.DivIcon {
  const color = isCutOff ? '#B85A52' : '#E88B84';
  const ring = isCutOff ? '0 0 0 3px rgba(184,90,82,0.45), ' : '';
  return L.divIcon({
    className: 'ep-route-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:50%;background:#071713;border:2px solid ${color};box-shadow:${ring}0 4px 12px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;color:${color};">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
    </div>`,
  });
}

function createSettlementIcon(isSelected: boolean, isIsolated: boolean): L.DivIcon {
  const color = isIsolated ? '#e88b84' : isSelected ? '#B7E47A' : '#E8EEE8';
  const size = isSelected ? 18 : 13;
  const ring = isSelected
    ? '0 0 0 4px rgba(183,228,122,0.28)'
    : isIsolated
      ? '0 0 0 4px rgba(184,90,82,0.35)'
      : '0 2px 6px rgba(0,0,0,0.6)';
  return L.divIcon({
    className: 'ep-route-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid #071713;box-shadow:${ring};"></div>`,
  });
}

export function RoutesMap({
  zones,
  zoneEvaluations,
  corridors,
  settlements,
  shelters,
  hospitals,
  selectedCorridorId,
  selectedSettlementId,
  safeRoute,
  onSelectCorridor,
  onSelectShelter,
  onSelectHospital,
  onSelectSettlement,
}: RoutesMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEMO_REGION_META.center,
      zoom: 11,
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 16,
      minZoom: 9,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Synthetic EarthPulse Route Layers',
    }).addTo(map);

    L.control.zoom({ position: 'topleft' }).addTo(map);
    L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(mapContainerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-render all network layers synchronously when shared state changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Subtle hazard zone context polygons
    zones.forEach((zone) => {
      const zEval = zoneEvaluations.find((e) => e.zoneId === zone.id);
      const sev = SEVERITY_META[zEval?.severity ?? 'low'];
      const isPrimaryHazard =
        zone.primaryHazard === 'landslide' || zone.primaryHazard === 'flood';
      L.polygon(zone.polygon, {
        color: sev.color,
        weight: isPrimaryHazard ? 1.4 : 0.8,
        opacity: isPrimaryHazard ? 0.55 : 0.3,
        fillColor: sev.color,
        fillOpacity: isPrimaryHazard ? 0.14 : 0.06,
        interactive: false,
      }).addTo(group);
    });

    // Determine which corridors are actively serving as safe diversion routes
    const activeDiversionCorridorIds = new Set<string>();
    const hasBlockedCorridor = corridors.some((c) => c.status === 'blocked');

    for (const c of corridors) {
      if (
        c.status !== 'open' &&
        (c.status === 'blocked' || c.diversionActive) &&
        c.recommendedDiversion
      ) {
        for (const id of c.recommendedDiversion.corridorIds) {
          activeDiversionCorridorIds.add(id);
        }
      }
    }

    const recommendedIds = new Set(safeRoute.safestRoute?.corridorIds ?? []);
    const safeRouteUsesDiversion =
      hasBlockedCorridor && Boolean(safeRoute.safestRoute?.usedDiversion);

    // 2. Internal connector roads
    CONNECTOR_EDGES.forEach((edge) => {
      const isAnimatedDiversion =
        safeRouteUsesDiversion && recommendedIds.has(edge.id);

      if (isAnimatedDiversion) {
        L.polyline(edge.coordinates, {
          color: '#b7e47a',
          weight: 8,
          opacity: 0.24,
          interactive: false,
          className: 'ep-route-diversion-glow',
        }).addTo(group);

        L.polyline(edge.coordinates, {
          color: '#d9ff8f',
          weight: 3,
          opacity: 0.96,
          dashArray: '10 10',
          interactive: false,
          className: 'ep-route-diversion-flow',
        }).addTo(group);
      } else {
        const isRecommended = recommendedIds.has(edge.id);
        L.polyline(edge.coordinates, {
          color: isRecommended ? '#569E6B' : '#658071',
          weight: isRecommended ? 3 : 2,
          opacity: isRecommended ? 0.85 : 0.52,
          dashArray: '3 5',
          interactive: false,
        }).addTo(group);
      }
    });

    // 3. Monitored road corridors
    corridors.forEach((corridor) => {
      const isSelected = corridor.id === selectedCorridorId;
      const isBlocked = corridor.status === 'blocked';
      const isActiveDiversion =
        !isBlocked &&
        (activeDiversionCorridorIds.has(corridor.id) ||
          (safeRouteUsesDiversion && recommendedIds.has(corridor.id)));

      const statusMeta = CORRIDOR_STATUS_META[corridor.status];
      const baseColor = statusMeta.lineColor;

      if (isBlocked) {
        // Red glow halo under blocked road
        L.polyline(corridor.coordinates, {
          color: '#ef4444',
          weight: isSelected ? 13 : 10,
          opacity: isSelected ? 0.42 : 0.26,
          interactive: false,
        }).addTo(group);

        const blockedLine = L.polyline(corridor.coordinates, {
          color: '#ef4444',
          weight: isSelected ? 6.5 : 5,
          opacity: 0.98,
          className: 'ep-route-blocked-line',
        }).addTo(group);

        blockedLine.on('click', () => onSelectCorridor(corridor.id));
        blockedLine.bindTooltip(
          `<strong>${corridor.code} — BLOCKED</strong><br/>Reason: ${corridor.causeText}`,
          { sticky: true, className: 'ep-tooltip' }
        );

        // Pulsing red [X] hazard marker at exact geographic midpoint
        const midpoint = getPolylineMidpoint(corridor.coordinates);
        const hazardMarker = L.marker(midpoint, {
          icon: createBlockedHazardIcon(),
          zIndexOffset: 600,
        }).addTo(group);
        hazardMarker.on('click', () => onSelectCorridor(corridor.id));
        hazardMarker.bindTooltip(
          `<strong>${corridor.code} — BLOCKED</strong><br/>Reason: ${corridor.causeText}`,
          { direction: 'top', offset: [0, -16], className: 'ep-tooltip' }
        );
        return;
      }

      if (isActiveDiversion) {
        // Translucent neon green glow halo
        L.polyline(corridor.coordinates, {
          color: isSelected ? '#e8eee8' : '#b7e47a',
          weight: isSelected ? 14 : 11,
          opacity: isSelected ? 0.36 : 0.28,
          interactive: false,
          className: 'ep-route-diversion-glow',
        }).addTo(group);

        // Dark green track bed so animated neon dashes pop cleanly over any map tile
        L.polyline(corridor.coordinates, {
          color: '#1b4730',
          weight: isSelected ? 6.5 : 5.5,
          opacity: 0.9,
          interactive: false,
        }).addTo(group);

        // Animated neon green directional flow dashes
        const flowLine = L.polyline(corridor.coordinates, {
          color: '#d9ff8f',
          weight: isSelected ? 4 : 3.5,
          opacity: 0.98,
          dashArray: '14 12',
          className: 'ep-route-diversion-flow',
        }).addTo(group);

        flowLine.on('click', () => onSelectCorridor(corridor.id));
        flowLine.bindTooltip(
          `<strong>${corridor.code} — SAFE ALTERNATIVE (ACTIVE DIVERSION)</strong><br/>${corridor.name}`,
          { sticky: true, className: 'ep-tooltip' }
        );

        // Directional chevron cues (>>>) aligned to actual route bearings
        getDirectionalChevrons(corridor.coordinates).forEach((chev) => {
          L.marker(chev.position, {
            icon: createChevronIcon(chev.angleDeg),
            interactive: false,
            zIndexOffset: 250,
          }).addTo(group);
        });
        return;
      }

      // Standard open / at_risk / restricted corridor
      if (isSelected) {
        L.polyline(corridor.coordinates, {
          color: '#E8EEE8',
          weight: 10,
          opacity: 0.3,
          interactive: false,
        }).addTo(group);
      }

      const line = L.polyline(corridor.coordinates, {
        color: baseColor,
        weight: isSelected ? 5.5 : 4,
        opacity: 0.92,
        dashArray: corridor.status === 'restricted' ? '5 5' : undefined,
      }).addTo(group);

      line.on('click', () => onSelectCorridor(corridor.id));
      line.bindTooltip(
        `${corridor.code} · ${corridor.name} (${statusMeta.label})`,
        { sticky: true, className: 'ep-tooltip' }
      );
    });

    // 4. Shelters
    shelters.forEach((shelter) => {
      const statusMeta =
        shelter.accessibility === 'Cut Off'
          ? { barColor: '#B85A52' }
          : SHELTER_STATUS_META[shelter.capacityStatus];

      const marker = L.marker(shelter.coordinates, {
        icon: createShelterIcon(statusMeta.barColor, shelter.isRecommended),
      }).addTo(group);

      marker.on('click', () => onSelectShelter(shelter.id));
      marker.bindTooltip(
        `${shelter.name} · ${shelter.occupancy}/${shelter.maxCapacity} (${shelter.accessibility})`,
        { direction: 'top', offset: [0, -14], className: 'ep-tooltip' }
      );
    });

    // 5. Hospitals
    hospitals.forEach((hosp) => {
      const isCutOff = hosp.accessibility === 'Cut Off';
      const marker = L.marker(hosp.coordinates, {
        icon: createHospitalIcon(isCutOff),
      }).addTo(group);

      marker.on('click', () => onSelectHospital(hosp.id));
      marker.bindTooltip(
        `${hosp.name} · ${hosp.traumaBeds.free} trauma beds free (${hosp.accessibility})`,
        { direction: 'top', offset: [0, -14], className: 'ep-tooltip' }
      );
    });

    // 6. Settlements
    settlements.forEach((s) => {
      const isSelected = s.settlementId === selectedSettlementId;
      const marker = L.marker(s.coordinates, {
        icon: createSettlementIcon(isSelected, s.isIsolated),
      }).addTo(group);

      marker.on('click', () => onSelectSettlement(s.settlementId));
      marker.bindTooltip(
        `${s.zoneCode} · ${s.settlementName}${s.isIsolated ? ' (ISOLATED)' : ''}`,
        { direction: 'top', offset: [0, -10], className: 'ep-tooltip' }
      );
    });
  }, [
    zones,
    zoneEvaluations,
    corridors,
    settlements,
    shelters,
    hospitals,
    selectedCorridorId,
    selectedSettlementId,
    safeRoute,
    onSelectCorridor,
    onSelectShelter,
    onSelectHospital,
    onSelectSettlement,
  ]);

  // Focus map when user selects a corridor card
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedCorridorId) return;
    const corridor = corridors.find((c) => c.id === selectedCorridorId);
    if (!corridor) return;
    const bounds = L.latLngBounds(corridor.coordinates);
    map.fitBounds(bounds.pad(0.45), { maxZoom: 13, animate: true });
  }, [selectedCorridorId, corridors]);

  const handleRecenter = () => {
    mapRef.current?.setView(DEMO_REGION_META.center, 11, { animate: true });
  };

  return (
    <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden flex flex-col h-full">
      {/* Map Header */}
      <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-[#B7E47A] shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-[15.5px] font-semibold text-[#E8EEE8] truncate">
              Corridor &amp; Evacuation Network Map
            </h3>
            <p className="font-mono text-[11px] text-[#82958A] truncate">
              Synthetic Himalayan Basin · Click roads or markers to inspect
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRecenter}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[rgba(164,185,154,0.24)] bg-[#0b1f19] text-[12px] font-mono text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#B7E47A]/50 transition-colors cursor-pointer shrink-0"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>Center</span>
        </button>
      </div>

      {/* Interactive Leaflet Map Canvas */}
      <div className="relative flex-1 min-h-[430px] ep-leaflet">
        <div ref={mapContainerRef} className="w-full h-full min-h-[430px] z-0" />

        {/* Operational Map Legend */}
        <div
          aria-label="Route map legend"
          className="absolute bottom-3 left-3 z-[400] rounded-lg bg-[#071713]/92 backdrop-blur-md border border-[rgba(164,185,154,0.26)] px-3.5 py-2.5 text-[11px] text-[#E8EEE8] space-y-1.5 shadow-xl"
        >
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#991b1b] border border-[#fecaca] text-[9px] font-mono font-bold text-white leading-none">
                X
              </span>
              Blocked Route
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 h-0 border-t-2 border-dashed border-[#d9ff8f] shadow-[0_0_6px_rgba(183,228,122,0.75)]" />
              Active Diversion (Animated)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0 border-t-2 border-dashed border-[#D48046]" />
              Restricted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-1 rounded-full bg-[#569E6B]" />
              Normal Route
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[#A4B99A] border-t border-[rgba(164,185,154,0.14)] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B7E47A]" />
              Settlement
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm border border-[#569E6B] bg-[#071713]" />
              Shelter
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-[#E88B84] bg-[#071713]" />
              Hospital
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
