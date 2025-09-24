import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Event } from '../types';

interface CalendarContainerProps {
  currentMonth: number;
  currentYear: number;
  calendarDays: any[];
  events: Event[];
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onJumpToDate?: (date: Date) => void;
  onDayPress?: (date: Date, events: Event[]) => void;
}

const CalendarContainer: React.FC<CalendarContainerProps> = ({
  currentMonth,
  currentYear,
  calendarDays,
  events,
  onPreviousMonth,
  onNextMonth,
  onJumpToDate,
  onDayPress,
}: CalendarContainerProps) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(currentYear, currentMonth, 1));

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const handleJumpToDate = () => {
    if (onJumpToDate) {
      onJumpToDate(selectedDate);
    }
    setShowDatePicker(false);
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const renderDatePicker = () => {
    if (!showDatePicker) return null;

    if (Platform.OS === 'ios') {
      return (
        <Modal
          transparent={true}
          animationType="slide"
          visible={showDatePicker}
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerContainer}>
              <View style={styles.pickerButtons}>
                <TouchableOpacity
                  style={styles.pickerCancelButton}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={styles.pickerCancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.pickerTitle}>Jump to Date</Text>
                <TouchableOpacity
                  style={styles.pickerSelectButton}
                  onPress={handleJumpToDate}
                >
                  <Text style={styles.pickerSelectText}>Go</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
                textColor="#000"
              />
            </View>
          </View>
        </Modal>
      );
    } else {
      // Android
      return (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate && onJumpToDate) {
              onJumpToDate(selectedDate);
            }
          }}
        />
      );
    }
  };

  return (
    <View style={styles.calendarContainer}>
      {/* Calendar Header */}
      <View style={styles.calendarHeader}>
        <TouchableOpacity onPress={onPreviousMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>‹</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setShowDatePicker(true)} 
          style={styles.monthYearContainer}
        >
          <Text style={styles.monthYearText}>
            {monthNames[currentMonth]} {currentYear}
          </Text>
          <Text style={styles.jumpHint}>Tap to jump</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onNextMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day Names Row */}
      <View style={styles.dayNamesRow}>
        {dayNames.map((dayName) => (
          <Text key={dayName} style={styles.dayName}>
            {dayName}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {calendarDays.map((dayData, index) => {
          const dayEvents = getEventsForDate(dayData.date);
          
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                dayData.isToday && styles.todayCell,
                !dayData.isCurrentMonth && styles.otherMonthCell,
              ]}
              onPress={() => onDayPress?.(dayData.date, dayEvents)}
            >
              <Text
                style={[
                  styles.dayText,
                  dayData.isToday && styles.todayText,
                  !dayData.isCurrentMonth && styles.otherMonthText,
                ]}
              >
                {dayData.day}
              </Text>
              
              {dayEvents.length > 0 && (
                <View style={styles.eventsContainer}>
                  {dayEvents.slice(0, 2).map((event, eventIndex) => (
                    <View
                      key={eventIndex}
                      style={[
                        styles.eventDot,
                        { backgroundColor: event.user.color }
                      ]}
                    />
                  ))}
                  {dayEvents.length > 2 && (
                    <Text style={styles.moreEventsText}>
                      +{dayEvents.length - 2}
                    </Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {renderDatePicker()}
    </View>
  );
};

const styles = StyleSheet.create({
  calendarContainer: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  monthYearContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  monthYearText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  jumpHint: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
    fontStyle: 'italic',
  },
  dayNamesRow: {
    flexDirection: 'row',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  dayName: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    paddingVertical: 10,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 5,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  todayCell: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  otherMonthCell: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  todayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  otherMonthText: {
    color: '#999',
    fontWeight: '400',
  },
  eventsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 1,
    marginVertical: 1,
  },
  moreEventsText: {
    fontSize: 8,
    color: '#666',
    fontWeight: '600',
    marginLeft: 2,
  },
  pickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingTop: 10,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    flex: 1,
  },
  pickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerCancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
  },
  pickerCancelText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerSelectButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#4ECDC4',
  },
  pickerSelectText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CalendarContainer;
