import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import { useRouter } from '../../context/RouterContext';
import { validateEmail } from '../../services/authService';
import { AuthCard } from './AuthCard';
import { PasswordInput } from './PasswordInput';

export function LoginForm() {
  const { signIn, enterDemoWorkspace, isLoading, authNotice, clearAuthNotice } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearAuthNotice();
    setFormError(null);

    const nextEmailErr = validateEmail(email);
    const nextPassErr =
      !password
        ? 'Please enter your password.'
        : password.length < 8
          ? 'Password must be at least 8 characters.'
          : null;

    setEmailError(nextEmailErr);
    setPasswordError(nextPassErr);
    if (nextEmailErr || nextPassErr) return;

    const result = await signIn({ email, password, rememberMe });
    if (!result.ok) {
      setFormError(result.error ?? 'Sign in could not be completed. Please try again.');
      return;
    }

    // First-time prototype sessions proceed directly to authority onboarding
    navigate('/onboarding', { replace: true });
  };

  return (
    <AuthCard
      eyebrow="Sign In · Authorised Organisations"
      title="Welcome back to EarthPulse."
      description="Access your organisation's environmental intelligence workspace."
    >
      {/* Session Expiry / Sign-Out Notice */}
      {authNotice && (
        <div
          role="status"
          className="mb-5 rounded-xl bg-[#102820] border border-[#A4B99A]/35 px-4 py-3 text-[13px] text-[#E8EEE8]/90 flex items-start gap-2.5"
        >
          <ShieldCheck className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
          <span>{authNotice}</span>
        </div>
      )}

      {/* Prototype Transparency Banner */}
      <div className="mb-6 rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.18)] px-4 py-3 text-[12.5px] leading-relaxed text-[#A4B99A]">
        Frontend prototype preview: no production credentials are verified and no passwords or
        session tokens are stored in browser storage. Enter any valid email and 8+ character
        password to preview onboarding.
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <div
            role="alert"
            className="rounded-xl bg-[#3d1c19]/55 border border-[#B85A52]/65 px-4 py-3 text-[13px] text-[#f0cdc9] flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-[#d9847c] shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-[13px] font-medium text-[#E8EEE8]/90"
          >
            Official work email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            placeholder="name@agency.gov"
            autoComplete="email"
            disabled={isLoading}
            required
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'login-email-error' : undefined}
            className={`w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#071713]/85 border text-[14.5px] text-[#E8EEE8] placeholder:text-[#82958A]/65 transition-colors disabled:opacity-55 ${
              emailError
                ? 'border-[#B85A52]/80 focus:border-[#B85A52]'
                : 'border-[rgba(164,185,154,0.22)] hover:border-[rgba(164,185,154,0.4)] focus:border-[#B7E47A]'
            } focus:outline-none`}
          />
          {emailError && (
            <p id="login-email-error" role="alert" className="text-[12.5px] text-[#d9847c]">
              {emailError}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (passwordError) setPasswordError(null);
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isLoading}
          error={passwordError}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2.5 text-[13px] text-[#A4B99A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4 rounded border-[rgba(164,185,154,0.38)] bg-[#071713] accent-[#B7E47A] cursor-pointer"
            />
            <span>Remember me (this session)</span>
          </label>

          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            className="text-[13px] font-medium text-[#A4B99A] hover:text-[#B7E47A] transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[14.5px] hover:bg-[#c8ef93] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing In&hellip;</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Subtle Divider + Demo Workspace Option */}
      <div className="my-7 flex items-center gap-4" aria-hidden="true">
        <div className="h-px flex-1 bg-[rgba(164,185,154,0.16)]" />
        <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#82958A]">
          Or explore directly
        </span>
        <div className="h-px flex-1 bg-[rgba(164,185,154,0.16)]" />
      </div>

      <div className="rounded-xl bg-[#071713]/72 border border-[rgba(164,185,154,0.22)] p-4.5 sm:p-5 space-y-3.5">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
            Hackathon &amp; Evaluator Access
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#A4B99A]">
            Experience EarthPulse using a preconfigured demonstration environment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            enterDemoWorkspace();
            navigate('/demo', { replace: true });
          }}
          disabled={isLoading}
          className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-lg border border-[#B7E47A]/55 bg-[#B7E47A]/12 text-[#E8EEE8] hover:bg-[#B7E47A] hover:text-[#071713] font-semibold text-[14px] transition-colors cursor-pointer disabled:opacity-55"
        >
          <span>Explore Demo Workspace</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-7 pt-6 border-t border-[rgba(164,185,154,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]">
        <span className="text-[#82958A]">Need authorised workspace access?</span>
        <button
          type="button"
          onClick={() => navigate('/request-access')}
          className="font-medium text-[#B7E47A] hover:text-[#c8ef93] underline underline-offset-4 decoration-[#B7E47A]/40 transition-colors cursor-pointer text-left sm:text-right"
        >
          Request organisation access
        </button>
      </div>

      <p className="mt-5 text-[11.5px] leading-relaxed text-[#82958A]">
        Authorised-access notice: EarthPulse workspaces are reserved for verified institutions. All
        production sign-in activity is designed to be authenticated server-side with audit logging
        and role-based access enforcement.
      </p>
    </AuthCard>
  );
}
