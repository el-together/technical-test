import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { eventsApi } from '../services/api';
import { User, CreateEventRequest, UpdateEventRequest, Event } from '../types';

interface EventModalProps {
  visible: boolean;
  onClose: () => void;
  onEventCreated?: () => void;
  onEventUpdated?: () => void;
  user: User | null;
  event?: Event | null; // For editing existing event
}

const EventModal: React.FC<EventModalProps> = ({
  visible,
  onClose,
  onEventCreated,
  onEventUpdated,
  user,
  event,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDateTime, setStartDateTime] = useState(new Date());
  const [endDateTime, setEndDateTime] = useState(new Date(Date.now() + 60 * 60 * 1000)); // 1 hour later
  const [loading, setLoading] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  // Populate form when editing an event
  useEffect(() => {
    if (visible && event) {
      setTitle(event.title);
      setDescription(event.description || '');
      setStartDateTime(new Date(event.startDate));
      setEndDateTime(new Date(event.endDate));
    } else if (!visible) {
      resetForm();
    }
  }, [visible, event]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStartDateTime(new Date());
    setEndDateTime(new Date(Date.now() + 60 * 60 * 1000));
    setShowStartDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndDatePicker(false);
    setShowEndTimePicker(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-CA'); // YYYY-MM-DD format
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmitEvent = async () => {
    if (!user) return;

    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title for the event');
      return;
    }

    if (startDateTime >= endDateTime) {
      Alert.alert('Error', 'End time must be after start time');
      return;
    }

    setLoading(true);
    try {
      if (event) {
        // Editing existing event
        const eventData: UpdateEventRequest = {
          title: title.trim(),
          description: description.trim() || undefined,
          startDate: startDateTime.toISOString(),
          endDate: endDateTime.toISOString(),
        };

        console.log('Updating event with ID:', event.id);
        console.log('Update data:', eventData);
        await eventsApi.updateEvent(event.id, eventData);
        console.log('Event updated successfully');
        Alert.alert('Success', 'Event updated successfully!');
        onEventUpdated?.();
      } else {
        // Creating new event
        const eventData: CreateEventRequest = {
          title: title.trim(),
          description: description.trim() || undefined,
          startDate: startDateTime.toISOString(),
          endDate: endDateTime.toISOString(),
          userId: user.id,
        };

        await eventsApi.createEvent(eventData);
        Alert.alert('Success', 'Event created successfully!');
        onEventCreated?.();
      }
      
      resetForm();
      onClose();
    } catch (error: any) {
      console.error('Failed to save event:', error);
      console.error('Error details:', error.response?.data || error.message);
      Alert.alert('Error', `Failed to ${event ? 'update' : 'create'} event. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleStartDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartDatePicker(false);
    }
    if (selectedDate) {
      const newStartDateTime = new Date(selectedDate);
      newStartDateTime.setHours(startDateTime.getHours());
      newStartDateTime.setMinutes(startDateTime.getMinutes());
      setStartDateTime(newStartDateTime);
    }
  };

  const handleStartTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartTimePicker(false);
    }
    if (selectedTime) {
      const newStartDateTime = new Date(startDateTime);
      newStartDateTime.setHours(selectedTime.getHours());
      newStartDateTime.setMinutes(selectedTime.getMinutes());
      setStartDateTime(newStartDateTime);
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndDatePicker(false);
    }
    if (selectedDate) {
      const newEndDateTime = new Date(selectedDate);
      newEndDateTime.setHours(endDateTime.getHours());
      newEndDateTime.setMinutes(endDateTime.getMinutes());
      setEndDateTime(newEndDateTime);
    }
  };

  const handleEndTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndTimePicker(false);
    }
    if (selectedTime) {
      const newEndDateTime = new Date(endDateTime);
      newEndDateTime.setHours(selectedTime.getHours());
      newEndDateTime.setMinutes(selectedTime.getMinutes());
      setEndDateTime(newEndDateTime);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{event ? 'Edit Event' : 'Create Event'}</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter event title"
                maxLength={100}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Enter event description (optional)"
                multiline
                numberOfLines={3}
                maxLength={500}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Start Date & Time *</Text>
              <View style={styles.dateTimeRow}>
                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Text style={styles.dateTimeButtonText}>
                    {formatDate(startDateTime)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Text style={styles.dateTimeButtonText}>
                    {formatTime(startDateTime)}
                  </Text>
                </TouchableOpacity>
              </View>
              {showStartDatePicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={startDateTime}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleStartDateChange}
                  />
                  <View style={styles.pickerButtons}>
                    <TouchableOpacity
                      style={styles.pickerCancelButton}
                      onPress={() => setShowStartDatePicker(false)}
                    >
                      <Text style={styles.pickerCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.pickerSelectButton}
                      onPress={() => setShowStartDatePicker(false)}
                    >
                      <Text style={styles.pickerSelectText}>Select</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              {showStartTimePicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={startDateTime}
                    mode="time"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleStartTimeChange}
                  />
                  <View style={styles.pickerButtons}>
                    <TouchableOpacity
                      style={styles.pickerCancelButton}
                      onPress={() => setShowStartTimePicker(false)}
                    >
                      <Text style={styles.pickerCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.pickerSelectButton}
                      onPress={() => setShowStartTimePicker(false)}
                    >
                      <Text style={styles.pickerSelectText}>Select</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>End Date & Time *</Text>
              <View style={styles.dateTimeRow}>
                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Text style={styles.dateTimeButtonText}>
                    {formatDate(endDateTime)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Text style={styles.dateTimeButtonText}>
                    {formatTime(endDateTime)}
                  </Text>
                </TouchableOpacity>
              </View>
              {showEndDatePicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={endDateTime}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleEndDateChange}
                  />
                  <View style={styles.pickerButtons}>
                    <TouchableOpacity
                      style={styles.pickerCancelButton}
                      onPress={() => setShowEndDatePicker(false)}
                    >
                      <Text style={styles.pickerCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.pickerSelectButton}
                      onPress={() => setShowEndDatePicker(false)}
                    >
                      <Text style={styles.pickerSelectText}>Select</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              {showEndTimePicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={endDateTime}
                    mode="time"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleEndTimeChange}
                  />
                  <View style={styles.pickerButtons}>
                    <TouchableOpacity
                      style={styles.pickerCancelButton}
                      onPress={() => setShowEndTimePicker(false)}
                    >
                      <Text style={styles.pickerCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.pickerSelectButton}
                      onPress={() => setShowEndTimePicker(false)}
                    >
                      <Text style={styles.pickerSelectText}>Select</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.createButton, loading && styles.createButtonDisabled]}
              onPress={handleSubmitEvent}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.createButtonText}>{event ? 'Update Event' : 'Create Event'}</Text>
              )}
            </TouchableOpacity>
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
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxHeight: '90%',
    height: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  modalContent: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  dateTimeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  dateTimeButtonText: {
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    marginTop: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
  },
  pickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  pickerCancelButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginRight: 8,
    alignItems: 'center',
  },
  pickerCancelText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  pickerSelectButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#4ECDC4',
    marginLeft: 8,
    alignItems: 'center',
  },
  pickerSelectText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  createButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#4ECDC4',
    marginLeft: 10,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});

export default EventModal;
