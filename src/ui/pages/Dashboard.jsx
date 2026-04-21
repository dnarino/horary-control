import React, { useEffect, useState } from 'react';
import { useTimeTracker } from '../../core/hooks/useTimeTracker';
import { supabaseMock } from '../../infrastructure/supabaseMock';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ClockInWidget } from '../components/ClockInWidget';
import { ActivityLogWidget } from '../components/ActivityLogWidget';
import { WeeklyChartWidget } from '../components/WeeklyChartWidget';
import { StatCard } from '../components/StatCard';
import { Calendar, CheckCircle, AlertTriangle } from 'lucide-react';

export function Dashboard() {
  const { session, profile, loading, netMinutes, activeDurationSeconds, actions } = useTimeTracker();
  const [summaries, setSummaries] = useState([]);

  useEffect(() => {
    supabaseMock.getWeeklySummaries().then(setSummaries);
  }, []);

  if (loading && !profile) {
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
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Horary Overview</h1>
          <p className="text-slate-500 mt-1">Take control of your work hours today.</p>
        </div>
        
        {profile && (
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-slate-900">{profile.full_name}</p>
              <p className="text-xs text-slate-500">{profile.role}</p>
            </div>
            <img src={profile.avatar} alt={profile.full_name} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <ClockInWidget 
          session={session} 
          netMinutes={netMinutes} 
          activeDurationSeconds={activeDurationSeconds}
          actions={actions}
        />
        
        <div className="flex flex-col gap-6">
          <StatCard 
            title="Weekly Balance"
            value="32.5h"
            icon={Calendar}
            trend="up"
            trendValue="+2.5h"
            description="You are ahead of your standard weekly hours."
          />
          <WeeklyChartWidget summaries={summaries} />
        </div>

        <div className="flex flex-col gap-6">
          <StatCard 
            title="Punctuality"
            value="98%"
            icon={CheckCircle}
            trend="up"
            trendValue="+1%"
            description="Great job arriving on time this month."
          />
          <ActivityLogWidget session={session} />
        </div>
      </div>
    </DashboardLayout>
  );
}
