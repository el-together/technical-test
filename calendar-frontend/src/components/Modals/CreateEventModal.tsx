import React, { useState } from "react";
import {
  Modal,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const COLORS = {
  white: "#fff",
  text: "#333",
  textSecondary: "#666",
  borderLight: "#eee",
  border: "#ddd",
  primary: "#4ECDC4",
} as const;

const SPACING = {
  lg: 20,
  md: 15,
  sm: 10,
  xs: 5,
  xl: 40,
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
} as const;

interface CreateEventModalProps {
  visible: boolean;
  loading: boolean;
  formData: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
  };
  onClose: () => void;
  onSubmit: () => void;
  onFormDataChange: (field: string, value: string) => void;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  visible,
  loading,
  formData,
  onClose,
  onSubmit,
  onFormDataChange,
}) => {
  // DatePicker state
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Validation function
  const isFormValid = () => {
    if (!formData.title.trim()) return false;
    if (!formData.startDate || !formData.endDate) return false;

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const now = new Date();

    // Check if start date is in the past
    if (startDate < now) return false;

    // Check if end date is after start date
    if (startDate >= endDate) return false;

    return true;
  };

  // Field validation functions
  const isTitleValid = () => formData.title.trim().length > 0;
  const isStartDateValid = () => {
    if (!formData.startDate) return false;
    const startDate = new Date(formData.startDate);
    const now = new Date();
    // Allow events starting from the beginning of today
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    return startDate >= today;
  };
  const isEndDateValid = () => {
    if (!formData.startDate || !formData.endDate) return false;
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    return endDate > startDate;
  };

  // DatePicker handlers
  const handleStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartDatePicker(false);
    if (selectedDate) {
      onFormDataChange("startDate", selectedDate.toISOString().slice(0, 16));
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndDatePicker(false);
    if (selectedDate) {
      onFormDataChange("endDate", selectedDate.toISOString().slice(0, 16));
    }
  };
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create New Event</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modalContent}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={[
                styles.input,
                formData.title && !isTitleValid() && styles.invalidInput,
              ]}
              value={formData.title}
              onChangeText={(text) => onFormDataChange("title", text)}
              placeholder="Enter event title"
              maxLength={100}
            />
            {formData.title && !isTitleValid() && (
              <Text style={styles.errorText}>Title is required</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => onFormDataChange("description", text)}
              placeholder="Enter event description (optional)"
              multiline
              numberOfLines={3}
              maxLength={500}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Start Date & Time *</Text>
            {Platform.OS === "web" ? (
              <TextInput
                style={[
                  styles.input,
                  formData.startDate &&
                    !isStartDateValid() &&
                    styles.invalidInput,
                ]}
                value={formData.startDate}
                onChangeText={(text) => onFormDataChange("startDate", text)}
                placeholder="YYYY-MM-DDTHH:MM"
                {...(Platform.OS === "web" && { type: "datetime-local" })}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.datePickerButton,
                    formData.startDate &&
                      !isStartDateValid() &&
                      styles.invalidInput,
                  ]}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Text
                    style={[
                      styles.datePickerText,
                      !formData.startDate && styles.placeholderText,
                    ]}
                  >
                    {formData.startDate
                      ? new Date(formData.startDate).toLocaleString()
                      : "Select start date & time"}
                  </Text>
                </TouchableOpacity>
                {showStartDatePicker && (
                  <DateTimePicker
                    value={
                      formData.startDate
                        ? new Date(formData.startDate)
                        : new Date()
                    }
                    mode="datetime"
                    display="default"
                    onChange={handleStartDateChange}
                    minimumDate={new Date(new Date().setHours(0, 0, 0, 0))}
                  />
                )}
              </>
            )}
            {formData.startDate && !isStartDateValid() ? (
              <Text style={styles.errorText}>Cannot be in the past</Text>
            ) : (
              <Text style={styles.helpText}>Cannot be in the past</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>End Date & Time *</Text>
            {Platform.OS === "web" ? (
              <TextInput
                style={[
                  styles.input,
                  formData.endDate && !isEndDateValid() && styles.invalidInput,
                ]}
                value={formData.endDate}
                onChangeText={(text) => onFormDataChange("endDate", text)}
                placeholder="YYYY-MM-DDTHH:MM"
                {...(Platform.OS === "web" && { type: "datetime-local" })}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.datePickerButton,
                    formData.endDate &&
                      !isEndDateValid() &&
                      styles.invalidInput,
                  ]}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Text
                    style={[
                      styles.datePickerText,
                      !formData.endDate && styles.placeholderText,
                    ]}
                  >
                    {formData.endDate
                      ? new Date(formData.endDate).toLocaleString()
                      : "Select end date & time"}
                  </Text>
                </TouchableOpacity>
                {showEndDatePicker && (
                  <DateTimePicker
                    value={
                      formData.endDate ? new Date(formData.endDate) : new Date()
                    }
                    mode="datetime"
                    display="default"
                    onChange={handleEndDateChange}
                    minimumDate={
                      formData.startDate
                        ? new Date(formData.startDate)
                        : new Date(new Date().setHours(0, 0, 0, 0))
                    }
                  />
                )}
              </>
            )}
            {formData.endDate && !isEndDateValid() ? (
              <Text style={styles.errorText}>Must be after start date</Text>
            ) : (
              <Text style={styles.helpText}>Must be after start date</Text>
            )}
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.modalButton, styles.cancelButton]}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onSubmit}
              style={[
                styles.modalButton,
                styles.createEventButton,
                (!isFormValid() || loading) && styles.disabledButton,
              ]}
              disabled={!isFormValid() || loading}
            >
              <Text
                style={[
                  styles.createEventButtonText,
                  (!isFormValid() || loading) && styles.disabledButtonText,
                ]}
              >
                {loading ? "Creating..." : "Create Event"}
              </Text>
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
  formGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  input: {
    borderWidth: BORDERS.normal,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.xl,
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
  createEventButton: {
    backgroundColor: COLORS.primary,
  },
  createEventButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.white,
  },
  helpText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: "italic",
  },
  disabledButton: {
    backgroundColor: COLORS.borderLight,
    opacity: 0.6,
  },
  disabledButtonText: {
    color: COLORS.textSecondary,
  },
  invalidInput: {
    borderColor: "#FF6B6B",
    borderWidth: 2,
  },
  errorText: {
    fontSize: FONT_SIZES.xs,
    color: "#FF6B6B",
    marginTop: SPACING.xs,
    fontWeight: "500",
  },
  datePickerButton: {
    justifyContent: "center",
  },
  datePickerText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  placeholderText: {
    color: COLORS.textSecondary,
  },
});
