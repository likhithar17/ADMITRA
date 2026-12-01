import React from 'react';
import { Inbox } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are no items to display matching your criteria.',
  actionLabel,
  onAction,
  className = ''
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 bg-white rounded-lg border border-dashed border-[#E5EAF1] ${className}`}>
      <div className="w-12 h-12 rounded-full bg-[#F5F7FA] border border-[#E5EAF1] flex items-center justify-center text-[#64748B] mb-3">
        <Icon className="w-6 h-6 stroke-[1.5]" />
      </div>
      <h4 className="text-sm font-semibold text-[#243B64] mb-1">
        {title}
      </h4>
      <p className="text-xs text-[#64748B] max-w-sm mb-4">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
