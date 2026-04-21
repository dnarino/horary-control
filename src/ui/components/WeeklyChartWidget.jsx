import React from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart2 } from 'lucide-react';
import dayjs from 'dayjs';

export function WeeklyChartWidget({ summaries }) {
  const data = summaries ? [...summaries].reverse().map(s => ({
    name: dayjs(s.date).format('ddd'),
    hours: Number((s.total_work_minutes / 60).toFixed(1)),
    isOvertime: s.total_work_minutes > 480
  })) : [];

  return (
    <Card className="h-[300px] flex flex-col">
      <CardHeader>
        <CardTitle><BarChart2 className="w-4 h-4 text-brand-primary" /> Weekly Overview</CardTitle>
        <select className="text-xs border-none bg-slate-50 rounded-md px-2 py-1 text-slate-600 focus:ring-0 cursor-pointer">
          <option>This Week</option>
          <option>Last Week</option>
        </select>
      </CardHeader>
      
      <div className="flex-1 mt-2 w-full h-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <Tooltip 
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="hours" radius={[6, 6, 6, 6]} barSize={30}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.isOvertime ? '#ef4444' : '#c4b5fd'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
