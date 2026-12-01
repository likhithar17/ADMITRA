import React from 'react';

export default function Card({
  children,
  title,
  subtitle,
  action,
  className = '',
  bodyClassName = '',
  headerClassName = '',
  footer,
  footerClassName = ''
}) {
  return (
    <div className={`bg-white border border-[#E5EAF1] rounded-lg shadow-xs transition-shadow duration-150 ${className}`}>
      {(title || subtitle || action) && (
        <div className={`px-5 py-4 border-b border-[#E5EAF1] flex items-center justify-between gap-4 ${headerClassName}`}>
          <div>
            {title && (
              <h3 className="text-base font-semibold text-[#243B64] tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#64748B] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
      {footer && (
        <div className={`px-5 py-3.5 bg-[#FAFBFD] border-t border-[#E5EAF1] rounded-b-lg ${footerClassName}`}>
          {footer}
        </div>
      )}
    </div>
  );
}
