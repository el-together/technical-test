import { Alert } from 'react-native';

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

export class CalendarError extends Error {
  public status?: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status?: number, code?: string, details?: any) {
    super(message);
    this.name = 'CalendarError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export enum ErrorType {
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION', 
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  UNKNOWN = 'UNKNOWN',
}

export const classifyError = (error: any): ErrorType => {
  if (!error) return ErrorType.UNKNOWN;

  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network')) {
    return ErrorType.NETWORK;
  }

  const status = error.response?.status || error.status;
  if (status) {
    if (status === 401) return ErrorType.AUTHENTICATION;
    if (status === 403) return ErrorType.AUTHORIZATION;
    if (status === 404) return ErrorType.NOT_FOUND;
    if (status >= 400 && status < 500) return ErrorType.VALIDATION;
    if (status >= 500) return ErrorType.SERVER;
  }

  if (error.name === 'ValidationError' || error.code === 'VALIDATION_ERROR') {
    return ErrorType.VALIDATION;
  }

  return ErrorType.UNKNOWN;
};

export const getErrorMessage = (error: any): string => {
  const errorType = classifyError(error);
  
  const customMessage = error?.response?.data?.message || error?.message;
  
  switch (errorType) {
    case ErrorType.NETWORK:
      return 'Please check your internet connection and try again.';
    
    case ErrorType.AUTHENTICATION:
      return 'Your session has expired. Please log in again.';
    
    case ErrorType.AUTHORIZATION:
      return 'You don\'t have permission to perform this action.';
    
    case ErrorType.NOT_FOUND:
      return 'The requested resource was not found.';
    
    case ErrorType.VALIDATION:
      return customMessage || 'Please check your input and try again.';
    
    case ErrorType.SERVER:
      return 'Server error. Please try again later.';
    
    default:
      return customMessage || 'Something went wrong. Please try again.';
  }
};

export const getErrorAction = (error: any): string => {
  const errorType = classifyError(error);
  
  switch (errorType) {
    case ErrorType.NETWORK:
      return 'Check Connection';
    
    case ErrorType.AUTHENTICATION:
      return 'Login Again';
    
    case ErrorType.VALIDATION:
      return 'Fix Input';
    
    default:
      return 'Try Again';
  }
};

export const handleError = (
  error: any,
  options: {
    showAlert?: boolean;
    title?: string;
    customMessage?: string;
    onRetry?: () => void;
    logError?: boolean;
  } = {}
) => {
  const {
    showAlert = true,
    title = 'Error',
    customMessage,
    onRetry,
    logError = true,
  } = options;

  if (logError) {
    console.error('Error handled:', error);
  }

  const message = customMessage || getErrorMessage(error);
  const actionText = getErrorAction(error);

  if (showAlert) {
    const buttons: any[] = [{ text: 'OK', style: 'default' }];
    
    if (onRetry) {
      buttons.unshift({ text: actionText, onPress: onRetry });
    }

    Alert.alert(title, message, buttons);
  }

  return {
    message,
    type: classifyError(error),
    actionText,
  };
};

export const withErrorHandling = async <T>(
  operation: () => Promise<T>,
  errorOptions?: Parameters<typeof handleError>[1]
): Promise<T | null> => {
  try {
    return await operation();
  } catch (error) {
    handleError(error, errorOptions);
    return null;
  }
};

export const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError;
};

export const getRecoveryOptions = (error: any) => {
  const errorType = classifyError(error);
  
  const options = [];
  
  switch (errorType) {
    case ErrorType.NETWORK:
      options.push(
        { label: 'Check Connection', action: 'checkNetwork' },
        { label: 'Retry', action: 'retry' },
        { label: 'Work Offline', action: 'offline' }
      );
      break;
    
    case ErrorType.AUTHENTICATION:
      options.push(
        { label: 'Login Again', action: 'login' },
        { label: 'Reset Password', action: 'resetPassword' }
      );
      break;
    
    case ErrorType.SERVER:
      options.push(
        { label: 'Try Again', action: 'retry' },
        { label: 'Report Issue', action: 'report' }
      );
      break;
    
    default:
      options.push({ label: 'Try Again', action: 'retry' });
  }
  
  return options;
};