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
          'linear-gradient(118deg, rgba(74, 222, 128, 0.5) 49.5%, rgba(113, 113, 122, 0.45) 50.5%)',
      }}
      className={`semi-badge cursor-help shrink-0 inline-flex rounded-full p-[1px] transition-opacity hover:opacity-95 ${className}`}
    >
      <span
        style={{
          background:
            'linear-gradient(118deg, rgba(20, 83, 45, 0.22) 49.5%, rgba(24, 24, 27, 0.95) 50.5%)',
        }}
        className={`inline-flex items-center rounded-full bg-zinc-950/95 font-mono font-semibold uppercase tracking-[0.12em] leading-none ${sizeClass}`}
      >
        <span
          style={{
            background: 'linear-gradient(118deg, #4ade80 50%, #71717a 50%)',
          }}
          className="h-1.5 w-1.5 rounded-full"
        />
        <span
          style={{
            background: 'linear-gradient(118deg, #4ade80 48%, #a1a1aa 52%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Semi
        </span>
      </span>
    </span>
  );
};
