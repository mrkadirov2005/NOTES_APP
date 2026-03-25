import React from 'react';
import { cn } from '../../lib/utils';

export function Badge({ className, variant = 'neutral', ...props }) {
  const variants = {
    neutral: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-700',
    pink: 'bg-rose-100 text-rose-700',
    blue: 'bg-blue-100 text-blue-700'
  };
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold', variants[variant], className)}
      {...props}
    />
  );
}
