import { useState, useMemo, useCallback } from "react";

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  date: Date;
}

const DAYS_PER_WEEK = 7;

export const useCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Memoized today's date to avoid recreating on every render
  const today = useMemo(() => new Date(), []);

  // Calendar helper functions
  const getDaysInMonth = useCallback((date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }, []);

  const getFirstDayOfMonth = useCallback((date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  }, []);

  const getLastDayOfPreviousMonth = useCallback((date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 0).getDate();
  }, []);

  // Calculate required number of weeks for the calendar
  const getRequiredWeeks = useCallback(
    (date: Date): number => {
      const daysInMonth = getDaysInMonth(date);
      const firstDay = getFirstDayOfMonth(date);

      // Calculate total days needed: previous month trailing + current month + next month leading
      const totalDays = firstDay + daysInMonth;

      // Calculate weeks needed (round up)
      const weeksNeeded = Math.ceil(totalDays / DAYS_PER_WEEK);

      // Ensure minimum 5 weeks and maximum 6 weeks
      return Math.max(5, Math.min(6, weeksNeeded));
    },
    [getDaysInMonth, getFirstDayOfMonth]
  );

  const isToday = useCallback(
    (day: number, month: number, year: number): boolean => {
      return (
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear()
      );
    },
    [today]
  );

  // Navigation functions (memoized to prevent unnecessary re-renders)
  const goToPreviousMonth = useCallback(() => {
    setCurrentDate(
      (prevDate) => new Date(prevDate.getFullYear(), prevDate.getMonth() - 1, 1)
    );
  }, []);

  const goToNextMonth = useCallback(() => {
    setCurrentDate(
      (prevDate) => new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 1)
    );
  }, []);

  // Generate calendar days (memoized for performance)
  const calendarDays = useMemo((): CalendarDay[] => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const lastDayOfPrevMonth = getLastDayOfPreviousMonth(currentDate);
    const days: CalendarDay[] = [];

    // Previous month's trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = lastDayOfPrevMonth - i;
      days.push({
        day,
        isCurrentMonth: false,
        isToday: false,
        date: new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - 1,
          day
        ),
      });
    }

    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const isTodayDate = isToday(
        day,
        currentDate.getMonth(),
        currentDate.getFullYear()
      );
      days.push({
        day,
        isCurrentMonth: true,
        isToday: isTodayDate,
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), day),
      });
    }

    // Next month's leading days - use dynamic number of weeks
    const requiredWeeks = getRequiredWeeks(currentDate);
    const totalCalendarDays = requiredWeeks * DAYS_PER_WEEK;
    const remainingDays = totalCalendarDays - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        isToday: false,
        date: new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1,
          day
        ),
      });
    }

    return days;
  }, [
    currentDate,
    getDaysInMonth,
    getFirstDayOfMonth,
    getLastDayOfPreviousMonth,
    getRequiredWeeks,
    isToday,
  ]);

  return {
    currentDate,
    calendarDays,
    goToPreviousMonth,
    goToNextMonth,
  };
};
