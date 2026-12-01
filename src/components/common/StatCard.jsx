import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  badgeVariant = 'primary',
  progress,
  className = ''
}) {
  return (
    <div className={`bg-white border border-[#E5EAF1] rounded-lg p-5 shadow-xs hover:border-[#CBD5E1] transition-all duration-150 ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#243B64] tracking-tight">
              {value}
            </span>
            {badgeText && (
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                badgeVariant === 'success' ? 'bg-[#EAF7F0] text-[#1E7E53]' :
                badgeVariant === 'warning' ? 'bg-[#FEF6EB] text-[#B46B18]' :
                badgeVariant === 'danger' ? 'bg-[#FDF2F2] text-[#B91C1C]' :
                'bg-[#EAF2FF] text-[#3978D6]'
              }`}>
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-[#64748B]">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-[#EAF2FF] border border-[#D4E4FC] flex items-center justify-center text-[#3978D6] shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {typeof progress === 'number' && (
        <div className="mt-3.5">
          <div className="w-full bg-[#F1F5F9] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#3978D6] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
