import type {
  StockStatus,
  UnitCategory,
  UnitStatus,
  UtilityStatus,
  UtilityType,
} from '../../types/resourcesDispatch';

export const UNIT_STATUS_META: Record<
  UnitStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  available: {
    label: 'AVAILABLE',
    color: '#8bd1a0',
    bg: 'rgba(86, 158, 107, 0.14)',
    border: 'rgba(86, 158, 107, 0.45)',
  },
  en_route: {
    label: 'EN ROUTE',
    color: '#e6c976',
    bg: 'rgba(209, 177, 89, 0.14)',
    border: 'rgba(209, 177, 89, 0.45)',
  },
  on_site: {
    label: 'ON SITE',
    color: '#8bc1ec',
    bg: 'rgba(110, 168, 217, 0.14)',
    border: 'rgba(110, 168, 217, 0.45)',
  },
};

export const UNIT_CATEGORY_META: Record<
  UnitCategory,
  { label: string; shortLabel: string; agency: string }
> = {
  pwd: {
    label: 'Heavy Clearing — PWD',
    shortLabel: 'Heavy Clearing',
    agency: 'Public Works Dept',
  },
  sar: {
    label: 'Search & Rescue — SDRF / Police',
    shortLabel: 'Search & Rescue',
    agency: 'SDRF & Local Police',
  },
  medical: {
    label: 'Medical — Ambulances',
    shortLabel: 'Medical',
    agency: 'Health & Emergency EMS',
  },
};

export const UTILITY_STATUS_META: Record<
  UtilityStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  operational: {
    label: 'OPERATIONAL',
    color: '#8bd1a0',
    bg: 'rgba(86, 158, 107, 0.14)',
    border: 'rgba(86, 158, 107, 0.45)',
  },
  at_risk: {
    label: 'AT RISK',
    color: '#e6c976',
    bg: 'rgba(209, 177, 89, 0.14)',
    border: 'rgba(209, 177, 89, 0.45)',
  },
  warning: {
    label: 'WARNING',
    color: '#f0ab78',
    bg: 'rgba(212, 128, 70, 0.14)',
    border: 'rgba(212, 128, 70, 0.45)',
  },
  degraded: {
    label: 'DEGRADED',
    color: '#f0ab78',
    bg: 'rgba(212, 128, 70, 0.16)',
    border: 'rgba(212, 128, 70, 0.5)',
  },
  offline: {
    label: 'OFFLINE',
    color: '#f0a69f',
    bg: 'rgba(184, 90, 82, 0.18)',
    border: 'rgba(184, 90, 82, 0.55)',
  },
};

export const UTILITY_TYPE_LABEL: Record<UtilityType, string> = {
  power: 'Power Substation',
  water: 'Water Infrastructure',
  comms: 'Comms & Network',
};

export const STOCK_STATUS_META: Record<
  StockStatus,
  { label: string; color: string; bg: string; border: string; bar: string }
> = {
  SUFFICIENT: {
    label: 'SUFFICIENT',
    color: '#8bd1a0',
    bg: 'rgba(86, 158, 107, 0.14)',
    border: 'rgba(86, 158, 107, 0.42)',
    bar: '#569E6B',
  },
  'LOW STOCK': {
    label: 'LOW STOCK',
    color: '#e6c976',
    bg: 'rgba(209, 177, 89, 0.15)',
    border: 'rgba(209, 177, 89, 0.48)',
    bar: '#D1B159',
  },
};
