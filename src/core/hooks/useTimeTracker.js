import { useState, useEffect } from 'react';
import { supabaseMock } from '../../infrastructure/supabaseMock';
import { calculateNetWorkTime, calculateDurationSeconds } from '../../infrastructure/dateUtils';
import dayjs from 'dayjs';

export function useTimeTracker() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [netMinutes, setNetMinutes] = useState(0);
  const [activeDurationSeconds, setActiveDurationSeconds] = useState(0);

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      const [prof, stngs, currSession] = await Promise.all([
        supabaseMock.getProfile(),
        supabaseMock.getSettings(),
        supabaseMock.getCurrentSession()
      ]);
      setProfile(prof);
      setSettings(stngs);
      setSession(currSession);
      setLoading(false);
    }
    loadInitialData();
  }, []);

  // Update timer every second
  useEffect(() => {
    let interval;
    if (session && session.status !== 'ended') {
      interval = setInterval(() => {
        // Compute active duration of the current stretch
        if (session.status === 'working') {
          const lastPause = session.pauses[session.pauses.length - 1];
          const stretchStart = lastPause?.end ? lastPause.end : session.start_time;
          setActiveDurationSeconds(calculateDurationSeconds(stretchStart, dayjs()));
        } else {
          setActiveDurationSeconds(0);
        }

        // Compute total net minutes
        const net = calculateNetWorkTime(session.start_time, session.pauses);
        
        // Auto-rest logic mock application
        let finalNet = net;
        if (settings && net > settings.auto_rest_threshold) {
          finalNet = net - settings.auto_rest_deduction;
        }
        
        setNetMinutes(finalNet);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [session, settings]);

  const clockIn = async () => {
    setLoading(true);
    const newSession = await supabaseMock.clockIn();
    setSession(newSession);
    setLoading(false);
  };

  const startPause = async () => {
    setLoading(true);
    const updated = await supabaseMock.startPause();
    if (updated) setSession(updated);
    setLoading(false);
  };

  const endPause = async () => {
    setLoading(true);
    const updated = await supabaseMock.endPause();
    if (updated) setSession(updated);
    setLoading(false);
  };

  const clockOut = async () => {
    setLoading(true);
    const updated = await supabaseMock.clockOut();
    if (updated) setSession(updated);
    setLoading(false);
  };

  return {
    session,
    profile,
    settings,
    loading,
    netMinutes,
    activeDurationSeconds,
    actions: { clockIn, startPause, endPause, clockOut }
  };
}
