import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
} from 'react-native';
import { Event, User } from '../types';

interface DayEventsModalProps {
  visible: boolean;
  date: Date | null;
  events: Event[];
  currentUser: User | null;
  onClose: () => void;
  onEventPress: (event: Event) => void;
}

const DayEventsModal: React.FC<DayEventsModalProps> = ({
  visible,
  date,
  events,
  currentUser,
  onClose,
  onEventPress,
}) => {
  if (!date) return null;

  console.log('DayEventsModal - Date:', date);
  console.log('DayEventsModal - Events:', events);
  console.log('DayEventsModal - Events length:', events.length);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderEvent = ({ item: event }: { item: Event }) => {
    console.log('Rendering event:', event.title);
    const isOwner = currentUser && event.userId === currentUser.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.eventItem,
          isOwner && styles.ownEventItem
        ]}
        onPress={() => onEventPress(event)}
        activeOpacity={0.7}
      >
        <View style={styles.eventHeader}>
          <View
            style={[
              styles.eventColor,
              { backgroundColor: event.user.color }
            ]}
          />
          <Text style={styles.eventTitle} numberOfLines={1}>
            {event.title}
          </Text>
        </View>
        
        <Text style={styles.eventTime}>
          {formatTime(event.startDate)} - {formatTime(event.endDate)}
        </Text>
        
        {event.description && (
          <Text style={styles.eventDescription} numberOfLines={2}>
            {event.description}
          </Text>
        )}
        
        <Text style={styles.eventCreator}>
          by {event.user.email}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{formatDate(date)}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            {events.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No events for this day</Text>
                <Text style={styles.emptyText}>Debug: events.length = {events.length}</Text>
              </View>
            ) : (
              <View>
                <Text style={styles.debugText}>Debug: Found {events.length} events</Text>
                <View style={styles.eventsList}>
                  {events.map((event) => (
                    <View key={event.id}>
                      {renderEvent({ item: event })}
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  eventsList: {
    paddingBottom: 10,
  },
  eventItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ddd',
  },
  ownEventItem: {
    backgroundColor: '#e8f5e8',
    borderLeftColor: '#4ECDC4',
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  eventColor: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  eventDescription: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
    lineHeight: 18,
  },
  eventCreator: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default DayEventsModal;
