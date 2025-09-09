import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { UserProvider } from '../context';

/**
 * App Providers Component
 * Wraps the entire app with all necessary providers
 * This is the professional way to manage global state
 */
const AppProviders = ({ children }) => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UserProvider>
        {children}
      </UserProvider>
    </GestureHandlerRootView>
  );
};

export default AppProviders;
