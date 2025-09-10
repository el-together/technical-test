import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Event, User } from '../types';

interface EventDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  event: Event | null;
  user: User | null;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  visible,
  onClose,
  event,
  user,
  onEdit,
  onDelete,
}) => {
  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const handleEdit = () => {
    if (!event || !user) return;

    if (event.userId !== user.id) {
      Alert.alert('Error', 'You can only edit your own events');
      return;
    }

    const now = new Date();
    const eventStart = new Date(event.startDate);

    if (eventStart < now) {
      Alert.alert('Error', 'Cannot edit events that have already started or passed');
      return;
    }

    onEdit(event);
  };

  const handleDelete = () => {
    if (!event || !user) return;

    if (event.userId !== user.id) {
      Alert.alert('Error', 'You can only delete your own events');
      return;
    }

    onDelete(event);
  };

  if (!event) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Event Details</Text>

          <View style={styles.eventDetailRow}>
            <View style={[styles.colorDot, { backgroundColor: event.user.color }]} />
            <Text style={styles.eventCreator}>{event.user.email}</Text>
          </View>

          <Text style={styles.eventTitle}>{event.title}</Text>

          {event.description && (
            <Text style={styles.eventDescription}>{event.description}</Text>
          )}

          <Text style={styles.eventTime}>
            {formatTime(event.startDate)} - {formatTime(event.endDate)}
          </Text>

          <Text style={styles.eventDate}>
            {new Date(event.startDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Close</Text>
            </TouchableOpacity>

            {user && event.userId === user.id && (
              <>
                <TouchableOpacity
                  style={[styles.modalButton, styles.editButton]}
                  onPress={handleEdit}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.deleteButton]}
                  onPress={handleDelete}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  eventDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  eventCreator: {
    fontSize: 14,
    color: '#666',
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  eventDescription: {
    fontSize: 16,
    marginBottom: 15,
    color: '#666',
  },
  eventTime: {
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  eventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#4ECDC4',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});