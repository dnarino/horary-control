import React from 'react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Card } from '../components/Card';
import { Table, TableHeader, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { useTimeEntries } from '../../core/hooks/useTimeEntries';
import { calculateNetWorkTime } from '../../infrastructure/dateUtils';
import dayjs from 'dayjs';

export function TimeEntries() {
  const { entries, loading } = useTimeEntries();

  const formatDuration = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  return (
    <DashboardLayout>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Time Entries</h1>
        <p className="text-slate-500 mt-1">Review your detailed clock-ins and outs.</p>
      </header>

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <p>No time entries found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Workspace</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Total Break</TableHead>
                <TableHead className="text-right">Net Work Time</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {entries.map((entry) => {
                const netMinutes = calculateNetWorkTime(entry.start_time, entry.pauses, entry.end_time || dayjs());
                
                // Calculate Total Break manually for UI display
                const breakMinutes = entry.pauses.reduce((acc, p) => {
                  if (!p.start) return acc;
                  const end = p.end || dayjs();
                  return acc + dayjs(end).diff(dayjs(p.start), 'minute');
                }, 0);

                return (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">
                      {dayjs(entry.start_time).format('MMM DD, YYYY')}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-slate-600 bg-slate-50">
                        {entry.group_name || 'Personal Workspace'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={entry.status === 'working' ? 'success' : entry.status === 'paused' ? 'warning' : 'default'}>
                        {entry.status === 'working' ? 'Active' : entry.status === 'paused' ? 'On Break' : 'Completed'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {dayjs(entry.start_time).format('hh:mm A')}
                    </TableCell>
                    <TableCell>
                      {entry.end_time ? dayjs(entry.end_time).format('hh:mm A') : '-'}
                    </TableCell>
                    <TableCell>
                      {breakMinutes > 0 ? formatDuration(breakMinutes) : '-'}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-slate-900">
                      {formatDuration(netMinutes)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </DashboardLayout>
  );
}
