import React from 'react';

export default function Badge({ children, variant = 'default', size = 'md' }) {
  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5'
  };

  const variantMap = {
    // Priority variants
    mgmt: 'bg-[#F3E8FF] text-[#6B21A8] border border-[#E9D5FF]',
    fac: 'bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]',
    normal: 'bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]',
    // Status variants
    admitted: 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]',
    waiting: 'bg-[#FEF6EB] text-[#B46B18] border border-[#FDE3BE]',
    pending: 'bg-[#EFF6FF] text-[#2563EB] border border-[#DBEAFE]',
    cancelled: 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]',
    // Payment variants
    paid: 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]',
    partial: 'bg-[#FEF6EB] text-[#B46B18] border border-[#FDE3BE]',
    unpaid: 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]',
    // General
    primary: 'bg-[#EAF2FF] text-[#3978D6] border border-[#D4E4FC]',
    default: 'bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]'
  };

  const key = String(children || variant).toLowerCase().replace(/[^a-z]/g, '');
  const finalClass = variantMap[variant.toLowerCase()] || variantMap[key] || variantMap.default;

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full ${sizeClasses[size] || sizeClasses.md} ${finalClass}`}
    >
      {children}
    </span>
  );
}
