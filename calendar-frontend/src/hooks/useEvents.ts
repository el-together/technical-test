import { useState, useCallback, useEffect } from "react";
import { Alert } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useSocket } from "../contexts/SocketContext";
import { eventsApi } from "../services/api";
import { Event } from "../types";

export const useEvents = (currentDate: Date) => {
  const { user } = useAuth();
  const { socket, connected } = useSocket();

  // Events state
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Real-time update indicators
  const [recentlyUpdatedEvents, setRecentlyUpdatedEvents] = useState<
    Set<number>
  >(new Set());

  // Fetch events for the current month
  const fetchEvents = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      // Calculate date range for the current month
      const startOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      );
      const endOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
      );

      const from = startOfMonth.toISOString();
      const to = endOfMonth.toISOString();

      const fetchedEvents = await eventsApi.getAllEvents(from, to);
      setEvents(fetchedEvents);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [currentDate, user]);

  // Load events when component mounts or currentDate changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Socket event listeners for real-time updates
  useEffect(() => {
    if (!socket || !connected) return;

    // Handle new event created by other users
    const handleEventCreated = (newEvent: Event) => {
      console.log("Event created by another user:", newEvent);
      setEvents((prevEvents) => {
        // Check if event already exists (avoid duplicates)
        const exists = prevEvents.some((event) => event.id === newEvent.id);
        if (exists) {
          console.log("Event already exists, skipping duplicate");
          return prevEvents;
        }

        console.log("Adding new event to calendar");
        // Add new event and sort by start date
        const updatedEvents = [...prevEvents, newEvent].sort(
          (a, b) =>
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        );
        return updatedEvents;
      });

      // Show visual indication for new event
      setRecentlyUpdatedEvents((prev) => new Set([...prev, newEvent.id]));
      setTimeout(() => {
        setRecentlyUpdatedEvents((prev) => {
          const newSet = new Set(prev);
          newSet.delete(newEvent.id);
          return newSet;
        });
      }, 3000); // Remove indication after 3 seconds
    };

    // Handle event updated by other users
    const handleEventUpdated = (updatedEvent: Event) => {
      console.log("Event updated by another user:", updatedEvent);
      setEvents((prevEvents) => {
        const eventExists = prevEvents.some(
          (event) => event.id === updatedEvent.id
        );
        if (!eventExists) {
          console.log("Updated event not found in local state, adding it");
          return [...prevEvents, updatedEvent].sort(
            (a, b) =>
              new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
          );
        }

        console.log("Updating existing event in calendar");
        return prevEvents.map((event) =>
          event.id === updatedEvent.id ? updatedEvent : event
        );
      });

      // Show visual indication for updated event
      setRecentlyUpdatedEvents((prev) => new Set([...prev, updatedEvent.id]));
      setTimeout(() => {
        setRecentlyUpdatedEvents((prev) => {
          const newSet = new Set(prev);
          newSet.delete(updatedEvent.id);
          return newSet;
        });
      }, 3000); // Remove indication after 3 seconds
    };

    // Handle event deleted by other users
    const handleEventDeleted = (deletedEventId: { id: number }) => {
      console.log("Event deleted by another user:", deletedEventId);
      setEvents((prevEvents) =>
        prevEvents.filter((event) => event.id !== deletedEventId.id)
      );

      // Remove from recently updated events if it was there
      setRecentlyUpdatedEvents((prev) => {
        const newSet = new Set(prev);
        newSet.delete(deletedEventId.id);
        return newSet;
      });
    };

    // Register socket event listeners
    socket.on("event-created", handleEventCreated);
    socket.on("event-updated", handleEventUpdated);
    socket.on("event-deleted", handleEventDeleted);

    // Cleanup listeners on unmount
    return () => {
      socket.off("event-created", handleEventCreated);
      socket.off("event-updated", handleEventUpdated);
      socket.off("event-deleted", handleEventDeleted);
    };
  }, [socket, connected]);

  // Create event
  const createEvent = useCallback(
    async (formData: {
      title: string;
      description: string;
      startDate: string;
      endDate: string;
    }) => {
      if (!user) return;

      // Validation
      if (!formData.title.trim()) {
        Alert.alert("Error", "Please enter a title for the event");
        return false;
      }

      if (!formData.startDate || !formData.endDate) {
        Alert.alert("Error", "Please select start and end dates");
        return false;
      }

      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      const now = new Date();

      // Check if start date is in the past (allow from beginning of today)
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      if (startDate < today) {
        Alert.alert("Error", "Cannot create events in the past");
        return false;
      }

      if (startDate >= endDate) {
        Alert.alert("Error", "End date must be after start date");
        return false;
      }

      try {
        // Create dates in local timezone to avoid timezone conversion issues
        const startDateLocal = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate(),
          startDate.getHours(),
          startDate.getMinutes()
        );
        const endDateLocal = new Date(
          endDate.getFullYear(),
          endDate.getMonth(),
          endDate.getDate(),
          endDate.getHours(),
          endDate.getMinutes()
        );

        await eventsApi.createEvent({
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          startDate: startDateLocal.toISOString(),
          endDate: endDateLocal.toISOString(),
          userId: user.id,
        });

        Alert.alert("Success", "Event created successfully!");
        return true;
      } catch (err) {
        console.error("Error creating event:", err);
        Alert.alert("Error", "Failed to create event. Please try again.");
        return false;
      }
    },
    [user]
  );

  // Update event
  const updateEvent = useCallback(
    async (
      eventId: number,
      formData: {
        title: string;
        description: string;
        startDate: string;
        endDate: string;
      }
    ) => {
      // Validation
      if (!formData.title.trim()) {
        Alert.alert("Error", "Please enter a title for the event");
        return false;
      }

      if (!formData.startDate || !formData.endDate) {
        Alert.alert("Error", "Please select start and end dates");
        return false;
      }

      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      const now = new Date();

      // Check if start date is in the past (allow from beginning of today)
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      if (startDate < today) {
        Alert.alert("Error", "Cannot move events to the past");
        return false;
      }

      if (startDate >= endDate) {
        Alert.alert("Error", "End date must be after start date");
        return false;
      }

      try {
        // Create dates in local timezone to avoid timezone conversion issues
        const startDateLocal = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate(),
          startDate.getHours(),
          startDate.getMinutes()
        );
        const endDateLocal = new Date(
          endDate.getFullYear(),
          endDate.getMonth(),
          endDate.getDate(),
          endDate.getHours(),
          endDate.getMinutes()
        );

        await eventsApi.updateEvent(eventId, {
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          startDate: startDateLocal.toISOString(),
          endDate: endDateLocal.toISOString(),
        });

        Alert.alert("Success", "Event updated successfully!");
        return true;
      } catch (err) {
        console.error("Error updating event:", err);
        Alert.alert("Error", "Failed to update event. Please try again.");
        return false;
      }
    },
    []
  );

  // Delete event
  const deleteEvent = useCallback(async (event: Event) => {
    console.log("handleDeleteEvent called with event:", event);

    console.log("Showing delete confirmation alert");

    // Try using window.confirm for web platform
    if (typeof window !== "undefined" && window.confirm) {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${event.title}"?`
      );
      if (!confirmed) {
        console.log("Delete cancelled by user");
        return false;
      }
      console.log("Delete confirmed by user");
    } else {
      // Fallback to Alert for mobile
      return new Promise<boolean>((resolve) => {
        Alert.alert(
          "Delete Event",
          `Are you sure you want to delete "${event.title}"?`,
          [
            {
              text: "Cancel",
              style: "cancel",
              onPress: () => resolve(false),
            },
            {
              text: "Delete",
              style: "destructive",
              onPress: async () => {
                const result = await performDelete(event);
                resolve(result);
              },
            },
          ]
        );
      });
    }

    // Perform delete if confirmed
    return await performDelete(event);
  }, []);

  const performDelete = useCallback(async (event: Event): Promise<boolean> => {
    try {
      console.log("Attempting to delete event with ID:", event.id);
      await eventsApi.deleteEvent(event.id);
      console.log("Event deleted successfully from server");

      Alert.alert("Success", "Event deleted successfully!");
      return true;
    } catch (err) {
      console.error("Error deleting event:", err);
      Alert.alert("Error", "Failed to delete event. Please try again.");
      return false;
    }
  }, []);

  return {
    events,
    loading,
    error,
    recentlyUpdatedEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  };
};
