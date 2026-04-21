import React from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../core/utils/cn';

export function StatCard({ title, value, icon: Icon, trend, trendValue, description }) {
  const isPositive = trend === 'up';
  
  return (
    <Card>
      <CardHeader>
        <CardTitle><Icon className="w-4 h-4 text-slate-400" /> {title}</CardTitle>
      </CardHeader>
      <div className="flex items-end gap-4 mt-2">
        <h2 className="text-3xl font-bold text-slate-800">{value}</h2>
        {trendValue && (
          <span className={cn(
            "flex items-center text-xs font-semibold px-1.5 py-0.5 rounded-md",
            isPositive ? "text-lime-700 bg-lime-100" : "text-red-700 bg-red-100"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
            {trendValue}
          </span>
        )}
      </div>
      {description && <p className="text-sm text-slate-400 mt-3">{description}</p>}
    </Card>
  );
}
