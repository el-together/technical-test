import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

// Constants
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const COLORS = {
  primary: "#4ECDC4",
  text: "#333",
  white: "#fff",
} as const;

const SPACING = {
  lg: 20,
  md: 15,
} as const;

const BORDERS = {
  normal: 1,
} as const;

const FONT_SIZES = {
  xl: 20,
  xxl: 24,
} as const;

interface CalendarHeaderProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentDate,
  onPreviousMonth,
  onNextMonth,
}) => {
  return (
    <View style={styles.calendarHeader}>
      <TouchableOpacity onPress={onPreviousMonth} style={styles.navButton}>
        <Text style={styles.navButtonText}>‹</Text>
      </TouchableOpacity>

      <Text style={styles.monthYearText}>
        {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
      </Text>

      <TouchableOpacity onPress={onNextMonth} style={styles.navButton}>
        <Text style={styles.navButtonText}>›</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: BORDERS.normal,
    borderBottomColor: "#ddd",
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  navButtonText: {
    fontSize: FONT_SIZES.xxl,
    color: COLORS.white,
    fontWeight: "bold",
  },
  monthYearText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
  },
});
