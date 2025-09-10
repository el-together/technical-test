import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Event } from '../types';

interface EventItemProps {
  event: Event;
  onPress: (event: Event) => void;
}

export default function EventItem({ event, onPress }: EventItemProps) {
  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  return (
    <TouchableOpacity
      onPress={() => onPress(event)}
      style={[styles.eventDot, { backgroundColor: event.user.color }]}
      activeOpacity={0.8}
    >
      <Text style={styles.eventText} numberOfLines={1}>
        {formatTime(event.startDate)} {event.title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  eventDot: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginBottom: 2,
    borderRadius: 3,
  },
  eventText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '500',
  },
});
