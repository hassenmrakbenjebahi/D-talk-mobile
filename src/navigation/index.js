import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen from '../screens/LoginScreen';
import SignUpFashionDesigner from '../screens/SignUpFashionDesigner';
import SignUpDesigner from '../screens/SignUpDesigner';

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
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;