import { API_ENDPOINTS } from '../constants';
import { BaseApiService } from './baseApiService';

class UserService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Get user profile information
   * @returns {Promise<Object>} The user profile data
   */
  async getUserProfile() {
    try {
      console.log('🚀 Fetching user profile');
      const response = await this.get(API_ENDPOINTS.USER.MY_PROFILE);
      console.log('✅ User profile fetched successfully:', response);
      return response;
    } catch (error) {
      console.log('❌ Get User Profile Error:', error);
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
   * Update personal information (name, lastName, dateOfBirth, image)
   * @param {Object} personalData - The personal data to update
   * @returns {Promise<Object>} The response from the API
   */
  async updatePersonalInfo(personalData) {
    try {
      console.log('🚀 Updating personal info with data:', personalData);
      
      // Create FormData for multipart/form-data request
      const formData = new FormData();
      
      // Add text fields
      if (personalData.name) formData.append('name', personalData.name);
      if (personalData.lastName) formData.append('lastName', personalData.lastName);
      if (personalData.dateOfBirth) formData.append('dateOfBirth', personalData.dateOfBirth);
      
      // Add image file if exists - following design service pattern
      if (personalData.imageFile) {
        const imageUri = personalData.imageFile.uri;
        let imageName = imageUri.split('/').pop() || 'image.jpg';
        
        // Ensure proper file extension and MIME type for image files
        // Backend expects: JPG/JPEG -> image/jpeg, PNG -> image/png
        let imageType = 'image/jpeg'; // Default to JPEG
        let fileName = imageName;
        
        // Check if the file has an extension
        if (!fileName.includes('.')) {
          // No extension, add .jpg
          fileName = fileName + '.jpg';
        } else {
          const extension = fileName.split('.').pop().toLowerCase();
          
          // Validate and fix file extension
          if (extension === 'png') {
            imageType = 'image/png';
            fileName = fileName.split('.')[0] + '.png';
          } else if (extension === 'jpg' || extension === 'jpeg') {
            imageType = 'image/jpeg';
            // Ensure .jpg extension
            fileName = fileName.split('.')[0] + '.jpg';
          } else {
            // Invalid extension, change to .jpg
            console.warn('⚠️ Invalid image extension detected:', extension, '- converting to .jpg');
            fileName = fileName.split('.')[0] + '.jpg';
            imageType = 'image/jpeg';
          }
        }
        
        // Use the actual MIME type from the file picker (same as working design service)
        if (personalData.imageFile.mimeType) {
          const pickerMimeType = personalData.imageFile.mimeType.toLowerCase();
          console.log('🔍 Picker MIME type:', pickerMimeType, 'File extension:', fileName.split('.').pop());
          
          // Use the picker's MIME type directly (this works in design service)
          imageType = pickerMimeType;
          console.log('✅ Using picker MIME type:', imageType);
        }
        
        // Validate that we have a proper image file (same validation as design service)
        if (!['image/jpeg', 'image/png'].includes(imageType)) {
          throw new Error('Invalid image file type. Only JPG, JPEG, and PNG formats are allowed.');
        }
        
        const imageFileData = {
          uri: imageUri,
          type: imageType,
          name: fileName,
        };

        // Debug logging for image file
        console.log('🔍 Image file data being sent:', {
          uri: imageUri,
          type: imageType,
          name: fileName,
          originalMimeType: personalData.imageFile.mimeType,
          originalName: imageName,
        });
        
        // Using the same approach as the working design service:
        // - Use the actual MIME type from the image picker
        // - This approach works successfully in design uploads

        formData.append('imageFile', imageFileData);
      }

      const response = await this.put(API_ENDPOINTS.USER.UPDATE_PERSONAL_INFO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Add timeout and additional logging
        timeout: 30000, // 30 seconds timeout
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`📤 Upload progress: ${percentCompleted}%`);
        },
      });
      
      console.log('✅ Personal info updated successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Update Personal Info Error:', error);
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
   * Update authentication information (email, passwords)
   * @param {Object} authData - The authentication data to update
   * @returns {Promise<Object>} The response from the API
   */
  async updateAuthInfo(authData) {
    try {
      console.log('🚀 Updating auth info with data:', authData);
      
      // Create FormData for @ModelAttribute backend expectation
      const formData = new FormData();
      formData.append('email', authData.email);
      formData.append('current_password', authData.currentPassword);
      formData.append('new_password', authData.newPassword);
      formData.append('confirm_password', authData.confirmPassword);

      console.log('🔍 Sending FormData with fields:', {
        email: authData.email,
        current_password: authData.currentPassword,
        new_password: authData.newPassword,
        confirm_password: authData.confirmPassword,
      });

      const response = await this.put(API_ENDPOINTS.USER.UPDATE_AUTH_INFO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('✅ Auth info updated successfully:', response);
      return response;
    } catch (error) {
      console.log('❌ Update Auth Info Error:', error);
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
   * Update contact information (country, address, phone)
   * @param {Object} contactData - The contact data to update
   * @returns {Promise<Object>} The response from the API
   */
  async updateContactInfo(contactData) {
    try {
      console.log('🚀 Updating contact info with data:', contactData);
      
      // Create FormData for @ModelAttribute backend expectation
      const formData = new FormData();
      formData.append('country', contactData.country);
      formData.append('countryCode', contactData.countryCode || '');
      formData.append('adress', contactData.adress);
      formData.append('phone', contactData.phone);

      console.log('🔍 Sending Contact FormData with fields:', {
        country: contactData.country,
        countryCode: contactData.countryCode || '',
        adress: contactData.adress,
        phone: contactData.phone,
      });

      const response = await this.put(API_ENDPOINTS.USER.UPDATE_CONTACT_INFO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('✅ Contact info updated successfully:', response);
      return response;
    } catch (error) {
      console.log('❌ Update Contact Info Error:', error);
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
   * Update professional information (portfolio, instagram)
   * @param {Object} professionalData - The professional data to update
   * @returns {Promise<Object>} The response from the API
   */
  async updateProfessionalInfo(professionalData) {
    try {
      console.log('🚀 Updating professional info with data:', professionalData);
      
      // Create FormData for @ModelAttribute backend expectation
      const formData = new FormData();
      formData.append('instagramUrl', professionalData.instagramUrl || '');
      formData.append('portfolioUrl', professionalData.portfolioUrl || '');

      console.log('🔍 Sending Professional FormData with fields:', {
        instagramUrl: professionalData.instagramUrl || '',
        portfolioUrl: professionalData.portfolioUrl || '',
      });

      const response = await this.put(API_ENDPOINTS.USER.UPDATE_PROFESSIONAL_INFO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('✅ Professional info updated successfully:', response);
      return response;
    } catch (error) {
      console.log('❌ Update Professional Info Error:', error);
      console.log('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      throw error;
    }
  }

}

// Create and export the user service instance
export const userService = new UserService();

export default userService;
