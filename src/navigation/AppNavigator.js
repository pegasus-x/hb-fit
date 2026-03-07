// src/navigation/AppNavigator.js

import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#00E5C8" />
      </View>
    );
  }

 return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          background: '#0A0A0F',
          card: '#0A0A0F',
          text: '#F0F0FA',
          border: '#1E1E2E',
          primary: '#00E5C8',
          notification: '#00E5C8',
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{ 
          headerShown: false, 
          animation: 'fade',
          contentStyle: { backgroundColor: '#0A0A0F' },
        }}
        initialRouteName={isAuthenticated ? 'Dashboard' : 'Login'}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
