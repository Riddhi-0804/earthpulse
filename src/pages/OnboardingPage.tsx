import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Shield } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { OnboardingLayout } from '../components/onboarding/OnboardingLayout';
import {
  OnboardingStepper,
  type OnboardingStepItem,
} from '../components/onboarding/OnboardingStepper';
import { OrganisationProfile } from '../components/onboarding/OrganisationProfile';
import { RolePermissionCard } from '../components/onboarding/RolePermissionCard';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import {
  MONITORING_REGIONS,
  ROLE_DEFINITIONS,
  type DateFormatPreference,
  type DistanceUnit,
  type OrganisationProfileData,
  type TemperatureUnit,
  type WorkspacePreferences,
} from '../types/auth';

const STEPS: OnboardingStepItem[] = [
  { number: 1, label: 'Welcome' },
  { number: 2, label: 'Organisation' },
  { number: 3, label: 'Workspace' },
  { number: 4, label: 'Roles' },
  { number: 5, label: 'Complete' },
];

export function OnboardingPage() {
  const {
    session,
    updateOrganisationProfile,
    updateWorkspacePreferences,
    completeOnboarding,
  } = useAuth();
  const { navigate } = useRouter();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);

  const [orgDraft, setOrgDraft] = useState<OrganisationProfileData>(
    () =>
      session?.user.organisation ?? {
        organisationName: '',
        organisationType: 'Disaster Management Authority',
        department: '',
        operatingRegion: MONITORING_REGIONS[0],
        designatedContact: session?.user.email ?? '',
      }
  );

  const [prefsDraft, setPrefsDraft] = useState<WorkspacePreferences>(
    () =>
      session?.user.preferences ?? {
        primaryRegion: MONITORING_REGIONS[0],
        temperatureUnit: 'C',
        distanceUnit: 'km',
        dateFormat: 'YYYY-MM-DD',
      }
  );

  if (!session) return null;

  const assignedRole =
    ROLE_DEFINITIONS.find((r) => r.id === session.user.role) ?? ROLE_DEFINITIONS[3];

  const handleNext = async () => {
    setOrgError(null);

    if (step === 2) {
      setSaving(true);
      try {
        const res = await updateOrganisationProfile(orgDraft);
        if (!res.ok) {
          setOrgError(res.error ?? 'Please check your organisation details.');
          return;
        }
      } finally {
        setSaving(false);
      }
    }

    if (step === 3) {
      setSaving(true);
      try {
        await updateWorkspacePreferences(prefsDraft);
      } finally {
        setSaving(false);
      }
    }

    if (step < STEPS.length) {
      setStep((s) => s + 1);
    }
  };

  const handleEnterCommandCentre = () => {
    completeOnboarding();
    navigate('/dashboard', { replace: true });
  };

  return (
    <OnboardingLayout>
      <OnboardingStepper
        steps={STEPS}
        currentStep={step}
        onJumpTo={(target) => setStep(target)}
      />

      <div className="rounded-[20px] ep-glass p-7 sm:p-9 lg:p-11">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-7"
            >
              <div className="inline-flex items-center gap-3">
                <BrandMark size={34} withPulse />
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                  Step 01 · First-Time Setup
                </span>
              </div>

              <div>
                <h1 className="font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold text-[#E8EEE8] leading-[1.1] tracking-[-0.02em] [text-wrap:balance]">
                  Welcome to your EarthPulse workspace.
                </h1>
                <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.72] text-[#A4B99A]">
                  EarthPulse connects environmental observations, multi-hazard intelligence, and
                  cascading-risk analysis to support informed decisions. This short setup reviews
                  your organisation profile, regional defaults, and access permissions before
                  opening the workspace placeholder.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    index: '01',
                    title: 'Organisation Profile',
                    copy: 'Confirm department details, operating region, and contact.',
                  },
                  {
                    index: '02',
                    title: 'Workspace Defaults',
                    copy: 'Set preferred monitoring region, units, and date format.',
                  },
                  {
                    index: '03',
                    title: 'Role Governance',
                    copy: 'Review your assigned permissions and access boundaries.',
                  },
                ].map((item) => (
                  <div
                    key={item.index}
                    className="rounded-xl bg-[#071713]/70 border border-[rgba(164,185,154,0.16)] p-5"
                  >
                    <p className="font-mono text-[11px] text-[#B7E47A] tabular-nums">
                      {item.index}
                    </p>
                    <h2 className="mt-2 font-display text-[16.5px] font-semibold text-[#E8EEE8]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#82958A]">
                      {item.copy}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                  Step 02 · Organisation Profile
                </p>
                <h1 className="mt-2 font-display text-[26px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                  Confirm your organisation details.
                </h1>
                <p className="mt-2 text-[14.5px] text-[#82958A]">
                  Review available organisation metadata and update permitted fields for your
                  workspace context.
                </p>
              </div>

              <OrganisationProfile value={orgDraft} onChange={setOrgDraft} error={orgError} />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-7"
            >
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                  Step 03 · Workspace Configuration
                </p>
                <h1 className="mt-2 font-display text-[26px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                  Configure regional preferences.
                </h1>
                <p className="mt-2 text-[14.5px] text-[#82958A]">
                  Choose sensible defaults for your monitoring area and display units. All
                  preferences remain editable later.
                </p>
              </div>

              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label
                    htmlFor="pref-region"
                    className="block text-[13px] font-medium text-[#E8EEE8]/90"
                  >
                    Primary monitoring region
                  </label>
                  <select
                    id="pref-region"
                    value={prefsDraft.primaryRegion}
                    onChange={(e) =>
                      setPrefsDraft((prev) => ({ ...prev, primaryRegion: e.target.value }))
                    }
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.22)] text-[14.5px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
                  >
                    {MONITORING_REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {/* Temperature Units */}
                  <fieldset className="space-y-2">
                    <legend className="text-[13px] font-medium text-[#E8EEE8]/90">
                      Temperature units
                    </legend>
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)]">
                      {(['C', 'F'] as TemperatureUnit[]).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() =>
                            setPrefsDraft((prev) => ({ ...prev, temperatureUnit: unit }))
                          }
                          aria-pressed={prefsDraft.temperatureUnit === unit}
                          className={`min-h-[38px] rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                            prefsDraft.temperatureUnit === unit
                              ? 'bg-[#102820] text-[#B7E47A] border border-[#B7E47A]/40'
                              : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
                          }`}
                        >
                          °{unit}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {/* Distance Units */}
                  <fieldset className="space-y-2">
                    <legend className="text-[13px] font-medium text-[#E8EEE8]/90">
                      Distance units
                    </legend>
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)]">
                      {(['km', 'mi'] as DistanceUnit[]).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() =>
                            setPrefsDraft((prev) => ({ ...prev, distanceUnit: unit }))
                          }
                          aria-pressed={prefsDraft.distanceUnit === unit}
                          className={`min-h-[38px] rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                            prefsDraft.distanceUnit === unit
                              ? 'bg-[#102820] text-[#B7E47A] border border-[#B7E47A]/40'
                              : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
                          }`}
                        >
                          {unit}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {/* Date Format */}
                  <div className="space-y-2">
                    <label
                      htmlFor="pref-date"
                      className="block text-[13px] font-medium text-[#E8EEE8]/90"
                    >
                      Preferred date format
                    </label>
                    <select
                      id="pref-date"
                      value={prefsDraft.dateFormat}
                      onChange={(e) =>
                        setPrefsDraft((prev) => ({
                          ...prev,
                          dateFormat: e.target.value as DateFormatPreference,
                        }))
                      }
                      className="w-full min-h-[46px] px-4 py-2 rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.22)] font-mono text-[13px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                  Step 04 · Role &amp; Permissions
                </p>
                <h1 className="mt-2 font-display text-[26px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                  Role-based access overview.
                </h1>
                <p className="mt-2 text-[14.5px] text-[#82958A] max-w-2xl">
                  Your session currently holds the read-only{' '}
                  <span className="text-[#E8EEE8] font-medium">{assignedRole.title}</span> role by
                  default. Elevated permissions cannot be self-assigned.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ROLE_DEFINITIONS.map((role) => (
                  <RolePermissionCard
                    key={role.id}
                    role={role}
                    isAssigned={role.id === session.user.role}
                  />
                ))}
              </div>

              <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.18)] p-4 flex items-start gap-3 text-[13px] leading-relaxed text-[#A4B99A]">
                <Shield className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
                <p>
                  Security boundary: role assignments and organisation-level access isolation must
                  be enforced on the backend server. Organisation administrators can only manage
                  users within their authorised organisation.
                </p>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-7"
            >
              <div className="flex items-start gap-4">
                <span className="w-11 h-11 rounded-full bg-[#B7E47A]/14 border border-[#B7E47A]/45 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-[#B7E47A]" />
                </span>
                <div>
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                    Step 05 · Setup Complete
                  </p>
                  <h1 className="mt-1.5 font-display text-[26px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                    Your workspace preferences are ready.
                  </h1>
                  <p className="mt-2 text-[14.5px] text-[#82958A] max-w-2xl">
                    Review your onboarding summary below before continuing to the future Command
                    Centre placeholder route.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <dl className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.16)] p-5 space-y-3 text-[13.5px]">
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
                    Organisation Summary
                  </p>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Organisation</dt>
                    <dd className="text-[#E8EEE8] font-medium">
                      {orgDraft.organisationName || 'Unassigned'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Type &amp; Department</dt>
                    <dd className="text-[#E8EEE8]/90">
                      {orgDraft.organisationType}
                      {orgDraft.department ? ` · ${orgDraft.department}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Operating Region</dt>
                    <dd className="text-[#E8EEE8]/90">{orgDraft.operatingRegion}</dd>
                  </div>
                </dl>

                <dl className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.16)] p-5 space-y-3 text-[13.5px]">
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
                    Workspace &amp; Access
                  </p>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Primary Monitoring Region</dt>
                    <dd className="text-[#E8EEE8] font-medium">{prefsDraft.primaryRegion}</dd>
                  </div>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Display Preferences</dt>
                    <dd className="font-mono text-[12.5px] text-[#E8EEE8]/90">
                      °{prefsDraft.temperatureUnit} · {prefsDraft.distanceUnit} ·{' '}
                      {prefsDraft.dateFormat}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#82958A] text-[12px]">Assigned Role</dt>
                    <dd className="text-[#B7E47A] font-medium">
                      {assignedRole.title} (Read-only default)
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Step Navigation */}
        <div className="mt-9 pt-6 border-t border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[rgba(164,185,154,0.26)] text-[14px] font-medium text-[#E8EEE8] hover:border-[#A4B99A]/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <span className="font-mono text-[11px] text-[#82958A]">
              Takes about a minute to review
            </span>
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] text-[14px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving&hellip;</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEnterCommandCentre}
              className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#B7E47A] text-[#071713] text-[14.5px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
            >
              <span>Enter EarthPulse Command Centre</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </OnboardingLayout>
  );
}
