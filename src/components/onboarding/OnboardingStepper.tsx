import { Check } from 'lucide-react';

export interface OnboardingStepItem {
  number: number;
  label: string;
}

interface OnboardingStepperProps {
  steps: OnboardingStepItem[];
  currentStep: number;
  onJumpTo?: (stepNumber: number) => void;
}

export function OnboardingStepper({
  steps,
  currentStep,
  onJumpTo,
}: OnboardingStepperProps) {
  return (
    <nav aria-label="Onboarding steps" className="mb-10">
      <ol className="grid grid-cols-5 gap-2 sm:gap-3">
        {steps.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const canJump = Boolean(onJumpTo && step.number < currentStep);

          return (
            <li key={step.number} className="min-w-0">
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onJumpTo?.(step.number)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`w-full text-left group ${
                  canJump ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    isCurrent
                      ? 'bg-[#B7E47A]'
                      : isCompleted
                        ? 'bg-[#569E6B]'
                        : 'bg-[rgba(164,185,154,0.18)]'
                  }`}
                />
                <div className="mt-2.5 flex items-center gap-2 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center font-mono text-[10px] font-medium tabular-nums border ${
                      isCurrent
                        ? 'border-[#B7E47A] text-[#B7E47A]'
                        : isCompleted
                          ? 'border-[#569E6B] bg-[#569E6B]/20 text-[#B7E47A]'
                          : 'border-[rgba(164,185,154,0.24)] text-[#82958A]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : step.number}
                  </span>
                  <span
                    className={`hidden sm:inline text-[12.5px] font-medium truncate transition-colors ${
                      isCurrent
                        ? 'text-[#E8EEE8]'
                        : isCompleted
                          ? 'text-[#A4B99A] group-hover:text-[#E8EEE8]'
                          : 'text-[#82958A]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="sm:hidden mt-3 font-mono text-[11px] tracking-[0.14em] uppercase text-[#B7E47A]">
        Step {currentStep} of {steps.length} · {steps[currentStep - 1]?.label}
      </p>
    </nav>
  );
}
