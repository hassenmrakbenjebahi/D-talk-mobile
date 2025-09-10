import axios from 'axios';
import { API_CONFIG } from '../constants';
import { handleApiResponse } from '../utils';

/**
 * Base API service class that provides common functionality
 * for all API services
 */
export class BaseApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      // No timeout - let requests take as long as needed for slow connections
      headers: API_CONFIG.HEADERS,
    });

    this.setupInterceptors();
  }

  /**
   * Setup request and response interceptors
   */
  setupInterceptors() {
    // Request interceptor for logging and auth token
    this.client.interceptors.request.use(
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
    this.client.interceptors.response.use(
      (response) => {
        console.log('API Response:', response.status, response.config.url);
        return response;
      },
      (error) => {
        console.log('Response Error:', error.response?.status, error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Make a generic API request
   * @param {Object} config - Axios config object
   * @returns {Promise<Object>} The response data
   */
  async request(config) {
    try {
      const response = await this.client(config);
      // console.log('🔍 Raw axios response:', JSON.stringify(response.data, null, 2));
      return handleApiResponse(response.data);
    } catch (error) {
      console.log('API Request Error:', error);
      throw error;
    }
  }

  /**
   * Make a POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} The response data
   */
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

  /**
   * Make a GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} The response data
   */
  async get(endpoint, options = {}) {
    return this.request({
      method: 'GET',
      url: endpoint,
      ...options,
    });
  }

  /**
   * Make a PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} The response data
   */
  async put(endpoint, data, options = {}) {
    return this.request({
      method: 'PUT',
      url: endpoint,
      data: data,
      ...options,
    });
  }

  /**
   * Make a DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} The response data
   */
  async delete(endpoint, options = {}) {
    return this.request({
      method: 'DELETE',
      url: endpoint,
      ...options,
    });
  }
}

export default BaseApiService;
