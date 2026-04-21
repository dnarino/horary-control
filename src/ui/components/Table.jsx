import React from 'react';
import { cn } from '../../core/utils/cn';

export function Table({ className, children, ...props }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full text-left border-collapse", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ className, children, ...props }) {
  return (
    <thead className={cn("border-b border-slate-200 bg-slate-50", className)} {...props}>
      {children}
    </thead>
  );
}

export function TableRow({ className, children, ...props }) {
  return (
    <tr className={cn("border-b border-slate-100 hover:bg-slate-50/50 transition-colors", className)} {...props}>
      {children}
    </tr>
  );
}

export function TableHead({ className, children, ...props }) {
  return (
    <th className={cn("p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider", className)} {...props}>
      {children}
    </th>
  );
}

export function TableCell({ className, children, ...props }) {
  return (
    <td className={cn("p-4 text-sm text-slate-700 whitespace-nowrap", className)} {...props}>
      {children}
    </td>
  );
}
