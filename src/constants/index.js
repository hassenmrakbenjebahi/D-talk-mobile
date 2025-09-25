import { Platform } from 'react-native';

// Color constants
export const COLORS = {
  // Primary colors
  PRIMARY: '#D4BFAA',
  SECONDARY: '#F5DEB3', // Wheat color for connected users
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  
  // Button colors
  LOGIN_BUTTON: '#000000', // Black for login/signup buttons
  CONNECTED_BUTTON: '#F5DEB3', // Wheat color for connected users
  CONNECTED_BUTTON_ALT: '#D4BFAA', // Burlywood - alternative for better contrast
  
  // Text colors
  TEXT_PRIMARY: '#333333',
  TEXT_SECONDARY: '#666666',
  TEXT_LIGHT: '#999999',
  
  // Background colors
  BACKGROUND_PRIMARY: '#FFFFFF',
  BACKGROUND_SECONDARY: '#F8F9FA',
  BACKGROUND_LIGHT: '#F5F5F5',
  
  // Border colors
  BORDER_LIGHT: '#E0E0E0',
  BORDER_MEDIUM: '#CCCCCC',
  
  // Status colors
  SUCCESS: '#28A745',
  ERROR: '#DC3545',
  WARNING: '#FFC107',
  INFO: '#17A2B8',
};

// Environment detection
const isAndroidEmulator = () => {
  // This is a simple check - you might want to implement more sophisticated detection
  return Platform.OS === 'android' && __DEV__;
};

const isIOSSimulator = () => {
  // iOS simulator can use localhost
  return Platform.OS === 'ios' && __DEV__;
};

// API Configuration
export const API_CONFIG = {
  // Use the working IP address for all platforms
  BASE_URL: 'http://192.168.178.88:8089/api/v1',

  // No timeout - let requests take as long as needed for slow connections
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// Log the current API configuration for debugging
console.log('🔧 API Configuration:', {
  BASE_URL: API_CONFIG.BASE_URL,
  TIMEOUT: API_CONFIG.TIMEOUT,
  PLATFORM: Platform.OS,
  IS_DEV: __DEV__,
  IS_ANDROID_EMULATOR: isAndroidEmulator(),
  IS_IOS_SIMULATOR: isIOSSimulator(),
});

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP_DESIGNER: '/auth/signup-designer',
    SIGNUP_FASHION_DESIGNER: '/auth/signup-fashion-designer',
    SIGNUP_BRAND: '/auth/signup-brand',
    LOGIN: '/auth/signin',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot_password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verification-code',
    RESEND_VERIFICATION: '/auth/resend-verification',
    VERIFY_RESET_CODE: '/auth/reset-code',
    RESET_PASSWORD_MOBILE: '/auth/reset_password/mobile',
  },
  DESIGNER: {
    DESIGNS: '/designer/designs',
    ADD_DESIGN: '/designer/designs',
    EARNINGS: '/designer/earnings',
    WITHDRAW: '/designer/withdraw',
    MY_SOLD: '/transaction/my-sold',
    MY_TRANSACTIONS: '/transaction/my-transactions',
  },
  FASHION_DESIGNER: {
    DESIGNS: '/fashion-designer/designs',
    ADD_DESIGN: '/fashion-designer/designs',
    EARNINGS: '/fashion-designer/earnings',
    WITHDRAW: '/fashion-designer/withdraw',
    MY_SOLD: '/transaction/my-sold',
    MY_TRANSACTIONS: '/transaction/my-transactions',
  },
  DESIGN: {
    ADD: '/design/add',
    DESIGNS: '/design/designs',
    GET_BY_ID: '/design',
    UPDATE: '/design',
    MODIFY: '/design/modify',
    DELETE: '/design/delete',
    MY_DESIGNS: '/design/designer/my-designs',
    APPROVED: '/design/designs-approved',
    PENDING: '/design/designs-pending',
    REJECTED: '/design/designs-rejected',
    OVERVIEW: '/design/overview',
  },
  USER: {
    MY_PROFILE: '/user/my-profile',
    UPDATE_PERSONAL_INFO: '/auth/personal-info',
    UPDATE_AUTH_INFO: '/auth/auth-info',
    UPDATE_CONTACT_INFO: '/auth/contact-info',
    UPDATE_PROFESSIONAL_INFO: '/auth/professional-info',
  },
  NOTIFICATION: {
    MY_NOTIFICATIONS: '/notification/my-notifications',
    MARK_AS_READ: '/notification/my-notification/mark-vued',
    DELETE: '/notification/delete',
  },
  BANK_ACCOUNT: {
    MY_ACCOUNTS: '/bank-account/my-account',
  },
};

// Export constants here