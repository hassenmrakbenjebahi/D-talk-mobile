import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen from '../screens/auth/LoginScreen';
import SignUpFashionDesigner from '../screens/auth/SignUpFashionDesigner';
import SignUpDesigner from '../screens/auth/SignUpDesigner';
import DashboardDesignerScreen from '../screens/designer/DashboardDesignerScreen';

// Brand Screens
import BrandDashboardScreen from '../screens/brand/BrandDashboardScreen';
import SignUpBrandScreen from '../screens/brand/SignUpBrandScreen';

// Designer Screens
import MyDesignsScreen from '../screens/designer/MyDesignsScreen';
import AddDesignScreen from '../screens/designer/AddDesignScreen';
import DetailDesignScreen from '../screens/designer/DetailDesignScreen';
import SalesOverviewScreen from '../screens/designer/SalesOverviewScreen';
import EarningScreen from '../screens/designer/EarningScreen';
import WithdrawScreen from '../screens/designer/WithdrawScreen';
import WithdrawSuccessScreen from '../screens/designer/WithdrawSuccessScreen';
import PolicyCenterScreen from '../screens/designer/PolicyCenterScreen';
import NotificationScreen from '../screens/designer/NotificationScreen';
import SettingsScreen from '../screens/designer/SettingsScreen';

// Fashion Designer Screens
import CategoryScreen from '../screens/fashiondesigner/CategoryScreen';
import FashionDesignerSalesOverviewScreen from '../screens/fashiondesigner/FashionDesignerSalesOverviewScreen';
import FashionDesignerEarningScreen from '../screens/fashiondesigner/FashionDesignerEarningScreen';
import FashionDesignerPolicyCenterScreen from '../screens/fashiondesigner/FashionDesignerPolicyCenterScreen';
import FashionDesignerNotificationScreen from '../screens/fashiondesigner/FashionDesignerNotificationScreen';
import FashionDesignerSettingsScreen from '../screens/fashiondesigner/FashionDesignerSettingsScreen';
import AddFashionDesignScreen from '../screens/fashiondesigner/AddFashionDesignScreen';
import FashionDesignGuidelinesScreen from '../screens/fashiondesigner/FashionDesignGuidelinesScreen';
import FashionDesignerWithdrawScreen from '../screens/fashiondesigner/FashionDesignerWithdrawScreen';
import FashionDesignerWithdrawSuccessScreen from '../screens/fashiondesigner/FashionDesignerWithdrawSuccessScreen';
import FashionDesignDetailScreen from '../screens/fashiondesigner/FashionDesignDetailScreen';
import EditFashionDesignScreen from '../screens/fashiondesigner/EditFashionDesignScreen';

// Password Reset Flow Screens
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import PasswordResetScreen from '../screens/auth/PasswordResetScreen';
import SetNewPasswordScreen from '../screens/auth/SetNewPasswordScreen';
import PasswordResetSuccessScreen from '../screens/auth/PasswordResetSuccessScreen';

// Email Verification Screen
import EmailVerificationScreen from '../screens/auth/EmailVerificationScreen';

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
        <Stack.Screen name="SignUpBrand" component={SignUpBrandScreen} />
        <Stack.Screen name="DashboardDesigner" component={DashboardDesignerScreen} />
        
        {/* Brand Screens */}
        <Stack.Screen name="BrandDashboard" component={BrandDashboardScreen} />
        
        {/* Designer Screens */}
        <Stack.Screen name="MyDesigns" component={MyDesignsScreen} />
        <Stack.Screen name="AddDesignScreen" component={AddDesignScreen} />
        <Stack.Screen name="DetailDesignScreen" component={DetailDesignScreen} />
        <Stack.Screen name="SalesOverview" component={SalesOverviewScreen} />
        <Stack.Screen name="Earning" component={EarningScreen} />
        <Stack.Screen name="Withdraw" component={WithdrawScreen} />
        <Stack.Screen name="WithdrawSuccess" component={WithdrawSuccessScreen} />
        <Stack.Screen name="PolicyCenter" component={PolicyCenterScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        
        {/* Fashion Designer Screens */}
        <Stack.Screen name="FashionDesignerDashboard" component={DashboardDesignerScreen} />
        <Stack.Screen name="CategoryScreen" component={CategoryScreen} />
        <Stack.Screen name="FashionDesignerSalesOverview" component={FashionDesignerSalesOverviewScreen} />
        <Stack.Screen name="FashionDesignerEarning" component={FashionDesignerEarningScreen} />
        <Stack.Screen name="FashionDesignerPolicyCenter" component={FashionDesignerPolicyCenterScreen} />
        <Stack.Screen name="FashionDesignerNotification" component={FashionDesignerNotificationScreen} />
        <Stack.Screen name="FashionDesignerSettings" component={FashionDesignerSettingsScreen} />
        <Stack.Screen name="AddFashionDesign" component={AddFashionDesignScreen} />
        <Stack.Screen name="FashionDesignGuidelines" component={FashionDesignGuidelinesScreen} />
        <Stack.Screen name="FashionDesignerWithdraw" component={FashionDesignerWithdrawScreen} />
        <Stack.Screen name="FashionDesignerWithdrawSuccess" component={FashionDesignerWithdrawSuccessScreen} />
        <Stack.Screen name="FashionDesignDetail" component={FashionDesignDetailScreen} />
        <Stack.Screen name="EditFashionDesign" component={EditFashionDesignScreen} />
        
        {/* Password Reset Flow */}
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="PasswordReset" component={PasswordResetScreen} />
        <Stack.Screen name="SetNewPassword" component={SetNewPasswordScreen} />
        <Stack.Screen name="PasswordResetSuccess" component={PasswordResetSuccessScreen} />
        
        {/* Email Verification */}
        <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;