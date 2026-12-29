export type InternalVerificationStatus = 'PENDING' | 'VERIFIED';

export interface InternalSafetyVerificationRecord {
  id: string;
  name: string;
  zoneId: string;
  location: string;
  requirement: string;
  status: InternalVerificationStatus;
  responsibleDepartment: string;
}

/**
 * Internal simulated safety-verification records kept strictly in shared state
 * for Emergency Situation Report PDF export.
 *
 * NOTE: The Critical Safety Gates UI was intentionally removed from Tab 4
 * (Emergency Playbook) and MUST remain absent from the visible interface.
 */
export function createInitialInternalSafetyVerifications(): InternalSafetyVerificationRecord[] {
  return [
    {
      id: 'sv-electrical-isolation',
      name: 'Electrical Isolation',
      zoneId: 'zone-confluence',
      location: 'Z-02 Kedar Grid Substation',
      requirement:
        'Confirm substation power isolation before simulated water-rescue deployment.',
      status: 'PENDING',
      responsibleDepartment: 'Electricity Board / SDRF',
    },
    {
      id: 'sv-secondary-slide',
      name: 'Secondary Slide Risk',
      zoneId: 'zone-north-slope',
      location: 'Z-01 Devgar Upper Slope (NH-7)',
      requirement:
        'Slope conditions must be checked before debris-clearing work begins.',
      status: 'PENDING',
      responsibleDepartment: 'PWD / GSI',
    },
    {
      id: 'sv-comms-fallback',
      name: 'Communications Fallback',
      zoneId: 'zone-north-slope',
      location: 'Z-01 Devgar Ridge Cell Tower',
      requirement:
        'Confirm VHF radio contact with patrol teams while mobile coverage is offline.',
      status: 'PENDING',
      responsibleDepartment: 'SDRF / Police / Telecom',
    },
  ];
}
