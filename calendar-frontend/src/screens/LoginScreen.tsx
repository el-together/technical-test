import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../contexts/AuthContext';

const TEST_USERS = [
  { email: 'alice@test.com', name: 'Alice', color: '#FF6B6B' },
  { email: 'bob@test.com', name: 'Bob', color: '#4ECDC4' },
  { email: 'charlie@test.com', name: 'Charlie', color: '#45B7D1' },
];

export default function LoginScreen() {
  const [selectedEmail, setSelectedEmail] = useState<string>(TEST_USERS[0].email);
  const { login, isLoading } = useAuth();

  const handleLogin = async () => {
    try {
      await login(selectedEmail);
    } catch (error) {
      Alert.alert('Login Error', 'Failed to login. Please try again.');
      console.error('Login error:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Calendar App</Text>
        <Text style={styles.subtitle}>Select a test user to login</Text>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Choose User:</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedEmail}
              onValueChange={(itemValue: string) => setSelectedEmail(itemValue)}
              style={styles.picker}
            >
              {TEST_USERS.map((user) => (
                <Picker.Item
                  key={user.email}
                  label={`${user.name} (${user.email})`}
                  value={user.email}
                />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.loginButton,
            isLoading && styles.loginButtonDisabled,
          ]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>

        <View style={styles.userInfoContainer}>
          <Text style={styles.infoTitle}>Test Users:</Text>
          {TEST_USERS.map((user) => (
            <View key={user.email} style={styles.userInfo}>
              <View
                style={[styles.colorDot, { backgroundColor: user.color }]}
              />
              <Text style={styles.userInfoText}>
                {user.name} - {user.email}
              </Text>
            </View>
          ))}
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
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    color: '#666',
  },
  pickerContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  pickerWrapper: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
  },
  loginButtonDisabled: {
    backgroundColor: '#ccc',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  userInfoContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  userInfoText: {
    fontSize: 14,
    color: '#666',
  },
});