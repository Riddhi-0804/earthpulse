import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { authService, validateEmail } from '../../services/authService';
import { ORGANISATION_TYPES, type OrganisationType } from '../../types/auth';
import { AuthCard } from './AuthCard';

export function OrganisationAccessForm() {
  const { navigate } = useRouter();

  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [organisationType, setOrganisationType] = useState<OrganisationType>(
    'Disaster Management Authority'
  );
  const [department, setDepartment] = useState('');
  const [countryAndRegion, setCountryAndRegion] = useState('');
  const [reason, setReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(workEmail);
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (organisationName.trim().length < 2) {
      setError('Please enter your organisation name.');
      return;
    }
    if (department.trim().length < 2) {
      setError('Please enter your designation or department.');
      return;
    }
    if (countryAndRegion.trim().length < 2) {
      setError('Please enter your country and operating region.');
      return;
    }
    if (reason.trim().length < 16) {
      setError('Please briefly explain why your organisation requires access.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.submitAccessRequest({
        fullName,
        workEmail,
        organisationName,
        organisationType,
        department,
        countryAndRegion,
        reason,
      });
      if (result.ok && result.data) {
        setReferenceId(result.data.referenceId);
      } else {
        setError(result.error ?? 'Unable to submit request. Please check your details.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceId) {
    return (
      <AuthCard
        eyebrow="Request Received · Verification Pending"
        title="Your access request has been submitted."
        description="EarthPulse access is never granted automatically. Our governance team requires organisational verification and approval before workspace credentials can be issued."
      >
        <div className="space-y-6">
          <div className="rounded-xl bg-[#071713]/80 border border-[#569E6B]/45 p-5 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-[#B7E47A] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="text-[14px] font-medium text-[#E8EEE8]">
                Reference ID:{' '}
                <span className="font-mono text-[#B7E47A] tabular-nums">{referenceId}</span>
              </p>
              <p className="text-[13px] leading-relaxed text-[#A4B99A]">
                Prepared for <span className="text-[#E8EEE8]">{organisationName}</span> (
                {organisationType}). Prototype confirmation only — no real email or access grant
                has been dispatched.
              </p>
            </div>
          </div>

          <p className="text-[13.5px] leading-relaxed text-[#82958A]">
            In production, authorised administrators verify institutional domain ownership, confirm
            designated contact authority, and assign an initial least-privilege role prior to
            issuing onboarding invitations.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] text-[14px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[46px] px-5 py-2.5 rounded-lg border border-[rgba(164,185,154,0.28)] text-[#E8EEE8] text-[14px] font-medium hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Institutional Onboarding"
      title="Request organisation access."
      description="EarthPulse is reserved for government authorities, disaster management agencies, and authorised environmental teams. All requests undergo verification."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#3d1c19]/55 border border-[#B85A52]/65 px-4 py-3 text-[13px] text-[#f0cdc9] flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-[#d9847c] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="req-name" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Full name
            </label>
            <input
              id="req-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dr. Ananya Rao"
              disabled={submitting}
              required
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-email" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Official work email
            </label>
            <input
              id="req-email"
              type="email"
              value={workEmail}
              onChange={(e) => setWorkEmail(e.target.value)}
              placeholder="name@authority.gov"
              disabled={submitting}
              required
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="req-org" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Organisation name
            </label>
            <input
              id="req-org"
              type="text"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              placeholder="State Disaster Management Office"
              disabled={submitting}
              required
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-type" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Organisation type
            </label>
            <select
              id="req-type"
              value={organisationType}
              onChange={(e) => setOrganisationType(e.target.value as OrganisationType)}
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            >
              {ORGANISATION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="req-dept" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Designation / department
            </label>
            <input
              id="req-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Director, Risk Preparedness"
              disabled={submitting}
              required
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-region" className="block text-[13px] font-medium text-[#E8EEE8]/90">
              Country and operating region
            </label>
            <input
              id="req-region"
              type="text"
              value={countryAndRegion}
              onChange={(e) => setCountryAndRegion(e.target.value)}
              placeholder="India · Western Ghats"
              disabled={submitting}
              required
              className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="req-reason" className="block text-[13px] font-medium text-[#E8EEE8]/90">
            Reason for requesting access
          </label>
          <textarea
            id="req-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your team's mandate and intended multi-hazard assessment use case."
            disabled={submitting}
            required
            className="w-full px-4 py-2.5 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14px] text-[#E8EEE8] placeholder:text-[#82958A]/60 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55 resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[14.5px] hover:bg-[#c8ef93] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting Request&hellip;</span>
            </>
          ) : (
            <span>Submit Access Request</span>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-4 text-[13px]">
        <span className="text-[#82958A]">Already authorised?</span>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="font-medium text-[#A4B99A] hover:text-[#B7E47A] transition-colors cursor-pointer"
        >
          Return to Sign In
        </button>
      </div>
    </AuthCard>
  );
}
