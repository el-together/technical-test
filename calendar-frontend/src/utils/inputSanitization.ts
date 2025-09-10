export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const sanitizeEmail = (email: string): string => {
  const sanitized = sanitizeString(email).toLowerCase();
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!emailRegex.test(sanitized)) {
    throw new Error('Invalid email format');
  }
  
  return sanitized;
};

export const sanitizeEventTitle = (title: string): string => {
  const sanitized = sanitizeString(title);
  
  if (!sanitized) {
    throw new Error('Event title cannot be empty');
  }
  
  if (sanitized.length < 2) {
    throw new Error('Event title must be at least 2 characters long');
  }
  
  if (sanitized.length > 100) {
    throw new Error('Event title must be less than 100 characters');
  }
  
  return sanitized.replace(/[<>\"']/g, '');
};

export const sanitizeEventDescription = (description?: string): string | undefined => {
  if (!description) return undefined;
  
  const sanitized = sanitizeString(description);
  
  if (!sanitized) return undefined;
  
  if (sanitized.length > 500) {
    throw new Error('Description must be less than 500 characters');
  }
  
  return sanitized
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');
};

export const sanitizeTimeInput = (time: string): string => {
  const sanitized = sanitizeString(time);
  
  const cleanTime = sanitized.replace(/[^\d:]/g, '');
  
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (!timeRegex.test(cleanTime)) {
    throw new Error('Invalid time format. Use HH:MM format');
  }
  
  return cleanTime;
};

export const sanitizeEventRequest = (data: any) => {
  const sanitized: any = {};
  
  if (data.title) {
    sanitized.title = sanitizeEventTitle(data.title);
  }
  
  if (data.description !== undefined) {
    sanitized.description = sanitizeEventDescription(data.description);
  }
  
  if (data.startDate) {
    const startDate = new Date(data.startDate);
    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date');
    }
    sanitized.startDate = startDate.toISOString();
  }
  
  if (data.endDate) {
    const endDate = new Date(data.endDate);
    if (isNaN(endDate.getTime())) {
      throw new Error('Invalid end date');
    }
    sanitized.endDate = endDate.toISOString();
  }
  
  if (data.userId) {
    const userId = parseInt(data.userId);
    if (isNaN(userId) || userId <= 0) {
      throw new Error('Invalid user ID');
    }
    sanitized.userId = userId;
  }
  
  return sanitized;
};

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();
  
  isAllowed(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const entry = this.limits.get(key);
    
    if (!entry || now > entry.resetTime) {
      this.limits.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (entry.count >= maxRequests) {
      return false;
    }
    
    entry.count++;
    return true;
  }
  
  getRemainingRequests(key: string, maxRequests: number): number {
    const entry = this.limits.get(key);
    if (!entry) return maxRequests;
    return Math.max(0, maxRequests - entry.count);
  }
  
  getResetTime(key: string): number {
    const entry = this.limits.get(key);
    return entry?.resetTime || 0;
  }
}

export const rateLimiter = new RateLimiter();

export const validateAndSanitizeInput = (
  value: string,
  type: 'email' | 'title' | 'description' | 'time' | 'string'
): string => {
  try {
    switch (type) {
      case 'email':
        return sanitizeEmail(value);
      case 'title':
        return sanitizeEventTitle(value);
      case 'description':
        return sanitizeEventDescription(value) || '';
      case 'time':
        return sanitizeTimeInput(value);
      case 'string':
      default:
        return sanitizeString(value);
    }
  } catch (error) {
    throw new Error(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};