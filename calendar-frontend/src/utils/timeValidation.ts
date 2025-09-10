export interface TimeValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateTimeFormat = (time: string): boolean => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

export const formatTimeInput = (input: string): string => {
  const digitsOnly = input.replace(/\D/g, '');
  
  if (digitsOnly.length === 0) return '';
  
  if (digitsOnly.length === 1) {
    const firstDigit = parseInt(digitsOnly);
    if (firstDigit > 2) return '2';
    return digitsOnly;
  }
  
  if (digitsOnly.length === 2) {
    const hours = parseInt(digitsOnly);
    if (hours > 23) return '23';
    return digitsOnly;
  }
  
  if (digitsOnly.length === 3) {
    const hours = parseInt(digitsOnly.slice(0, 2));
    const firstMinute = parseInt(digitsOnly.slice(2, 3));
    
    const validHours = hours > 23 ? 23 : hours;
    const validFirstMinute = firstMinute > 5 ? 5 : firstMinute;
    
    return `${validHours.toString().padStart(2, '0')}:${validFirstMinute}`;
  }
  
  if (digitsOnly.length >= 4) {
    const hours = parseInt(digitsOnly.slice(0, 2));
    const minutes = parseInt(digitsOnly.slice(2, 4));
    
    const validHours = hours > 23 ? 23 : hours;
    const validMinutes = minutes > 59 ? 59 : minutes;
    
    return `${validHours.toString().padStart(2, '0')}:${validMinutes.toString().padStart(2, '0')}`;
  }
  
  return digitsOnly;
};

export const validateTimeInput = (input: string): TimeValidationResult => {
  if (!input || input.trim().length === 0) {
    return { isValid: false, error: 'Time is required' };
  }

  if (input.includes(':')) {
    const parts = input.split(':');
    if (parts.length === 2) {
      const hourPart = parts[0];
      const minutePart = parts[1];
      
      if (hourPart.length > 0) {
        const hours = parseInt(hourPart);
        if (isNaN(hours) || hours > 23) {
          return { isValid: false, error: 'Hours cannot be greater than 23' };
        }
      }
      
      if (minutePart.length > 0) {
        const minutes = parseInt(minutePart);
        if (isNaN(minutes)) {
          return { isValid: false, error: 'Invalid minutes' };
        } else if (minutePart.length >= 2 && minutes > 59) {
          return { isValid: false, error: 'Minutes cannot be greater than 59' };
        } else if (minutePart.length === 1 && parseInt(minutePart) > 5) {
          return { isValid: false, error: 'First digit of minutes cannot be greater than 5' };
        } else if (minutePart.length >= 3) {
          return { isValid: false, error: 'Too many digits for minutes' };
        }
      }
    }
  } else if (!input.includes(':') && input.length >= 3) {
    const digits = input.replace(/\D/g, '');
    if (digits.length >= 3) {
      const potentialHours = parseInt(digits.slice(0, 2));
      if (potentialHours > 23) {
        return { isValid: false, error: 'Hours cannot be greater than 23' };
      }
      if (digits.length >= 4) {
        const potentialMinutes = parseInt(digits.slice(2, 4));
        if (potentialMinutes > 59) {
          return { isValid: false, error: 'Minutes cannot be greater than 59' };
        }
      } else if (digits.length === 3) {
        const firstMinuteDigit = parseInt(digits.slice(2, 3));
        if (firstMinuteDigit > 5) {
          return { isValid: false, error: 'First digit of minutes cannot be greater than 5' };
        }
      }
    }
  }

  return { isValid: true };
};

export const isValidTimeRange = (startTime: string, endTime: string): TimeValidationResult => {
  if (!validateTimeFormat(startTime) || !validateTimeFormat(endTime)) {
    return { isValid: false, error: 'Invalid time format' };
  }

  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  if (startMinutes >= endMinutes) {
    return { isValid: false, error: 'End time must be after start time' };
  }
  
  if (endMinutes - startMinutes < 15) {
    return { isValid: false, error: 'Event must be at least 15 minutes long' };
  }
  
  if (endMinutes - startMinutes > 720) {
    return { isValid: false, error: 'Event cannot be longer than 12 hours' };
  }

  return { isValid: true };
};

export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
};
