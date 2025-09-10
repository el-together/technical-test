import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { TimeInput } from './TimeInput';
import { validateTimeInput, isValidTimeRange } from '../utils/timeValidation';
import { Event, CreateEventRequest, UpdateEventRequest, User } from '../types';

interface EventModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (eventData: CreateEventRequest | UpdateEventRequest) => void;
  selectedDate: Date | null;
  isEditing: boolean;
  selectedEvent?: Event | null;
  user: User | null;
  loading?: boolean;
}

export const EventModal: React.FC<EventModalProps> = ({
  visible,
  onClose,
  onSave,
  selectedDate,
  isEditing,
  selectedEvent,
  user,
  loading = false
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    if (visible) {
      if (isEditing && selectedEvent) {
        setTitle(selectedEvent.title);
        setDescription(selectedEvent.description || '');
        
        const eventDate = new Date(selectedEvent.startDate);
        const startHour = eventDate.getHours().toString().padStart(2, '0');
        const startMin = eventDate.getMinutes().toString().padStart(2, '0');
        setStartTime(`${startHour}:${startMin}`);
        
        const endDate = new Date(selectedEvent.endDate);
        const endHour = endDate.getHours().toString().padStart(2, '0');
        const endMin = endDate.getMinutes().toString().padStart(2, '0');
        setEndTime(`${endHour}:${endMin}`);
      } else {
        setTitle('');
        setDescription('');
        setStartTime('09:00');
        setEndTime('10:00');
      }
      setValidationErrors({});
    }
  }, [visible, isEditing, selectedEvent]);

  const validateForm = (): { [key: string]: string } => {
    const errors: { [key: string]: string } = {};

    if (!title.trim()) {
      errors.title = 'Event title is required';
    } else if (title.trim().length < 2) {
      errors.title = 'Event title must be at least 2 characters long';
    } else if (title.trim().length > 100) {
      errors.title = 'Event title must be less than 100 characters';
    }

    const startValidation = validateTimeInput(startTime);
    if (!startValidation.isValid) {
      errors.startTime = startValidation.error!;
    }

    const endValidation = validateTimeInput(endTime);
    if (!endValidation.isValid) {
      errors.endTime = endValidation.error!;
    }

    if (startValidation.isValid && endValidation.isValid) {
      const rangeValidation = isValidTimeRange(startTime, endTime);
      if (!rangeValidation.isValid) {
        errors.endTime = rangeValidation.error!;
      }
    }

    if (description.trim() && description.trim().length > 500) {
      errors.description = 'Description must be less than 500 characters';
    }

    return errors;
  };

  const handleSave = () => {
    if (!selectedDate || !user) {
      Alert.alert('Error', 'Missing required information');
      return;
    }

    const errors = validateForm();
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

      const eventData = {
        title: title.trim(),
        description: description.trim() || undefined,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        ...(isEditing ? {} : { userId: user.id })
      };

      onSave(eventData);
    } catch (error) {
      Alert.alert('Error', 'Failed to save event');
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

  const handleTimeChange = (field: 'startTime' | 'endTime', value: string) => {
    if (field === 'startTime') {
      setStartTime(value);
    } else {
      setEndTime(value);
    }

    const newErrors = { ...validationErrors };
    delete newErrors[field];
    if (field === 'startTime') {
      delete newErrors.endTime;
    }
    setValidationErrors(newErrors);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {isEditing ? 'Edit Event' : 'Create Event'}
          </Text>
          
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
            <TimeInput
              label="Start Time *"
              value={startTime}
              onChangeText={(value) => handleTimeChange('startTime', value)}
              error={validationErrors.startTime}
            />
            
            <TimeInput
              label="End Time *"
              value={endTime}
              onChangeText={(value) => handleTimeChange('endTime', value)}
              error={validationErrors.endTime}
            />
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>
                {isEditing ? 'Close' : 'Cancel'}
              </Text>
            </TouchableOpacity>
            
            {!isEditing && (
              <TouchableOpacity
                style={[
                  styles.modalButton, 
                  styles.saveButton,
                  (Object.keys(validationErrors).length > 0 || !title.trim()) && styles.disabledButton
                ]}
                onPress={handleSave}
                disabled={Object.keys(validationErrors).length > 0 || !title.trim()}
              >
                <Text style={[
                  styles.saveButtonText,
                  (Object.keys(validationErrors).length > 0 || !title.trim()) && styles.disabledButtonText
                ]}>
                  {loading ? 'Processing...' : 'Create'}
                </Text>
              </TouchableOpacity>
            )}
            
            {isEditing && (
              <View style={styles.realTimeUpdateInfo}>
                <Text style={styles.realTimeUpdateText}>
                  ✨ Updates automatically as you type
                </Text>
                {Object.keys(validationErrors).length > 0 && (
                  <Text style={styles.realTimeErrorText}>
                    Fix errors to enable auto-save
                  </Text>
                )}
              </View>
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
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
    fontWeight: '500',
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
  realTimeUpdateInfo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  realTimeUpdateText: {
    color: '#4ECDC4',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  realTimeErrorText: {
    color: '#FF6B6B',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
});
