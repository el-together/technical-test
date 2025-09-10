import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  AccessibilityInfo,
  findNodeHandle,
} from 'react-native';
import { Event, CalendarDay } from '../types';

interface AccessibleDayCellProps {
  day: CalendarDay;
  events: Event[];
  isToday: boolean;
  onDayPress: (day: CalendarDay) => void;
  onEventPress: (event: Event) => void;
}

export const AccessibleDayCell: React.FC<AccessibleDayCellProps> = ({
  day,
  events,
  isToday,
  onDayPress,
  onEventPress,
}) => {
  const cellRef = React.useRef<View>(null);

  const getAccessibilityLabel = () => {
    const dayOfWeek = day.dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    const monthDay = day.dateObj.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: day.month !== 'current' ? 'numeric' : undefined
    });
    
    let label = `${dayOfWeek}, ${monthDay}`;
    
    if (isToday) {
      label += ', Today';
    }
    
    if (day.month !== 'current') {
      label += day.month === 'previous' ? ', Previous month' : ', Next month';
    }
    
    if (events.length > 0) {
      label += `, ${events.length} event${events.length > 1 ? 's' : ''}`;
      
      const eventTitles = events.slice(0, 2).map(e => e.title).join(', ');
      if (eventTitles) {
        label += `: ${eventTitles}`;
        if (events.length > 2) {
          label += ` and ${events.length - 2} more`;
        }
      }
    } else {
      label += ', No events';
    }
    
    return label;
  };

  const getAccessibilityHint = () => {
    if (day.month !== 'current') {
      return 'Double tap to navigate to this month and select date';
    }
    return events.length > 0 
      ? 'Double tap to view or create events for this date'
      : 'Double tap to create an event for this date';
  };

  const handlePress = () => {
    AccessibilityInfo.announceForAccessibility(
      `Selected ${day.dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      })}`
    );
    onDayPress(day);
  };

  const handleEventPress = (event: Event) => {
    AccessibilityInfo.announceForAccessibility(`Selected event: ${event.title}`);
    onEventPress(event);
  };

  return (
    <TouchableOpacity
      ref={cellRef}
      style={[
        styles.dayCell,
        isToday && styles.todayCell,
        day.month !== 'current' && styles.otherMonthCell,
      ]}
      onPress={handlePress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={getAccessibilityLabel()}
      accessibilityHint={getAccessibilityHint()}
      accessibilityState={{
        selected: isToday,
        disabled: false,
      }}
    >
      <Text
        style={[
          styles.dayText,
          isToday && styles.todayText,
          day.month !== 'current' && styles.otherMonthText,
        ]}
      >
        {day.date}
      </Text>
      
      {events.length > 0 && (
        <View 
          style={styles.eventsContainer}
          accessible={false}
        >
          {events.slice(0, 3).map((event, index) => (
            <TouchableOpacity
              key={event.id}
              style={[styles.eventIndicator, { backgroundColor: event.user.color }]}
              onPress={() => handleEventPress(event)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`Event: ${event.title}, ${new Date(event.startDate).toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit' 
              })}`}
              accessibilityHint="Double tap to view event details"
            />
          ))}
          {events.length > 3 && (
            <View 
              style={styles.moreEventsIndicator}
              accessible={true}
              accessibilityLabel={`${events.length - 3} more events`}
            >
              <Text style={styles.moreEventsText}>+{events.length - 3}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

interface AccessibleMonthNavigationProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

export const AccessibleMonthNavigation: React.FC<AccessibleMonthNavigationProps> = ({
  currentDate,
  onPreviousMonth,
  onNextMonth,
}) => {
  const currentMonthYear = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const previousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1);
  const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1);

  const previousMonthName = previousMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const nextMonthName = nextMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePreviousMonth = () => {
    AccessibilityInfo.announceForAccessibility(`Navigated to ${previousMonthName}`);
    onPreviousMonth();
  };

  const handleNextMonth = () => {
    AccessibilityInfo.announceForAccessibility(`Navigated to ${nextMonthName}`);
    onNextMonth();
  };

  return (
    <View 
      style={styles.navigationContainer}
      accessible={true}
      accessibilityRole="toolbar"
      accessibilityLabel={`Calendar navigation. Current month: ${currentMonthYear}`}
    >
      <TouchableOpacity
        style={styles.navButton}
        onPress={handlePreviousMonth}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Previous month, ${previousMonthName}`}
        accessibilityHint="Double tap to go to previous month"
      >
        <Text style={styles.navButtonText}>‹</Text>
      </TouchableOpacity>

      <View 
        style={styles.currentMonthContainer}
        accessible={true}
        accessibilityRole="header"
        accessibilityLabel={`Current month: ${currentMonthYear}`}
      >
        <Text style={styles.currentMonthText}>{currentMonthYear}</Text>
      </View>

      <TouchableOpacity
        style={styles.navButton}
        onPress={handleNextMonth}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Next month, ${nextMonthName}`}
        accessibilityHint="Double tap to go to next month"
      >
        <Text style={styles.navButtonText}>›</Text>
      </TouchableOpacity>
    </View>
  );
};

interface AccessibleEventItemProps {
  event: Event;
  onPress: (event: Event) => void;
}

export const AccessibleEventItem: React.FC<AccessibleEventItemProps> = ({
  event,
  onPress,
}) => {
  const startTime = new Date(event.startDate).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const endTime = new Date(event.endDate).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const duration = Math.round(
    (new Date(event.endDate).getTime() - new Date(event.startDate).getTime()) / (1000 * 60)
  );

  const accessibilityLabel = [
    `Event: ${event.title}`,
    event.description && `Description: ${event.description}`,
    `Time: ${startTime} to ${endTime}`,
    `Duration: ${duration} minutes`,
    `Created by: ${event.user.email}`,
  ].filter(Boolean).join('. ');

  const handlePress = () => {
    AccessibilityInfo.announceForAccessibility(`Selected ${event.title}`);
    onPress(event);
  };

  return (
    <TouchableOpacity
      style={[styles.eventItem, { borderLeftColor: event.user.color }]}
      onPress={handlePress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Double tap to view event details and options"
    >
      <View style={styles.eventHeader}>
        <Text style={styles.eventTitle} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={styles.eventTime}>
          {startTime} - {endTime}
        </Text>
      </View>
      
      {event.description && (
        <Text 
          style={styles.eventDescription}
          numberOfLines={2}
          accessible={false}
        >
          {event.description}
        </Text>
      )}
      
      <View style={styles.eventFooter}>
        <View style={[styles.userIndicator, { backgroundColor: event.user.color }]} />
        <Text style={styles.eventUser}>{event.user.email}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    padding: 4,
    margin: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  todayCell: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  otherMonthCell: {
    backgroundColor: '#f5f5f5',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  todayText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  otherMonthText: {
    color: '#999',
  },
  eventsContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    gap: 2,
  },
  eventIndicator: {
    width: '90%',
    height: 4,
    borderRadius: 2,
    marginBottom: 1,
  },
  moreEventsIndicator: {
    backgroundColor: '#666',
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  moreEventsText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  currentMonthContainer: {
    flex: 1,
    alignItems: 'center',
  },
  currentMonthText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  eventItem: {
    backgroundColor: '#fff',
    padding: 12,
    marginVertical: 4,
    marginHorizontal: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  eventUser: {
    fontSize: 12,
    color: '#999',
  },
});