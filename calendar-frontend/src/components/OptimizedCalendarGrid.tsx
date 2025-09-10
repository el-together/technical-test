import React, { memo, useMemo } from 'react';
import { View, StyleSheet, VirtualizedList } from 'react-native';
import { Event, CalendarDay } from '../types';
import DayCell from './DayCell';
import { getCalendarDays, isToday } from '../utils/calendarHelpers';
import { useCachedValue } from '../hooks/useOptimizedState';

interface OptimizedCalendarGridProps {
  currentDate: Date;
  events: Event[];
  onDayPress: (day: CalendarDay) => void;
  onEventPress: (event: Event) => void;
}

const MemoizedDayCell = memo(DayCell, (prevProps, nextProps) => {
  return (
    prevProps.day.date === nextProps.day.date &&
    prevProps.day.month === nextProps.day.month &&
    prevProps.isToday === nextProps.isToday &&
    prevProps.events.length === nextProps.events.length &&
    prevProps.events.every((event, index) => 
      event.id === nextProps.events[index]?.id
    )
  );
});

const OptimizedCalendarGrid: React.FC<OptimizedCalendarGridProps> = ({
  currentDate,
  events,
  onDayPress,
  onEventPress,
}) => {
  const calendarDays = useCachedValue(
    getCalendarDays,
    [currentDate] as const,
    12
  );

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, Event[]>();
    
    events.forEach(event => {
      const eventDate = new Date(event.startDate);
      const dateKey = `${eventDate.getFullYear()}-${eventDate.getMonth()}-${eventDate.getDate()}`;
      
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(event);
    });
    
    return grouped;
  }, [events]);

  const renderDay = ({ item: day, index }: { item: CalendarDay; index: number }) => {
    const dayEvents = useMemo(() => {
      const dateKey = `${day.dateObj.getFullYear()}-${day.dateObj.getMonth()}-${day.dateObj.getDate()}`;
      return eventsByDate.get(dateKey) || [];
    }, [day.dateObj, eventsByDate]);

    const isTodayDate = useMemo(() => isToday(day.dateObj), [day.dateObj]);

    return (
      <MemoizedDayCell
        key={`${day.dateObj.getTime()}`}
        day={day}
        events={dayEvents}
        isToday={isTodayDate}
        onDayPress={onDayPress}
        onEventPress={onEventPress}
      />
    );
  };

  const weeks = useMemo(() => {
    const weekGroups: CalendarDay[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      weekGroups.push(calendarDays.slice(i, i + 7));
    }
    return weekGroups;
  }, [calendarDays]);

  const renderWeek = ({ item: week, index }: { item: CalendarDay[]; index: number }) => (
    <View style={styles.weekRow} key={index}>
      {week.map((day, dayIndex) => renderDay({ item: day, index: dayIndex }).props.children)}
    </View>
  );

  const getItemCount = () => weeks.length;
  const getItem = (data: CalendarDay[][], index: number) => data[index];
  const getItemLayout = (_: any, index: number) => ({
    length: WEEK_HEIGHT,
    offset: WEEK_HEIGHT * index,
    index,
  });

  return (
    <View style={styles.calendarGrid}>
      <VirtualizedList
        data={weeks}
        renderItem={renderWeek}
        getItemCount={getItemCount}
        getItem={getItem}
        getItemLayout={getItemLayout}
        keyExtractor={(_, index) => `week-${index}`}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={6}
        scrollEventThrottle={16}
      />
    </View>
  );
};

const WEEK_HEIGHT = 80;

const styles = StyleSheet.create({
  calendarGrid: {
    backgroundColor: '#fff',
    minHeight: 480,
  },
  weekRow: {
    flexDirection: 'row',
    height: WEEK_HEIGHT,
  },
});

export default memo(OptimizedCalendarGrid);

export const usePerformanceMonitor = (componentName: string) => {
  const renderCountRef = React.useRef(0);
  const lastRenderTime = React.useRef(Date.now());
  
  React.useEffect(() => {
    renderCountRef.current += 1;
    const now = Date.now();
    const timeSinceLastRender = now - lastRenderTime.current;
    
    if (__DEV__) {
    }
    
    lastRenderTime.current = now;
  });

  return renderCountRef.current;
};