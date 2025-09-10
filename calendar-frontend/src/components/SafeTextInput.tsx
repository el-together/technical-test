import React, { useState, useRef } from 'react';
import { TextInput, TextInputProps, View, Text, StyleSheet } from 'react-native';
import { validateAndSanitizeInput } from '../utils/inputSanitization';

interface SafeTextInputProps extends Omit<TextInputProps, 'onChangeText' | 'value'> {
  value: string;
  onChangeText: (text: string) => void;
  validationType?: 'email' | 'title' | 'description' | 'time' | 'string';
  showCharacterCount?: boolean;
  maxLength?: number;
  error?: string;
  sanitizeOnBlur?: boolean;
  rateLimitMs?: number;
}

export const SafeTextInput: React.FC<SafeTextInputProps> = ({
  value,
  onChangeText,
  validationType = 'string',
  showCharacterCount = false,
  maxLength,
  error,
  sanitizeOnBlur = true,
  rateLimitMs = 100,
  style,
  ...props
}) => {
  const [internalValue, setInternalValue] = useState(value);
  const [validationError, setValidationError] = useState<string>('');
  const debounceRef = useRef<NodeJS.Timeout>();
  const lastUpdateRef = useRef<number>(0);

  const handleTextChange = (text: string) => {
    setInternalValue(text);
    setValidationError('');

    const now = Date.now();
    if (now - lastUpdateRef.current < rateLimitMs) {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        handleTextChange(text);
      }, rateLimitMs);
      return;
    }
    lastUpdateRef.current = now;

    try {
      const basicSanitized = text.trim().replace(/[<>]/g, '');
      onChangeText(basicSanitized);
    } catch (validationError) {
      setValidationError(validationError instanceof Error ? validationError.message : 'Invalid input');
      onChangeText(text);
    }
  };

  const handleBlur = () => {
    if (sanitizeOnBlur && internalValue) {
      try {
        const sanitized = validateAndSanitizeInput(internalValue, validationType);
        setInternalValue(sanitized);
        onChangeText(sanitized);
        setValidationError('');
      } catch (validationError) {
        setValidationError(validationError instanceof Error ? validationError.message : 'Invalid input');
      }
    }
    props.onBlur?.({} as any);
  };

  const currentError = error || validationError;
  const characterCount = internalValue.length;
  const isOverLimit = maxLength ? characterCount > maxLength : false;

  return (
    <View style={styles.container}>
      <TextInput
        {...props}
        style={[
          styles.input,
          currentError && styles.inputError,
          isOverLimit && styles.inputOverLimit,
          style,
        ]}
        value={internalValue}
        onChangeText={handleTextChange}
        onBlur={handleBlur}
        maxLength={maxLength}
      />
      
      <View style={styles.footer}>
        {showCharacterCount && maxLength && (
          <Text style={[
            styles.characterCount,
            isOverLimit && styles.characterCountError
          ]}>
            {characterCount}/{maxLength}
          </Text>
        )}
      </View>
      
      {currentError && (
        <Text style={styles.errorText}>{currentError}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  inputOverLimit: {
    borderColor: '#FFA500',
    borderWidth: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
  },
  characterCountError: {
    color: '#FFA500',
    fontWeight: '600',
  },
  errorText: {
    color: '#FF0000',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 5,
    fontWeight: '600',
    backgroundColor: '#FFEBEE',
    padding: 6,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#FF0000',
  },
});