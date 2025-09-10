export interface User {
  id: number;
  email: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  userId: number;
  user: User;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  userId: number;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export interface CalendarDay {
  date: number;
  month: 'previous' | 'current' | 'next';
  dateObj: Date;
}