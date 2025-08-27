import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '../constants';
import { handleApiResponse, handleApiError, validateImageFile, validateDocumentFile } from '../utils';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Request interceptor for logging and auth token
apiClient.interceptors.request.use(
  async (config) => {
    // Import getAuthToken here to avoid circular dependencies
    const { getAuthToken } = require('../utils');
    const token = await getAuthToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.log('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    // Only log to console, don't show error screen
    console.log('Response Error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// Base API service class
class ApiService {
  constructor() {
    this.client = apiClient;
  }

  async request(config) {
    try {
      const response = await this.client(config);
      return handleApiResponse(response.data);
    } catch (error) {
      // Only log to console, don't show error screen
      console.log('API Request Error:', error);
      throw error;
    }
  }

  async post(endpoint, data, options = {}) {
    const config = {
      method: 'POST',
      url: endpoint,
      data: data,
      ...options,
    };

    // Handle FormData differently
    if (data instanceof FormData) {
      config.headers = {
        'Content-Type': 'multipart/form-data',
        ...options.headers,
      };
    }

    return this.request(config);
  }

  async get(endpoint, options = {}) {
    return this.request({
      method: 'GET',
      url: endpoint,
      ...options,
    });
  }

  async put(endpoint, data, options = {}) {
    return this.request({
      method: 'PUT',
      url: endpoint,
      data: data,
      ...options,
    });
  }

  async delete(endpoint, options = {}) {
    return this.request({
      method: 'DELETE',
      url: endpoint,
      ...options,
    });
  }
}

// Authentication Service
class AuthService extends ApiService {
  async signupDesigner(formData) {
    try {
      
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
        timeout: API_CONFIG.TIMEOUT,
      });
      
      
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

  async signupFashionDesigner(formData) {
    try {
      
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
        const imageValidation = validateImageFile(formData.imageFile);
        if (!imageValidation.valid) {
          throw new Error(imageValidation.message);
        }

        const imageUri = formData.imageFile.uri;
        const imageName = imageUri.split('/').pop();
        const imageType = 'image/jpeg';
        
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
        timeout: API_CONFIG.TIMEOUT,
      });
      
      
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

      async login(credentials) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
      return response;
           } catch (error) {
        console.log('Login Error:', error);
        throw error;
      }
  }

  async forgotPassword(email) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      return response;
         } catch (error) {
       console.log('Forgot Password Error:', error);
       throw error;
     }
  }

  async resetPassword(token, newPassword) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword });
      return response;
         } catch (error) {
       console.log('Reset Password Error:', error);
       throw error;
     }
  }

  async verifyEmail(email, code) {
    try {
      console.log('Attempting to verify email with code:', code);
      const response = await this.put(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { code });
      console.log('Verify Email Response:', response);
      return response;
         } catch (error) {
       console.log('Verify Email Error:', error);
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

    async resendVerificationCode(email, userType) {
    try {
      // For now, we'll use a placeholder endpoint until the backend implements it
      // You can update this when the backend adds the resend verification endpoint
      const response = await this.post(API_ENDPOINTS.AUTH.RESEND_VERIFICATION, { email, userType });
      return response;
          } catch (error) {
        console.log('Resend Verification Code Error:', error);
        throw error;
      }
  }

  async verifyResetCode(code) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.VERIFY_RESET_CODE, { code });
      return response;
    } catch (error) {
      console.log('Verify Reset Code Error:', error);
      throw error;
    }
  }

  async resetPasswordByCode(code, newPassword) {
    try {
      const response = await this.put(API_ENDPOINTS.AUTH.RESET_PASSWORD_MOBILE, { code, newPassword });
      return response;
    } catch (error) {
      console.log('Reset Password By Code Error:', error);
      throw error;
    }
  }


}

// Designer Service
class DesignerService extends ApiService {
  async addDesign(designData) {
    try {
      const data = new FormData();
      
      // Add design fields
      data.append('name', designData.name);
      data.append('description', designData.description);
      data.append('price', designData.price.toString());
      
      // Add tags as JSON string
      if (designData.tagNames && designData.tagNames.length > 0) {
        data.append('tagNames', JSON.stringify(designData.tagNames));
      }
      
      // Add field titles as JSON string
      if (designData.fieldTitles && designData.fieldTitles.length > 0) {
        data.append('fieldTitles', JSON.stringify(designData.fieldTitles));
      }
      
      // Add image file
      if (designData.imageFile) {
        const imageValidation = validateImageFile(designData.imageFile);
        if (!imageValidation.valid) {
          throw new Error(imageValidation.message);
        }

        const imageUri = designData.imageFile.uri;
        const imageName = imageUri.split('/').pop();
        const imageType = 'image/jpeg';
        
        data.append('imageFile', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        });
      }
      
      // Add origin file if exists
      if (designData.originFile) {
        const documentValidation = validateDocumentFile(designData.originFile);
        if (!documentValidation.valid) {
          throw new Error(documentValidation.message);
        }

        const fileUri = designData.originFile.uri;
        const fileName = designData.originFile.name;
        const fileType = designData.originFile.mimeType || 'application/octet-stream';
        
        data.append('originFile', {
          uri: fileUri,
          type: fileType,
          name: fileName,
        });
      }

      const response = await this.post(API_ENDPOINTS.DESIGNER.ADD_DESIGN, data);
      return response;
         } catch (error) {
       console.log('Add Design Error:', error);
       throw error;
     }
  }

  async getDesigns() {
    try {
      const response = await this.get(API_ENDPOINTS.DESIGNER.DESIGNS);
      return response;
         } catch (error) {
       console.log('Get Designs Error:', error);
       throw error;
     }
  }

  async getEarnings() {
    try {
      const response = await this.get(API_ENDPOINTS.DESIGNER.EARNINGS);
      return response;
         } catch (error) {
       console.log('Get Earnings Error:', error);
       throw error;
     }
  }

  async withdraw(amount) {
    try {
      const response = await this.post(API_ENDPOINTS.DESIGNER.WITHDRAW, { amount });
      return response;
         } catch (error) {
       console.log('Withdraw Error:', error);
       throw error;
     }
  }
}

// Create service instances
export const authService = new AuthService();
export const designerService = new DesignerService();

// Export services
export default {
  auth: authService,
  designer: designerService,
};