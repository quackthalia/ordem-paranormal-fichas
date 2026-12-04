import React from 'react';

interface AutoBadgeProps {
  value?: string | null;
  compact?: boolean;
  className?: string;
}

/** Badge tática minimalista para indicar automação total (Auto) ou parcial (Semi) na ficha. */
export const AutoBadge: React.FC<AutoBadgeProps> = ({ value, compact = false, className = '' }) => {
  const raw = (value || '').toString().toLowerCase().trim();
  const isAuto = raw === 'sim' || raw === 'auto';
  const isSemi = raw === 'semi';

  if (!isAuto && !isSemi) return null;

  const sizeClass = compact
    ? 'gap-1 px-1.5 py-[2px] text-[8.5px]'
    : 'gap-1.5 px-2 py-[3px] text-[9.5px]';

  if (isAuto) {
    return (
      <span
        className={`shrink-0 inline-flex items-center rounded-full border border-green-500/35 bg-zinc-950/85 font-mono font-semibold uppercase tracking-[0.12em] leading-none text-green-400/95 shadow-[inset_0_1px_0_rgba(74,222,128,0.08)] ${sizeClass} ${className}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.85)]" />
        Auto
      </span>
    );
  }

  return (
    <span
      style={{
        background:
          'linear-gradient(118deg, rgba(34, 197, 94, 0.48) 49.2%, rgba(63, 63, 70, 0.38) 50.8%)',
      }}
      className={`semi-badge cursor-help shrink-0 inline-flex items-center rounded-full border border-zinc-600/60 bg-zinc-950 font-mono font-semibold uppercase tracking-[0.12em] leading-none text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors hover:border-green-500/50 ${sizeClass} ${className}`}
    >
      <span
        style={{
          background: 'linear-gradient(118deg, #4ade80 50%, #71717a 50%)',
        }}
        className="h-1.5 w-1.5 rounded-full"
      />
      Semi
    </span>
  );
};
