import React from 'react';

export default function ScoreBadge({ score, label, size = 'md' }) {
  let colorClasses = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  if (score < 65) {
    colorClasses = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  } else if (score < 80) {
    colorClasses = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  }

  const sizeClasses = size === 'lg' 
    ? 'px-4 py-2 text-lg font-bold' 
    : size === 'sm'
    ? 'px-2 py-0.5 text-xs font-semibold'
    : 'px-3 py-1 text-sm font-semibold';

  return (
    <div className="flex flex-col items-center">
      <div className={`inline-flex items-center justify-center rounded-xl border ${colorClasses} ${sizeClasses} backdrop-blur-sm shadow-sm transition-transform hover:scale-105`}>
        {score}%
      </div>
      {label && <span className="text-[11px] text-slate-400 uppercase tracking-wider mt-1 font-medium">{label}</span>}
    </div>
  );
}
