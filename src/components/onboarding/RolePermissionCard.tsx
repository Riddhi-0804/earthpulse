import { ShieldCheck } from 'lucide-react';
import type { RoleDefinition } from '../../types/auth';

interface RolePermissionCardProps {
  role: RoleDefinition;
  isAssigned: boolean;
}

export function RolePermissionCard({ role, isAssigned }: RolePermissionCardProps) {
  return (
    <div
      className={`rounded-2xl p-5 sm:p-6 border transition-colors ${
        isAssigned
          ? 'bg-[#143227]/85 border-[#B7E47A]/55'
          : 'bg-[#071713]/65 border-[rgba(164,185,154,0.16)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#A4B99A]">
            {role.scope}
          </p>
          <h3 className="mt-1 font-display text-[19px] font-semibold text-[#E8EEE8]">
            {role.title}
          </h3>
        </div>

        {isAssigned && (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#B7E47A] shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Assigned</span>
          </span>
        )}
      </div>

      <p className="mt-3 text-[13.5px] leading-relaxed text-[#82958A]">{role.description}</p>

      <ul className="mt-4 pt-4 border-t border-[rgba(164,185,154,0.12)] space-y-1.5">
        {role.capabilities.map((cap) => (
          <li key={cap} className="text-[12.5px] text-[#E8EEE8]/85 flex items-baseline gap-2">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 translate-y-[-1px] ${
                isAssigned ? 'bg-[#B7E47A]' : 'bg-[#A4B99A]/60'
              }`}
            />
            <span>{cap}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
