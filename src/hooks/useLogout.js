import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useUser } from '../context';

/**
 * Professional Logout Hook
 * Handles logout logic with proper error handling and user feedback
 */
export const useLogout = () => {
  const { logout } = useUser();

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      // Navigation will be handled by the app's authentication flow
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert(
        'Logout Error',
        'There was an error logging out. Please try again.',
        [{ text: 'OK' }]
      );
    }
  }, [logout]);

  const confirmLogout = useCallback(() => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: handleLogout }
      ]
    );
  }, [handleLogout]);

  return {
    logout: handleLogout,
    confirmLogout,
  };
};
