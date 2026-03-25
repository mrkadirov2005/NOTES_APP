import React from 'react';
import { cn } from '../../lib/utils';

export const Button = React.forwardRef(function Button(
  { className, variant = 'primary', size = 'md', ...props },
  ref
) {
  const variants = {
    primary: 'bg-brand text-white hover:bg-[#145ec2]',
    ghost: 'bg-transparent text-ink hover:bg-white/70',
    outline: 'border border-slate-200 text-ink hover:bg-white',
    soft: 'bg-slate-100 text-ink hover:bg-slate-200'
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };

  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
});
