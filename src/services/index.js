import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '../constants';
import { handleApiResponse, handleApiError, validateImageFile, validateDocumentFile } from '../utils';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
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
    console.error('Response Error:', error.response?.status, error.message);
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
      console.error('API Request Error:', error);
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
      console.log('🚀 Starting signup request with data:', formData);
      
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
      console.log('📤 Sending FormData to:', url);
      console.log('📤 FormData contents:', data);
      
      // Use direct axios call with base URL
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: API_CONFIG.TIMEOUT,
      });
      
      console.log('✅ Signup successful:', response.data);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual data object
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Signup Designer Error:', error);
      console.error('❌ Error details:', {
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
      console.log('🚀 Starting fashion designer signup request with data:', formData);
      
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
      console.log('📤 Sending FormData to:', url);
      console.log('📤 FormData contents:', data);
      
      // Use direct axios call with base URL
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: API_CONFIG.TIMEOUT,
      });
      
      console.log('✅ Fashion Designer Signup successful:', response.data);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual data object
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Signup Fashion Designer Error:', error);
      console.error('❌ Error details:', {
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
      console.error('Login Error:', error);
      throw error;
    }
  }

  async forgotPassword(email) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      return response;
    } catch (error) {
      console.error('Forgot Password Error:', error);
      throw error;
    }
  }

  async resetPassword(token, newPassword) {
    try {
      const response = await this.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword });
      return response;
    } catch (error) {
      console.error('Reset Password Error:', error);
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
      console.error('Add Design Error:', error);
      throw error;
    }
  }

  async getDesigns() {
    try {
      const response = await this.get(API_ENDPOINTS.DESIGNER.DESIGNS);
      return response;
    } catch (error) {
      console.error('Get Designs Error:', error);
      throw error;
    }
  }

  async getEarnings() {
    try {
      const response = await this.get(API_ENDPOINTS.DESIGNER.EARNINGS);
      return response;
    } catch (error) {
      console.error('Get Earnings Error:', error);
      throw error;
    }
  }

  async withdraw(amount) {
    try {
      const response = await this.post(API_ENDPOINTS.DESIGNER.WITHDRAW, { amount });
      return response;
    } catch (error) {
      console.error('Withdraw Error:', error);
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