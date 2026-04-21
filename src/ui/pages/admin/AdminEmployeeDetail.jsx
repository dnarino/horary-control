import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardHeader, CardTitle } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { ArrowLeft, Calendar, Clock, Coffee, CheckCircle } from 'lucide-react';
import { supabaseMock } from '../../../infrastructure/supabaseMock';
import { calculateNetWorkTime } from '../../../infrastructure/dateUtils';
import dayjs from 'dayjs';
import { cn } from '../../../core/utils/cn';

export function AdminEmployeeDetail() {
  const { userId } = useParams();
  const [employee, setEmployee] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [empData, empSessions] = await Promise.all([
        supabaseMock.getUserById(userId),
        supabaseMock.getSessionsByUserId(userId)
      ]);
      setEmployee(empData);
      setSessions(empSessions);
      setLoading(false);
    }
    fetchData();
  }, [userId]);

  // Calendar Logic (Current Month)
  const today = dayjs();
  const daysInMonth = today.daysInMonth();
  const startOfMonth = today.startOf('month').day(); // 0 is Sunday
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: startOfMonth }, (_, i) => i);

  // Group sessions by date
  const sessionMap = sessions.reduce((acc, session) => {
    const dStr = dayjs(session.start_time).format('YYYY-MM-DD');
    if (!acc[dStr]) acc[dStr] = [];
    acc[dStr].push(session);
    return acc;
  }, {});

  const selectedSessions = sessionMap[selectedDate] || [];

  const formatDuration = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    return `${h}h ${m}m`;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!employee) {
    return (
      <DashboardLayout>
        <div className="text-center mt-20">
          <h2 className="text-2xl font-bold text-slate-800">Employee not found</h2>
          <Link to="/admin/team" className="text-brand-primary hover:underline mt-4 inline-block">Return to Team</Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <header className="mb-8">
        <Link to="/admin/team" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-primary mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Team
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={employee.avatar} alt={employee.full_name} className="w-16 h-16 rounded-full border-4 border-white shadow-md" />
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{employee.full_name}</h1>
              <p className="text-slate-500 font-medium">{employee.role} &bull; {employee.dept_id}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Employee ID</p>
            <p className="font-mono text-slate-700">{employee.employee_id || employee.id}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Widget */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle><Calendar className="w-4 h-4 text-brand-primary" /> Schedule & Attendance</CardTitle>
          </CardHeader>
          <div className="mt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">{today.format('MMMM YYYY')}</h3>
            </div>
            
            {/* Days of week */}
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
            </div>
            
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {blanks.map(b => (
                <div key={`blank-${b}`} className="h-14 md:h-20 bg-slate-50/50 rounded-xl border border-slate-100"></div>
              ))}
              
              {days.map(d => {
                const currentDateStr = today.date(d).format('YYYY-MM-DD');
                const hasSession = !!sessionMap[currentDateStr];
                const isSelected = selectedDate === currentDateStr;
                const isToday = d === today.date();

                return (
                  <button 
                    key={d}
                    onClick={() => setSelectedDate(currentDateStr)}
                    className={cn(
                      "h-14 md:h-20 p-2 rounded-xl border transition-all flex flex-col items-start justify-start relative",
                      isSelected 
                        ? "border-brand-primary bg-brand-primary/5 ring-2 ring-brand-primary/20" 
                        : "border-slate-200 bg-white hover:border-brand-accent hover:shadow-sm"
                    )}
                  >
                    <span className={cn(
                      "text-sm font-semibold w-6 h-6 flex items-center justify-center rounded-full",
                      isToday ? "bg-slate-900 text-white" : "text-slate-700"
                    )}>
                      {d}
                    </span>
                    {hasSession && (
                      <div className="mt-auto self-center">
                        <div className="w-2 h-2 rounded-full bg-brand-accent shadow-[0_0_8px_rgba(163,230,53,0.8)]"></div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Selected Date Detail Panel */}
        <Card className="lg:col-span-1 bg-slate-50 border-none shadow-inner h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 text-lg">
              {dayjs(selectedDate).format('MMMM D, YYYY')}
            </h3>
            {dayjs(selectedDate).isSame(today, 'day') && (
              <Badge variant="primary">Today</Badge>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {selectedSessions.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-400">
                <Coffee className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm font-medium">No time entries recorded.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {selectedSessions.map(session => {
                  const netMinutes = calculateNetWorkTime(session.start_time, session.pauses, session.end_time || dayjs());
                  
                  return (
                    <div key={session.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative">
                      {/* Timeline Line */}
                      <div className="absolute left-[31px] top-12 bottom-6 w-0.5 bg-slate-100"></div>
                      
                      <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                           <Badge variant={session.status === 'working' ? 'success' : session.status === 'paused' ? 'warning' : 'default'}>
                             {session.status.toUpperCase()}
                           </Badge>
                           <Badge variant="outline" className="text-slate-500 ml-2">
                             {session.group_name || 'Personal Workspace'}
                           </Badge>
                        </div>
                        <p className="text-sm font-bold text-slate-900">{formatDuration(netMinutes)} Net</p>
                      </div>

                      <div className="space-y-4">
                        {/* Clock In */}
                        <div className="flex items-start gap-4 relative z-10">
                          <div className="w-8 h-8 rounded-full bg-brand-accent/20 flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4 text-brand-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{dayjs(session.start_time).format('hh:mm A')}</p>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Clock In</p>
                          </div>
                        </div>

                        {/* Pauses */}
                        {session.pauses.map((pause, idx) => {
                           const duration = pause.end ? dayjs(pause.end).diff(dayjs(pause.start), 'minute') : dayjs().diff(dayjs(pause.start), 'minute');
                           return (
                             <div key={pause.id || idx} className="flex items-start gap-4 relative z-10 ml-1">
                               <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                                 <Coffee className="w-3 h-3 text-amber-600" />
                               </div>
                               <div>
                                 <p className="text-sm font-bold text-slate-700">
                                   {dayjs(pause.start).format('hh:mm A')} {pause.end && `- ${dayjs(pause.end).format('hh:mm A')}`}
                                 </p>
                                 <p className="text-xs font-medium text-slate-400">Break • {duration}m</p>
                               </div>
                             </div>
                           );
                        })}

                        {/* Clock Out or Ongoing */}
                        <div className="flex items-start gap-4 relative z-10">
                          {session.end_time ? (
                            <>
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                                <CheckCircle className="w-4 h-4 text-slate-600" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900">{dayjs(session.end_time).format('hh:mm A')}</p>
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Clock Out</p>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-blue-600">In Progress</p>
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Current Status</p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

    </DashboardLayout>
  );
}
