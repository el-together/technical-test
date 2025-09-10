import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Event, CreateEventRequest, CalendarDay } from '../types';
import { eventsApi } from '../services/api';
import CalendarHeader from '../components/CalendarHeader';
import UserInfo from '../components/UserInfo';
import MonthNavigation from '../components/MonthNavigation';
import WeekDaysHeader from '../components/WeekDaysHeader';
import CalendarGrid from '../components/CalendarGrid';
import { EventCreateModal } from '../components/EventCreateModal';
import { EventDetailsModal } from '../components/EventDetailsModal';
import { DeleteConfirmationModal } from '../components/DeleteConfirmationModal';
import { useEventOperations } from '../hooks/useEventOperations';

export default function CalendarScreen() {
  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const { loading: operationLoading, createEvent, deleteEvent } = useEventOperations({
    events,
    setEvents,
    connected,
  });
  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      const from = new Date(year, month - 1, 1).toISOString();
      const to = new Date(year, month + 2, 0).toISOString();

      const fetchedEvents = await eventsApi.getAllEvents(from, to);
      setEvents(fetchedEvents);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [currentDate]);
  useEffect(() => {
    if (!socket) return;

    const handleEventCreated = (event: Event) => {
      setEvents(prev => [...prev, event]);
    };

    const handleEventUpdated = (event: Event) => {
      setEvents(prev => prev.map(e => e.id === event.id ? event : e));
    };

    const handleEventDeleted = (data: { id: number }) => {
      setEvents(prev => prev.filter(e => e.id !== data.id));
    };

    socket.on('event-created', handleEventCreated);
    socket.on('event-updated', handleEventUpdated);
    socket.on('event-deleted', handleEventDeleted);

    return () => {
      socket.off('event-created', handleEventCreated);
      socket.off('event-updated', handleEventUpdated);
      socket.off('event-deleted', handleEventDeleted);
    };
  }, [socket]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };
  const handleDayPress = (day: CalendarDay) => {
    if (day.month === 'current') {
      setSelectedDate(day.dateObj);
      setShowCreateModal(true);
    }
  };

  const handleEventPress = (event: Event) => {
    setSelectedEvent(event);
    setShowDetailsModal(true);
  };

  const handleCreateEvent = async (eventData: CreateEventRequest) => {
    await createEvent(eventData);
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setSelectedDate(new Date(event.startDate));
    setShowDetailsModal(false);
    setShowCreateModal(true);
  };

  const handleDeleteEvent = (event: Event) => {
    setSelectedEvent(event);
    setShowDetailsModal(false);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedEvent) return;
    
    try {
      await deleteEvent(selectedEvent.id);
      setShowDeleteModal(false);
      setSelectedEvent(null);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.mainScrollView}
        showsVerticalScrollIndicator={true}
        bounces={true}
        contentContainerStyle={styles.scrollViewContent}
      >
        <CalendarHeader onLogout={handleLogout} />
        <UserInfo user={user} connected={connected} />
        <MonthNavigation
          currentDate={currentDate}
          onPreviousMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
        />
        <WeekDaysHeader />
        <CalendarGrid
          currentDate={currentDate}
          events={events}
          onDayPress={handleDayPress}
          onEventPress={handleEventPress}
        />
      </ScrollView>

      {(loading || operationLoading) && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}

      <EventCreateModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateEvent}
        selectedDate={selectedDate}
        user={user}
        loading={operationLoading}
      />

      <EventDetailsModal
        visible={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedEvent(null);
        }}
        event={selectedEvent}
        user={user}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
      />

      <DeleteConfirmationModal
        visible={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setShowDetailsModal(true);
        }}
        onConfirm={handleConfirmDelete}
        event={selectedEvent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mainScrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});