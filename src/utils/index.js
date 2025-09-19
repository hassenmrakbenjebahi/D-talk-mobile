// Export utils here
export * from './countryStates';
export * from './errorHandler';

// Network Connectivity Test
export const testNetworkConnection = async () => {
  try {
    // Import API_CONFIG here to avoid circular dependencies
    const { API_CONFIG } = require('../constants');
    
    console.log('🔍 Testing connection to:', API_CONFIG.BASE_URL);
    
    // Try to connect to the base URL first
    const response = await fetch(API_CONFIG.BASE_URL, {
      method: 'GET',
      timeout: 5000,
    });
    
    if (response.ok) {
      console.log('✅ Backend server is accessible');
      return true;
    } else {
      console.log('❌ Backend server responded with error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Cannot connect to backend server:', error.message);
    console.log('💡 Make sure your Spring Boot server is running on port 8089');
    console.log('💡 Check if the server is accessible at: http://192.168.178.88:8089');
    return false;
  }
};

// API Response Handler
export const handleApiResponse = (response) => {
  console.log('🔍 handleApiResponse received:', JSON.stringify(response, null, 2));
  
  // Handle both formats: { status: 'success' } and { httpStatus: 'OK' }
  if (response && (response.status === 'success' || response.httpStatus === 'OK')) {
    const result = response.data || response;
    console.log('🔍 handleApiResponse returning:', JSON.stringify(result, null, 2));
    return result;
  }
  
  // If response exists but doesn't match expected format, return it anyway
  if (response) {
    console.log('🔍 handleApiResponse returning raw response:', JSON.stringify(response, null, 2));
    return response;
  }
  
  throw new Error(response?.message || 'API request failed');
};

// Error Handler
export const handleApiError = (error) => {
      console.log('API Error:', error);
  
  let errorMessage = 'Something went wrong. Please try again.';
  
  // Handle axios errors
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    const data = error.response.data;
    
    // Handle ResponseHandler format: { data, httpStatus, message }
    if (data && data.message) {
      errorMessage = data.message;
    } else if (status === 400) {
      errorMessage = data?.message || 'Bad request. Please check your input.';
    } else if (status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (status === 403) {
      errorMessage = 'You don\'t have permission to perform this action.';
    } else if (status === 404) {
      errorMessage = 'The requested resource was not found.';
    } else if (status === 409) {
      errorMessage = data?.message || 'This item already exists.';
    } else if (status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else {
      errorMessage = data?.message || `Server error (${status})`;
    }
  } else if (error.request) {
    // Network error - no response received
    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout. Please check your internet connection and try again.';
    } else if (error.message.includes('Network Error')) {
      errorMessage = 'Network error. Please check your internet connection and try again.';
    } else {
      errorMessage = 'Unable to connect to server. Please check your internet connection.';
    }
  } else if (error.message) {
    // Other errors
    if (error.message.includes('Network request failed')) {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.message.includes('timeout')) {
      errorMessage = 'Request timeout. Please try again.';
    } else if (error.message.includes('already exists')) {
      errorMessage = 'This item already exists.';
    } else if (error.message.includes('validation')) {
      errorMessage = 'Please check your input and try again.';
    } else if (error.message.includes('unauthorized') || error.message.includes('401')) {
      errorMessage = 'Please login again.';
    } else if (error.message.includes('forbidden') || error.message.includes('403')) {
      errorMessage = 'You don\'t have permission to perform this action.';
    } else if (error.message.includes('not found') || error.message.includes('404')) {
      errorMessage = 'The requested resource was not found.';
    } else if (error.message.includes('server error') || error.message.includes('500')) {
      errorMessage = 'Server error. Please try again later.';
    } else {
      errorMessage = error.message;
    }
  }
  
  return errorMessage;
};

// Form Validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[0-9. ()-]{7,25}$/;
  return phoneRegex.test(phone);
};

export const validatePassword = (password) => {
  return password && password.length >= 8;
};

// File Validation
export const validateImageFile = (file) => {
  if (!file) return { valid: false, message: 'No file provided' };
  
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  // Check file size only
  if (file.fileSize && file.fileSize > maxSize) {
    return { valid: false, message: 'Image file size must be less than 10MB' };
  }
  
  // Accept any image file type
  return { valid: true };
};

export const validateDocumentFile = (file) => {
  if (!file) return { valid: false, message: 'No file provided' };
  
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  // Check file size (expo-document-picker uses size)
  if (file.size && file.size > maxSize) {
    return { valid: false, message: 'Document file size must be less than 50MB' };
  }
  
  // Validate file format - only AI and PSD files are allowed
  const allowedTypes = [
    'application/postscript', // AI files
    'image/vnd.adobe.photoshop', // PSD files
    'application/octet-stream' // Fallback for some systems
  ];
  
  const allowedExtensions = ['.ai', '.psd'];
  
  // Check MIME type
  if (file.mimeType && !allowedTypes.includes(file.mimeType)) {
    return { valid: false, message: 'Only AI (.ai) and PSD (.psd) files are allowed' };
  }
  
  // Check file extension
  if (file.name) {
    const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    if (!allowedExtensions.includes(extension)) {
      return { valid: false, message: 'Only AI (.ai) and PSD (.psd) files are allowed' };
    }
  }
  
  return { valid: true };
};

// Date Utilities
export const formatDate = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Currency Formatting
export const formatCurrency = (amount, currency = 'USD') => {
  if (!amount || isNaN(amount)) return '$0.00';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// String Utilities
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const capitalizeFirst = (text) => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

// Array Utilities
export const removeDuplicates = (array, key) => {
  if (!array || !Array.isArray(array)) return [];
  
  if (key) {
    const seen = new Set();
    return array.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }
  
  return [...new Set(array)];
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  REMEMBER_ME: 'remember_me',
  THEME: 'theme',
  LANGUAGE: 'language',
};

// API Status Codes
export const API_STATUS = {
  SUCCESS: 'success',
  ERROR: 'error',
  LOADING: 'loading',
  IDLE: 'idle',
};

// Common Constants
export const LIMITS = {
  MAX_TAGS: 5,
  MAX_FIELD_TITLES: 3,
  MAX_DESIGN_NAME: 50,
  MAX_DESCRIPTION: 50,
  MIN_PASSWORD: 8,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_DOCUMENT_SIZE: 50 * 1024 * 1024, // 50MB
};

// Role-based navigation utilities
export const USER_ROLES = {
  DESIGNER: 'DESIGNER',
  FASHION_DESIGNER: 'FASHIONDESIGNER',
};

// Convert backend role to frontend user type
export const getUserTypeFromRole = (role) => {
  switch (role?.toUpperCase()) {
    case USER_ROLES.FASHION_DESIGNER:
      return 'fashionDesigner';
    case USER_ROLES.DESIGNER:
    default:
      return 'designer';
  }
};

export const getDashboardByRole = (role) => {
  switch (role?.toUpperCase()) {
    case USER_ROLES.DESIGNER:
      return 'DashboardDesigner';
    case USER_ROLES.FASHION_DESIGNER:
      return 'FashionDesignerDashboard';
    default:
      console.warn('Unknown user role:', role);
      return 'DashboardDesigner'; // Default fallback
  }
};

// JWT Token utilities using AsyncStorage
export const storeAuthToken = async (token) => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    console.log('✅ Auth token stored successfully in AsyncStorage');
  } catch (error) {
    console.error('❌ Error storing auth token:', error);
    throw error;
  }
};

export const getAuthToken = async () => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return token;
  } catch (error) {
    console.error('❌ Error retrieving auth token:', error);
    return null;
  }
};

export const clearAuthToken = async () => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    console.log('✅ Auth token cleared successfully from AsyncStorage');
  } catch (error) {
    console.error('❌ Error clearing auth token:', error);
    throw error;
  }
};

export const clearUserData = async () => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    console.log('✅ User data cleared successfully from AsyncStorage');
  } catch (error) {
    console.error('❌ Error clearing user data:', error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await clearAuthToken();
    await clearUserData();
    console.log('✅ User logged out successfully');
  } catch (error) {
    console.error('❌ Error during logout:', error);
    throw error;
  }
};

export const storeUserData = async (userData) => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    console.log('✅ User data stored successfully in AsyncStorage');
  } catch (error) {
    console.error('❌ Error storing user data:', error);
    throw error;
  }
};

export const getUserData = async () => {
  try {
    // Import AsyncStorage here to avoid circular dependencies
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting user data:', error);
    return null;
  }
};

export const getUserRole = async () => {
  try {
    const userData = await getUserData();
    return userData?.role || null;
  } catch (error) {
    console.error('❌ Error getting user role:', error);
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const token = await getAuthToken();
    return !!token; // Returns true if token exists, false otherwise
  } catch (error) {
    console.error('❌ Error checking authentication status:', error);
    return false;
  }
};

// Login response handler
export const handleLoginResponse = (response) => {
  if (!response) {
    throw new Error('No response received from login');
  }


  
  // Handle both response formats:
  // 1. Direct format: { token, role }
  // 2. Nested format: { data: { token, role }, httpStatus, message }
  let loginData;
  
  if (response.token && response.role) {
    // Direct format - token and role are at the top level
    loginData = response;
  } else if (response.data && response.data.token && response.data.role) {
    // Nested format - token and role are inside data object
    loginData = response.data;
  } else {
    throw new Error('Invalid response format from server');
  }
  
  if (!loginData.token) {
    throw new Error('No authentication token received');
  }

  if (!loginData.role) {
    throw new Error('No user role received');
  }

  // Validate role format
  const validRoles = Object.values(USER_ROLES);
  if (!validRoles.includes(loginData.role.toUpperCase())) {
    console.warn('Unknown role received:', loginData.role);
    // Don't throw error, just log warning and continue
  }

  return {
    token: loginData.token,
    role: loginData.role,
  };
};