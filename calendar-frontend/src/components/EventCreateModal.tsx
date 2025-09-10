import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { CreateEventRequest, User } from '../types';
import { validateEventForm, EventFormData } from '../utils/eventValidation';

interface EventCreateModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (eventData: CreateEventRequest) => Promise<void>;
  selectedDate: Date | null;
  user: User | null;
  loading: boolean;
}

export const EventCreateModal: React.FC<EventCreateModalProps> = ({
  visible,
  onClose,
  onCreate,
  selectedDate,
  user,
  loading,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStartTime('09:00');
    setEndTime('10:00');
    setValidationErrors({});
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  const handleCreate = async () => {
    if (!selectedDate || !user) {
      Alert.alert('Error', 'Missing required information');
      return;
    }

    const formData: EventFormData = {
      title,
      description,
      startTime,
      endTime,
      selectedDate,
    };

    const errors = validateEventForm(formData);
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      Alert.alert('Validation Error', firstError);
      return;
    }

    try {
      const [startHour, startMin] = startTime.split(':').map(Number);
      const [endHour, endMin] = endTime.split(':').map(Number);

      const startDate = new Date(selectedDate);
      startDate.setHours(startHour, startMin, 0, 0);

      const endDate = new Date(selectedDate);
      endDate.setHours(endHour, endMin, 0, 0);

      const eventData: CreateEventRequest = {
        title: title.trim(),
        description: description.trim() || undefined,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        userId: user.id,
      };

      await onCreate(eventData);
      handleClose();
      Alert.alert('Success', 'Event created successfully!');
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create event';
      Alert.alert('Error', errorMessage);
    }
  };

  const handleTitleChange = (text: string) => {
    setTitle(text);
    const newErrors = { ...validationErrors };
    delete newErrors.title;
    
    if (text.trim().length === 0) {
      newErrors.title = 'Event title is required';
    } else if (text.trim().length < 2) {
      newErrors.title = 'Event title must be at least 2 characters long';
    } else if (text.trim().length > 100) {
      newErrors.title = 'Event title must be less than 100 characters';
    }
    
    setValidationErrors(newErrors);
  };

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    const newErrors = { ...validationErrors };
    delete newErrors.description;
    
    if (text.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    setValidationErrors(newErrors);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Create Event</Text>

          {selectedDate && (
            <Text style={styles.selectedDateText}>
              Selected Date: {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          )}

          <TextInput
            style={[styles.input, validationErrors.title && styles.inputError]}
            placeholder="Event Title *"
            value={title}
            onChangeText={handleTitleChange}
            placeholderTextColor="#999"
            maxLength={100}
            autoCapitalize="words"
          />
          {validationErrors.title && (
            <Text style={styles.errorText}>{validationErrors.title}</Text>
          )}

          <TextInput
            style={[styles.input, styles.textArea, validationErrors.description && styles.inputError]}
            placeholder="Description (optional)"
            value={description}
            onChangeText={handleDescriptionChange}
            multiline
            numberOfLines={3}
            placeholderTextColor="#999"
            maxLength={500}
            autoCapitalize="sentences"
          />
          {validationErrors.description && (
            <Text style={styles.errorText}>{validationErrors.description}</Text>
          )}

          <View style={styles.timeRow}>
            <View style={styles.timeInput}>
              <Text style={styles.timeLabel}>Start Time *</Text>
              <TextInput
                style={[styles.input, validationErrors.startTime && styles.inputError]}
                placeholder="HH:MM"
                value={startTime}
                onChangeText={setStartTime}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              {validationErrors.startTime && (
                <Text style={styles.errorText}>{validationErrors.startTime}</Text>
              )}
            </View>

            <View style={styles.timeInput}>
              <Text style={styles.timeLabel}>End Time *</Text>
              <TextInput
                style={[styles.input, validationErrors.endTime && styles.inputError]}
                placeholder="HH:MM"
                value={endTime}
                onChangeText={setEndTime}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              {validationErrors.endTime && (
                <Text style={styles.errorText}>{validationErrors.endTime}</Text>
              )}
            </View>
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalButton,
                styles.saveButton,
                (Object.keys(validationErrors).length > 0 || !title.trim()) && styles.disabledButton
              ]}
              onPress={handleCreate}
              disabled={Object.keys(validationErrors).length > 0 || !title.trim()}
            >
              <Text style={[
                styles.saveButtonText,
                (Object.keys(validationErrors).length > 0 || !title.trim()) && styles.disabledButtonText
              ]}>
                {loading ? 'Processing...' : 'Create'}
              </Text>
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
  selectedDateText: {
    fontSize: 16,
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    color: '#333',
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  errorText: {
    color: '#FF0000',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
    marginLeft: 5,
    fontWeight: '600',
    backgroundColor: '#FFEBEE',
    padding: 6,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#FF0000',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timeInput: {
    flex: 1,
    marginHorizontal: 5,
  },
  timeLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
    color: '#666',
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
  saveButton: {
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  disabledButtonText: {
    color: '#999',
  },
});