import React, { useState, useEffect } from 'react';
import { SafeAreaView, Text, StyleSheet, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useCalendar } from '../hooks/useCalendar';
import { useEvents } from '../hooks/useEvents';
import CalendarContainer from '../components/CalendarContainer';
import EventModal from '../components/CreateEventModal';
import EventDetailModal from '../components/EventDetailModal';
import CreateEventButton from '../components/CreateEventButton';
import { Event } from '../types';
import { eventsApi } from '../services/api';

export default function CalendarScreen() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDayEvents, setSelectedDayEvents] = useState<Event[]>([]);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  
  const { calendarDays, currentMonth, currentYear } = useCalendar(currentDate);
  const { events, loading, refetchEvents } = useEvents(currentDate, user);
  const { socket } = useSocket();
  
  
  const goToPreviousMonth = () => setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  const goToNextMonth = () => setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  const goToDate = (date: Date) => setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));

  const handleLogout = async () => {
    await logout();
  };

  const handleDayPress = (date: Date, dayEvents: Event[]) => {
    console.log('Day pressed:', date.toDateString(), 'Events:', dayEvents.length);
    setSelectedDate(date);
    setSelectedDayEvents(dayEvents);
    setShowEventDetailModal(true);
  };

  const handleEventPress = (event: Event) => {
    console.log('Event pressed:', event.title);
    setSelectedEvent(event);
    setShowEventDetailModal(true);
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setShowEventDetailModal(false);
    setShowEventModal(true);
  };

  const handleDeleteEvent = async (eventId: number) => {
    try {
      console.log('Deleting event with ID:', eventId);
      await eventsApi.deleteEvent(eventId);
      console.log('Event deleted successfully');
      refetchEvents();
    } catch (error: any) {
      console.error('Failed to delete event:', error);
      console.error('Error details:', error.response?.data || error.message);
    }
  };

  // Real-time socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleEventCreated = (event: Event) => {
      console.log('Socket: Event created', event);
      setLastUpdateTime(new Date());
      refetchEvents();
    };

    const handleEventUpdated = (event: Event) => {
      console.log('Socket: Event updated', event);
      setLastUpdateTime(new Date());
      refetchEvents();
    };

    const handleEventDeleted = (data: { id: number }) => {
      console.log('Socket: Event deleted', data.id);
      setLastUpdateTime(new Date());
      refetchEvents();
    };

    // Listen to socket events
    socket.on('event-created', handleEventCreated);
    socket.on('event-updated', handleEventUpdated);
    socket.on('event-deleted', handleEventDeleted);

    // Cleanup listeners on unmount
    return () => {
      socket.off('event-created', handleEventCreated);
      socket.off('event-updated', handleEventUpdated);
      socket.off('event-deleted', handleEventDeleted);
    };
  }, [socket, refetchEvents]);


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.userInfo}>
        <View style={[styles.colorDot, { backgroundColor: user?.color }]} />
        <Text style={styles.userText}>Logged in as: {user?.email}</Text>
      </View>

      <View style={styles.socketStatus}>
        <Text style={[styles.statusText, { color: connected ? '#4ECDC4' : '#FF6B6B' }]}>
          Socket: {connected ? 'Connected' : 'Disconnected'}
        </Text>
        {lastUpdateTime && (
          <Text style={styles.updateText}>
            Last update: {lastUpdateTime.toLocaleTimeString()}
          </Text>
        )}
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#4ECDC4" />
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      )}

      <CalendarContainer
        currentMonth={currentMonth}
        currentYear={currentYear}
        calendarDays={calendarDays}
        events={events}
        onPreviousMonth={goToPreviousMonth}
        onNextMonth={goToNextMonth}
        onJumpToDate={goToDate}
        onDayPress={handleDayPress}
      />

      <CreateEventButton
        onPress={() => {
          setSelectedEvent(null);
          setShowEventModal(true);
        }}
      />

      <EventModal
        visible={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setSelectedEvent(null);
        }}
        onEventCreated={() => {
          setShowEventModal(false);
          setSelectedEvent(null);
          refetchEvents();
        }}
        onEventUpdated={() => {
          setShowEventModal(false);
          setSelectedEvent(null);
          refetchEvents();
        }}
        user={user}
        event={selectedEvent}
      />

      <EventDetailModal
        visible={showEventDetailModal}
        event={selectedEvent}
        events={selectedDayEvents}
        date={selectedDate}
        currentUser={user}
        onClose={() => {
          setShowEventDetailModal(false);
          setSelectedEvent(null);
          setSelectedDate(null);
          setSelectedDayEvents([]);
        }}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
      />


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FF6B6B',
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  userText: {
    fontSize: 14,
    color: '#666',
  },
  socketStatus: {
    paddingHorizontal: 20,
    paddingVertical: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  updateText: {
    fontSize: 10,
    color: '#4ECDC4',
    fontStyle: 'italic',
    marginTop: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  todoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 40,
    textAlign: 'center',
  },
  instructionsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    width: '100%',
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  instruction: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    paddingLeft: 5,
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
});