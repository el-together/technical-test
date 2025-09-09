import React, { useState, useEffect, useCallback } from 'react';
import { 
  SafeAreaView, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  View, 
  ScrollView,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { eventsApi } from '../services/api';
import { Event, CreateEventRequest, UpdateEventRequest } from '../types';

interface CalendarDay {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: Event[];
}

export default function CalendarScreen() {
  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();
  
  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
  });

  // Calendar grid generation
  const generateCalendarDays = useCallback((): CalendarDay[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const today = new Date();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days: CalendarDay[] = [];
    const currentDateObj = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      const dayEvents = events.filter(event => {
        const eventDate = new Date(event.startDate);
        return eventDate.getDate() === currentDateObj.getDate() &&
               eventDate.getMonth() === currentDateObj.getMonth() &&
               eventDate.getFullYear() === currentDateObj.getFullYear();
      });
      
      days.push({
        date: currentDateObj.getDate(),
        isCurrentMonth: currentDateObj.getMonth() === month,
        isToday: currentDateObj.toDateString() === today.toDateString(),
        events: dayEvents,
      });
      
      currentDateObj.setDate(currentDateObj.getDate() + 1);
    }
    
    return days;
  }, [currentDate, events]);

  // Fetch events for current month
  const fetchEvents = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const fetchedEvents = await eventsApi.getAllEvents(
        startOfMonth.toISOString(),
        endOfMonth.toISOString()
      );
      setEvents(fetchedEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      Alert.alert('Error', 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [currentDate, user]);

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    const handleEventCreated = (newEvent: Event) => {
      setEvents(prev => [...prev, newEvent]);
    };

    const handleEventUpdated = (updatedEvent: Event) => {
      setEvents(prev => prev.map(event => 
        event.id === updatedEvent.id ? updatedEvent : event
      ));
    };

    const handleEventDeleted = (data: { id: number }) => {
      setEvents(prev => prev.filter(event => event.id !== data.id));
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

  // Fetch events when month changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Event handlers
  const handleLogout = async () => {
    await logout();
  };

  const handleDayPress = (day: CalendarDay) => {
    if (day.isCurrentMonth) {
      setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day.date));
      setShowCreateModal(true);
      setFormData({
        title: '',
        description: '',
        startDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day.date).padStart(2, '0')}T09:00:00`,
        endDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day.date).padStart(2, '0')}T10:00:00`,
      });
    }
  };

  const handleEventPress = (event: Event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const handleCreateEvent = async () => {
    if (!user || !formData.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      const eventData: CreateEventRequest = {
        ...formData,
        userId: user.id,
      };
      
      await eventsApi.createEvent(eventData);
      setShowCreateModal(false);
      setFormData({ title: '', description: '', startDate: '', endDate: '' });
      Alert.alert('Success', 'Event created successfully');
    } catch (error) {
      console.error('Error creating event:', error);
      Alert.alert('Error', 'Failed to create event');
    }
  };

  const handleEditEvent = () => {
    if (!selectedEvent) return;
    
    setFormData({
      title: selectedEvent.title,
      description: selectedEvent.description || '',
      startDate: selectedEvent.startDate,
      endDate: selectedEvent.endDate,
    });
    
    setShowEventModal(false);
    setShowCreateModal(true);
  };

  const handleUpdateEvent = async () => {
    if (!selectedEvent || !formData.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      const updateData: UpdateEventRequest = {
        title: formData.title,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
      };
      
      await eventsApi.updateEvent(selectedEvent.id, updateData);
      setShowCreateModal(false);
      setSelectedEvent(null);
      setFormData({ title: '', description: '', startDate: '', endDate: '' });
      Alert.alert('Success', 'Event updated successfully');
    } catch (error) {
      console.error('Error updating event:', error);
      Alert.alert('Error', 'Failed to update event');
    }
  };

  const handleDeleteEvent = () => {
    if (!selectedEvent) return;
    
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await eventsApi.deleteEvent(selectedEvent.id);
              setShowEventModal(false);
              setSelectedEvent(null);
              Alert.alert('Success', 'Event deleted successfully');
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert('Error', 'Failed to delete event');
            }
          },
        },
      ]
    );
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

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
      </View>

      {/* Calendar Header */}
      <View style={styles.calendarHeader}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthYear}>
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </Text>
        <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarContainer}>
        {/* Day headers */}
        <View style={styles.dayHeaders}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <Text key={day} style={styles.dayHeader}>{day}</Text>
          ))}
        </View>

        {/* Calendar days */}
        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                !day.isCurrentMonth && styles.dayCellOtherMonth,
                day.isToday && styles.dayCellToday,
              ]}
              onPress={() => handleDayPress(day)}
            >
              <Text style={[
                styles.dayText,
                !day.isCurrentMonth && styles.dayTextOtherMonth,
                day.isToday && styles.dayTextToday,
              ]}>
                {day.date}
              </Text>
              
              {/* Events */}
              <View style={styles.eventsContainer}>
                {day.events.slice(0, 3).map(event => (
                  <TouchableOpacity
                    key={event.id}
                    style={[styles.eventDot, { backgroundColor: event.user.color }]}
                    onPress={() => handleEventPress(event)}
                  >
                    <Text style={styles.eventText} numberOfLines={1}>
                      {event.title}
                    </Text>
                  </TouchableOpacity>
                ))}
                {day.events.length > 3 && (
                  <Text style={styles.moreEventsText}>+{day.events.length - 3}</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ECDC4" />
        </View>
      )}

      {/* Event Detail Modal */}
      <Modal
        visible={showEventModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEventModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedEvent && (
              <>
                <Text style={styles.modalTitle}>{selectedEvent.title}</Text>
                {selectedEvent.description && (
                  <Text style={styles.modalDescription}>{selectedEvent.description}</Text>
                )}
                <Text style={styles.modalDate}>
                  Start: {new Date(selectedEvent.startDate).toLocaleString()}
                </Text>
                <Text style={styles.modalDate}>
                  End: {new Date(selectedEvent.endDate).toLocaleString()}
                </Text>
                <View style={styles.modalUserInfo}>
                  <View style={[styles.colorDot, { backgroundColor: selectedEvent.user.color }]} />
                  <Text style={styles.modalUserText}>Created by: {selectedEvent.user.email}</Text>
                </View>
                
                <View style={styles.modalButtons}>
                  {selectedEvent.userId === user?.id && (
                    <>
                      <TouchableOpacity onPress={handleEditEvent} style={styles.editButton}>
                        <Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={handleDeleteEvent} style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  <TouchableOpacity 
                    onPress={() => setShowEventModal(false)} 
                    style={styles.closeButton}
                  >
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Create/Edit Event Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {selectedEvent ? 'Edit Event' : 'Create Event'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Event Title"
              value={formData.title}
              onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description (optional)"
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={3}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Start Date (YYYY-MM-DDTHH:MM:SS)"
              value={formData.startDate}
              onChangeText={(text) => setFormData(prev => ({ ...prev, startDate: text }))}
            />
            
            <TextInput
              style={styles.input}
              placeholder="End Date (YYYY-MM-DDTHH:MM:SS)"
              value={formData.endDate}
              onChangeText={(text) => setFormData(prev => ({ ...prev, endDate: text }))}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                onPress={selectedEvent ? handleUpdateEvent : handleCreateEvent}
                style={styles.createButton}
              >
                <Text style={styles.createButtonText}>
                  {selectedEvent ? 'Update' : 'Create'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => {
                  setShowCreateModal(false);
                  setSelectedEvent(null);
                  setFormData({ title: '', description: '', startDate: '', endDate: '' });
                }} 
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  // Calendar styles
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
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#4ECDC4',
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  monthYear: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  calendarContainer: {
    flex: 1,
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    padding: 10,
  },
  dayHeaders: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    paddingVertical: 8,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 4,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  dayCellOtherMonth: {
    backgroundColor: '#f9f9f9',
  },
  dayCellToday: {
    backgroundColor: '#e3f2fd',
    borderColor: '#4ECDC4',
    borderWidth: 2,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  dayTextOtherMonth: {
    color: '#999',
  },
  dayTextToday: {
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  eventsContainer: {
    width: '100%',
    alignItems: 'center',
  },
  eventDot: {
    width: '100%',
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
    marginVertical: 1,
    minHeight: 16,
    justifyContent: 'center',
  },
  eventText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '500',
    textAlign: 'center',
  },
  moreEventsText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
    marginTop: 2,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  modalDate: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  modalUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalUserText: {
    fontSize: 14,
    color: '#666',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  editButton: {
    backgroundColor: '#4ECDC4',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginBottom: 10,
    flex: 1,
    marginRight: 5,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginBottom: 10,
    flex: 1,
    marginLeft: 5,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  closeButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginBottom: 10,
    flex: 1,
    marginLeft: 5,
    backgroundColor: '#666',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#4ECDC4',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginBottom: 10,
    flex: 1,
    marginRight: 5,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#666',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginBottom: 10,
    flex: 1,
    marginLeft: 5,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Form styles
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
});