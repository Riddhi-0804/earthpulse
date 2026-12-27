import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { authService, validateEmail } from '../../services/authService';
import { AuthCard } from './AuthCard';

export function ForgotPasswordForm() {
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.requestPasswordRecovery(email);
      if (result.ok) {
        setSubmitted(true);
      } else {
        setError(result.error ?? 'Unable to process your request. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthCard
        eyebrow="Recovery Request Processed"
        title="Check your official inbox."
        description="To protect organisational accounts, we do not confirm whether an email address is registered."
      >
        <div className="space-y-6">
          <div className="rounded-xl bg-[#071713]/80 border border-[#569E6B]/45 p-5 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-[#B7E47A] shrink-0 mt-0.5" />
            <p className="text-[14px] leading-relaxed text-[#E8EEE8]/90">
              If an authorised EarthPulse account matches the address you entered, time-limited
              password recovery instructions have been prepared.
            </p>
          </div>

          <p className="text-[12.5px] leading-relaxed text-[#82958A]">
            Prototype preview: you may open the reset-password screen directly to review the
            recovery interface. No email has been sent.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] text-[13.5px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/reset-password')}
              className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[rgba(164,185,154,0.28)] text-[#E8EEE8] text-[13.5px] font-medium hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
            >
              Preview Reset Password
            </button>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Password Recovery"
      title="Reset your workspace access."
      description="Enter your official work email address. If eligible, recovery instructions will be prepared with a short-lived token."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#3d1c19]/55 border border-[#B85A52]/65 px-4 py-3 text-[13px] text-[#f0cdc9] flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-[#d9847c] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="forgot-email"
            className="block text-[13px] font-medium text-[#E8EEE8]/90"
          >
            Official email address
          </label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="name@agency.gov"
            autoComplete="email"
            disabled={submitting}
            required
            className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.22)] text-[14.5px] text-[#E8EEE8] placeholder:text-[#82958A]/65 focus:border-[#B7E47A] focus:outline-none disabled:opacity-55"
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
              <span>Preparing Instructions&hellip;</span>
            </>
          ) : (
            <span>Send Recovery Instructions</span>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[rgba(164,185,154,0.14)]">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A4B99A] hover:text-[#B7E47A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </AuthCard>
  );
}
