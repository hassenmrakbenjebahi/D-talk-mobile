import { BaseApiService } from './baseApiService';

class DashboardService extends BaseApiService {
  constructor() {
    super();
  }

  async getDesignerStats(startDate = null, endDate = null) {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      const queryString = params.toString();
      const url = `/dashboard/stats${queryString ? `?${queryString}` : ''}`;
      
      const response = await this.get(url);
      return response;
    } catch (error) {
      console.error('Error fetching designer stats:', error);
      throw error;
    }
  }

  async getStats(userType = 'designer', startDate = null, endDate = null) {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (userType) params.append('userType', userType);
      
      const queryString = params.toString();
      const url = `/dashboard/stats${queryString ? `?${queryString}` : ''}`;
      
      const response = await this.get(url);
      return response;
    } catch (error) {
      console.error(`Error fetching ${userType} stats:`, error);
      throw error;
    }
  }
}

export const dashboardService = new DashboardService();
