import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-md',
    md: 'text-sm px-3.5 py-2 gap-2 rounded-md font-medium',
    lg: 'text-sm px-4 py-2.5 gap-2.5 rounded-lg font-medium'
  };

  const variantClasses = {
    primary:
      'bg-[#3978D6] text-white hover:bg-[#2B62B3] active:bg-[#204E94] shadow-xs border border-transparent',
    secondary:
      'bg-[#EAF2FF] text-[#3978D6] hover:bg-[#D4E4FC] active:bg-[#C2D8FA] border border-[#D4E4FC]',
    outline:
      'bg-white text-[#243B64] border border-[#E5EAF1] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-xs',
    danger:
      'bg-[#D9534F] text-white hover:bg-[#C23C38] active:bg-[#A82B27] shadow-xs border border-transparent',
    dangerOutline:
      'bg-white text-[#D9534F] border border-[#FECACA] hover:bg-[#FDF2F2]',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#243B64] hover:bg-[#F1F5F9]'
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none ${
        sizeClasses[size] || sizeClasses.md
      } ${variantClasses[variant] || variantClasses.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />
      )}
      <span>{children}</span>
      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0" />
      )}
    </button>
  );
}
