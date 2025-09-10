import { BaseApiService } from './baseApiService';
import { API_ENDPOINTS } from '../constants';

// Create an instance of the base API service
const baseApiService = new BaseApiService();

export const notificationService = {
  /**
   * Get notifications for the current user with pagination
   * @param {number} page - Page number (default: 0)
   * @returns {Promise<Object>} - Paginated notifications response
   */
  async getMyNotifications(page = 0) {
    try {
      const response = await baseApiService.get(
        `${API_ENDPOINTS.NOTIFICATION.MY_NOTIFICATIONS}?page=${page}`
      );
      // console.log('🔍 Raw API response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  /**
   * Mark all notifications as read for the current user
   * @returns {Promise<Object>} - Success response
   */
  async markNotificationsAsRead() {
    try {
      const response = await baseApiService.post(
        API_ENDPOINTS.NOTIFICATION.MARK_AS_READ
      );
      return response;
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      throw error;
    }
  },

  /**
   * Delete a specific notification by ID
   * @param {number} notificationId - The ID of the notification to delete
   * @returns {Promise<Object>} - Success response
   */
  async deleteNotification(notificationId) {
    try {
      const response = await baseApiService.delete(
        `${API_ENDPOINTS.NOTIFICATION.DELETE}/${notificationId}`
      );
      return response;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },

  /**
   * Get unread notification count
   * This is calculated from the first page of notifications
   * @returns {Promise<number>} - Count of unread notifications
   */
  async getUnreadCount() {
    try {
      const response = await this.getMyNotifications(0);
      if (response && response.content) {
        // Count notifications where vued is false (API uses 'vued' not 'isVued')
        return response.content.filter(notification => !notification.vued).length;
      }
      return 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  },
};

export default notificationService;
