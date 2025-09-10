import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Event } from "../../types";
import { EventItem } from "./EventItem";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DAYS_PER_WEEK = 7;
const DAY_CELL_WIDTH = "14.285714%";
const DAY_CELL_HEIGHT = 95;

const COLORS = {
  today: "#e8dc3a",
  primary: "#4ECDC4",
  text: "#333",
  textMuted: "#ccc",
  white: "#fff",
  otherMonthBg: "#f9f9f9",
  borderLight: "#eee",
} as const;

const SPACING = {
  sm: 10,
} as const;

const BORDERS = {
  thin: 0.5,
  normal: 1,
} as const;

const FONT_SIZES = {
  sm: 14,
  md: 16,
} as const;

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  date: Date;
}

interface CalendarGridProps {
  calendarDays: CalendarDay[];
  events: Event[];
  recentlyUpdatedEvents: Set<number>;
  onEventPress: (event: Event) => void;
  onDatePress: (date: Date) => void;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  calendarDays,
  events,
  recentlyUpdatedEvents,
  onEventPress,
  onDatePress,
}) => {
  // Check if a date is in the past
  const isPastDate = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const getEventsForDate = (date: Date): Event[] => {
    const dateStr = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const now = new Date();

    return events.filter((event) => {
      const eventDate = new Date(event.startDate);
      const eventDateStr = `${eventDate.getFullYear()}-${String(
        eventDate.getMonth() + 1
      ).padStart(2, "0")}-${String(eventDate.getDate()).padStart(2, "0")}`;

      // Only show events that match the date and are not in the past
      return eventDateStr === dateStr && eventDate >= now;
    });
  };

  return (
    <View style={styles.container}>
      {/* Day Names Header */}
      <View style={styles.dayNamesRow}>
        {DAY_NAMES.map((dayName) => (
          <Text key={dayName} style={styles.dayName}>
            {dayName}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {calendarDays.map((dayData, index) => {
          const dayEvents = getEventsForDate(dayData.date);

          return (
            <TouchableOpacity
              key={`${dayData.date.getFullYear()}-${dayData.date.getMonth()}-${
                dayData.day
              }`}
              style={[
                styles.dayCell,
                dayData.isToday && styles.todayCell,
                !dayData.isCurrentMonth && styles.otherMonthCell,
                dayData.isCurrentMonth &&
                  isPastDate(dayData.date) &&
                  styles.pastDateCell,
              ]}
              onPress={() => onDatePress(dayData.date)}
            >
              {/* Day number at the top */}
              <View style={styles.dayNumberContainer}>
                <Text
                  style={[
                    styles.dayText,
                    dayData.isToday && styles.todayText,
                    !dayData.isCurrentMonth && styles.otherMonthText,
                    dayData.isCurrentMonth &&
                      isPastDate(dayData.date) &&
                      styles.pastDateText,
                  ]}
                >
                  {dayData.day}
                </Text>
              </View>

              {/* Display events below the day number */}
              {dayEvents.length > 0 && dayData.isCurrentMonth && (
                <View style={styles.eventsContainer}>
                  {dayEvents.slice(0, 5).map((event) => {
                    const isRecentlyUpdated = recentlyUpdatedEvents.has(
                      event.id
                    );
                    return (
                      <EventItem
                        key={event.id}
                        event={event}
                        isRecentlyUpdated={isRecentlyUpdated}
                        onPress={onEventPress}
                      />
                    );
                  })}
                  {dayEvents.length > 5 && (
                    <TouchableOpacity
                      style={styles.moreEventsButton}
                      onPress={() => {
                        if (dayEvents.length > 0) {
                          onEventPress(dayEvents[0]);
                        }
                      }}
                    >
                      <Text style={styles.moreEventsText}>
                        +{dayEvents.length - 5}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dayNamesRow: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderBottomWidth: BORDERS.normal,
    borderBottomColor: "#ddd",
  },
  dayName: {
    flex: 1,
    textAlign: "center",
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
    color: "#666",
  },
  calendarGrid: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: COLORS.white,
  },
  dayCell: {
    width: DAY_CELL_WIDTH,
    height: DAY_CELL_HEIGHT,
    flexDirection: "column",
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderLight,
    padding: 2,
    position: "relative",
  },
  todayCell: {
    backgroundColor: COLORS.today,
    borderRadius: 8,
    margin: 0,
    borderWidth: BORDERS.normal,
    borderColor: COLORS.today,
  },
  otherMonthCell: {
    backgroundColor: COLORS.otherMonthBg,
  },
  pastDateCell: {
    backgroundColor: "#f5f5f5",
    opacity: 0.6,
  },
  dayText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: "500",
  },
  todayText: {
    color: COLORS.white,
    fontWeight: "bold",
  },
  otherMonthText: {
    color: COLORS.textMuted,
  },
  pastDateText: {
    color: "#999",
  },
  dayNumberContainer: {
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  eventsContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  moreEventsButton: {
    paddingVertical: 1,
    paddingHorizontal: 3,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginTop: 1,
  },
  moreEventsText: {
    fontSize: 8,
    color: "#666",
    fontWeight: "bold",
  },
  clickIndicator: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "rgba(78, 205, 196, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  clickIndicatorText: {
    fontSize: 8,
    color: COLORS.white,
    fontWeight: "bold",
  },
});
