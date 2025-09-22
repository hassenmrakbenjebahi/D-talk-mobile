import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '../constants';
import { validateImageFile } from '../utils';
import { BaseApiService } from './baseApiService';

class AuthService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Sign up a new designer
   * @param {Object} formData - The designer registration data
   * @returns {Promise<Object>} The response from the API
   */
  async signupDesigner(formData) {
    try {
      console.log('🚀 Signing up designer with data:', formData);
      
      // Create FormData for multipart/form-data request
      const data = new FormData();
      
      // Add text fields
      data.append('name', formData.name);
      data.append('lastName', formData.lastName);
      data.append('adress', formData.adress);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('country', formData.country);
      data.append('countryCode', formData.countryCode);
      data.append('phone', formData.phone);
      data.append('description', formData.description);
      
      // Add optional fields
      if (formData.instagramUrl) {
        data.append('instagramUrl', formData.instagramUrl);
      }
      if (formData.portfolioUrl) {
        data.append('portfolioUrl', formData.portfolioUrl);
      }
      if (formData.dateOfBirth) {
        data.append('dateOfBirth', formData.dateOfBirth);
      }

             // Use base URL constant
       const url = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP_DESIGNER}`;
       
       // Use direct axios call with base URL
       const response = await axios.post(url, data, {
         headers: {
           'Content-Type': 'multipart/form-data',
         },
         // No timeout - let requests take as long as needed for slow connections
       });
      
      console.log('✅ Designer signed up successfully:', response.data);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual data object
      }
      
      return response.data;
    } catch (error) {
      console.log('❌ Signup Designer Error:', error);
      console.log('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      throw error;
    }
  }

  /**
   * Sign up a new fashion designer
   * @param {Object} formData - The fashion designer registration data
   * @returns {Promise<Object>} The response from the API
   */
  async signupFashionDesigner(formData) {
    try {
      console.log('🚀 Signing up fashion designer with data:', formData);
      
      // Create FormData for multipart/form-data request
      const data = new FormData();
      
      // Add text fields
      data.append('name', formData.name);
      data.append('lastName', formData.lastName);
      data.append('adress', formData.adress);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('country', formData.country);
      data.append('countryCode', formData.countryCode);
      data.append('phone', formData.phone);
      data.append('description', formData.description);
      
      // Add optional fields
      if (formData.instagramUrl) {
        data.append('instagramUrl', formData.instagramUrl);
      }
      if (formData.portfolioUrl) {
        data.append('portfolioUrl', formData.portfolioUrl);
      }
      if (formData.dateOfBirth) {
        data.append('dateOfBirth', formData.dateOfBirth);
      }

             // Add image file if exists
       if (formData.imageFile) {
         const imageUri = formData.imageFile.uri;
         const imageName = imageUri.split('/').pop();
         // Use the actual mime type from the file, fallback to jpeg
         const imageType = formData.imageFile.mimeType || 'image/jpeg';
         
         data.append('imageFile', {
           uri: imageUri,
           type: imageType,
           name: imageName,
         });
       }

             // Use base URL constant
       const url = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP_FASHION_DESIGNER}`;
       
       // Use direct axios call with base URL
       const response = await axios.post(url, data, {
         headers: {
           'Content-Type': 'multipart/form-data',
         },
         // No timeout - let requests take as long as needed for slow connections
       });
      
      console.log('✅ Fashion designer signed up successfully:', response.data);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual data object
      }
      
      return response.data;
    } catch (error) {
      console.log('❌ Signup Fashion Designer Error:', error);
      console.log('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      throw error;
    }
  }

  /**
   * Sign up a new brand
   * @param {Object} formData - The brand registration data
   * @returns {Promise<Object>} The response from the API
   */
  async signupBrand(formData) {
    try {
      console.log('🚀 Signing up brand with data:', formData);
      
      // Create FormData for multipart/form-data request
      const data = new FormData();
      
      // Add text fields based on SignUpBrandRequest DTO
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('country', formData.country);
      data.append('phone', formData.phone);
      
      // Add required fields
      data.append('countryCode', formData.countryCode);
      
      // Add optional fields
      if (formData.BrandAge) {
        data.append('BrandAge', formData.BrandAge.toString());
      }
      if (formData.productionTypes && formData.productionTypes.length > 0) {
        // Convert array to comma-separated string (matching Postman format)
        data.append('productionTypes', formData.productionTypes.join(','));
      }

      // Use base URL constant
      const url = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP_BRAND}`;
      
      console.log('🔗 Making API call to:', url);
      console.log('📤 Form data being sent:', data);
      
      // Create a fresh axios instance for signup (no interceptors, no auth)
      const signupAxios = axios.create();
      
      // Use fresh axios instance for signup (no authentication)
      const response = await signupAxios.post(url, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // No timeout - let requests take as long as needed for slow connections
      });
     
      console.log('✅ Brand signed up successfully:', response.data);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual data object
      }
      
      return response.data;
    } catch (error) {
      console.log('❌ Signup Brand Error:', error);
      console.log('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      throw error;
    }
  }

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} The response from the API
   */
  async login(credentials) {
    try {
      console.log('🚀 Logging in user');
      const response = await this.client.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
      console.log('✅ Login successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Login Error:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   * @param {string} email - User's email
   * @returns {Promise<Object>} The response from the API
   */
  async forgotPassword(email) {
    try {
      console.log('🚀 Requesting password reset for:', email);
      const response = await this.client.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      console.log('✅ Password reset requested successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Forgot Password Error:', error);
      throw error;
    }
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} The response from the API
   */
  async resetPassword(token, newPassword) {
    try {
      console.log('🚀 Resetting password');
      const response = await this.client.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword });
      console.log('✅ Password reset successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Reset Password Error:', error);
      throw error;
    }
  }

  /**
   * Verify email with code
   * @param {string} email - User's email
   * @param {string} code - Verification code
   * @returns {Promise<Object>} The response from the API
   */
  async verifyEmail(email, code) {
    try {
      console.log('🚀 Verifying email with code:', code);
      const response = await this.client.put(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { code });
      console.log('✅ Email verification successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Verify Email Error:', error);
      console.log('Error details:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      });
      
      // Check if this is actually a success response disguised as an error
      if (error.message && error.message.includes('User verified successfully')) {
        console.log('Detected success message in error, treating as success');
        // Return a mock success response
        return { success: true, message: 'User verified successfully' };
      }
      
      throw error;
    }
  }

  /**
   * Resend verification code
   * @param {string} email - User's email
   * @param {string} userType - Type of user (designer/fashion-designer)
   * @returns {Promise<Object>} The response from the API
   */
  async resendVerificationCode(email, userType) {
    try {
      console.log('🚀 Resending verification code for:', email);
      const response = await this.client.post(API_ENDPOINTS.AUTH.RESEND_VERIFICATION, { email, userType });
      console.log('✅ Verification code resent successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Resend Verification Code Error:', error);
      throw error;
    }
  }

  /**
   * Verify reset code
   * @param {string} code - Reset code
   * @returns {Promise<Object>} The response from the API
   */
  async verifyResetCode(code) {
    try {
      console.log('🚀 Verifying reset code');
      const response = await this.client.post(API_ENDPOINTS.AUTH.VERIFY_RESET_CODE, { code });
      console.log('✅ Reset code verified successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Verify Reset Code Error:', error);
      throw error;
    }
  }

  /**
   * Reset password by code
   * @param {string} code - Reset code
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} The response from the API
   */
  async resetPasswordByCode(code, newPassword) {
    try {
      console.log('🚀 Resetting password by code');
      const response = await this.client.put(API_ENDPOINTS.AUTH.RESET_PASSWORD_MOBILE, { code, newPassword });
      console.log('✅ Password reset by code successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Reset Password By Code Error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   * @returns {Promise<Object>} The response from the API
   */
  async logout() {
    try {
      console.log('🚀 Logging out user');
      const response = await this.client.post(API_ENDPOINTS.AUTH.LOGOUT);
      console.log('✅ Logout successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Logout Error:', error);
      // Even if the API call fails, we should still clear local data
      // This ensures the user is logged out locally even if server is unreachable
      throw error;
    }
  }
}

// Create and export the auth service instance
export const authService = new AuthService();

export default authService;
