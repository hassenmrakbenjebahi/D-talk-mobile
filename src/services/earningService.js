import { API_ENDPOINTS } from '../constants';
import { BaseApiService } from './baseApiService';

class EarningService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Get sold amount for the authenticated user
   * @param {string} userType - 'designer' or 'fashionDesigner' (both use same endpoint)
   * @returns {Promise<Object>} Sold amount data with message
   */
  async getSold(userType = 'designer') {
    try {
      console.log('🚀 Getting sold amount for:', userType);
      // Both user types use the same transaction endpoint
      const endpoint = API_ENDPOINTS.DESIGNER.MY_SOLD;
      
      const response = await this.client.get(endpoint);
      console.log('✅ Sold amount retrieved successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Get Sold Error:', error);
      throw error;
    }
  }

  /**
   * Get all transactions for the authenticated user with pagination and date filtering
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number (default: 0)
   * @param {string} params.startDate - Start date in YYYY-MM-DD format (optional)
   * @param {string} params.endDate - End date in YYYY-MM-DD format (optional)
   * @param {string} params.userType - 'designer' or 'fashionDesigner' (both use same endpoint)
   * @returns {Promise<Object>} Paginated transactions data
   */
  async getTransactions({ page = 0, startDate, endDate, userType = 'designer' } = {}) {
    try {
      console.log('🚀 Getting transactions with params:', { page, startDate, endDate, userType });
      
      const params = new URLSearchParams();
      params.append('page', page.toString());
      
      if (startDate) {
        params.append('startDate', startDate);
      }
      
      if (endDate) {
        params.append('endDate', endDate);
      }

      // Both user types use the same transaction endpoint
      const endpoint = API_ENDPOINTS.DESIGNER.MY_TRANSACTIONS;

      const response = await this.client.get(
        `${endpoint}?${params.toString()}`
      );
      
      console.log('✅ Transactions retrieved successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Get Transactions Error:', error);
      throw error;
    }
  }
}

// Create and export the earning service instance
export const earningService = new EarningService();

export default earningService;
