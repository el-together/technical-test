import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function WeekDaysHeader() {
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.weekDaysHeader}>
      {weekDays.map(day => (
        <Text key={day} style={styles.weekDayText}>{day}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  weekDaysHeader: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  weekDayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
});
