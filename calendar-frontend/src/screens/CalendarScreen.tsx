import React, { useCallback } from "react";
import {
  SafeAreaView,
  Text,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useSocket } from "../contexts/SocketContext";
import { TAB_ID } from "../utils/authStorage";
import { CalendarHeader, CalendarGrid } from "../components/Calendar";
import {
  CreateEventModal,
  EventDetailsModal,
  EditEventModal,
} from "../components/Modals";
import { useCalendar, useEvents, useEventModals } from "../hooks";

// Style constants
const COLORS = {
  primary: "#4ECDC4",
  danger: "#FF6B6B",
  text: "#333",
  textSecondary: "#666",
  background: "#f5f5f5",
  white: "#fff",
  border: "#ddd",
} as const;

const SPACING = {
  xs: 5,
  sm: 10,
  md: 15,
  lg: 20,
} as const;

const BORDERS = {
  normal: 1,
} as const;

const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
} as const;

export default function CalendarScreen() {
  const { user, logout, refreshAuth } = useAuth();
  const { connected } = useSocket();

  // Custom hooks
  const { currentDate, calendarDays, goToPreviousMonth, goToNextMonth } =
    useCalendar();
  const {
    events,
    loading,
    error,
    recentlyUpdatedEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  } = useEvents(currentDate);
  const {
    showCreateModal,
    createLoading,
    setCreateLoading,
    formData,
    openCreateModal,
    openCreateModalWithDefaultDate,
    closeCreateModal,
    updateFormData,
    showEventDetailsModal,
    selectedEvent,
    openEventDetails,
    closeEventDetails,
    showEditModal,
    editLoading,
    setEditLoading,
    editFormData,
    openEditModal,
    closeEditModal,
    updateEditFormData,
  } = useEventModals();

  // Event handlers
  const handleCreateEvent = useCallback(async () => {
    setCreateLoading(true);
    const success = await createEvent(formData);
    if (success) {
      closeCreateModal();
    }
    setCreateLoading(false);
  }, [formData, createEvent, closeCreateModal]);

  const handleEditEvent = useCallback(async () => {
    if (!selectedEvent) return;

    setEditLoading(true);
    const success = await updateEvent(selectedEvent.id, editFormData);
    if (success) {
      closeEditModal();
    }
    setEditLoading(false);
  }, [selectedEvent, editFormData, updateEvent, closeEditModal]);

  const handleDeleteEvent = useCallback(
    async (event: any) => {
      const success = await deleteEvent(event);
      if (success) {
        closeEventDetails();
      }
    },
    [deleteEvent, closeEventDetails]
  );

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  const handleDatePress = useCallback(
    (date: Date) => {
      const now = new Date();

      // Check if the clicked date is in the past
      const clickedDate = new Date(date);
      clickedDate.setHours(0, 0, 0, 0);
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);

      if (clickedDate < today) {
        // Don't allow creating events in the past
        return;
      }

      // Always use the clicked date with 9:00 AM start time
      const startDate = new Date(date);
      startDate.setHours(9, 0, 0, 0);

      // Set end date to 10:00 AM (1 hour after start)
      const endDate = new Date(date);
      endDate.setHours(10, 0, 0, 0);

      // Update form data with the selected date
      updateFormData("startDate", startDate.toISOString().slice(0, 16));
      updateFormData("endDate", endDate.toISOString().slice(0, 16));

      // Open the create modal
      openCreateModal();
    },
    [updateFormData, openCreateModal]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={openCreateModalWithDefaultDate}
            style={styles.createButton}
          >
            <Text style={styles.createButtonText}>+ Event</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.userInfo}>
        <View style={[styles.colorDot, { backgroundColor: user?.color }]} />
        <Text style={styles.userText}>Logged in as: {user?.email}</Text>
      </View>

      <View style={styles.socketStatus}>
        <Text
          style={[
            styles.statusText,
            { color: connected ? "#4ECDC4" : "#FF6B6B" },
          ]}
        >
          Socket: {connected ? "Connected" : "Disconnected"}
        </Text>
        {loading && (
          <Text style={[styles.statusText, { color: COLORS.textSecondary }]}>
            Loading events...
          </Text>
        )}
        {error && (
          <Text style={[styles.statusText, { color: COLORS.danger }]}>
            {error}
          </Text>
        )}
      </View>

      {/* Calendar Header with Month Navigation */}
      <CalendarHeader
        currentDate={currentDate}
        onPreviousMonth={goToPreviousMonth}
        onNextMonth={goToNextMonth}
      />

      {/* Calendar Grid */}
      <CalendarGrid
        calendarDays={calendarDays}
        events={events}
        recentlyUpdatedEvents={recentlyUpdatedEvents}
        onEventPress={openEventDetails}
        onDatePress={handleDatePress}
      />

      {/* Create Event Modal */}
      <CreateEventModal
        visible={showCreateModal}
        loading={createLoading}
        formData={formData}
        onClose={closeCreateModal}
        onSubmit={handleCreateEvent}
        onFormDataChange={updateFormData}
      />

      {/* Event Details Modal */}
      <EventDetailsModal
        visible={showEventDetailsModal}
        event={selectedEvent}
        currentUser={user}
        onClose={closeEventDetails}
        onEdit={openEditModal}
        onDelete={handleDeleteEvent}
      />

      {/* Edit Event Modal */}
      <EditEventModal
        visible={showEditModal}
        loading={editLoading}
        formData={editFormData}
        onClose={closeEditModal}
        onSubmit={handleEditEvent}
        onFormDataChange={updateEditFormData}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: BORDERS.normal,
    borderBottomColor: COLORS.border,
  },
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  createButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  createButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: "bold",
    color: COLORS.text,
  },
  refreshButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#007AFF",
    borderRadius: 6,
  },
  refreshText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.danger,
    borderRadius: 6,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  userText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  socketStatus: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: "500",
  },
});
