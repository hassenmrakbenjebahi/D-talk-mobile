import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useUser } from '../context';

/**
 * Professional Logout Hook
 * Handles logout logic with proper error handling and user feedback
 */
export const useLogout = () => {
  const { logout } = useUser();

  const handleLogout = useCallback(async (navigation = null) => {
    try {
      await logout();
      
      // Navigate to login screen and reset navigation stack
      if (navigation) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
        console.log('✅ Navigation reset to Login screen');
      } else {
        console.warn('⚠️ Navigation not provided to logout hook');
      }
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert(
        'Logout Error',
        'There was an error logging out. Please try again.',
        [{ text: 'OK' }]
      );
    }
  }, [logout]);

  const confirmLogout = useCallback((navigation = null) => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: () => handleLogout(navigation) 
        }
      ]
    );
  }, [handleLogout]);

  return {
    logout: handleLogout,
    confirmLogout,
  };
};
