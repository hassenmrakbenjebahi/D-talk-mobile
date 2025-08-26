// Professional Error Handling Utility
// Provides user-friendly error messages for different scenarios

// Error types and their user-friendly messages
const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: 'No internet connection. Please check your connection and try again.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  
  // HTTP status codes
  400: 'Invalid request. Please check your information and try again.',
  401: 'Authentication failed. Please log in again.',
  403: 'Access denied. You don\'t have permission to perform this action.',
  404: 'Resource not found. Please try again.',
  409: 'This account already exists. Please use a different email or try logging in.',
  422: 'Invalid information provided. Please check your details and try again.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Server error. Please try again later.',
  502: 'Service temporarily unavailable. Please try again later.',
  503: 'Service is currently down for maintenance. Please try again later.',
  504: 'Request timeout. Please try again.',
  
  // Custom error messages for specific scenarios
  EMAIL_EXISTS: 'This email is already registered. Please use a different email or try logging in.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  WEAK_PASSWORD: 'Password is too weak. Please use at least 8 characters.',
  PASSWORDS_DONT_MATCH: 'Passwords do not match. Please try again.',
  REQUIRED_FIELDS: 'Please fill in all required fields.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_DATE: 'Please enter a valid date.',
  INVALID_VERIFICATION_CODE: 'Invalid verification code. Please check your email and try again.',
  
  // Default error
  DEFAULT: 'Something went wrong. Please try again.',
};

// Function to get user-friendly error message
export const getErrorMessage = (error) => {
  console.log('🔍 Error details:', error);
  
  // Handle network errors
  if (!error.response) {
    if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
      return ERROR_MESSAGES.NETWORK_ERROR;
    }
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return ERROR_MESSAGES.TIMEOUT_ERROR;
    }
    return ERROR_MESSAGES.NETWORK_ERROR;
  }
  
  const { status, data } = error.response;
  
  // Handle specific status codes
  if (ERROR_MESSAGES[status]) {
    return ERROR_MESSAGES[status];
  }
  
  // Handle specific error messages from server
  if (data?.message) {
    const serverMessage = data.message.toLowerCase();
    
    // Check for specific error patterns
    if (serverMessage.includes('email') && serverMessage.includes('exist')) {
      return ERROR_MESSAGES.EMAIL_EXISTS;
    }
    if (serverMessage.includes('email') && serverMessage.includes('invalid')) {
      return ERROR_MESSAGES.INVALID_EMAIL;
    }
    if (serverMessage.includes('password') && serverMessage.includes('weak')) {
      return ERROR_MESSAGES.WEAK_PASSWORD;
    }
    if (serverMessage.includes('phone') && serverMessage.includes('invalid')) {
      return ERROR_MESSAGES.INVALID_PHONE;
    }
    if (serverMessage.includes('date') && serverMessage.includes('invalid')) {
      return ERROR_MESSAGES.INVALID_DATE;
    }
    if (serverMessage.includes('verification code') || 
        (serverMessage.includes('invalid') && serverMessage.includes('code')) ||
        (serverMessage.includes('already used') && serverMessage.includes('code'))) {
      return ERROR_MESSAGES.INVALID_VERIFICATION_CODE;
    }
    
    // Return server message if it's user-friendly
    if (serverMessage.length < 100 && !serverMessage.includes('error') && !serverMessage.includes('exception')) {
      return data.message;
    }
  }
  
  // Handle validation errors
  if (status === 422 && data?.errors) {
    const firstError = Object.values(data.errors)[0];
    if (Array.isArray(firstError) && firstError.length > 0) {
      return firstError[0];
    }
  }
  
  // Default error message
  return ERROR_MESSAGES.DEFAULT;
};

// Function to check if error is retryable
export const isRetryableError = (error) => {
  if (!error.response) {
    return true; // Network errors are retryable
  }
  
  const { status } = error.response;
  
  // Retryable status codes
  const retryableStatuses = [408, 429, 500, 502, 503, 504];
  return retryableStatuses.includes(status);
};

// Function to get error severity level
export const getErrorSeverity = (error) => {
  if (!error.response) {
    return 'warning'; // Network errors are warnings
  }
  
  const { status } = error.response;
  
  // Critical errors (user action needed)
  if ([401, 403, 409, 422].includes(status)) {
    return 'error';
  }
  
  // Server errors (temporary)
  if ([500, 502, 503, 504].includes(status)) {
    return 'warning';
  }
  
  return 'error';
};

// Function to format error for logging
export const formatErrorForLogging = (error, context = '') => {
  const errorInfo = {
    timestamp: new Date().toISOString(),
    context,
    message: error.message,
    status: error.response?.status,
    statusText: error.response?.statusText,
    data: error.response?.data,
    url: error.config?.url,
    method: error.config?.method,
  };
  
  console.log('🚨 Error logged:', errorInfo);
  return errorInfo;
};
