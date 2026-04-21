import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(duration);
dayjs.extend(isSameOrAfter);

/**
 * Agnostic Date Wrapper for Day.js to prevent tight coupling.
 */

export const getCurrentDate = () => dayjs();
export const formatDate = (date, format = 'YYYY-MM-DD') => dayjs(date).format(format);
export const formatTime = (date, format = 'HH:mm') => dayjs(date).format(format);

export const calculateDurationMinutes = (start, end) => {
  if (!start || !end) return 0;
  return dayjs(end).diff(dayjs(start), 'minute');
};

export const calculateDurationSeconds = (start, end) => {
  if (!start || !end) return 0;
  return dayjs(end).diff(dayjs(start), 'second');
};

export const calculateNetWorkTime = (sessionStart, pauses, currentTime = getCurrentDate()) => {
  if (!sessionStart) return 0;
  
  const totalElapsed = calculateDurationMinutes(sessionStart, currentTime);
  
  const totalPauseMinutes = pauses.reduce((acc, pause) => {
    if (!pause.start) return acc;
    const end = pause.end || currentTime;
    return acc + calculateDurationMinutes(pause.start, end);
  }, 0);
  
  return Math.max(0, totalElapsed - totalPauseMinutes);
};
