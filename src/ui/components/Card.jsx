import React from 'react';
import { cn } from '../../core/utils/cn';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "bg-white rounded-3xl p-6 shadow-sm border border-slate-100",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3 className={cn("text-sm font-semibold text-slate-800 flex items-center gap-2", className)} {...props}>
      {children}
    </h3>
  );
}
