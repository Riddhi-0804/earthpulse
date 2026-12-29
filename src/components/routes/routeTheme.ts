import type {
  AccessibilityStatus,
  CorridorStatus,
  ReadinessLevel,
  ShelterCapacityStatus,
} from '../../types/routesShelters';

export const CORRIDOR_STATUS_META: Record<
  CorridorStatus,
  { label: string; color: string; bg: string; border: string; lineColor: string }
> = {
  blocked: {
    label: 'BLOCKED',
    color: '#e88b84',
    bg: 'rgba(184, 90, 82, 0.18)',
    border: 'rgba(184, 90, 82, 0.55)',
    lineColor: '#c95b52',
  },
  at_risk: {
    label: 'AT RISK',
    color: '#e6c976',
    bg: 'rgba(209, 177, 89, 0.16)',
    border: 'rgba(209, 177, 89, 0.5)',
    lineColor: '#D1B159',
  },
  restricted: {
    label: 'RESTRICTED',
    color: '#eb9d65',
    bg: 'rgba(212, 128, 70, 0.16)',
    border: 'rgba(212, 128, 70, 0.5)',
    lineColor: '#D48046',
  },
  open: {
    label: 'OPEN',
    color: '#8bd1a0',
    bg: 'rgba(86, 158, 107, 0.15)',
    border: 'rgba(86, 158, 107, 0.45)',
    lineColor: '#569E6B',
  },
};

export const ACCESSIBILITY_META: Record<
  AccessibilityStatus,
  { color: string; bg: string; border: string }
> = {
  Reachable: {
    color: '#8bd1a0',
    bg: 'rgba(86, 158, 107, 0.15)',
    border: 'rgba(86, 158, 107, 0.42)',
  },
  'Reachable with Diversion': {
    color: '#e6c976',
    bg: 'rgba(209, 177, 89, 0.14)',
    border: 'rgba(209, 177, 89, 0.45)',
  },
  'Restricted Access': {
    color: '#eb9d65',
    bg: 'rgba(212, 128, 70, 0.15)',
    border: 'rgba(212, 128, 70, 0.45)',
  },
  'Cut Off': {
    color: '#e88b84',
    bg: 'rgba(184, 90, 82, 0.18)',
    border: 'rgba(184, 90, 82, 0.52)',
  },
};

export const SHELTER_STATUS_META: Record<
  ShelterCapacityStatus,
  { color: string; barColor: string; bg: string; border: string }
> = {
  OPEN: {
    color: '#8bd1a0',
    barColor: '#569E6B',
    bg: 'rgba(86, 158, 107, 0.15)',
    border: 'rgba(86, 158, 107, 0.42)',
  },
  'FILLING FAST': {
    color: '#e6c976',
    barColor: '#D1B159',
    bg: 'rgba(209, 177, 89, 0.16)',
    border: 'rgba(209, 177, 89, 0.48)',
  },
  FULL: {
    color: '#e88b84',
    barColor: '#B85A52',
    bg: 'rgba(184, 90, 82, 0.2)',
    border: 'rgba(184, 90, 82, 0.55)',
  },
};

export const READINESS_META: Record<
  ReadinessLevel,
  { label: string; color: string; dotColor: string; bg: string; border: string }
> = {
  available: {
    label: 'Available',
    color: '#8bd1a0',
    dotColor: '#569E6B',
    bg: 'rgba(86, 158, 107, 0.12)',
    border: 'rgba(86, 158, 107, 0.35)',
  },
  low: {
    label: 'Low',
    color: '#e6c976',
    dotColor: '#D1B159',
    bg: 'rgba(209, 177, 89, 0.12)',
    border: 'rgba(209, 177, 89, 0.38)',
  },
  unavailable: {
    label: 'Unavailable',
    color: '#e88b84',
    dotColor: '#B85A52',
    bg: 'rgba(184, 90, 82, 0.14)',
    border: 'rgba(184, 90, 82, 0.42)',
  },
};
