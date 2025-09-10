import { AccessibilityInfo, Platform } from 'react-native';

export class AccessibilityManager {
  private static instance: AccessibilityManager;
  private screenReaderEnabled = false;
  private reduceMotionEnabled = false;
  private highContrastEnabled = false;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): AccessibilityManager {
    if (!AccessibilityManager.instance) {
      AccessibilityManager.instance = new AccessibilityManager();
    }
    return AccessibilityManager.instance;
  }

  private async initialize() {
    try {
      this.screenReaderEnabled = await AccessibilityInfo.isScreenReaderEnabled();
      
      if (Platform.OS === 'ios') {
        this.reduceMotionEnabled = await AccessibilityInfo.isReduceMotionEnabled();
      }

      AccessibilityInfo.addEventListener('screenReaderChanged', this.handleScreenReaderChange);
      
      if (Platform.OS === 'ios') {
        AccessibilityInfo.addEventListener('reduceMotionChanged', this.handleReduceMotionChange);
      }
    } catch (error) {
      console.warn('Failed to initialize accessibility settings:', error);
    }
  }

  private handleScreenReaderChange = (enabled: boolean) => {
    this.screenReaderEnabled = enabled;
  };

  private handleReduceMotionChange = (enabled: boolean) => {
    this.reduceMotionEnabled = enabled;
  };

  public isScreenReaderEnabled(): boolean {
    return this.screenReaderEnabled;
  }

  public isReduceMotionEnabled(): boolean {
    return this.reduceMotionEnabled;
  }

  public isHighContrastEnabled(): boolean {
    return this.highContrastEnabled;
  }

  public announce(message: string, priority: 'low' | 'high' = 'low') {
    if (this.screenReaderEnabled) {
      setTimeout(() => {
        AccessibilityInfo.announceForAccessibility(message);
      }, priority === 'high' ? 100 : 500);
    }
  }

  public setAccessibilityFocus(reactTag: number) {
    AccessibilityInfo.setAccessibilityFocus(reactTag);
  }
}

export const accessibilityManager = AccessibilityManager.getInstance();

export const getSemanticDateDescription = (date: Date, includeYear = false): string => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const normalizeDate = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const normalizedDate = normalizeDate(date);
  const normalizedToday = normalizeDate(today);
  const normalizedTomorrow = normalizeDate(tomorrow);
  const normalizedYesterday = normalizeDate(yesterday);

  if (normalizedDate.getTime() === normalizedToday.getTime()) {
    return 'Today';
  } else if (normalizedDate.getTime() === normalizedTomorrow.getTime()) {
    return 'Tomorrow';
  } else if (normalizedDate.getTime() === normalizedYesterday.getTime()) {
    return 'Yesterday';
  } else {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    };
    
    if (includeYear || date.getFullYear() !== today.getFullYear()) {
      options.year = 'numeric';
    }

    return date.toLocaleDateString('en-US', options);
  }
};

export const getSemanticTimeDescription = (startDate: Date, endDate: Date): string => {
  const start = startDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const end = endDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const duration = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60));
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;

  let durationText = '';
  if (hours > 0 && minutes > 0) {
    durationText = `${hours} hour${hours > 1 ? 's' : ''} and ${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    durationText = `${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    durationText = `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }

  return `From ${start} to ${end}, duration ${durationText}`;
};

export const getEventStatusDescription = (event: any, currentUser?: any): string => {
  const parts = [];

  if (event.user?.id === currentUser?.id) {
    parts.push('Your event');
  } else {
    parts.push(`Event by ${event.user?.email || 'Unknown user'}`);
  }

  const now = new Date();
  const startTime = new Date(event.startDate);
  const endTime = new Date(event.endDate);

  if (endTime < now) {
    parts.push('Past event');
  } else if (startTime <= now && endTime >= now) {
    parts.push('Currently happening');
  } else {
    const timeDiff = startTime.getTime() - now.getTime();
    const hoursDiff = Math.round(timeDiff / (1000 * 60 * 60));
    
    if (hoursDiff < 24) {
      if (hoursDiff === 0) {
        const minutesDiff = Math.round(timeDiff / (1000 * 60));
        parts.push(`Starts in ${minutesDiff} minute${minutesDiff !== 1 ? 's' : ''}`);
      } else {
        parts.push(`Starts in ${hoursDiff} hour${hoursDiff !== 1 ? 's' : ''}`);
      }
    }
  }

  return parts.join(', ');
};

export const getFormFieldDescription = (
  fieldType: string,
  value: string,
  isRequired = false,
  maxLength?: number
): string => {
  const descriptions = [];

  if (isRequired) {
    descriptions.push('Required field');
  }

  if (maxLength) {
    const remaining = maxLength - value.length;
    descriptions.push(`${remaining} characters remaining`);
  }

  switch (fieldType) {
    case 'email':
      descriptions.push('Email address input');
      break;
    case 'time':
      descriptions.push('Time input in hours and minutes format');
      break;
    case 'date':
      descriptions.push('Date selection');
      break;
    case 'description':
      descriptions.push('Multi-line text input');
      break;
    default:
      descriptions.push('Text input');
  }

  return descriptions.join(', ');
};

export const announceNavigation = (destination: string, context?: string) => {
  let message = `Navigated to ${destination}`;
  if (context) {
    message += ` ${context}`;
  }
  accessibilityManager.announce(message, 'high');
};

export const announceAction = (action: string, result?: string) => {
  let message = action;
  if (result) {
    message += `. ${result}`;
  }
  accessibilityManager.announce(message, 'high');
};

export const announceError = (error: string) => {
  accessibilityManager.announce(`Error: ${error}`, 'high');
};

export const announceSuccess = (message: string) => {
  accessibilityManager.announce(message, 'high');
};

export const validateAccessibilityProps = (component: string, props: any) => {
  const warnings = [];

  if (props.onPress && !props.accessible) {
    warnings.push(`${component}: Interactive element should have accessible={true}`);
  }

  if (props.onPress && !props.accessibilityRole) {
    warnings.push(`${component}: Interactive element should have accessibilityRole`);
  }

  if (props.accessible && !props.accessibilityLabel && !props.children) {
    warnings.push(`${component}: Accessible element should have accessibilityLabel`);
  }

  if (__DEV__ && warnings.length > 0) {
    console.warn('Accessibility warnings:', warnings);
  }

  return warnings.length === 0;
};

export const checkColorContrast = (foreground: string, background: string): number => {
  const getRGB = (color: string) => {
    const hex = color.replace('#', '');
    return {
      r: parseInt(hex.substr(0, 2), 16),
      g: parseInt(hex.substr(2, 2), 16),
      b: parseInt(hex.substr(4, 2), 16),
    };
  };

  const getLuminance = (rgb: { r: number; g: number; b: number }) => {
    const { r, g, b } = rgb;
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };

  const fg = getRGB(foreground);
  const bg = getRGB(background);
  
  const fgLuminance = getLuminance(fg);
  const bgLuminance = getLuminance(bg);
  
  const brightest = Math.max(fgLuminance, bgLuminance);
  const darkest = Math.min(fgLuminance, bgLuminance);
  
  return (brightest + 0.05) / (darkest + 0.05);
};

export const meetsWCAGAAContrast = (foreground: string, background: string): boolean => {
  return checkColorContrast(foreground, background) >= 4.5;
};

export const meetsWCAGAAAContrast = (foreground: string, background: string): boolean => {
  return checkColorContrast(foreground, background) >= 7;
};