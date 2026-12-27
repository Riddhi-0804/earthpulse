import {
  MONITORING_REGIONS,
  ORGANISATION_TYPES,
  type OrganisationProfileData,
  type OrganisationType,
} from '../../types/auth';

interface OrganisationProfileProps {
  value: OrganisationProfileData;
  onChange: (next: OrganisationProfileData) => void;
  error?: string | null;
}

export function OrganisationProfile({ value, onChange, error }: OrganisationProfileProps) {
  const update = <K extends keyof OrganisationProfileData>(
    key: K,
    fieldValue: OrganisationProfileData[K]
  ) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="space-y-5">
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-[#3d1c19]/55 border border-[#B85A52]/65 px-4 py-2.5 text-[13px] text-[#f0cdc9]"
        >
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="org-name" className="block text-[13px] font-medium text-[#E8EEE8]/90">
            Organisation name
          </label>
          <input
            id="org-name"
            type="text"
            value={value.organisationName}
            onChange={(e) => update('organisationName', e.target.value)}
            className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="org-type" className="block text-[13px] font-medium text-[#E8EEE8]/90">
            Organisation type
          </label>
          <select
            id="org-type"
            value={value.organisationType}
            onChange={(e) => update('organisationType', e.target.value as OrganisationType)}
            className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
          >
            {ORGANISATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="org-dept" className="block text-[13px] font-medium text-[#E8EEE8]/90">
            Department / unit
          </label>
          <input
            id="org-dept"
            type="text"
            value={value.department}
            onChange={(e) => update('department', e.target.value)}
            placeholder="e.g., Resilience & Risk Assessment Division"
            className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="org-region" className="block text-[13px] font-medium text-[#E8EEE8]/90">
            Operating region
          </label>
          <select
            id="org-region"
            value={value.operatingRegion}
            onChange={(e) => update('operatingRegion', e.target.value)}
            className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
          >
            {MONITORING_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="org-contact" className="block text-[13px] font-medium text-[#E8EEE8]/90">
          Designated contact email
        </label>
        <input
          id="org-contact"
          type="email"
          value={value.designatedContact}
          onChange={(e) => update('designatedContact', e.target.value)}
          className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
        />
        <p className="text-[12px] text-[#82958A]">
          Organisation governance fields will require administrator permissions when the backend
          API is connected.
        </p>
      </div>
    </div>
  );
}
