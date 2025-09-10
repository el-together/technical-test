import { validateTimeInput, isValidTimeRange } from './timeValidation';

export interface EventValidationErrors {
  [key: string]: string;
}

export interface EventFormData {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  selectedDate: Date | null;
}

export const validateEventForm = (formData: EventFormData): EventValidationErrors => {
  const { title, description, startTime, endTime, selectedDate } = formData;
  const errors: EventValidationErrors = {};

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

    if (selectedDate && !errors.startTime) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const eventDate = new Date(selectedDate);
      eventDate.setHours(0, 0, 0, 0);
      
      if (eventDate < today) {
        errors.startTime = 'Cannot create events in the past';
      } else if (eventDate.getTime() === today.getTime()) {
        const now = new Date();
        const [startHour, startMin] = startTime.split(':').map(Number);
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const startMinutes = startHour * 60 + startMin;
        
        if (startMinutes <= currentMinutes) {
          errors.startTime = 'Start time must be in the future for today\'s events';
        }
      }
    }
  }

  if (description.trim() && description.trim().length > 500) {
    errors.description = 'Description must be less than 500 characters';
  }

  return errors;
};

export const hasValidationErrors = (errors: EventValidationErrors): boolean => {
  return Object.keys(errors).length > 0;
};

export const getFirstValidationError = (errors: EventValidationErrors): string | null => {
  const errorKeys = Object.keys(errors);
  return errorKeys.length > 0 ? errors[errorKeys[0]] : null;
};
