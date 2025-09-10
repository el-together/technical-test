import React from 'react';
import { TouchableOpacity, Text, ScrollView, StyleSheet } from 'react-native';
import { Event } from '../types';
import EventItem from './EventItem';

interface CalendarDay {
  date: number;
  month: 'previous' | 'current' | 'next';
  dateObj: Date;
}

interface DayCellProps {
  day: CalendarDay;
  events: Event[];
  isToday: boolean;
  onDayPress: (day: CalendarDay) => void;
  onEventPress: (event: Event) => void;
}

export default function DayCell({ day, events, isToday, onDayPress, onEventPress }: DayCellProps) {
  const isCurrentMonth = day.month === 'current';
  
  return (
    <TouchableOpacity
      style={[
        styles.dayCell,
        !isCurrentMonth && styles.otherMonthDay,
        isToday && styles.todayCell,
      ]}
      onPress={() => onDayPress(day)}
      disabled={!isCurrentMonth}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.dayNumber,
          !isCurrentMonth && styles.otherMonthDayText,
          isToday && styles.todayText,
        ]}
      >
        {day.date}
      </Text>
      <ScrollView 
        style={styles.eventsContainer}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {events.slice(0, 3).map((event) => (
          <EventItem
            key={event.id}
            event={event}
            onPress={onEventPress}
          />
        ))}
        {events.length > 3 && (
          <Text style={styles.moreEvents}>+{events.length - 3} more</Text>
        )}
      </ScrollView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  dayCell: {
    width: '14.28%',
    height: 120,
    padding: 4,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  otherMonthDay: {
    backgroundColor: '#fafafa',
  },
  todayCell: {
    backgroundColor: '#e3f2fd',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  otherMonthDayText: {
    color: '#ccc',
  },
  todayText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  eventsContainer: {
    flex: 1,
    maxHeight: 80,
  },
  moreEvents: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
  },
});
