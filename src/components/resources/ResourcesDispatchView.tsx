import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  HeartPulse,
  MapPin,
  Package,
  Plus,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  DISPATCH_INCIDENT_OPTIONS,
  SUPPLY_DISPATCH_DESTINATIONS,
} from '../../data/resourcesDispatchData';
import { SHELTER_DEFINITIONS } from '../../data/routesSheltersData';
import {
  computeInventoryMetrics,
  computeSupplyDaysLeft,
  isSupplyMetricLow,
} from '../../services/resourcesEngine';
import type {
  ActivityLogEntry,
  OperatingMode,
  RiskZoneDefinition,
} from '../../types/commandCentre';
import type {
  InventoryCategory,
  ResourcesSimulationState,
  ResponseUnit,
  SupplyDispatchRecord,
  SupplyInventoryItem,
  UnitCategory,
  UnitStatus,
  UtilityAsset,
  UtilityStatus,
} from '../../types/resourcesDispatch';
import {
  STOCK_STATUS_META,
  UNIT_CATEGORY_META,
  UNIT_STATUS_META,
  UTILITY_STATUS_META,
  UTILITY_TYPE_LABEL,
} from './resourceTheme';

interface ResourcesDispatchViewProps {
  zones: RiskZoneDefinition[];
  state: ResourcesSimulationState;
  activityLog: ActivityLogEntry[];
  mode: OperatingMode;
  onDispatchUnit: (
    unit: ResponseUnit,
    zoneId: string,
    assignment: string,
    etaMinutes: number
  ) => void;
  onMarkUnitOnSite: (unit: ResponseUnit) => void;
  onRecallUnit: (unit: ResponseUnit) => void;
  onAssignUtilityCrew: (
    utility: UtilityAsset,
    crewLabel: string,
    crewUnitId: string | null
  ) => void;
  onUpdateUtilityStatus: (utility: UtilityAsset, nextStatus: UtilityStatus) => void;
  onCreateSupplyDispatch: (
    item: SupplyInventoryItem,
    destinationId: string,
    quantity: number
  ) => void;
  onCompleteSupplyDelivery: (record: SupplyDispatchRecord) => void;
  onRestockInventory: (
    itemId: string,
    itemName: string,
    amount: number,
    unit: string
  ) => void;
  onInspectHazardZone: (zoneId: string) => void;
}

const CREW_OPTIONS = [
  { id: 'ext-telecom', label: 'Telecom Restoration Crew (Simulated)', unitId: null },
  { id: 'ext-grid', label: 'Electrical Grid Field Team (Simulated)', unitId: null },
  { id: 'ext-jal', label: 'Water Works Repair Crew (Simulated)', unitId: null },
];

const DISPATCH_BUTTON_LABEL: Record<InventoryCategory, string> = {
  water: 'Dispatch Water',
  food: 'Dispatch Food',
  first_aid: 'Dispatch First-Aid Kits',
  fuel: 'Dispatch Generator Fuel',
};

const DEFAULT_DISPATCH_QTY: Record<InventoryCategory, number> = {
  water: 2000,
  food: 200,
  first_aid: 25,
  fuel: 100,
};

const UNIT_SHORT: Record<string, string> = {
  Litres: 'L',
  Packets: 'Packets',
  Kits: 'Kits',
};

function getResourceIcon(category: InventoryCategory) {
  switch (category) {
    case 'water':
      return Droplets;
    case 'food':
      return Package;
    case 'first_aid':
      return HeartPulse;
    case 'fuel':
      return Flame;
  }
}

export function ResourcesDispatchView({
  zones,
  state,
  activityLog,
  mode,
  onDispatchUnit,
  onMarkUnitOnSite,
  onRecallUnit,
  onAssignUtilityCrew,
  onUpdateUtilityStatus,
  onCreateSupplyDispatch,
  onCompleteSupplyDelivery,
  onRestockInventory,
  onInspectHazardZone,
}: ResourcesDispatchViewProps) {
  // Filter states
  const [stockFilter, setStockFilter] = useState<'all' | 'low'>('all');
  const [unitCategoryFilter, setUnitCategoryFilter] = useState<'all' | UnitCategory>('all');
  const [unitStatusFilter, setUnitStatusFilter] = useState<'all' | UnitStatus>('all');
  const [unitZoneFilter, setUnitZoneFilter] = useState<string>('all');
  const [utilityFilter, setUtilityFilter] = useState<'all' | 'issues' | UtilityStatus>('all');

  // Reusable supply dispatch modal state
  const [dispatchModalItemId, setDispatchModalItemId] = useState<string | null>(null);
  const [dispatchDestinationId, setDispatchDestinationId] = useState<string>(
    SUPPLY_DISPATCH_DESTINATIONS[0].id
  );
  const [dispatchQtyInput, setDispatchQtyInput] = useState<string>('2000');
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  // Fleet & Utility modals
  const [dispatchModalUnit, setDispatchModalUnit] = useState<ResponseUnit | null>(null);
  const [dispatchZoneId, setDispatchZoneId] = useState<string>(
    zones[0]?.id ?? 'zone-north-slope'
  );
  const [dispatchIncident, setDispatchIncident] = useState<string>(
    DISPATCH_INCIDENT_OPTIONS[0].label
  );
  const [dispatchEta, setDispatchEta] = useState<number>(20);
  const [recallModalUnit, setRecallModalUnit] = useState<ResponseUnit | null>(null);
  const [utilityModalAsset, setUtilityModalAsset] = useState<UtilityAsset | null>(null);
  const [selectedCrewChoice, setSelectedCrewChoice] = useState<string>(CREW_OPTIONS[0].id);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3600);
  };

  const zoneById = useMemo(
    () => Object.fromEntries(zones.map((z) => [z.id, z])),
    [zones]
  );

  const inventoryMetrics = useMemo(
    () => state.inventory.map(computeInventoryMetrics),
    [state.inventory]
  );

  const lowStockCount = useMemo(
    () => inventoryMetrics.filter((m) => m.status === 'LOW STOCK').length,
    [inventoryMetrics]
  );

  const visibleInventory = useMemo(
    () =>
      inventoryMetrics.filter((m) =>
        stockFilter === 'low' ? m.status === 'LOW STOCK' : true
      ),
    [inventoryMetrics, stockFilter]
  );

  const activeDispatchCount = useMemo(
    () => state.supplyDispatches.filter((d) => d.status === 'assigned').length,
    [state.supplyDispatches]
  );

  const modalItemMetrics = useMemo(
    () => inventoryMetrics.find((m) => m.item.id === dispatchModalItemId) ?? null,
    [inventoryMetrics, dispatchModalItemId]
  );

  const parsedDispatchQty = Number(dispatchQtyInput);
  const remainingAfterAllocation = modalItemMetrics
    ? Math.max(
        0,
        modalItemMetrics.availableQuantity -
          (Number.isFinite(parsedDispatchQty) && parsedDispatchQty > 0
            ? Math.floor(parsedDispatchQty)
            : 0)
      )
    : 0;

  const shelterDestinations = useMemo(
    () => SUPPLY_DISPATCH_DESTINATIONS.filter((d) => d.type === 'shelter'),
    []
  );
  const zoneDestinations = useMemo(
    () => SUPPLY_DISPATCH_DESTINATIONS.filter((d) => d.type === 'zone'),
    []
  );

  const visibleUnits = useMemo(
    () =>
      state.units.filter((u) => {
        if (unitCategoryFilter !== 'all' && u.category !== unitCategoryFilter) return false;
        if (unitStatusFilter !== 'all' && u.status !== unitStatusFilter) return false;
        if (unitZoneFilter !== 'all' && u.assignedZoneId !== unitZoneFilter) return false;
        return true;
      }),
    [state.units, unitCategoryFilter, unitStatusFilter, unitZoneFilter]
  );

  const groupedUnits = useMemo(() => {
    const groups: Record<UnitCategory, ResponseUnit[]> = {
      pwd: [],
      sar: [],
      medical: [],
    };
    for (const unit of visibleUnits) {
      groups[unit.category].push(unit);
    }
    return groups;
  }, [visibleUnits]);

  const visibleUtilities = useMemo(
    () =>
      state.utilities.filter((u) => {
        if (utilityFilter === 'all') return true;
        if (utilityFilter === 'issues') return u.status !== 'operational';
        return u.status === utilityFilter;
      }),
    [state.utilities, utilityFilter]
  );

  const resourceLogs = useMemo(() => activityLog.slice(0, 14), [activityLog]);

  // Supply dispatch modal handlers
  const openSupplyDispatchModal = (item: SupplyInventoryItem) => {
    const metrics = computeInventoryMetrics(item);
    const suggested = Math.min(
      DEFAULT_DISPATCH_QTY[item.category],
      metrics.availableQuantity
    );
    setDispatchModalItemId(item.id);
    setDispatchDestinationId(SUPPLY_DISPATCH_DESTINATIONS[0].id);
    setDispatchQtyInput(String(Math.max(0, suggested)));
    setDispatchError(null);
  };

  const confirmSupplyDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalItemMetrics) return;

    const { item, availableQuantity } = modalItemMetrics;
    if (availableQuantity <= 0) {
      setDispatchError('No available stock left to dispatch for this item.');
      return;
    }

    const numeric = Number(dispatchQtyInput);
    if (!Number.isFinite(numeric) || numeric <= 0 || !Number.isInteger(numeric)) {
      setDispatchError('Enter a valid positive whole-number quantity.');
      return;
    }
    if (numeric > availableQuantity) {
      setDispatchError(
        `Quantity exceeds available stock (${availableQuantity.toLocaleString()} ${item.unit}).`
      );
      return;
    }

    const dest = SUPPLY_DISPATCH_DESTINATIONS.find((d) => d.id === dispatchDestinationId);
    onCreateSupplyDispatch(item, dispatchDestinationId, numeric);
    showToast(
      `${item.name} (${numeric.toLocaleString()} ${UNIT_SHORT[item.unit] ?? item.unit}) assigned to ${dest?.name ?? dispatchDestinationId}. Mark delivered upon arrival.`
    );
    setDispatchModalItemId(null);
  };

  // Fleet & Utility modal handlers
  const openDispatchModal = (unit: ResponseUnit) => {
    const matchingOption =
      DISPATCH_INCIDENT_OPTIONS.find((opt) => opt.category === unit.category) ??
      DISPATCH_INCIDENT_OPTIONS[0];
    setDispatchModalUnit(unit);
    setDispatchIncident(matchingOption.label);
    setDispatchZoneId(matchingOption.defaultZoneId);
    setDispatchEta(unit.category === 'medical' ? 16 : unit.category === 'pwd' ? 24 : 18);
  };

  const confirmDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchModalUnit) return;
    onDispatchUnit(dispatchModalUnit, dispatchZoneId, dispatchIncident, dispatchEta);
    const zName = zoneById[dispatchZoneId]?.name ?? dispatchZoneId;
    showToast(`${dispatchModalUnit.name} dispatched (DEMO/SIM) to ${zName}.`);
    setDispatchModalUnit(null);
  };

  const confirmRecall = () => {
    if (!recallModalUnit) return;
    onRecallUnit(recallModalUnit);
    showToast(`${recallModalUnit.name} recalled to base (DEMO/SIM).`);
    setRecallModalUnit(null);
  };

  const openUtilityModal = (asset: UtilityAsset) => {
    setUtilityModalAsset(asset);
    setSelectedCrewChoice(
      asset.type === 'comms'
        ? 'ext-telecom'
        : asset.type === 'power'
          ? 'ext-grid'
          : 'ext-jal'
    );
  };

  const confirmUtilityCrew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utilityModalAsset) return;
    const extCrew = CREW_OPTIONS.find((c) => c.id === selectedCrewChoice);
    const unitCrew = state.units.find((u) => u.id === selectedCrewChoice);
    const label =
      extCrew?.label ?? (unitCrew ? `${unitCrew.name} (${unitCrew.code})` : 'Utility Crew');
    onAssignUtilityCrew(utilityModalAsset, label, unitCrew ? unitCrew.id : null);
    showToast(
      `Crew flagged for ${utilityModalAsset.name} (DEMO/SIM). Utility status unchanged until verified.`
    );
    setUtilityModalAsset(null);
  };

  const resetUnitFilters = () => {
    setUnitCategoryFilter('all');
    setUnitStatusFilter('all');
    setUnitZoneFilter('all');
  };

  return (
    <div className="space-y-8">
      {/* MAIN SECTION: ESSENTIAL RELIEF & WATER STOCK */}
      <section aria-label="Essential relief and water stock" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
              Essential Relief &amp; Water Stock
            </h2>
            <p className="text-[13.5px] text-[#82958A] mt-0.5 sm:whitespace-nowrap">
              Shelters &amp; zones reserve stock ·{' '}
              <span className="text-[#8bd1a0]">Available</span> →{' '}
              <span className="text-[#e6c976]">Assigned</span> →{' '}
              <span className="text-[#8bc1ec]">Delivered</span>.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStockFilter('all')}
              className={`px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-[0.06em] border cursor-pointer transition-colors whitespace-nowrap ${
                stockFilter === 'all'
                  ? 'bg-[#102820] border-[#B7E47A]/55 text-[#B7E47A]'
                  : 'bg-[#0b1f19] border-[rgba(164,185,154,0.2)] text-[#82958A] hover:text-[#E8EEE8]'
              }`}
            >
              All Items (4)
            </button>
            <button
              type="button"
              onClick={() => setStockFilter('low')}
              className={`px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-[0.06em] border cursor-pointer transition-colors whitespace-nowrap ${
                stockFilter === 'low'
                  ? 'bg-[#102820] border-[#D1B159]/55 text-[#e6c976]'
                  : 'bg-[#0b1f19] border-[rgba(164,185,154,0.2)] text-[#82958A] hover:text-[#E8EEE8]'
              }`}
            >
              Low Stock Only ({lowStockCount})
            </button>
          </div>
        </div>

        {/* Four Primary Inventory Cards */}
        {visibleInventory.length === 0 ? (
          <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-8 text-center space-y-3">
            <p className="text-[14px] text-[#A4B99A]">
              All four essential relief reserves are currently above minimum thresholds.
            </p>
            <button
              type="button"
              onClick={() => setStockFilter('all')}
              className="px-3.5 py-1.5 rounded-md bg-[#102820] border border-[#B7E47A]/45 text-[12.5px] font-medium text-[#B7E47A] hover:bg-[#17362b] cursor-pointer"
            >
              Show All Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {visibleInventory.map(
              ({ item, availableQuantity, status, levelPct, estimatedDaysLeft }) => {
                const st = STOCK_STATUS_META[status];
                const Icon = getResourceIcon(item.category);
                const dispatchLabel = DISPATCH_BUTTON_LABEL[item.category];

                return (
                  <article
                    key={item.id}
                    className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.22)] p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-4.5 h-4.5 text-[#B7E47A] shrink-0" />
                        <h3 className="font-display text-[15.5px] font-semibold text-[#E8EEE8] leading-snug">
                          {item.name}
                        </h3>
                      </div>
                      <span
                        className="font-mono text-[10px] font-medium px-2 py-0.5 rounded border whitespace-nowrap shrink-0"
                        style={{
                          color: st.color,
                          backgroundColor: st.bg,
                          borderColor: st.border,
                        }}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[23px] font-semibold text-[#E8EEE8] tabular-nums">
                          {availableQuantity.toLocaleString()}{' '}
                          <span className="text-[12.5px] font-normal text-[#82958A]">
                            {item.unit}
                          </span>
                        </span>
                        <span className="font-mono text-[11.5px] text-[#A4B99A] tabular-nums">
                          ~{estimatedDaysLeft}d left
                        </span>
                      </div>

                      <div className="h-2.5 rounded-full bg-[#071713] border border-[rgba(164,185,154,0.14)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${levelPct}%`, backgroundColor: st.bar }}
                        />
                      </div>

                      <div className="flex items-center justify-between font-mono text-[11px] text-[#82958A] tabular-nums">
                        <span>
                          Reserved: {item.reservedQuantity.toLocaleString()} · Total:{' '}
                          {item.totalQuantity.toLocaleString()}
                        </span>
                        <span>Min: {item.thresholdQuantity.toLocaleString()}</span>
                      </div>
                      <p className="font-mono text-[10.5px] text-[#82958A]">
                        Consumption rate: {item.dailyBurnRate.toLocaleString()} {UNIT_SHORT[item.unit] ?? item.unit}/day
                      </p>
                    </div>

                    <div className="mt-auto pt-3 border-t border-[rgba(164,185,154,0.12)] flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => openSupplyDispatchModal(item)}
                        disabled={availableQuantity <= 0}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[12.5px] font-semibold hover:bg-[#c8ef93] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span>{dispatchLabel}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onRestockInventory(
                            item.id,
                            item.name,
                            item.restockStep,
                            item.unit
                          );
                          showToast(
                            `Restocked +${item.restockStep.toLocaleString()} ${UNIT_SHORT[item.unit] ?? item.unit} of ${item.name} (DEMO/SIM).`
                          );
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/75 font-mono text-[11px] text-[#A4B99A] hover:text-[#B7E47A] hover:border-[#B7E47A]/55 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Restock +{item.restockStep.toLocaleString()}{' '}
                          {UNIT_SHORT[item.unit] ?? item.unit}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}

        {/* Active & Recent Dispatches Queue */}
        <div
          aria-label="Active and recent supply dispatches"
          className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#B7E47A]" />
              <h3 className="font-display text-[15px] font-semibold text-[#E8EEE8]">
                Active &amp; Recent Supply Dispatches
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#A4B99A] tabular-nums">
              {activeDispatchCount} In Transit · {state.supplyDispatches.length - activeDispatchCount} Delivered
            </span>
          </div>

          {state.supplyDispatches.length === 0 ? (
            <div className="px-5 py-5 text-[13px] text-[#82958A]">
              No supply dispatches created yet. Use any <strong className="text-[#E8EEE8] font-medium">Dispatch</strong> button above to allocate stock to a shelter or hazard zone.
            </div>
          ) : (
            <div className="divide-y divide-[rgba(164,185,154,0.12)]">
              {state.supplyDispatches.map((record) => {
                const Icon = getResourceIcon(record.category);
                const isAssigned = record.status === 'assigned';
                const unitShort = UNIT_SHORT[record.unit] ?? record.unit;

                return (
                  <div
                    key={record.id}
                    className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#081914] border border-[rgba(164,185,154,0.2)] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#B7E47A]" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[14.5px] font-semibold text-[#E8EEE8]">
                            {record.resourceName}
                          </span>
                          <span className="font-mono text-[12px] text-[#B7E47A] tabular-nums">
                            {record.quantity.toLocaleString()} {unitShort}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#82958A]" />
                          <span className="text-[13.5px] text-[#E8EEE8]">
                            {record.destinationName}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#82958A] tabular-nums">
                          Dispatched {record.dispatchedAt}
                          {record.deliveredAt ? ` · Delivered ${record.deliveredAt}` : ' · Pending delivery confirmation'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className="font-mono text-[10.5px] font-medium px-2.5 py-0.5 rounded border whitespace-nowrap"
                        style={
                          isAssigned
                            ? {
                                color: '#e6c976',
                                backgroundColor: 'rgba(209, 177, 89, 0.14)',
                                borderColor: 'rgba(209, 177, 89, 0.45)',
                              }
                            : {
                                color: '#8bd1a0',
                                backgroundColor: 'rgba(86, 158, 107, 0.14)',
                                borderColor: 'rgba(86, 158, 107, 0.45)',
                              }
                        }
                      >
                        {isAssigned ? 'ASSIGNED / IN TRANSIT' : 'DELIVERED'}
                      </span>

                      {isAssigned && (
                        <button
                          type="button"
                          onClick={() => {
                            onCompleteSupplyDelivery(record);
                            showToast(
                              `Delivered ${record.quantity.toLocaleString()} ${unitShort} of ${record.resourceName} to ${record.destinationName}.`
                            );
                          }}
                          className="px-3 py-1.5 rounded-md bg-[#569E6B]/20 border border-[#569E6B]/55 text-[12px] font-medium text-[#8bd1a0] hover:bg-[#569E6B]/30 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Destination Supply Allocations (Synced with Tab 2) */}
        <div
          aria-label="Shelter and zone supply allocations"
          className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#B7E47A]" />
              <h3 className="font-display text-[15px] font-semibold text-[#E8EEE8]">
                Destination Supply Levels (Synced with Tab 2)
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#82958A]">
              Low threshold: &lt; 2.0 days left
            </span>
          </div>

          <div className="p-5 space-y-5">
            {/* Shelters 2x2 Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {SHELTER_DEFINITIONS.map((shelter) => {
                const dest = state.destinationSupplies[shelter.id];
                if (!dest) return null;

                const metrics: {
                  key: InventoryCategory;
                  label: string;
                  data: typeof dest.water;
                }[] = [
                  { key: 'water', label: 'Water', data: dest.water },
                  { key: 'food', label: 'Food', data: dest.food },
                  { key: 'first_aid', label: 'First-Aid', data: dest.first_aid },
                  { key: 'fuel', label: 'Gen Fuel', data: dest.fuel },
                ];

                return (
                  <div
                    key={shelter.id}
                    className="rounded-lg bg-[#081914] border border-[rgba(164,185,154,0.16)] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-[15px] font-semibold text-[#E8EEE8]">
                          {shelter.name}
                        </h4>
                        <p className="text-[12px] text-[#82958A]">{shelter.location}</p>
                      </div>
                      <span className="font-mono text-[10.5px] text-[#82958A] tabular-nums shrink-0">
                        {dest.lastUpdated}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {metrics.map(({ key, label, data }) => {
                        const days = computeSupplyDaysLeft(data);
                        const low = isSupplyMetricLow(data);
                        const unitShort = UNIT_SHORT[data.unit] ?? data.unit;
                        return (
                          <div
                            key={key}
                            className={`rounded-md border px-2.5 py-2 space-y-0.5 ${
                              low
                                ? 'border-[#D1B159]/45 bg-[#D1B159]/10'
                                : 'border-[rgba(164,185,154,0.14)] bg-[#071713]/75'
                            }`}
                          >
                            <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[#82958A]">
                              {label}
                            </span>
                            <span className="block font-mono text-[12.5px] font-medium text-[#E8EEE8] tabular-nums">
                              {data.current.toLocaleString()} {unitShort}
                            </span>
                            <span
                              className={`block font-mono text-[10px] tabular-nums ${
                                low ? 'text-[#e6c976]' : 'text-[#8bd1a0]'
                              }`}
                            >
                              {days.toFixed(1)}d left{low ? ' · LOW' : ''}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hazard Zone Field Depots */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {zoneDestinations.map((zoneDest) => {
                const dest = state.destinationSupplies[zoneDest.id];
                if (!dest) return null;
                return (
                  <div
                    key={zoneDest.id}
                    className="rounded-lg bg-[#081914]/75 border border-[rgba(164,185,154,0.14)] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectHazardZone(zoneDest.id)}
                        className="font-display text-[13.5px] font-semibold text-[#B7E47A] hover:underline text-left cursor-pointer"
                      >
                        {zoneDest.name}
                      </button>
                      <span className="font-mono text-[10px] text-[#82958A] tabular-nums">
                        {dest.lastUpdated}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-[#A4B99A] tabular-nums">
                      <span>Water: {dest.water.current.toLocaleString()} L</span>
                      <span>Food: {dest.food.current.toLocaleString()} pkt</span>
                      <span>Aid: {dest.first_aid.current.toLocaleString()} kits</span>
                      <span>Fuel: {dest.fuel.current.toLocaleString()} L</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FLEET & RESPONSE UNIT DISPATCH */}
      <section aria-label="Fleet and response unit dispatch" className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
              Fleet &amp; Response Unit Dispatch
            </h2>
            <p className="text-[13.5px] text-[#82958A] mt-0.5">
              Track and simulate dispatch lifecycles (<span className="text-[#8bd1a0]">Available</span> →{' '}
              <span className="text-[#e6c976]">En Route</span> →{' '}
              <span className="text-[#8bc1ec]">On Site</span> →{' '}
              <span className="text-[#8bd1a0]">Available</span>). No external messages are sent.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="unit-category-filter">
              Filter by unit category
            </label>
            <select
              id="unit-category-filter"
              value={unitCategoryFilter}
              onChange={(e) => setUnitCategoryFilter(e.target.value as 'all' | UnitCategory)}
              className="rounded-md bg-[#0b1f19] border border-[rgba(164,185,154,0.24)] px-3 py-1.5 text-[12.5px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="pwd">Heavy Clearing (PWD)</option>
              <option value="sar">Search &amp; Rescue</option>
              <option value="medical">Medical (Ambulances)</option>
            </select>

            <label className="sr-only" htmlFor="unit-status-filter">
              Filter by unit status
            </label>
            <select
              id="unit-status-filter"
              value={unitStatusFilter}
              onChange={(e) => setUnitStatusFilter(e.target.value as 'all' | UnitStatus)}
              className="rounded-md bg-[#0b1f19] border border-[rgba(164,185,154,0.24)] px-3 py-1.5 text-[12.5px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="en_route">En Route</option>
              <option value="on_site">On Site</option>
            </select>

            <label className="sr-only" htmlFor="unit-zone-filter">
              Filter by target zone
            </label>
            <select
              id="unit-zone-filter"
              value={unitZoneFilter}
              onChange={(e) => setUnitZoneFilter(e.target.value)}
              className="rounded-md bg-[#0b1f19] border border-[rgba(164,185,154,0.24)] px-3 py-1.5 text-[12.5px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
            >
              <option value="all">All Zones</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.code} · {z.name}
                </option>
              ))}
            </select>

            {(unitCategoryFilter !== 'all' ||
              unitStatusFilter !== 'all' ||
              unitZoneFilter !== 'all') && (
              <button
                type="button"
                onClick={resetUnitFilters}
                className="px-2.5 py-1.5 rounded-md border border-[rgba(164,185,154,0.22)] font-mono text-[11px] uppercase text-[#B7E47A] hover:border-[#B7E47A]/55 cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {visibleUnits.length === 0 ? (
          <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-8 text-center space-y-3">
            <p className="text-[14px] text-[#A4B99A]">
              No response units match the active filter combination.
            </p>
            <button
              type="button"
              onClick={resetUnitFilters}
              className="px-3.5 py-1.5 rounded-md bg-[#102820] border border-[#B7E47A]/45 text-[12.5px] font-medium text-[#B7E47A] hover:bg-[#17362b] cursor-pointer"
            >
              Show All Units
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
            {(['pwd', 'sar', 'medical'] as UnitCategory[]).map((cat) => {
              const catUnits = groupedUnits[cat];
              if (catUnits.length === 0) return null;
              const meta = UNIT_CATEGORY_META[cat];
              const CatIcon = cat === 'pwd' ? Wrench : cat === 'sar' ? Users : Ambulance;

              return (
                <div
                  key={cat}
                  className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
                >
                  <div className="px-4.5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CatIcon className="w-4 h-4 text-[#B7E47A] shrink-0" />
                      <h3 className="font-display text-[14.5px] font-semibold text-[#E8EEE8] truncate">
                        {meta.label}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-[#82958A] shrink-0 tabular-nums">
                      {catUnits.length} {catUnits.length === 1 ? 'unit' : 'units'}
                    </span>
                  </div>

                  <div className="divide-y divide-[rgba(164,185,154,0.12)]">
                    {catUnits.map((unit) => {
                      const sMeta = UNIT_STATUS_META[unit.status];
                      const zone = unit.assignedZoneId ? zoneById[unit.assignedZoneId] : null;

                      return (
                        <article key={unit.id} className="p-4.5 space-y-3">
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-[11px] text-[#A4B99A]">
                                  {unit.code}
                                </span>
                                <h4 className="font-display text-[15px] font-semibold text-[#E8EEE8]">
                                  {unit.name}
                                </h4>
                              </div>
                              <p className="text-[12.5px] text-[#82958A]">{unit.equipmentType}</p>
                            </div>

                            <span
                              className="font-mono text-[10.5px] font-medium px-2 py-0.5 rounded border whitespace-nowrap shrink-0"
                              style={{
                                color: sMeta.color,
                                backgroundColor: sMeta.bg,
                                borderColor: sMeta.border,
                              }}
                            >
                              {sMeta.label}
                            </span>
                          </div>

                          <div className="text-[12.5px] text-[#A4B99A] space-y-1">
                            {unit.status === 'available' ? (
                              <p className="flex items-center gap-1.5 text-[#82958A]">
                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                <span>{unit.baseLocation}</span>
                              </p>
                            ) : (
                              <>
                                <p className="text-[#E8EEE8] font-medium">
                                  {unit.assignedAssignment}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#82958A]">
                                  {zone && (
                                    <button
                                      type="button"
                                      onClick={() => onInspectHazardZone(zone.id)}
                                      className="text-[#B7E47A] hover:underline cursor-pointer"
                                    >
                                      {zone.code} · {zone.name}
                                    </button>
                                  )}
                                  {unit.status === 'en_route' && unit.etaMinutes !== null && (
                                    <span className="text-[#e6c976] tabular-nums">
                                      Est. ETA: {unit.etaMinutes} min (simulated)
                                    </span>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {unit.status === 'available' && (
                              <button
                                type="button"
                                onClick={() => openDispatchModal(unit)}
                                className="px-3 py-1.5 rounded-md bg-[#B7E47A] text-[#071713] text-[12px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
                              >
                                Dispatch Unit
                              </button>
                            )}

                            {unit.status === 'en_route' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onMarkUnitOnSite(unit);
                                    showToast(`${unit.name} marked ON SITE (DEMO/SIM).`);
                                  }}
                                  className="px-3 py-1.5 rounded-md border border-[#6ea8d9]/50 bg-[#6ea8d9]/14 text-[#8bc1ec] text-[12px] font-medium hover:bg-[#6ea8d9]/22 transition-colors cursor-pointer"
                                >
                                  Mark On Site
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRecallModalUnit(unit)}
                                  className="px-3 py-1.5 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/70 text-[#A4B99A] text-[12px] font-medium hover:text-[#E8EEE8] hover:border-[#A4B99A]/55 transition-colors cursor-pointer"
                                >
                                  Recall
                                </button>
                              </>
                            )}

                            {unit.status === 'on_site' && (
                              <button
                                type="button"
                                onClick={() => setRecallModalUnit(unit)}
                                className="px-3 py-1.5 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/70 text-[#A4B99A] text-[12px] font-medium hover:text-[#E8EEE8] hover:border-[#A4B99A]/55 transition-colors cursor-pointer"
                              >
                                Recall to Base
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* UTILITY & COMMS STATUS BOARD */}
      <section aria-label="Utility and communications status board" className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
              Utility &amp; Comms Status Board
            </h2>
            <p className="text-[13.5px] text-[#82958A] mt-0.5">
              Flagging a crew does <span className="text-[#E8EEE8]">not</span> automatically restore service. Update utility status separately once simulated verification completes.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
            {(
              [
                { id: 'all', label: 'All Assets' },
                { id: 'issues', label: 'Disrupted / At Risk' },
                { id: 'offline', label: 'Offline' },
                { id: 'degraded', label: 'Degraded' },
                { id: 'operational', label: 'Operational' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setUtilityFilter(opt.id)}
                className={`px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-[0.06em] border transition-colors cursor-pointer whitespace-nowrap ${
                  utilityFilter === opt.id
                    ? 'bg-[#102820] border-[#B7E47A]/55 text-[#B7E47A]'
                    : 'bg-[#0b1f19] border-[rgba(164,185,154,0.2)] text-[#82958A] hover:text-[#E8EEE8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleUtilities.map((asset, idx) => {
            const uMeta = UTILITY_STATUS_META[asset.status];
            const zone = zoneById[asset.zoneId];
            const TypeIcon =
              asset.type === 'power' ? Zap : asset.type === 'water' ? Droplets : Radio;
            const spanFullRow =
              visibleUtilities.length % 2 === 1 && idx === visibleUtilities.length - 1;

            return (
              <article
                key={asset.id}
                className={`rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-5 flex flex-col gap-4 ${
                  spanFullRow ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#081914] border border-[rgba(164,185,154,0.2)] flex items-center justify-center shrink-0 mt-0.5">
                      <TypeIcon className="w-4.5 h-4.5 text-[#B7E47A]" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-display text-[16px] font-semibold text-[#E8EEE8]">
                        {asset.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-[#82958A]">
                        <span>{UTILITY_TYPE_LABEL[asset.type]}</span>
                        <span aria-hidden="true">·</span>
                        {zone && (
                          <button
                            type="button"
                            onClick={() => onInspectHazardZone(zone.id)}
                            className="inline-flex items-center gap-1 text-[#B7E47A] hover:underline cursor-pointer"
                          >
                            <span>
                              {zone.code} · {zone.name}
                            </span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className="font-mono text-[10.5px] font-medium px-2.5 py-0.5 rounded border whitespace-nowrap shrink-0"
                    style={{
                      color: uMeta.color,
                      backgroundColor: uMeta.bg,
                      borderColor: uMeta.border,
                    }}
                  >
                    {uMeta.label}
                  </span>
                </div>

                <div className="space-y-2 text-[13px]">
                  <p className="font-mono text-[11.5px] font-medium" style={{ color: uMeta.color }}>
                    {asset.statusHeadline}
                  </p>
                  <p className="text-[#A4B99A]">
                    <span className="text-[#82958A]">Cause:</span> {asset.cause}
                  </p>
                  <p className="text-[#A4B99A]">
                    <span className="text-[#82958A]">Affected Services:</span>{' '}
                    {asset.affectedServices}
                  </p>
                  <p className="text-[#E8EEE8]">
                    <span className="text-[#82958A]">Recommended Action:</span>{' '}
                    {asset.recommendedResponse}
                  </p>
                </div>

                {asset.operationalWarning && asset.status !== 'operational' && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#B85A52]/55 bg-[#B85A52]/14 px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] font-medium text-[#f5cac5]"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#f0a69f] shrink-0 mt-0.5" />
                    <span>{asset.operationalWarning}</span>
                  </div>
                )}

                {asset.assignedCrewName && (
                  <div className="rounded-lg border border-[#6ea8d9]/35 bg-[#6ea8d9]/10 px-3 py-2 text-[12px] text-[#c7e0f4] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Crew Assigned:{' '}
                      <strong className="font-medium text-[#E8EEE8]">
                        {asset.assignedCrewName}
                      </strong>
                    </span>
                    <span className="font-mono text-[10.5px] text-[#8bc1ec]">
                      {asset.crewAssignedAt} · Pending field restore
                    </span>
                  </div>
                )}

                <div className="mt-auto pt-3 border-t border-[rgba(164,185,154,0.12)] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openUtilityModal(asset)}
                      className="px-3 py-1.5 rounded-md bg-[#102820] border border-[#B7E47A]/45 text-[12px] font-medium text-[#B7E47A] hover:bg-[#17362b] transition-colors cursor-pointer"
                    >
                      {asset.assignedCrewName ? 'Reassign Utility Crew' : 'Flag for Utility Crew'}
                    </button>

                    <label className="sr-only" htmlFor={`util-status-${asset.id}`}>
                      Simulate status update for {asset.name}
                    </label>
                    <select
                      id={`util-status-${asset.id}`}
                      value={asset.status}
                      onChange={(e) => {
                        const next = e.target.value as UtilityStatus;
                        onUpdateUtilityStatus(asset, next);
                        showToast(
                          `${asset.name} simulated status updated to ${UTILITY_STATUS_META[next].label}.`
                        );
                      }}
                      className="rounded-md bg-[#071713] border border-[rgba(164,185,154,0.25)] px-2.5 py-1.5 font-mono text-[11px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
                    >
                      <option value="operational">Set: Operational</option>
                      <option value="at_risk">Set: At Risk</option>
                      <option value="warning">Set: Warning</option>
                      <option value="degraded">Set: Degraded</option>
                      <option value="offline">Set: Offline</option>
                    </select>
                  </div>

                  <span className="font-mono text-[10.5px] text-[#82958A] tabular-nums">
                    Updated {asset.statusUpdatedAt}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {visibleUtilities.length === 0 && (
          <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-7 text-center text-[13.5px] text-[#A4B99A]">
            No utility assets match this status filter.
          </div>
        )}
      </section>

      {/* Shared Activity Log */}
      <section
        aria-label="Resources and dispatch activity log"
        className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#A4B99A]" />
            <h2 className="font-display text-[15px] font-semibold tracking-[0.06em] uppercase text-[#E8EEE8]">
              Shared Operational Activity Log
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#B7E47A] uppercase">
            {mode === 'live' ? 'Live Context' : 'DEMO / SIM Log'}
          </span>
        </div>

        <div className="divide-y divide-[rgba(164,185,154,0.1)] max-h-[340px] overflow-y-auto">
          {resourceLogs.map((entry) => (
            <div
              key={entry.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[13.5px] font-medium text-[#E8EEE8] leading-snug">
                  {entry.action}
                </p>
                <p className="text-[12px] text-[#82958A]">
                  {entry.zoneName} · {entry.actorRole}
                  {entry.note ? ` — ${entry.note}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                <span className="px-2 py-0.5 rounded border border-[rgba(183,228,122,0.3)] text-[#B7E47A] uppercase">
                  {entry.status} · {entry.mode === 'simulation' ? 'DEMO/SIM' : 'Live'}
                </span>
                <span className="text-[#82958A] tabular-nums">{entry.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REUSABLE SUPPLY DISPATCH MODAL (ALL 4 INVENTORY ITEMS) */}
      {modalItemMetrics && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="supply-dispatch-modal-title"
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            noValidate
            onSubmit={confirmSupplyDispatch}
            className="w-full max-w-md rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.3)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#B7E47A]">
                  Relief Supply Allocation
                </p>
                <h3
                  id="supply-dispatch-modal-title"
                  className="font-display text-[17px] font-semibold text-[#E8EEE8]"
                >
                  {DISPATCH_BUTTON_LABEL[modalItemMetrics.item.category]}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close supply dispatch dialog"
                onClick={() => setDispatchModalItemId(null)}
                className="p-1.5 rounded text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Selected Resource Summary */}
              <div className="rounded-lg bg-[#081914] border border-[rgba(164,185,154,0.2)] p-3.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="font-display text-[15px] font-semibold text-[#E8EEE8]">
                    {modalItemMetrics.item.name}
                  </p>
                  <p className="font-mono text-[11.5px] text-[#A4B99A] tabular-nums">
                    Available: {modalItemMetrics.availableQuantity.toLocaleString()}{' '}
                    {modalItemMetrics.item.unit}
                  </p>
                </div>
                <span
                  className="font-mono text-[10px] font-medium px-2 py-0.5 rounded border whitespace-nowrap shrink-0"
                  style={{
                    color: STOCK_STATUS_META[modalItemMetrics.status].color,
                    backgroundColor: STOCK_STATUS_META[modalItemMetrics.status].bg,
                    borderColor: STOCK_STATUS_META[modalItemMetrics.status].border,
                  }}
                >
                  {modalItemMetrics.status}
                </span>
              </div>

              {/* Destination */}
              <div className="space-y-1.5">
                <label
                  htmlFor="supply-dispatch-destination"
                  className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                >
                  Destination
                </label>
                <select
                  id="supply-dispatch-destination"
                  value={dispatchDestinationId}
                  onChange={(e) => setDispatchDestinationId(e.target.value)}
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] text-[#E8EEE8]"
                >
                  <optgroup label="Evacuation Shelters">
                    {shelterDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Hazard Zones">
                    {zoneDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Quantity */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="supply-dispatch-quantity"
                    className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                  >
                    Quantity ({modalItemMetrics.item.unit})
                  </label>
                  <span className="font-mono text-[10.5px] text-[#82958A] tabular-nums">
                    Max: {modalItemMetrics.availableQuantity.toLocaleString()}{' '}
                    {modalItemMetrics.item.unit}
                  </span>
                </div>
                <input
                  id="supply-dispatch-quantity"
                  type="number"
                  min={1}
                  max={modalItemMetrics.availableQuantity}
                  step={1}
                  value={dispatchQtyInput}
                  onChange={(e) => {
                    setDispatchQtyInput(e.target.value);
                    setDispatchError(null);
                  }}
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] font-mono text-[#E8EEE8] tabular-nums"
                />
              </div>

              {dispatchError && (
                <p role="alert" className="text-[12.5px] text-[#f0a69f]">
                  {dispatchError}
                </p>
              )}

              {/* Live Dispatch Confirmation Preview */}
              <div className="rounded-lg border border-[rgba(164,185,154,0.2)] bg-[#071713]/75 p-3.5 space-y-1.5 text-[12.5px]">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#B7E47A]">
                  Dispatch Confirmation
                </p>
                <div className="flex justify-between gap-2">
                  <span className="text-[#82958A]">Resource:</span>
                  <span className="text-[#E8EEE8] font-medium text-right">
                    {modalItemMetrics.item.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#82958A]">Destination:</span>
                  <span className="text-[#E8EEE8] text-right">
                    {SUPPLY_DISPATCH_DESTINATIONS.find((d) => d.id === dispatchDestinationId)
                      ?.name ?? dispatchDestinationId}
                  </span>
                </div>
                <div className="flex justify-between gap-2 font-mono tabular-nums">
                  <span className="text-[#82958A] font-sans">Quantity:</span>
                  <span className="text-[#B7E47A]">
                    {(Number.isFinite(parsedDispatchQty) && parsedDispatchQty > 0
                      ? Math.floor(parsedDispatchQty)
                      : 0
                    ).toLocaleString()}{' '}
                    {modalItemMetrics.item.unit}
                  </span>
                </div>
                <div className="flex justify-between gap-2 font-mono tabular-nums pt-1 border-t border-[rgba(164,185,154,0.12)]">
                  <span className="text-[#82958A] font-sans">Remaining Available:</span>
                  <span className="text-[#E8EEE8]">
                    {remainingAfterAllocation.toLocaleString()} {modalItemMetrics.item.unit}
                  </span>
                </div>
              </div>

              <p className="rounded-lg border border-[#D1B159]/35 bg-[#D1B159]/10 px-3 py-2 text-[11.5px] text-[#e6c976]">
                DEMO / SIM: Stock moves to <strong>Assigned / In Transit</strong> immediately. Destination stock increases only after clicking <strong>Mark Delivered</strong>.
              </p>
            </div>

            <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.16)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDispatchModalItemId(null)}
                className="px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.26)] text-[13px] text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] cursor-pointer"
              >
                Confirm Dispatch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: DISPATCH FLEET UNIT */}
      {dispatchModalUnit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dispatch-modal-title"
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={confirmDispatch}
            className="w-full max-w-md rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.3)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#B7E47A]">
                  Simulated Dispatch Order
                </p>
                <h3
                  id="dispatch-modal-title"
                  className="font-display text-[17px] font-semibold text-[#E8EEE8]"
                >
                  Dispatch {dispatchModalUnit.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close dispatch dialog"
                onClick={() => setDispatchModalUnit(null)}
                className="p-1.5 rounded text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="dispatch-incident"
                  className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                >
                  Assigned Incident / Task
                </label>
                <select
                  id="dispatch-incident"
                  value={dispatchIncident}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    setDispatchIncident(nextLabel);
                    const match = DISPATCH_INCIDENT_OPTIONS.find(
                      (o) => o.label === nextLabel
                    );
                    if (match) setDispatchZoneId(match.defaultZoneId);
                  }}
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] text-[#E8EEE8]"
                >
                  {DISPATCH_INCIDENT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="dispatch-zone"
                  className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                >
                  Target Hazard Zone
                </label>
                <select
                  id="dispatch-zone"
                  value={dispatchZoneId}
                  onChange={(e) => setDispatchZoneId(e.target.value)}
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] text-[#E8EEE8]"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.code} · {z.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="dispatch-eta"
                  className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                >
                  Simulated ETA (minutes)
                </label>
                <input
                  id="dispatch-eta"
                  type="number"
                  min={5}
                  max={180}
                  value={dispatchEta}
                  onChange={(e) =>
                    setDispatchEta(Math.max(5, Number(e.target.value) || 20))
                  }
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] font-mono text-[#E8EEE8] tabular-nums"
                />
              </div>

              <p className="rounded-lg border border-[#D1B159]/35 bg-[#D1B159]/10 px-3 py-2 text-[12px] text-[#e6c976]">
                DEMO MODE: This records a simulated dispatch inside EarthPulse memory only. No external radio or vehicle alert is transmitted.
              </p>
            </div>

            <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.16)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDispatchModalUnit(null)}
                className="px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.26)] text-[13px] text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] cursor-pointer"
              >
                Confirm Simulated Dispatch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: RECALL UNIT */}
      {recallModalUnit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recall-modal-title"
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.3)] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between">
              <h3
                id="recall-modal-title"
                className="font-display text-[17px] font-semibold text-[#E8EEE8]"
              >
                Recall {recallModalUnit.name}?
              </h3>
              <button
                type="button"
                aria-label="Close recall dialog"
                onClick={() => setRecallModalUnit(null)}
                className="p-1.5 rounded text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-[13.5px] text-[#A4B99A]">
              <p>
                This will clear the active assignment{' '}
                <span className="text-[#E8EEE8] font-medium">
                  &ldquo;{recallModalUnit.assignedAssignment}&rdquo;
                </span>{' '}
                and return <span className="text-[#E8EEE8]">{recallModalUnit.code}</span> to{' '}
                <span className="text-[#8bd1a0] font-mono">AVAILABLE</span> status at{' '}
                {recallModalUnit.baseLocation.replace('Stationed at ', '')}.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.16)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRecallModalUnit(null)}
                className="px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.26)] text-[13px] text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                Keep Deployed
              </button>
              <button
                type="button"
                onClick={confirmRecall}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm Recall</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: UTILITY CREW */}
      {utilityModalAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="utility-modal-title"
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={confirmUtilityCrew}
            className="w-full max-w-md rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.3)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#B7E47A]">
                  Utility Restoration Coordination
                </p>
                <h3
                  id="utility-modal-title"
                  className="font-display text-[17px] font-semibold text-[#E8EEE8]"
                >
                  Flag {utilityModalAsset.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close utility crew dialog"
                onClick={() => setUtilityModalAsset(null)}
                className="p-1.5 rounded text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="utility-crew-select"
                  className="block font-mono text-[11px] uppercase text-[#A4B99A]"
                >
                  Assign Field / Restoration Crew
                </label>
                <select
                  id="utility-crew-select"
                  value={selectedCrewChoice}
                  onChange={(e) => setSelectedCrewChoice(e.target.value)}
                  className="w-full rounded-md bg-[#071713] border border-[rgba(164,185,154,0.28)] px-3 py-2 text-[13.5px] text-[#E8EEE8]"
                >
                  <optgroup label="Specialist Utility Crews">
                    {CREW_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Available Response Units">
                    {state.units
                      .filter((u) => u.status === 'available')
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.code} · {u.name}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>
              <p className="rounded-lg border border-[#6ea8d9]/35 bg-[#6ea8d9]/10 px-3 py-2 text-[12px] text-[#c7e0f4]">
                Flagging a crew does <strong>not</strong> automatically restore this utility. Its status remains{' '}
                <span className="font-mono">
                  {UTILITY_STATUS_META[utilityModalAsset.status].label}
                </span>{' '}
                until updated separately.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.16)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setUtilityModalAsset(null)}
                className="px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.26)] text-[13px] text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] cursor-pointer"
              >
                Assign Crew (DEMO/SIM)
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[65] max-w-md rounded-lg bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[13px] text-[#E8EEE8] shadow-2xl flex items-start gap-2.5"
        >
          {toast.includes('unchanged') ? (
            <ShieldCheck className="w-4 h-4 text-[#8bc1ec] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
          )}
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
