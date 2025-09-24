import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  Modal,
  FlatList,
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
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const { login, isLoading } = useAuth();

  const handleUserSelect = (user: typeof TEST_USERS[0]) => {
    setSelectedEmail(user.email);
    setShowDropdown(false);
  };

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
          
          {/* Custom Dropdown Button */}
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowDropdown(true)}
          >
            <View style={styles.dropdownContent}>
              <View style={styles.selectedUserInfo}>
                <View style={[styles.colorDot, { backgroundColor: TEST_USERS.find(user => user.email === selectedEmail)?.color }]} />
                <Text style={styles.selectedUserText}>
                  {TEST_USERS.find(user => user.email === selectedEmail)?.name} ({selectedEmail})
                </Text>
              </View>
              <Text style={styles.dropdownArrow}>▼</Text>
            </View>
          </TouchableOpacity>

          {/* Dropdown Modal */}
          <Modal
            visible={showDropdown}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowDropdown(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowDropdown(false)}
            >
              <View style={styles.dropdownList}>
                <Text style={styles.dropdownTitle}>Select User</Text>
                <FlatList
                  data={TEST_USERS}
                  keyExtractor={(item) => item.email}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.dropdownItem,
                        selectedEmail === item.email && styles.dropdownItemSelected
                      ]}
                      onPress={() => handleUserSelect(item)}
                    >
                      <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                      <Text style={styles.dropdownItemText}>
                        {item.name} ({item.email})
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </TouchableOpacity>
          </Modal>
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
  dropdownButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 15,
    paddingHorizontal: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  dropdownContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedUserText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    maxHeight: 300,
    minWidth: 280,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  dropdownTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  dropdownItemSelected: {
    backgroundColor: '#E3F2FD',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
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