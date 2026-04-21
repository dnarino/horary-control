import React, { useMemo } from 'react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Card, CardHeader, CardTitle } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { ExportWidget } from '../components/ExportWidget';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { useTimeEntries } from '../../core/hooks/useTimeEntries';
import { calculateNetWorkTime } from '../../infrastructure/dateUtils';
import dayjs from 'dayjs';

export function Reports() {
  const { entries, loading } = useTimeEntries();

  const analytics = useMemo(() => {
    if (!entries.length) return { totalHours: 0, overtimeHours: 0, avgHours: 0, chartData: [] };

    let totalMinutes = 0;
    let totalOvertimeMinutes = 0;
    const chartData = [];

    // Sort entries chronologically
    const sortedEntries = [...entries].sort((a, b) => dayjs(a.start_time).diff(dayjs(b.start_time)));

    sortedEntries.forEach(entry => {
      const netMinutes = calculateNetWorkTime(entry.start_time, entry.pauses, entry.end_time || dayjs());
      totalMinutes += netMinutes;
      
      // Assume > 8h (480 mins) is overtime
      if (netMinutes > 480) {
        totalOvertimeMinutes += (netMinutes - 480);
      }

      chartData.push({
        date: dayjs(entry.start_time).format('MMM DD'),
        hours: Number((netMinutes / 60).toFixed(1))
      });
    });

    const avgMinutes = totalMinutes / sortedEntries.length;

    return {
      totalHours: (totalMinutes / 60).toFixed(1),
      overtimeHours: (totalOvertimeMinutes / 60).toFixed(1),
      avgHours: (avgMinutes / 60).toFixed(1),
      chartData
    };
  }, [entries]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics & Reports</h1>
        <p className="text-slate-500 mt-1">Review aggregated trends and export your working hours.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard 
          title="Total Work Hours"
          value={`${analytics.totalHours}h`}
          icon={Clock}
          description="Total net hours logged in the current period."
        />
        <StatCard 
          title="Average Shift"
          value={`${analytics.avgHours}h`}
          icon={TrendingUp}
          description="Average daily work duration."
        />
        <StatCard 
          title="Overtime"
          value={`${analytics.overtimeHours}h`}
          icon={AlertCircle}
          trend={analytics.overtimeHours > 0 ? "down" : "up"}
          description="Hours worked beyond the 8-hour daily standard."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle><TrendingUp className="w-4 h-4 text-brand-primary" /> Hours Trend</CardTitle>
          </CardHeader>
          <div className="flex-1 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9', strokeWidth: 1, stroke: '#e2e8f0' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-1">
          <ExportWidget />
        </div>
      </div>

    </DashboardLayout>
  );
}
