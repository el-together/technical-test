import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface User {
  email: string;
  color: string;
}

interface UserInfoProps {
  user: User | null;
  connected: boolean;
}

export default function UserInfo({ user, connected }: UserInfoProps) {
  return (
    <View style={styles.userInfo}>
      <View style={[styles.colorDot, { backgroundColor: user?.color }]} />
      <Text style={styles.userText}>Logged in as: {user?.email}</Text>
      <Text style={[styles.statusText, { color: connected ? '#4ECDC4' : '#FF6B6B', marginLeft: 10 }]}>
        Socket: {connected ? 'Connected' : 'Disconnected'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
