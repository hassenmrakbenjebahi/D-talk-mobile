import { API_CONFIG, API_ENDPOINTS } from '../constants';
import { validateImageFile, validateDocumentFile } from '../utils';
import { BaseApiService } from './baseApiService';

class DesignService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Test MIME type mapping for AI/PSD files
   * @param {string} fileName - The file name to test
   * @returns {string} The expected MIME type
   */
  testMimeTypeMapping(fileName) {
    const expectedMimeTypes = {
      '.ai': 'application/postscript',
      '.psd': 'image/vnd.adobe.photoshop'
    };
    
    const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
    const expectedMimeType = expectedMimeTypes[extension];
    
    
    
    return expectedMimeType || 'application/octet-stream';
  }

  /**
   * Add a new design
   * @param {Object} designData - The design data to submit
   * @param {string} designData.name - Design name (required, max 50 chars)
   * @param {string} designData.description - Design description (optional, max 50 chars)
   * @param {number} designData.price - Design price (required)
   * @param {Object} designData.imageFile - Image file object from expo-image-picker
   * @param {Object} designData.originFile - Origin file object from expo-document-picker (optional)
   * @param {Array<string>} designData.tagNames - Array of tag names (optional, max 5)
   * @param {Array<string>} designData.fieldTitles - Array of field titles (optional, max 3)
   * @returns {Promise<Object>} The response from the API
   */
  async addDesign(designData) {
    try {
      console.log('🚀 Adding design with data:', designData);

      // Create FormData for multipart/form-data request
      const formData = new FormData();

      // Add required fields
      formData.append('name', designData.name);
      formData.append('price', designData.price.toString());

      // Add optional description
      if (designData.description) {
        formData.append('description', designData.description);
      }

      // Add image file (required) - Fix the image file handling
      if (designData.imageFile) {
        const imageUri = designData.imageFile.uri;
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
        
        // Override the MIME type from the picker if it doesn't match our validation
        if (designData.imageFile.mimeType) {
          const pickerMimeType = designData.imageFile.mimeType.toLowerCase();
          if (fileName.endsWith('.png') && pickerMimeType !== 'image/png') {
            console.warn('⚠️ MIME type mismatch for PNG file, correcting...');
            imageType = 'image/png';
          } else if ((fileName.endsWith('.jpg') || fileName.endsWith('.jpeg')) && pickerMimeType !== 'image/jpeg') {
            console.warn('⚠️ MIME type mismatch for JPEG file, correcting...');
            imageType = 'image/jpeg';
          }
        }
        
       
        
        // Validate that we have a proper image file
        if (!['image/jpeg', 'image/png'].includes(imageType)) {
          throw new Error('Invalid image file type. Only JPG, JPEG, and PNG formats are allowed.');
        }
        
        formData.append('imageFile', {
          uri: imageUri,
          type: imageType,
          name: fileName,
        });
      } else {
        throw new Error('Image file is required');
      }

      // Add origin file (optional) - Only if provided
      if (designData.originFile) {
        const documentValidation = validateDocumentFile(designData.originFile);
        if (!documentValidation.valid) {
          throw new Error(documentValidation.message);
        }

        const fileUri = designData.originFile.uri;
        const fileName = designData.originFile.name;
        
        // Test the MIME type mapping
        this.testMimeTypeMapping(fileName);
        
        // Determine the correct MIME type based on file extension
        // Backend expects: AI -> application/postscript, PSD -> image/vnd.adobe.photoshop
        let fileType = 'application/octet-stream'; // Default fallback
        
        if (fileName.toLowerCase().endsWith('.ai')) {
          fileType = 'application/postscript';
          console.log('🎨 AI file detected, setting MIME type to application/postscript');
        } else if (fileName.toLowerCase().endsWith('.psd')) {
          fileType = 'image/vnd.adobe.photoshop';
          console.log('🎨 PSD file detected, setting MIME type to image/vnd.adobe.photoshop');
        } else {
          throw new Error('Invalid origin file format. Only AI (.ai) and PSD (.psd) files are allowed.');
        }
        
       
        
        // Create the file object with explicit MIME type
        const originFileObject = {
          uri: fileUri,
          type: fileType,
          name: fileName,
        };
        
        
        // Try a more explicit approach for React Native FormData
        if (fileName.toLowerCase().endsWith('.ai')) {
          // For AI files, ensure we use the exact MIME type the backend expects
          formData.append('originFile', {
            uri: fileUri,
            type: 'application/postscript',
            name: fileName,
          });
        } else if (fileName.toLowerCase().endsWith('.psd')) {
          // For PSD files, ensure we use the exact MIME type the backend expects
          formData.append('originFile', {
            uri: fileUri,
            type: 'image/vnd.adobe.photoshop',
            name: fileName,
          });
        }
      }

      // Add tags as individual items (optional)
      if (designData.tagNames && designData.tagNames.length > 0) {
        designData.tagNames.forEach((tag, index) => {
          formData.append(`tagNames[${index}]`, tag);
        });
      }

      // Add field titles as individual items (optional)
      if (designData.fieldTitles && designData.fieldTitles.length > 0) {
        designData.fieldTitles.forEach((field, index) => {
          formData.append(`fieldTitles[${index}]`, field);
        });
      }

     

    

      // Use BaseApiService post method
      const response = await this.post(API_ENDPOINTS.DESIGN.ADD, formData, {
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

      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;

    } catch (error) {
      console.log('❌ Add Design Error:', error);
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
   * Get all designs for the authenticated designer
   * @returns {Promise<Array>} Array of designs
   */
  async getDesigns() {
    try {
      // Use BaseApiService get method
      const response = await this.get(API_ENDPOINTS.DESIGN.DESIGNS);
      
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get a specific design by ID
   * @param {string} designId - The design ID
   * @returns {Promise<Object>} The design object
   */
  async getDesignById(designId) {
    try {
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.GET_BY_ID}/${designId}`);
      
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Modify an existing design (simplified update without files)
   * @param {string} designId - The design ID
   * @param {Object} designData - The updated design data
   * @param {string} designData.name - Design name (required, max 50 chars)
   * @param {string} designData.description - Design description (optional, max 50 chars)
   * @param {number} designData.price - Design price (optional)
   * @param {Array<string>} designData.tagNames - Array of tag names (optional)
   * @param {Array<string>} designData.fieldTitles - Array of field titles (optional)
   * @returns {Promise<Object>} The updated design object
   */
  async modifyDesign(designId, designData) {
    try {
      console.log('🚀 Modifying design with ID:', designId, 'and data:', designData);

      // Create FormData for multipart/form-data request
      const formData = new FormData();

      // Add required fields
      if (designData.name) {
        formData.append('name', designData.name);
      }
      if (designData.description) {
        formData.append('description', designData.description);
      }
      if (designData.price !== undefined && designData.price !== null) {
        formData.append('price', designData.price.toString());
      }

      // Add tags as individual items (optional)
      if (designData.tagNames && designData.tagNames.length > 0) {
        designData.tagNames.forEach((tag, index) => {
          formData.append(`tagNames[${index}]`, tag);
        });
      }

      // Add field titles as individual items (optional)
      if (designData.fieldTitles && designData.fieldTitles.length > 0) {
        designData.fieldTitles.forEach((field, index) => {
          formData.append(`fieldTitles[${index}]`, field);
        });
      }

      // Use BaseApiService put method
      const response = await this.put(`${API_ENDPOINTS.DESIGN.MODIFY}/${designId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Design modified successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Modify Design Error:', error);
      throw error;
    }
  }

  /**
   * Update an existing design
   * @param {string} designId - The design ID
   * @param {Object} designData - The updated design data
   * @returns {Promise<Object>} The updated design object
   */
  async updateDesign(designId, designData) {
    try {
      const formData = new FormData();

      // Add fields that are provided
      if (designData.name) {
        formData.append('name', designData.name);
      }
      if (designData.description) {
        formData.append('description', designData.description);
      }
      if (designData.price) {
        formData.append('price', designData.price.toString());
      }
      if (designData.imageFile) {
        const imageUri = designData.imageFile.uri;
        const imageName = imageUri.split('/').pop() || 'image.jpg';
        // Use the actual mime type from the file, fallback to jpeg
        const imageType = designData.imageFile.mimeType || 'image/jpeg';
        
        formData.append('imageFile', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        });
      }
      if (designData.originFile) {
        const documentValidation = validateDocumentFile(designData.originFile);
        if (!documentValidation.valid) {
          throw new Error(documentValidation.message);
        }

        const fileUri = designData.originFile.uri;
        const fileName = designData.originFile.name;
        
        // Determine the correct MIME type based on file extension
        // The backend expects specific MIME types for AI and PSD files
        let fileType = designData.originFile.mimeType || 'application/octet-stream';
        
        if (fileName.toLowerCase().endsWith('.ai')) {
          // AI files should be sent as application/postscript
          fileType = 'application/postscript';
        } else if (fileName.toLowerCase().endsWith('.psd')) {
          // PSD files should be sent as image/vnd.adobe.photoshop
          fileType = 'image/vnd.adobe.photoshop';
        }
        
        // Force the correct MIME type for the FormData
        formData.append('originFile', {
          uri: fileUri,
          type: fileType,
          name: fileName,
        });
      }
      if (designData.tagNames && designData.tagNames.length > 0) {
        designData.tagNames.forEach((tag, index) => {
          formData.append(`tagNames[${index}]`, tag);
        });
      }
      if (designData.fieldTitles && designData.fieldTitles.length > 0) {
        designData.fieldTitles.forEach((field, index) => {
          formData.append(`fieldTitles[${index}]`, field);
        });
      }

      // Use BaseApiService put method
      const response = await this.put(`${API_ENDPOINTS.DESIGN.UPDATE}/${designId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Design updated successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Update Design Error:', error);
      throw error;
    }
  }

  /**
   * Get all designs for the current designer with pagination
   * @param {number} page - The page number (0-based)
   * @returns {Promise<Object>} The paginated response from the API
   */
  async getMyDesigns(page = 0) {
    try {
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.MY_DESIGNS}?page=${page}`);
      
      console.log('✅ My designs retrieved successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Get My Designs Error:', error);
      throw error;
    }
  }

  /**
   * Get approved designs for the current designer with pagination
   * @param {number} page - The page number (0-based)
   * @returns {Promise<Object>} The paginated response from the API
   */
  async getApprovedDesigns(page = 0) {
    try {
      console.log('🔍 Calling approved designs endpoint:', `${API_ENDPOINTS.DESIGN.APPROVED}?page=${page}`);
      console.log('🔍 Full URL:', `${API_CONFIG.BASE_URL}${API_ENDPOINTS.DESIGN.APPROVED}?page=${page}`);
      
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.APPROVED}?page=${page}`);
      
      console.log('✅ Approved designs retrieved successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Get Approved Designs Error:', error);
      console.log('❌ Error response:', error.response?.data);
      console.log('❌ Error status:', error.response?.status);
      throw error;
    }
  }

  /**
   * Get pending designs for the current designer with pagination
   * @param {number} page - The page number (0-based)
   * @returns {Promise<Object>} The paginated response from the API
   */
  async getPendingDesigns(page = 0) {
    try {
      console.log('🔍 Calling pending designs endpoint:', `${API_ENDPOINTS.DESIGN.PENDING}?page=${page}`);
      console.log('🔍 Full URL:', `${API_CONFIG.BASE_URL}${API_ENDPOINTS.DESIGN.PENDING}?page=${page}`);
      
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.PENDING}?page=${page}`);
      
      console.log('✅ Pending designs retrieved successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Get Pending Designs Error:', error);
      console.log('❌ Error response:', error.response?.data);
      console.log('❌ Error status:', error.response?.status);
      throw error;
    }
  }

  /**
   * Get rejected designs for the current designer with pagination
   * @param {number} page - The page number (0-based)
   * @returns {Promise<Object>} The paginated response from the API
   */
  async getRejectedDesigns(page = 0) {
    try {
     
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.REJECTED}?page=${page}`);
      
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Delete a design
   * @param {string} designId - The design ID
   * @returns {Promise<Object>} The response from the API
   */
  async deleteDesign(designId) {
    try {
      // Use BaseApiService delete method
      const response = await this.delete(`${API_ENDPOINTS.DESIGN.DELETE}/${designId}`);
      
      console.log('✅ Design deleted successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Delete Design Error:', error);
      throw error;
    }
  }

  /**
   * Get designs overview with sales data
   * @param {number} page - The page number (0-based)
   * @param {number} size - The page size (default: 10)
   * @param {string} startDate - Start date filter (optional, format: YYYY-MM-DD)
   * @param {string} endDate - End date filter (optional, format: YYYY-MM-DD)
   * @returns {Promise<Object>} The paginated overview response
   */
  async getDesignsOverview(page = 0, size = 10, startDate = null, endDate = null) {
    try {
      console.log('🔍 Getting designs overview:', { page, size, startDate, endDate });
      
      // Build query parameters
      const params = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
      });
      
      if (startDate) {
        params.append('startDate', startDate);
      }
      
      if (endDate) {
        params.append('endDate', endDate);
      }
      
      // Use BaseApiService get method
      const response = await this.get(`${API_ENDPOINTS.DESIGN.OVERVIEW}?${params.toString()}`);
      
      console.log('✅ Designs overview retrieved successfully:', response);
      
      // Handle ResponseHandler format: { data, httpStatus, message }
      if (response && response.data) {
        return response.data; // Return the actual data object
      }
      
      return response;
    } catch (error) {
      console.log('❌ Get Designs Overview Error:', error);
      throw error;
    }
  }
}

// Create and export the design service instance
export const designService = new DesignService();

export default designService;
