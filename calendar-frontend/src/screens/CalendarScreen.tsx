import React from 'react';
import { SafeAreaView, Text, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';

export default function CalendarScreen() {
  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();

  // TODO: Implement calendar functionality
  // 1. Build month view with calendar grid
  // 2. Fetch and display events from API
  // 3. Add event creation modal/form
  // 4. Handle real-time updates via socket events:
  //    - Listen to 'event-created' for new events
  //    - Listen to 'event-updated' for event changes  
  //    - Listen to 'event-deleted' for event deletions
  // 5. Use user colors to differentiate events
  // 6. Implement date navigation (previous/next month)
  // 7. Handle event editing and deletion

  const handleLogout = async () => {
    await logout();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.userInfo}>
        <View style={[styles.colorDot, { backgroundColor: user?.color }]} />
        <Text style={styles.userText}>Logged in as: {user?.email}</Text>
      </View>

      <View style={styles.socketStatus}>
        <Text style={[styles.statusText, { color: connected ? '#4ECDC4' : '#FF6B6B' }]}>
          Socket: {connected ? 'Connected' : 'Disconnected'}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.todoText}>TODO: Build calendar here</Text>
        
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>What to implement:</Text>
          <Text style={styles.instruction}>• Month view calendar component</Text>
          <Text style={styles.instruction}>• Display events on calendar dates</Text>
          <Text style={styles.instruction}>• Event creation form/modal</Text>
          <Text style={styles.instruction}>• Real-time updates via socket events</Text>
          <Text style={styles.instruction}>• Event editing and deletion</Text>
          <Text style={styles.instruction}>• Use user colors for event display</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FF6B6B',
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  userText: {
    fontSize: 14,
    color: '#666',
  },
  socketStatus: {
    paddingHorizontal: 20,
    paddingVertical: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  todoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 40,
    textAlign: 'center',
  },
  instructionsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    width: '100%',
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  instruction: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    paddingLeft: 5,
  },
});