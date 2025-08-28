import { API_CONFIG, API_ENDPOINTS } from '../constants';
import { validateImageFile, validateDocumentFile } from '../utils';
import { BaseApiService } from './baseApiService';

class DesignerService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Add a new design (legacy method - use designService.addDesign instead)
   * @param {Object} designData - The design data to submit
   * @returns {Promise<Object>} The response from the API
   */
  async addDesign(designData) {
    try {
      console.log('🚀 Adding design with data:', designData);
      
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
         const imageUri = designData.imageFile.uri;
         const imageName = imageUri.split('/').pop();
         // Use the actual mime type from the file, fallback to jpeg
         const imageType = designData.imageFile.mimeType || 'image/jpeg';
         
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

      const response = await this.client.post(API_ENDPOINTS.DESIGNER.ADD_DESIGN, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('✅ Design added successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Add Design Error:', error);
      throw error;
    }
  }

  /**
   * Get all designs for the authenticated designer
   * @returns {Promise<Array>} Array of designs
   */
  async getDesigns() {
    try {
      console.log('🚀 Getting designs');
      const response = await this.client.get(API_ENDPOINTS.DESIGNER.DESIGNS);
      console.log('✅ Designs retrieved successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Get Designs Error:', error);
      throw error;
    }
  }

  /**
   * Get earnings for the authenticated designer
   * @returns {Promise<Object>} Earnings data
   */
  async getEarnings() {
    try {
      console.log('🚀 Getting earnings');
      const response = await this.client.get(API_ENDPOINTS.DESIGNER.EARNINGS);
      console.log('✅ Earnings retrieved successfully:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Get Earnings Error:', error);
      throw error;
    }
  }

  /**
   * Withdraw earnings
   * @param {number} amount - Amount to withdraw
   * @returns {Promise<Object>} The response from the API
   */
  async withdraw(amount) {
    try {
      console.log('🚀 Withdrawing amount:', amount);
      const response = await this.client.post(API_ENDPOINTS.DESIGNER.WITHDRAW, { amount });
      console.log('✅ Withdrawal successful:', response.data);
      return response.data;
    } catch (error) {
      console.log('❌ Withdraw Error:', error);
      throw error;
    }
  }
}

// Create and export the designer service instance
export const designerService = new DesignerService();

export default designerService;
