import React from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { Activity } from 'lucide-react';
import dayjs from 'dayjs';

export function ActivityLogWidget({ session }) {
  if (!session) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle><Activity className="w-4 h-4 text-slate-400" /> Activity Log</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-center h-40 text-sm text-slate-400">
          No activity today
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle><Activity className="w-4 h-4 text-brand-primary" /> Activity Log</CardTitle>
        <span className="text-xs text-slate-400">Today</span>
      </CardHeader>
      
      <div className="flex-1 overflow-auto pr-2 space-y-6 mt-4 relative">
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-slate-100 z-0"></div>
        
        <div className="relative z-10 flex gap-4">
          <div className="w-6 h-6 rounded-full bg-brand-primary/20 border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5">
            <div className="w-2 h-2 rounded-full bg-brand-primary"></div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800">Clocked In</p>
            <p className="text-xs text-slate-500">{dayjs(session.start_time).format('hh:mm A')}</p>
          </div>
        </div>

        {session.pauses.map((pause, idx) => (
          <React.Fragment key={pause.id}>
            <div className="relative z-10 flex gap-4">
              <div className="w-6 h-6 rounded-full bg-yellow-100 border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">Started Break</p>
                <p className="text-xs text-slate-500">{dayjs(pause.start).format('hh:mm A')}</p>
              </div>
            </div>
            
            {pause.end && (
              <div className="relative z-10 flex gap-4">
                <div className="w-6 h-6 rounded-full bg-brand-accent/30 border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-lime-600"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">Resumed Work</p>
                  <p className="text-xs text-slate-500">{dayjs(pause.end).format('hh:mm A')}</p>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}

        {session.status === 'ended' && (
          <div className="relative z-10 flex gap-4">
             <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5">
               <div className="w-2 h-2 rounded-full bg-slate-600"></div>
             </div>
             <div>
               <p className="text-sm font-medium text-slate-800">Clocked Out</p>
               <p className="text-xs text-slate-500">Shift completed</p>
             </div>
          </div>
        )}
      </div>
    </Card>
  );
}
