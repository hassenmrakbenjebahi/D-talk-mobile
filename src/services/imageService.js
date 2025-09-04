import { BaseApiService } from './baseApiService';
import { API_CONFIG } from '../constants';

/**
 * Image service for handling image-related API calls
 * including SAS URL generation for Azure Blob Storage
 */
class ImageService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Get SAS URL for an image from Azure Blob Storage
   * @param {string} filename - The filename of the image
   * @returns {Promise<string>} The SAS URL
   */
  async getImageSasUrl(filename) {
    try {
      if (!filename) {
        throw new Error('Filename is required');
      }

      // Make direct axios call to avoid handleApiResponse processing
      const response = await this.client.get(`/uploads/sas/${filename}`);
      
      // The API returns the SAS URL directly as a string in response.data
      if (typeof response.data === 'string') {
        return response.data;
      }
      
      // If the response is wrapped in an object, extract the URL
      if (response.data && response.data.url) {
        return response.data.url;
      }
      
      throw new Error('Invalid response format from SAS URL endpoint');
    } catch (error) {
      console.error('Error getting SAS URL:', error);
      throw error;
    }
  }

  /**
   * Get the full image URL with SAS token
   * @param {string} imagePath - The image path/filename
   * @returns {Promise<string>} The complete image URL with SAS token
   */
  async getImageUrl(imagePath) {
    try {
      if (!imagePath) {
        return null;
      }

      // If it's already a full URL, return as is
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
      }

      // Extract filename from path if it contains path separators
      const filename = imagePath.split('/').pop();
      
      // Get SAS URL from the server
      const sasUrl = await this.getImageSasUrl(filename);
      return sasUrl;
    } catch (error) {
      console.error('Error getting image URL:', error);
      // Return null so the component can handle the fallback
      return null;
    }
  }
}

// Create and export a singleton instance
export const imageService = new ImageService();
export default imageService;
