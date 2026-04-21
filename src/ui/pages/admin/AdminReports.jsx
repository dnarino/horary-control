import React, { useEffect, useState, useMemo } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardHeader, CardTitle } from '../../components/Card';
import { StatCard } from '../../components/StatCard';
import { ExportWidget } from '../../components/ExportWidget';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Users, Activity } from 'lucide-react';
import { supabaseMock } from '../../../infrastructure/supabaseMock';
import { calculateNetWorkTime } from '../../../infrastructure/dateUtils';
import dayjs from 'dayjs';

export function AdminReports() {
  const [sessions, setSessions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [allSessions, allUsers] = await Promise.all([
        supabaseMock.getAllSessions(),
        supabaseMock.getAllUsers()
      ]);
      setSessions(allSessions);
      setUsers(allUsers);
      setLoading(false);
    }
    fetchData();
  }, []);

  const analytics = useMemo(() => {
    if (!sessions.length) return { totalHours: 0, activeNow: 0, chartData: [] };

    let totalMinutes = 0;
    let activeNow = 0;
    
    // Group by date for chart
    const dateMap = {};

    sessions.forEach(entry => {
      const netMinutes = calculateNetWorkTime(entry.start_time, entry.pauses, entry.end_time || dayjs());
      totalMinutes += netMinutes;
      
      if (entry.status !== 'ended') {
        activeNow += 1;
      }

      const dStr = dayjs(entry.start_time).format('MMM DD');
      if (!dateMap[dStr]) dateMap[dStr] = 0;
      dateMap[dStr] += Number((netMinutes / 60).toFixed(1));
    });

    const chartData = Object.keys(dateMap).map(d => ({
      date: d,
      hours: dateMap[d]
    }));

    return {
      totalHours: (totalMinutes / 60).toFixed(1),
      activeNow,
      chartData
    };
  }, [sessions]);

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
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Global Organization Reports</h1>
        <p className="text-slate-500 mt-1">Aggregate analytics for all active employees.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard 
          title="Total Registered Employees"
          value={users.length.toString()}
          icon={Users}
          description="Total users across the platform."
        />
        <StatCard 
          title="Total Company Hours"
          value={`${analytics.totalHours}h`}
          icon={TrendingUp}
          description="Total net hours logged globally."
        />
        <StatCard 
          title="Active Right Now"
          value={analytics.activeNow.toString()}
          icon={Activity}
          trend="up"
          description="Employees currently clocked in."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle><TrendingUp className="w-4 h-4 text-brand-primary" /> Global Hours Trend</CardTitle>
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
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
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
