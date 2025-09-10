import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Event } from "../../types";

const COLORS = {
  text: "#333",
  textSecondary: "#666",
  primary: "#4ECDC4",
  white: "#fff",
} as const;

const FONT_SIZES = {
  xs: 8,
} as const;

interface EventItemProps {
  event: Event;
  isRecentlyUpdated: boolean;
  onPress: (event: Event) => void;
}

export const EventItem: React.FC<EventItemProps> = ({
  event,
  isRecentlyUpdated,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.eventItem,
        isRecentlyUpdated && styles.recentlyUpdatedEvent,
      ]}
      onPress={() => onPress(event)}
    >
      <View
        style={[
          styles.eventDot,
          { backgroundColor: event.user.color },
          isRecentlyUpdated && styles.recentlyUpdatedDot,
        ]}
      />
      <Text
        style={[
          styles.eventTime,
          isRecentlyUpdated && styles.recentlyUpdatedText,
        ]}
        numberOfLines={1}
      >
        {new Date(event.startDate).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 0.5,
    width: "100%",
    justifyContent: "center",
    paddingVertical: 1,
    paddingHorizontal: 2,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 2,
  },
  eventTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: "500",
    flex: 1,
    textAlign: "center",
  },
  recentlyUpdatedEvent: {
    backgroundColor: "rgba(78, 205, 196, 0.2)",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  recentlyUpdatedDot: {
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 3,
    elevation: 3,
  },
  recentlyUpdatedText: {
    fontWeight: "bold",
    color: COLORS.primary,
  },
});
