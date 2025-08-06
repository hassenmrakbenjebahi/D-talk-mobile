import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen from '../screens/LoginScreen';
import SignUpFashionDesigner from '../screens/SignUpFashionDesigner';
import SignUpDesigner from '../screens/SignUpDesigner';
import DashboardDesignerScreen from '../screens/designer/DashboardDesignerScreen';

// Designer Screens
import MyDesignsScreen from '../screens/designer/MyDesignsScreen';
import AddDesignScreen from '../screens/designer/AddDesignScreen';
import DetailDesignScreen from '../screens/designer/DetailDesignScreen';
import SalesOverviewScreen from '../screens/designer/SalesOverviewScreen';
import EarningScreen from '../screens/designer/EarningScreen';
import WithdrawScreen from '../screens/designer/WithdrawScreen';
import WithdrawSuccessScreen from '../screens/designer/WithdrawSuccessScreen';
import PolicyCenterScreen from '../screens/designer/PolicyCenterScreen';
import PolicyIssuesScreen from '../screens/designer/PolicyIssuesScreen';
import RejectedDesignsScreen from '../screens/designer/RejectedDesignsScreen';
import NotificationScreen from '../screens/designer/NotificationScreen';
import SettingsScreen from '../screens/designer/SettingsScreen';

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
        <Stack.Screen name="DashboardDesigner" component={DashboardDesignerScreen} />
        
        {/* Designer Screens */}
        <Stack.Screen name="MyDesigns" component={MyDesignsScreen} />
        <Stack.Screen name="AddDesignScreen" component={AddDesignScreen} />
        <Stack.Screen name="DetailDesignScreen" component={DetailDesignScreen} />
        <Stack.Screen name="SalesOverview" component={SalesOverviewScreen} />
        <Stack.Screen name="Earning" component={EarningScreen} />
        <Stack.Screen name="Withdraw" component={WithdrawScreen} />
        <Stack.Screen name="WithdrawSuccess" component={WithdrawSuccessScreen} />
        <Stack.Screen name="PolicyCenter" component={PolicyCenterScreen} />
        <Stack.Screen name="PolicyIssues" component={PolicyIssuesScreen} />
        <Stack.Screen name="RejectedDesigns" component={RejectedDesignsScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        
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