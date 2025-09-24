import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface CreateEventButtonProps {
  onPress: () => void;
}

const CreateEventButton: React.FC<CreateEventButtonProps> = ({ onPress }) => {
  return (
    <TouchableOpacity
      style={styles.createEventButton}
      onPress={onPress}
    >
      <Text style={styles.createEventButtonText}>+ Create Event</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  createEventButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#4ECDC4',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  createEventButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CreateEventButton;

