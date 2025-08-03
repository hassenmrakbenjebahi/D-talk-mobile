import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen from '../screens/LoginScreen';
import SignUpFashionDesigner from '../screens/SignUpFashionDesigner';
import SignUpDesigner from '../screens/SignUpDesigner';

// Password Reset Flow Screens
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import PasswordResetScreen from '../screens/PasswordResetScreen';
import SetNewPasswordScreen from '../screens/SetNewPasswordScreen';
import PasswordResetSuccessScreen from '../screens/PasswordResetSuccessScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignUpFashionDesigner" component={SignUpFashionDesigner} />
        <Stack.Screen name="SignUpDesigner" component={SignUpDesigner} />
        
        {/* Password Reset Flow */}
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="PasswordReset" component={PasswordResetScreen} />
        <Stack.Screen name="SetNewPassword" component={SetNewPasswordScreen} />
        <Stack.Screen name="PasswordResetSuccess" component={PasswordResetSuccessScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;