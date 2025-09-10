import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { Event, CreateEventRequest, UpdateEventRequest } from '../types';
import { eventsApi } from '../services/api';

interface UseEventOperationsProps {
  events: Event[];
  setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
  connected: boolean;
}

export const useEventOperations = ({ events, setEvents, connected }: UseEventOperationsProps) => {
  const [loading, setLoading] = useState(false);

  const createEvent = useCallback(async (eventData: CreateEventRequest): Promise<void> => {
    try {
      setLoading(true);
      const newEvent = await eventsApi.createEvent(eventData);
      

      if (!connected) {
        setEvents(prev => [...prev, newEvent]);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create event';
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [connected, setEvents]);

  const updateEvent = useCallback(async (eventId: number, eventData: UpdateEventRequest): Promise<void> => {
    try {
      setLoading(true);
      const updatedEvent = await eventsApi.updateEvent(eventId, eventData);
      
      if (!connected) {
        setEvents(prev => prev.map(e => e.id === eventId ? updatedEvent : e));
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update event';
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [connected, setEvents]);

  const deleteEvent = useCallback(async (eventId: number): Promise<void> => {
    try {
      setLoading(true);
      await eventsApi.deleteEvent(eventId);
      
      if (!connected) {
        setEvents(prev => prev.filter(e => e.id !== eventId));
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete event';
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [connected, setEvents]);

  return {
    loading,
    createEvent,
    updateEvent,
    deleteEvent,
  };
};