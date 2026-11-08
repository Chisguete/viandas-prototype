import React, { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  selected?: boolean;
}

export function Card({ className, children, hoverable = false, selected = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-warm-200/80 p-5 shadow-xs transition-all duration-200',
        hoverable && 'hover:shadow-md hover:border-warm-300 cursor-pointer',
        selected && 'border-brand-500 ring-2 ring-brand-400/20 bg-brand-50/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

