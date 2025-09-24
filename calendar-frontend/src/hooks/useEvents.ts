import { useState, useEffect } from 'react';
import { eventsApi } from '../services/api';
import { Event } from '../types';
import { User } from '../types';

export const useEvents = (currentDate: Date, user: User | null) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const fetchEvents = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const startOfMonth = new Date(currentYear, currentMonth, 1);
      const endOfMonth = new Date(currentYear, currentMonth + 1, 0);

      const fetchedEvents = await eventsApi.getAllEvents(
        startOfMonth.toISOString(),
        endOfMonth.toISOString()
      );
      console.log('fetchedEvents', fetchedEvents);
      setEvents(fetchedEvents);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentDate, user]);

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  return {
    events,
    loading,
    getEventsForDate,
    refetchEvents: fetchEvents,
  };
};


