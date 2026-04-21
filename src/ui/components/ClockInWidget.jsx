import React from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { Play, Pause, Square, Clock } from 'lucide-react';

export function ClockInWidget({ session, netMinutes, activeDurationSeconds, actions }) {
  const isWorking = session?.status === 'working';
  const isPaused = session?.status === 'paused';
  const isEnded = session?.status === 'ended';

  const formatDuration = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const hrs = Math.floor(netMinutes / 60);
  const mins = netMinutes % 60;

  return (
    <Card className="col-span-1 md:col-span-2 lg:col-span-1 relative overflow-hidden flex flex-col h-full">
      <CardHeader>
        <CardTitle>
          <Clock className="w-4 h-4 text-brand-primary" />
          Time Tracker
        </CardTitle>
        <Badge variant={isWorking ? 'success' : isPaused ? 'warning' : 'default'}>
          {isWorking ? 'Active' : isPaused ? 'On Break' : isEnded ? 'Shift Ended' : 'Not Started'}
        </Badge>
      </CardHeader>
      
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <div className="relative mb-8 flex justify-center items-center w-full">
          {/* Main Bubble */}
          <div className="w-48 h-48 rounded-full bg-brand-primary/10 border-[8px] border-brand-primary/20 flex flex-col items-center justify-center relative z-10 shadow-lg">
             <span className="text-4xl font-bold text-slate-800">{hrs}h {mins}m</span>
             <span className="text-sm text-slate-500 font-medium mt-1">Net Work Time</span>
          </div>
          
          {/* Smaller overlapping bubble representing current active stretch */}
          {(isWorking || isPaused) && (
            <div className="absolute -bottom-4 -right-2 w-24 h-24 rounded-full bg-brand-accent flex flex-col items-center justify-center shadow-md z-20 animate-in fade-in zoom-in">
              <span className="text-lg font-bold text-slate-900">
                {Math.floor(activeDurationSeconds / 60)}m
              </span>
              <span className="text-[10px] text-slate-700 font-medium">Session</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 justify-center w-full mt-auto">
          {!session || isEnded ? (
             <Button variant="primary" className="w-full" onClick={actions.clockIn}>
               <Play className="w-4 h-4 mr-2" /> Clock In
             </Button>
          ) : (
            <>
              {isWorking && (
                <Button variant="outline" className="flex-1" onClick={actions.startPause}>
                  <Pause className="w-4 h-4 mr-2" /> Break
                </Button>
              )}
              {isPaused && (
                <Button variant="secondary" className="flex-1" onClick={actions.endPause}>
                  <Play className="w-4 h-4 mr-2" /> Resume
                </Button>
              )}
              <Button variant="dark" className="flex-1" onClick={actions.clockOut}>
                <Square className="w-4 h-4 mr-2" /> Clock Out
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
