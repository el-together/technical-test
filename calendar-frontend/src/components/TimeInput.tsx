import React from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import { formatTimeInput, validateTimeInput } from '../utils/timeValidation';

interface TimeInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  placeholder?: string;
  style?: any;
}

export const TimeInput: React.FC<TimeInputProps> = ({
  label,
  value,
  onChangeText,
  error,
  placeholder = "HH:MM",
  style
}) => {
  const handleTimeChange = (text: string) => {
    const validation = validateTimeInput(text);
    
    let formatted = text;
    if (validation.isValid) {
      formatted = formatTimeInput(text);
    }
    
    onChangeText(formatted);
  };

  const getForceError = () => {
    if (value && value.includes(':')) {
      const [hours, minutes] = value.split(':');
      const h = parseInt(hours);
      const m = parseInt(minutes);
      if (h > 23 || m > 59) {
        return "Invalid time: Hours must be 0-23, Minutes must be 0-59";
      }
    }
    return null;
  };

  const forceError = getForceError();
  const displayError = error || forceError;

  return (
    <View style={[styles.timeInput, style]}>
      <Text style={styles.timeLabel}>{label}</Text>
      <TextInput
        style={[
          styles.input, 
          displayError && styles.inputError
        ]}
        placeholder={placeholder}
        value={value}
        onChangeText={handleTimeChange}
        keyboardType="numeric"
        placeholderTextColor="#999"
      />
      {displayError && (
        <Text style={styles.errorText}>{displayError}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
    marginTop: -12,
    marginBottom: 12,
    marginLeft: 5,
    fontWeight: '600',
    backgroundColor: '#FFEBEE',
    padding: 6,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#FF0000',
  },
});
