import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { authService, PASSWORD_RULES } from '../../services/authService';
import { AuthCard } from './AuthCard';
import { PasswordInput } from './PasswordInput';

export function ResetPasswordForm() {
  const { navigate } = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const allRulesMet = PASSWORD_RULES.every((rule) => rule.test(newPassword));
  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!allRulesMet) {
      setError('Please meet all listed password requirements before continuing.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.resetPassword({ newPassword, confirmPassword });
      if (result.ok) {
        setCompleted(true);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError(result.error ?? 'Unable to update password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <AuthCard
        eyebrow="Password Updated"
        title="Your password has been reset."
        description="In production, existing sessions are revoked and the new password hash is stored server-side."
      >
        <div className="space-y-6">
          <div className="rounded-xl bg-[#071713]/80 border border-[#569E6B]/45 p-5 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-[#B7E47A] shrink-0 mt-0.5" />
            <p className="text-[14px] leading-relaxed text-[#E8EEE8]/90">
              Prototype confirmation complete. Return to Sign In to continue reviewing the
              onboarding experience.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] text-[14px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Sign In</span>
          </button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Password Reset"
      title="Choose a new password."
      description="Create a strong, unique password for your EarthPulse organisation account."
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

        <PasswordInput
          id="reset-new-password"
          label="New password"
          value={newPassword}
          onChange={(val) => {
            setNewPassword(val);
            if (error) setError(null);
          }}
          placeholder="Create a strong password"
          autoComplete="new-password"
          disabled={submitting}
        />

        {/* Password Requirements Checklist */}
        <ul className="rounded-xl bg-[#071713]/70 border border-[rgba(164,185,154,0.14)] p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PASSWORD_RULES.map((rule) => {
            const passed = rule.test(newPassword);
            return (
              <li
                key={rule.id}
                className={`flex items-center gap-2 text-[12.5px] transition-colors ${
                  passed ? 'text-[#B7E47A]' : 'text-[#82958A]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                    passed
                      ? 'border-[#B7E47A] bg-[#B7E47A]/15'
                      : 'border-[rgba(164,185,154,0.28)]'
                  }`}
                >
                  {passed && <Check className="w-2.5 h-2.5" />}
                </span>
                <span>{rule.label}</span>
              </li>
            );
          })}
        </ul>

        <PasswordInput
          id="reset-confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (error) setError(null);
          }}
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          disabled={submitting}
          error={mismatch ? 'Passwords do not match.' : null}
        />

        <button
          type="submit"
          disabled={submitting || !allRulesMet || mismatch || !confirmPassword}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[14.5px] hover:bg-[#c8ef93] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating Password&hellip;</span>
            </>
          ) : (
            <span>Update Password</span>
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
