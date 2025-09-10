import { useCallback } from 'react';
import { Alert } from 'react-native';
import { handleError, withErrorHandling, retryOperation, ErrorType } from '../utils/errorHandler';

interface UseErrorHandlerOptions {
  showAlert?: boolean;
  logErrors?: boolean;
  defaultRetries?: number;
}

export const useErrorHandler = (options: UseErrorHandlerOptions = {}) => {
  const { showAlert = true, logErrors = true, defaultRetries = 3 } = options;

  const handleApiError = useCallback((error: any, customOptions?: {
    title?: string;
    message?: string;
    onRetry?: () => void;
    showAlert?: boolean;
  }) => {
    return handleError(error, {
      showAlert: customOptions?.showAlert ?? showAlert,
      title: customOptions?.title,
      customMessage: customOptions?.message,
      onRetry: customOptions?.onRetry,
      logError: logErrors,
    });
  }, [showAlert, logErrors]);

  const executeWithErrorHandling = useCallback(async <T>(
    operation: () => Promise<T>,
    errorOptions?: Parameters<typeof handleError>[1]
  ) => {
    return withErrorHandling(operation, {
      showAlert,
      logError: logErrors,
      ...errorOptions,
    });
  }, [showAlert, logErrors]);

  const executeWithRetry = useCallback(async <T>(
    operation: () => Promise<T>,
    retries: number = defaultRetries,
    delay: number = 1000
  ) => {
    try {
      return await retryOperation(operation, retries, delay);
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }, [defaultRetries, handleApiError]);

  const showErrorAlert = useCallback((
    title: string,
    message: string,
    actions?: Array<{ text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }>
  ) => {
    Alert.alert(title, message, actions || [{ text: 'OK' }]);
  }, []);

  const showNetworkError = useCallback((onRetry?: () => void) => {
    showErrorAlert(
      'Connection Error',
      'Please check your internet connection and try again.',
      onRetry ? [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Retry', onPress: onRetry }
      ] : undefined
    );
  }, [showErrorAlert]);

  const showAuthError = useCallback((onLogin?: () => void) => {
    showErrorAlert(
      'Authentication Required',
      'Your session has expired. Please log in again.',
      onLogin ? [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: onLogin }
      ] : undefined
    );
  }, [showErrorAlert]);

  const showValidationError = useCallback((message: string) => {
    showErrorAlert('Validation Error', message);
  }, [showErrorAlert]);

  return {
    handleApiError,
    executeWithErrorHandling,
    executeWithRetry,
    showErrorAlert,
    showNetworkError,
    showAuthError,
    showValidationError,
  };
};