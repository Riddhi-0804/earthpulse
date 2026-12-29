import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  Info,
  Layers,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { DEMO_REGION_META } from '../../data/commandCentreData';
import type {
  CriticalInfrastructure,
  EvaluatedZone,
  InfrastructureCategory,
  LiveWeatherSnapshot,
  MapLayerId,
  OperatingMode,
  RiskZoneDefinition,
  Settlement,
  TransportCorridor,
} from '../../types/commandCentre';
import { INFRA_CATEGORY_META, SEVERITY_META } from './hazardTheme';
import type { AssetHighlightFilter } from './TopCommandStrip';

interface GISMapProps {
  zones: RiskZoneDefinition[];
  evaluations: EvaluatedZone[];
  infrastructure: CriticalInfrastructure[];
  settlements: Settlement[];
  corridors: TransportCorridor[];
  selectedZoneId: string;
  activeLayers: Record<MapLayerId, boolean>;
  activeHighlight: AssetHighlightFilter;
  mode: OperatingMode;
  liveSnapshot: LiveWeatherSnapshot;
  onToggleLayer: (layer: MapLayerId) => void;
  onSelectZone: (zoneId: string) => void;
}

const LAYER_LABELS: { id: MapLayerId; label: string }[] = [
  { id: 'heatmap', label: 'Risk Heatmap' },
  { id: 'hazardZones', label: 'Hazard Zones' },
  { id: 'corridors', label: 'Transport Corridors' },
  { id: 'infrastructure', label: 'Critical Infrastructure' },
  { id: 'settlements', label: 'Settlements' },
];

function createInfraSvgIcon(category: InfrastructureCategory, highlighted: boolean): L.DivIcon {
  const color = INFRA_CATEGORY_META[category].color;
  const ring = highlighted ? '#B7E47A' : color;
  const size = highlighted ? 30 : 26;

  let symbol = '';
  switch (category) {
    case 'hospital':
      symbol = `<path d="M12 6v12M6 12h12" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case 'dam':
      symbol = `<path d="M5 17l3-9h8l3 9M4 17h16" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      break;
    case 'power':
      symbol = `<path d="M13 4L6 13h5l-1 7 8-10h-5l0-6z" fill="${color}"/>`;
      break;
    case 'water':
      symbol = `<path d="M12 4.5s6 6.2 6 10.2a6 6 0 11-12 0c0-4 6-10.2 6-10.2z" stroke="${color}" stroke-width="2" fill="none"/>`;
      break;
    case 'highway':
      symbol = `<path d="M5 16l3-8h8l3 8M12 8v8" stroke="${color}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      break;
  }

  return L.divIcon({
    className: 'ep-custom-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:7px;background:#071713;border:1.5px solid ${ring};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.45)${
      highlighted ? ',0 0 0 3px rgba(183,228,122,0.35)' : ''
    };"><svg viewBox="0 0 24 24" width="${Math.round(size * 0.62)}" height="${Math.round(size * 0.62)}">${symbol}</svg></div>`,
  });
}

function createSettlementIcon(highlighted: boolean): L.DivIcon {
  const size = highlighted ? 16 : 12;
  return L.divIcon({
    className: 'ep-settlement-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${
      highlighted ? '#B7E47A' : '#E8EEE8'
    };border:2px solid #071713;box-shadow:0 0 0 ${highlighted ? 4 : 2}px rgba(183,228,122,${
      highlighted ? 0.45 : 0.25
    });"></div>`,
  });
}

export function GISMap({
  zones,
  evaluations,
  infrastructure,
  settlements,
  corridors,
  selectedZoneId,
  activeLayers,
  activeHighlight,
  mode,
  liveSnapshot,
  onToggleLayer,
  onSelectZone,
}: GISMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupsRef = useRef<Record<MapLayerId, L.LayerGroup> | null>(null);
  const onSelectZoneRef = useRef(onSelectZone);
  onSelectZoneRef.current = onSelectZone;

  const [layersPanelOpen, setLayersPanelOpen] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<
    | { type: 'infra'; data: CriticalInfrastructure }
    | { type: 'settlement'; data: Settlement }
    | { type: 'corridor'; data: TransportCorridor }
    | null
  >(null);

  const evalMap = useMemo(
    () => new Map(evaluations.map((e) => [e.zoneId, e])),
    [evaluations]
  );

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const selectedEval = evalMap.get(selectedZone.id) ?? evaluations[0];

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEMO_REGION_META.center,
      zoom: DEMO_REGION_META.defaultZoom,
      minZoom: 9,
      maxZoom: 16,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors · Synthetic EarthPulse Layers',
      maxZoom: 18,
    }).addTo(map);

    L.control.scale({ metric: true, imperial: false, position: 'bottomright' }).addTo(map);

    const groups: Record<MapLayerId, L.LayerGroup> = {
      heatmap: L.layerGroup().addTo(map),
      hazardZones: L.layerGroup().addTo(map),
      corridors: L.layerGroup().addTo(map),
      infrastructure: L.layerGroup().addTo(map),
      settlements: L.layerGroup().addTo(map),
    };

    mapRef.current = map;
    layerGroupsRef.current = groups;

    // Ensure Leaflet sizes accurately whenever flex layout settles or resizes
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    observer?.observe(containerRef.current);

    return () => {
      window.clearTimeout(resizeTimer);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupsRef.current = null;
    };
  }, []);

  // Sync layer visibility with toggle switches
  useEffect(() => {
    const map = mapRef.current;
    const groups = layerGroupsRef.current;
    if (!map || !groups) return;

    (Object.keys(groups) as MapLayerId[]).forEach((layerId) => {
      const grp = groups[layerId];
      if (activeLayers[layerId]) {
        if (!map.hasLayer(grp)) grp.addTo(map);
      } else if (map.hasLayer(grp)) {
        map.removeLayer(grp);
      }
    });
  }, [activeLayers]);

  // Render / update geospatial overlays whenever state changes
  useEffect(() => {
    const groups = layerGroupsRef.current;
    if (!groups) return;

    groups.heatmap.clearLayers();
    groups.hazardZones.clearLayers();
    groups.corridors.clearLayers();
    groups.infrastructure.clearLayers();
    groups.settlements.clearLayers();

    // 1. Risk Heatmap (translucent geospatial polygons scaled by severity)
    zones.forEach((zone) => {
      const ev = evalMap.get(zone.id);
      if (!ev) return;
      const sev = SEVERITY_META[ev.severity];
      const isSelected = zone.id === selectedZoneId;
      const isHotspotHighlight = activeHighlight === 'hotspots' && ev.isHotspot;

      const heatPoly = L.polygon(zone.polygon, {
        stroke: false,
        fillColor: sev.color,
        fillOpacity: isSelected ? 0.34 : isHotspotHighlight ? 0.38 : 0.22,
        interactive: false,
      });
      heatPoly.addTo(groups.heatmap);

      // Soft inner concentration ring
      L.circle(zone.center, {
        radius: zone.radiusMeters * 0.55,
        stroke: false,
        fillColor: sev.color,
        fillOpacity: isSelected ? 0.22 : 0.14,
        interactive: false,
      }).addTo(groups.heatmap);
    });

    // 2. Clickable Hazard Zone Boundaries & Labels
    zones.forEach((zone) => {
      const ev = evalMap.get(zone.id);
      if (!ev) return;
      const sev = SEVERITY_META[ev.severity];
      const isSelected = zone.id === selectedZoneId;
      const isHotspotHighlight = activeHighlight === 'hotspots' && ev.isHotspot;

      const boundary = L.polygon(zone.polygon, {
        color: isSelected ? '#B7E47A' : isHotspotHighlight ? '#f0cdc9' : sev.color,
        weight: isSelected ? 2.5 : isHotspotHighlight ? 2.2 : 1.3,
        dashArray: isSelected ? undefined : '5 4',
        fillColor: 'transparent',
        fillOpacity: 0.01,
      });

      boundary.bindTooltip(
        `${zone.code} · ${zone.name} (${ev.riskScore})`,
        {
          permanent: isSelected,
          direction: 'top',
          className: 'ep-zone-label',
        }
      );

      boundary.on('click', () => {
        onSelectZoneRef.current(zone.id);
        setSelectedAsset(null);
      });

      boundary.addTo(groups.hazardZones);

      if (isSelected) {
        L.circle(zone.center, {
          radius: zone.radiusMeters,
          color: '#B7E47A',
          weight: 1,
          dashArray: '4 6',
          fill: false,
          opacity: 0.6,
          interactive: false,
        }).addTo(groups.hazardZones);
      }
    });

    // 3. Transport Corridors (clearly distinguishing predicted disruption from confirmed closure)
    corridors.forEach((cor) => {
      const intersectsHotspot = cor.intersectingZoneIds.some(
        (zId) => evalMap.get(zId)?.isHotspot
      );
      const isHighlighted = activeHighlight === 'highways' && intersectsHotspot;
      const lineColor = isHighlighted
        ? '#B7E47A'
        : intersectsHotspot
          ? '#D48046'
          : '#A4B99A';

      const polyline = L.polyline(cor.coordinates, {
        color: lineColor,
        weight: isHighlighted ? 5 : intersectsHotspot ? 4 : 2.5,
        opacity: intersectsHotspot ? 0.92 : 0.65,
        dashArray: intersectsHotspot ? '8 5' : undefined,
      });

      const statusLabel = intersectsHotspot
        ? 'Predicted disruption risk (NOT confirmed closure)'
        : 'Routine monitoring status';

      polyline.bindPopup(
        `<div style="min-width:210px">
          <div style="font-family:IBM Plex Mono,monospace;font-size:10px;color:${
            intersectsHotspot ? '#D48046' : '#A4B99A'
          };text-transform:uppercase;letter-spacing:0.1em">${cor.code} · ${cor.type}</div>
          <div style="font-weight:600;margin-top:3px;color:#E8EEE8">${cor.name}</div>
          <div style="margin-top:6px;font-size:12px;color:#A4B99A">${statusLabel}</div>
          <div style="margin-top:6px;font-size:11.5px;color:#82958A">${cor.alternativeRouteNote}</div>
        </div>`
      );

      polyline.on('click', () => {
        setSelectedAsset({ type: 'corridor', data: cor });
        if (cor.intersectingZoneIds[0]) {
          onSelectZoneRef.current(cor.intersectingZoneIds[0]);
        }
      });

      polyline.addTo(groups.corridors);
    });

    // 4. Critical Infrastructure Markers
    infrastructure.forEach((inf) => {
      const zoneEval = evalMap.get(inf.zoneId);
      const isHotspot = Boolean(zoneEval?.isHotspot);
      const isWaterHighlight =
        activeHighlight === 'waterAssets' && inf.category === 'water' && isHotspot;
      const isCriticalHighlight =
        activeHighlight === 'criticalFacilities' &&
        (inf.category === 'hospital' || inf.category === 'dam' || inf.category === 'power') &&
        isHotspot;
      const highlighted = isWaterHighlight || isCriticalHighlight;

      const marker = L.marker(inf.coordinates, {
        icon: createInfraSvgIcon(inf.category, highlighted),
      });

      const zoneName = zones.find((z) => z.id === inf.zoneId)?.name ?? inf.zoneId;
      const catMeta = INFRA_CATEGORY_META[inf.category];
      const sevLabel = zoneEval ? SEVERITY_META[zoneEval.severity].label : 'Unknown';

      marker.bindPopup(
        `<div style="min-width:210px">
          <div style="font-family:IBM Plex Mono,monospace;font-size:10px;color:${catMeta.color};text-transform:uppercase;letter-spacing:0.08em">${catMeta.label}</div>
          <div style="font-weight:600;margin-top:3px;color:#E8EEE8">${inf.name}</div>
          <div style="margin-top:5px;font-size:11.5px;color:#A4B99A">${zoneName} · Exposure: <strong style="color:#E8EEE8">${sevLabel}</strong></div>
          <div style="margin-top:4px;font-size:11.5px;color:#82958A">${inf.capacityNote}</div>
          <div style="margin-top:5px;font-family:IBM Plex Mono,monospace;font-size:10px;color:#82958A">
            ${inf.coordinates[0].toFixed(3)}°N, ${inf.coordinates[1].toFixed(3)}°E
          </div>
        </div>`
      );

      marker.on('click', () => {
        setSelectedAsset({ type: 'infra', data: inf });
        onSelectZoneRef.current(inf.zoneId);
      });

      marker.addTo(groups.infrastructure);
    });

    // 5. Settlement Markers
    settlements.forEach((set) => {
      const zoneEval = evalMap.get(set.zoneId);
      const isHotspot = Boolean(zoneEval?.isHotspot);
      const highlighted = activeHighlight === 'settlements' && isHotspot;
      const zoneName = zones.find((z) => z.id === set.zoneId)?.name ?? set.zoneId;
      const sevLabel = zoneEval ? SEVERITY_META[zoneEval.severity].label : 'Unknown';

      const marker = L.marker(set.coordinates, {
        icon: createSettlementIcon(highlighted),
      });

      marker.bindPopup(
        `<div style="min-width:210px">
          <div style="font-family:IBM Plex Mono,monospace;font-size:10px;color:#B7E47A;text-transform:uppercase;letter-spacing:0.08em">Settlement · Est. ${set.population.toLocaleString()} pop</div>
          <div style="font-weight:600;margin-top:3px;color:#E8EEE8">${set.name}</div>
          <div style="margin-top:5px;font-size:11.5px;color:#A4B99A">Nearest Zone: ${zoneName} (${sevLabel})</div>
          <div style="margin-top:4px;font-size:11.5px;color:#82958A">Dependencies: ${set.dependencies.join(', ')}</div>
        </div>`
      );

      marker.on('click', () => {
        setSelectedAsset({ type: 'settlement', data: set });
        onSelectZoneRef.current(set.zoneId);
      });

      marker.addTo(groups.settlements);
    });
  }, [zones, evalMap, infrastructure, settlements, corridors, selectedZoneId, activeHighlight]);

  const handleRecenter = () => {
    mapRef.current?.setView(DEMO_REGION_META.center, DEMO_REGION_META.defaultZoom, {
      animate: true,
    });
  };

  const zoneInfra = infrastructure.filter((i) => i.zoneId === selectedZone.id);
  const zoneSettlements = settlements.filter((s) => s.zoneId === selectedZone.id);
  const sevMeta = SEVERITY_META[selectedEval.severity];

  return (
    <section
      aria-label="Interactive GIS risk and infrastructure map"
      className="flex flex-col h-full rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
    >
      {/* Map Top Utility Strip */}
      <div className="px-5 py-3.5 border-b border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-3 bg-[#081914]">
        <div className="flex items-center gap-3 min-w-0">
          <MapPin className="w-4.5 h-4.5 text-[#B7E47A] shrink-0" />
          <div className="min-w-0">
            <h2 className="font-display text-[16.5px] font-semibold text-[#E8EEE8] truncate">
              GIS Risk &amp; Infrastructure Map
            </h2>
            <p className="font-mono text-[11.5px] text-[#82958A] truncate mt-0.5">
              {DEMO_REGION_META.label} · {DEMO_REGION_META.center[0].toFixed(2)}°N,{' '}
              {DEMO_REGION_META.center[1].toFixed(2)}°E
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRecenter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[rgba(164,185,154,0.2)] text-[12px] font-mono text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#A4B99A]/45 transition-colors cursor-pointer"
            title="Recenter on demonstration region"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Center</span>
          </button>

          <button
            type="button"
            onClick={() => setLayersPanelOpen((prev) => !prev)}
            aria-expanded={layersPanelOpen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[12px] font-mono transition-colors cursor-pointer ${
              layersPanelOpen
                ? 'bg-[#17392d] border-[#B7E47A]/50 text-[#B7E47A]'
                : 'border-[rgba(164,185,154,0.2)] text-[#A4B99A] hover:text-[#E8EEE8]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Layers</span>
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Viewport */}
      <div className="relative min-h-[420px] sm:min-h-[490px] xl:flex-1 w-full bg-[#061310]">
        <div
          ref={containerRef}
          className="ep-leaflet w-full h-full z-0"
          data-testid="gis-map-container"
        />

        {/* Layer Control Overlay */}
        {layersPanelOpen && (
          <div
            role="region"
            aria-label="Map layer controls"
            className="absolute top-3 right-3 z-[400] w-56 rounded-lg bg-[#071713]/92 backdrop-blur-md border border-[rgba(164,185,154,0.25)] p-3.5 space-y-2.5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[rgba(164,185,154,0.14)] pb-2">
              <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#A4B99A]">
                Map Layers
              </span>
              <button
                type="button"
                onClick={() => setLayersPanelOpen(false)}
                aria-label="Collapse layer controls"
                className="text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {LAYER_LABELS.map((layer) => {
                const enabled = activeLayers[layer.id];
                return (
                  <label
                    key={layer.id}
                    className="flex items-center gap-2.5 text-[13px] text-[#E8EEE8]/90 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => onToggleLayer(layer.id)}
                      className="w-4 h-4 rounded accent-[#B7E47A] bg-[#071713] border-[rgba(164,185,154,0.35)] cursor-pointer"
                    />
                    <span className={enabled ? 'text-[#E8EEE8]' : 'text-[#82958A]'}>
                      {layer.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Map Legend Overlay */}
        <div className="absolute bottom-6 left-3 z-[400] rounded-lg bg-[#071713]/90 backdrop-blur-md border border-[rgba(164,185,154,0.22)] px-3.5 py-2.5 text-[11.5px] space-y-1.5 pointer-events-auto">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            {(['low', 'moderate', 'high', 'critical'] as const).map((lvl) => (
              <span key={lvl} className="inline-flex items-center gap-1.5 font-mono text-[#E8EEE8]">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: SEVERITY_META[lvl].color }}
                />
                {SEVERITY_META[lvl].label}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[#82958A] font-mono text-[10.5px] border-t border-[rgba(164,185,154,0.12)] pt-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#D48046]" />
              Predicted corridor disruption
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E8EEE8]" />
              Settlement
            </span>
          </div>
        </div>

        {/* Selected Asset Quick Inspector Drawer (when marker/corridor clicked) */}
        {selectedAsset && (
          <div className="absolute bottom-6 right-3 z-[400] w-72 max-w-[calc(100%-24px)] rounded-lg bg-[#071713]/95 backdrop-blur-md border border-[#B7E47A]/40 p-3.5 shadow-2xl space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#B7E47A]">
                {selectedAsset.type === 'infra'
                  ? INFRA_CATEGORY_META[selectedAsset.data.category].label
                  : selectedAsset.type === 'settlement'
                    ? 'Settlement Exposure'
                    : `${selectedAsset.data.code} · Predicted Impact`}
              </span>
              <button
                type="button"
                onClick={() => setSelectedAsset(null)}
                aria-label="Close asset detail"
                className="text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-display text-[14px] font-semibold text-[#E8EEE8]">
              {selectedAsset.data.name}
            </p>
            {selectedAsset.type === 'infra' && (
              <>
                <p className="text-[11.5px] text-[#A4B99A]">{selectedAsset.data.capacityNote}</p>
                <p className="font-mono text-[10px] text-[#82958A]">
                  {selectedAsset.data.ownerAgency}
                </p>
              </>
            )}
            {selectedAsset.type === 'settlement' && (
              <>
                <p className="font-mono text-[11px] text-[#E8EEE8] tabular-nums">
                  Est. Pop: {selectedAsset.data.population.toLocaleString()} · Elev.{' '}
                  {selectedAsset.data.elevationM} m
                </p>
                <p className="text-[11.5px] text-[#82958A]">
                  Depends on: {selectedAsset.data.dependencies.join(', ')}
                </p>
              </>
            )}
            {selectedAsset.type === 'corridor' && (
              <>
                <p className="text-[11.5px] text-[#D48046]">
                  Predicted disruption risk — NOT a confirmed closure.
                </p>
                <p className="text-[11.5px] text-[#82958A]">
                  {selectedAsset.data.alternativeRouteNote}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Selected Zone Telemetry Bar */}
      <div className="border-t border-[rgba(164,185,154,0.18)] bg-[#081914] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
              <span className="text-[#B7E47A]">{selectedZone.code}</span>
              <span aria-hidden="true" className="text-[#315C43]">
                ·
              </span>
              <span className="text-[#A4B99A]">{selectedZone.sector}</span>
              <span aria-hidden="true" className="text-[#315C43]">
                ·
              </span>
              <span style={{ color: sevMeta.color }} className="uppercase font-medium">
                {sevMeta.label} ({selectedEval.riskScore}/100)
              </span>
            </div>
            <h3 className="font-display text-[20px] font-semibold text-[#E8EEE8]">
              {selectedZone.name}
            </h3>
            <p className="text-[13.5px] leading-relaxed text-[#82958A] max-w-2xl">
              {selectedZone.terrainContext}
            </p>
          </div>

          {/* Quick zone selector buttons for keyboard/mobile accessibility */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select risk zone">
            {zones.map((z) => {
              const ev = evalMap.get(z.id);
              const isSel = z.id === selectedZone.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    onSelectZone(z.id);
                    setSelectedAsset(null);
                  }}
                  aria-pressed={isSel}
                  className={`px-2.5 py-1.5 rounded text-[11.5px] font-mono transition-colors cursor-pointer whitespace-nowrap border ${
                    isSel
                      ? 'bg-[#17392d] border-[#B7E47A]/60 text-[#B7E47A]'
                      : 'bg-[#071713] border-[rgba(164,185,154,0.18)] text-[#82958A] hover:text-[#E8EEE8]'
                  }`}
                  title={z.name}
                >
                  {z.code}
                  {ev ? ` · ${ev.riskScore}` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Environmental Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: 'Rainfall (24h)',
              value: `${selectedEval.simulatedRainfallMm} mm`,
              sub:
                mode === 'live' && liveSnapshot.precipitationMm !== null
                  ? `Live: ${liveSnapshot.precipitationMm} mm`
                  : 'Synthetic / Sim',
            },
            {
              label: 'Soil Moisture',
              value: `${selectedEval.simulatedSoilMoisturePct}%`,
              sub: mode === 'live' ? 'Sim only' : 'Threshold: 80%',
            },
            {
              label: 'Temperature',
              value: `${selectedEval.simulatedTemperatureC} °C`,
              sub:
                mode === 'live' && liveSnapshot.temperatureC !== null
                  ? `Live: ${liveSnapshot.temperatureC} °C`
                  : 'Synthetic / Sim',
            },
            {
              label: 'Elevation',
              value: `${selectedZone.baseline.elevationM} m`,
              sub: 'DEM baseline',
            },
            {
              label: 'Slope Angle',
              value: `${selectedZone.baseline.slopeDeg}°`,
              sub: 'Terrain slope',
            },
            {
              label: 'Vegetation Idx',
              value: selectedEval.simulatedVegetationIdx.toFixed(2),
              sub: 'NDVI proxy',
            },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.14)] px-3.5 py-3"
            >
              <p className="text-[12px] text-[#82958A]">{metric.label}</p>
              <p className="mt-1.5 font-mono text-[17px] font-medium text-[#E8EEE8] tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 font-mono text-[10.5px] text-[#A4B99A]/85 truncate">
                {metric.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Selected Zone Infrastructure & Settlement Exposure Line */}
        <div className="pt-3 border-t border-[rgba(164,185,154,0.12)] flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#82958A]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[#A4B99A]">
              <ShieldAlert className="w-4 h-4 text-[#D48046]" />
              {zoneInfra.length} Asset{zoneInfra.length === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true" className="text-[#315C43]">
              ·
            </span>
            <span className="text-[#A4B99A]">
              {zoneSettlements.length} Settlement{zoneSettlements.length === 1 ? '' : 's'} (
              {zoneSettlements.reduce((s, x) => s + x.population, 0).toLocaleString()} est.)
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#82958A]">
            <Info className="w-3.5 h-3.5 text-[#A4B99A]" />
            Source: {selectedZone.dataSource} · {selectedZone.baselineTimestamp.slice(11, 16)} UTC
          </span>
        </div>
      </div>
    </section>
  );
}
