import React from 'react';
import { cn } from '../../lib/utils';

export function Avatar({ src, alt, fallback, className }) {
  return (
    <div
      className={cn(
        'flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-sm font-semibold text-slate-600',
        className
      )}
    >
      {src ? <img src={src} alt={alt} className="h-full w-full object-cover" /> : fallback}
    </div>
  );
}
