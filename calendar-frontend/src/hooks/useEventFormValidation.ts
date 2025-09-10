import { useState } from 'react';
import { validateEventForm, EventFormData } from '../utils/eventValidation';
import { validateTimeInputRealtime, validateTimeRange } from '../utils/timeInputHelpers';

export const useEventFormValidation = () => {
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const validateTitleRealtime = (title: string) => {
    const newErrors = { ...validationErrors };
    delete newErrors.title;
    
    if (title.trim().length === 0) {
      newErrors.title = 'Event title is required';
    } else if (title.trim().length < 2) {
      newErrors.title = 'Event title must be at least 2 characters long';
    } else if (title.trim().length > 100) {
      newErrors.title = 'Event title must be less than 100 characters';
    }
    
    setValidationErrors(newErrors);
  };

  const validateDescriptionRealtime = (description: string) => {
    const newErrors = { ...validationErrors };
    delete newErrors.description;
    
    if (description.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    setValidationErrors(newErrors);
  };

  const validateTimeRealtime = (field: 'startTime' | 'endTime', value: string, otherTime?: string) => {
    const newErrors = { ...validationErrors };
    delete newErrors[field];
    

    const timeValidation = validateTimeInputRealtime(value);
    if (!timeValidation.isValid) {
      newErrors[field] = timeValidation.error!;
    }


    if (timeValidation.isValid && otherTime && value.includes(':') && value.length === 5) {
      const startTime = field === 'startTime' ? value : otherTime;
      const endTime = field === 'endTime' ? value : otherTime;
      
      if (otherTime.includes(':') && otherTime.length === 5) {
        const rangeValidation = validateTimeRange(startTime, endTime);
        if (!rangeValidation.isValid) {
          if (field === 'endTime') {
            newErrors.endTime = rangeValidation.error!;
          } else {

            delete newErrors.endTime;
            const endRangeValidation = validateTimeRange(value, endTime);
            if (!endRangeValidation.isValid) {
              newErrors.endTime = endRangeValidation.error!;
            }
          }
        }
      }
    }

    setValidationErrors(newErrors);
  };

  const validateFullForm = (formData: EventFormData) => {
    const errors = validateEventForm(formData);
    setValidationErrors(errors);
    return errors;
  };

  const clearValidationErrors = () => {
    setValidationErrors({});
  };

  const hasErrors = Object.keys(validationErrors).length > 0;

  return {
    validationErrors,
    validateTitleRealtime,
    validateDescriptionRealtime,
    validateTimeRealtime,
    validateFullForm,
    clearValidationErrors,
    hasErrors,
  };
};