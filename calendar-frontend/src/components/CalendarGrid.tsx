import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Event, CalendarDay } from '../types';
import DayCell from './DayCell';
import { getCalendarDays, getEventsForDay, isToday } from '../utils/calendarHelpers';

interface CalendarGridProps {
  currentDate: Date;
  events: Event[];
  onDayPress: (day: CalendarDay) => void;
  onEventPress: (event: Event) => void;
}

export default function CalendarGrid({ currentDate, events, onDayPress, onEventPress }: CalendarGridProps) {
  const calendarDays = getCalendarDays(currentDate);

  return (
    <View style={styles.calendarGrid}>
      <View style={styles.daysContainer}>
        {calendarDays.map((day, index) => {
          const dayEvents = getEventsForDay(day.dateObj, events);
          const isTodayDate = isToday(day.dateObj);

          return (
            <DayCell
              key={index}
              day={day}
              events={dayEvents}
              isToday={isTodayDate}
              onDayPress={onDayPress}
              onEventPress={onEventPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendarGrid: {
    backgroundColor: '#fff',
    minHeight: 600,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 20,
  },
});
