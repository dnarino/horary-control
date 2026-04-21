import { useState, useEffect } from 'react';
import { supabaseMock } from '../../infrastructure/supabaseMock';

export function useTimeEntries() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEntries() {
      setLoading(true);
      try {
        const data = await supabaseMock.getTimeEntries();
        setEntries(data);
      } catch (err) {
        console.error("Failed to fetch time entries", err);
      } finally {
        setLoading(false);
      }
    }
    fetchEntries();
  }, []);

  return { entries, loading };
}
