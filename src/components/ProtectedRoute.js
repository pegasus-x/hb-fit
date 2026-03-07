// src/components/ProtectedRoute.js
// Wraps screens that require authentication.
// Redirects unauthenticated users to the Login screen.

import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, navigation }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00E5C8" />
      </View>
    );
  }

  if (!isAuthenticated) {
    // Redirect to Login if trying to access a protected screen directly
    if (navigation) {
      navigation.replace('Login');
    }
    return null;
  }

  return children;
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0F',
  },
});

export default ProtectedRoute;
