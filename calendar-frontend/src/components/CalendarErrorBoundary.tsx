import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ErrorBoundary } from './ErrorBoundary';

interface CalendarErrorFallbackProps {
  onRetry?: () => void;
}

const CalendarErrorFallback: React.FC<CalendarErrorFallbackProps> = ({ onRetry }) => (
  <View style={styles.errorContainer}>
    <Text style={styles.errorIcon}>📅</Text>
    <Text style={styles.errorTitle}>Calendar Unavailable</Text>
    <Text style={styles.errorMessage}>
      We're having trouble loading your calendar right now. This might be a temporary issue.
    </Text>
    
    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
      <Text style={styles.retryButtonText}>Refresh Calendar</Text>
    </TouchableOpacity>
    
    <Text style={styles.helpText}>
      If the problem persists, try restarting the app or check your internet connection.
    </Text>
  </View>
);

interface CalendarErrorBoundaryProps {
  children: React.ReactNode;
  onRetry?: () => void;
}

export const CalendarErrorBoundary: React.FC<CalendarErrorBoundaryProps> = ({ 
  children, 
  onRetry 
}) => {
  return (
    <ErrorBoundary
      fallback={<CalendarErrorFallback onRetry={onRetry} />}
      onError={(error, errorInfo) => {
        console.error('Calendar component error:', error);
      }}
    >
      {children}
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#f8f9fa',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
    maxWidth: 300,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    maxWidth: 280,
  },
});