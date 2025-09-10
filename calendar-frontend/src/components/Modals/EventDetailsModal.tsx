import React from "react";
import {
  Modal,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Event, User } from "../../types";

const COLORS = {
  white: "#fff",
  text: "#333",
  textSecondary: "#666",
  borderLight: "#eee",
  border: "#ddd",
  primary: "#4ECDC4",
  danger: "#FF6B6B",
} as const;

const SPACING = {
  lg: 20,
  md: 15,
  sm: 10,
  xs: 5,
} as const;

const BORDERS = {
  normal: 1,
} as const;

const FONT_SIZES = {
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
} as const;

interface EventDetailsModalProps {
  visible: boolean;
  event: Event | null;
  currentUser: User | null;
  onClose: () => void;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  visible,
  event,
  currentUser,
  onClose,
  onEdit,
  onDelete,
}) => {
  if (!event) return null;

  const isOwner = event.userId === currentUser?.id;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Event Details</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modalContent}>
          <View style={styles.eventDetailsContainer}>
            <View style={styles.eventHeader}>
              <View
                style={[
                  styles.eventColorIndicator,
                  { backgroundColor: event.user.color },
                ]}
              />
              <View style={styles.eventTitleContainer}>
                <Text style={styles.eventTitleText}>{event.title}</Text>
                <Text style={styles.eventCreatorText}>
                  Created by {event.user.email}
                </Text>
              </View>
            </View>

            {event.description && (
              <View style={styles.eventDescriptionContainer}>
                <Text style={styles.eventDescriptionLabel}>Description:</Text>
                <Text style={styles.eventDescriptionText}>
                  {event.description}
                </Text>
              </View>
            )}

            <View style={styles.eventTimeContainer}>
              <Text style={styles.eventTimeLabel}>Start:</Text>
              <Text style={styles.eventTimeText}>
                {new Date(event.startDate).toLocaleString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </Text>
            </View>

            <View style={styles.eventTimeContainer}>
              <Text style={styles.eventTimeLabel}>End:</Text>
              <Text style={styles.eventTimeText}>
                {new Date(event.endDate).toLocaleString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </Text>
            </View>
          </View>

          <View style={styles.modalButtons}>
            {isOwner && (
              <>
                <TouchableOpacity
                  onPress={() => onEdit(event)}
                  style={[styles.modalButton, styles.editButton]}
                >
                  <Text style={styles.editButtonText}>Edit Event</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => onDelete(event)}
                  style={[styles.modalButton, styles.deleteButton]}
                >
                  <Text style={styles.deleteButtonText}>Delete Event</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              onPress={onClose}
              style={[styles.modalButton, styles.cancelButton]}
            >
              <Text style={styles.cancelButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDERS.normal,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.borderLight,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    fontWeight: "bold",
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  eventDetailsContainer: {
    flex: 1,
  },
  eventHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: BORDERS.normal,
    borderBottomColor: COLORS.borderLight,
  },
  eventColorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: SPACING.md,
  },
  eventTitleContainer: {
    flex: 1,
  },
  eventTitleText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  eventCreatorText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  eventDescriptionContainer: {
    marginBottom: SPACING.lg,
  },
  eventDescriptionLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  eventDescriptionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  eventTimeContainer: {
    marginBottom: SPACING.md,
  },
  eventTimeLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  eventTimeText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: 6,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: COLORS.borderLight,
  },
  cancelButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  editButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.white,
  },
  deleteButton: {
    backgroundColor: COLORS.danger,
  },
  deleteButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.white,
  },
});
