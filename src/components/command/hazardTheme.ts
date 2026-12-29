import type {
  HazardSeverity,
  InfrastructureCategory,
  PriorityTier,
  ThreatClassification,
} from '../../types/commandCentre';

export const SEVERITY_META: Record<
  HazardSeverity,
  { label: string; color: string; bg: string; border: string }
> = {
  low: {
    label: 'Low',
    color: '#569E6B',
    bg: 'rgba(86, 158, 107, 0.14)',
    border: 'rgba(86, 158, 107, 0.45)',
  },
  moderate: {
    label: 'Moderate',
    color: '#D1B159',
    bg: 'rgba(209, 177, 89, 0.14)',
    border: 'rgba(209, 177, 89, 0.45)',
  },
  high: {
    label: 'High',
    color: '#D48046',
    bg: 'rgba(212, 128, 70, 0.15)',
    border: 'rgba(212, 128, 70, 0.5)',
  },
  critical: {
    label: 'Critical',
    color: '#B85A52',
    bg: 'rgba(184, 90, 82, 0.18)',
    border: 'rgba(184, 90, 82, 0.55)',
  },
};

export const THREAT_META: Record<
  ThreatClassification,
  { color: string; bg: string; border: string; descriptor: string }
> = {
  NORMAL: {
    color: '#569E6B',
    bg: 'rgba(86, 158, 107, 0.14)',
    border: 'rgba(86, 158, 107, 0.45)',
    descriptor: 'Within baseline bounds',
  },
  WATCH: {
    color: '#D1B159',
    bg: 'rgba(209, 177, 89, 0.14)',
    border: 'rgba(209, 177, 89, 0.45)',
    descriptor: 'Elevated multi-hazard monitoring',
  },
  CRITICAL: {
    color: '#B85A52',
    bg: 'rgba(184, 90, 82, 0.18)',
    border: 'rgba(184, 90, 82, 0.55)',
    descriptor: 'High-priority preparedness review',
  },
};

export const PRIORITY_META: Record<
  PriorityTier,
  { label: string; color: string; border: string; bg: string }
> = {
  P1: {
    label: 'P1 — Immediate Review',
    color: '#B85A52',
    border: 'rgba(184, 90, 82, 0.5)',
    bg: 'rgba(184, 90, 82, 0.14)',
  },
  P2: {
    label: 'P2 — Prepare',
    color: '#D48046',
    border: 'rgba(212, 128, 70, 0.45)',
    bg: 'rgba(212, 128, 70, 0.12)',
  },
  P3: {
    label: 'P3 — Monitor',
    color: '#569E6B',
    border: 'rgba(86, 158, 107, 0.4)',
    bg: 'rgba(86, 158, 107, 0.1)',
  },
};

export const INFRA_CATEGORY_META: Record<
  InfrastructureCategory,
  { label: string; shortLabel: string; color: string }
> = {
  hospital: { label: 'Hospital / Health Facility', shortLabel: 'Hospital', color: '#E88B84' },
  highway: { label: 'Highway Bridge / Depot', shortLabel: 'Highway', color: '#D48046' },
  dam: { label: 'Dam / Hydro Intake', shortLabel: 'Dam / Weir', color: '#7BB8E0' },
  power: { label: 'Power Substation', shortLabel: 'Power', color: '#D1B159' },
  water: { label: 'Water Supply Asset', shortLabel: 'Water', color: '#6AC4B8' },
};
