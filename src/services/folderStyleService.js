import { BaseApiService } from './baseApiService';
import { API_ENDPOINTS } from '../constants';

/**
 * Service for managing folder style (fashion design) operations
 */
class FolderStyleService extends BaseApiService {
  constructor() {
    super();
  }

  // Map display names to backend enum values
  getCategoryEnumValue(displayName) {
    const mapping = {
      'Men': 'MEN',
      'Women': 'WOMEN', 
      'Uni-Sex': 'UNI_SEX',
      'Kids': 'KID'
    };
    return mapping[displayName] || displayName;
  }

  /**
   * Create a new folder style (fashion design)
   * @param {Object} folderStyleData - The folder style data to submit
   * @returns {Promise<Object>} The response data
   */
  async createFolderStyle(folderStyleData) {
    try {
      console.log('📤 Creating folder style:', folderStyleData);
      
      const formData = new FormData();
      
      // Add basic folder style data - matching FolderStyleDTO exactly
      formData.append('title', folderStyleData.title);
      formData.append('description', folderStyleData.description || '');
      formData.append('collection', folderStyleData.collection);
      // Convert category display name to enum value
      const categoryEnumValue = this.getCategoryEnumValue(folderStyleData.category);
      formData.append('categoryFS', categoryEnumValue);
      formData.append('price', parseFloat(folderStyleData.unitPrice));
      formData.append('composition', folderStyleData.composition);
      formData.append('fabric', folderStyleData.fabric);
      formData.append('neckline', folderStyleData.neckline);
      formData.append('fitType', folderStyleData.fitType);
      formData.append('length', folderStyleData.length);
      formData.append('maxWashTemperature', parseInt(folderStyleData.maxWashTemp));
      
      // Add care & wash data - matching DTO field names exactly
      formData.append('machineWash', folderStyleData.careWash.machineWash === 'Yes');
      formData.append('handWash', folderStyleData.careWash.handWash === 'Yes');
      formData.append('useBleach', folderStyleData.careWash.useBleach === 'Yes');
      formData.append('useIron', folderStyleData.careWash.useIron === 'Yes');
      formData.append('useClean', folderStyleData.careWash.dryClean === 'Yes');
      
      // Add variation data - matching VariationDTO structure
      if (folderStyleData.variations && folderStyleData.variations.length > 0) {
        const variation = folderStyleData.variations[0]; // Single variation for now
        
        // Add required image files - matching VariationDTO field names
        // Use the same pattern as designService for proper file handling
        if (variation.frontView) {
          const imageUri = variation.frontView.uri;
          let imageName = imageUri.split('/').pop() || 'front_view.jpg';
          
          // Ensure proper file extension and MIME type for image files
          let imageType = 'image/jpeg'; // Default to JPEG
          let fileName = imageName;
          
          // Check if the file has an extension
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            
            // Validate and fix file extension
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              // Invalid extension, change to .jpg
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].frontView', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        if (variation.backView) {
          const imageUri = variation.backView.uri;
          let imageName = imageUri.split('/').pop() || 'back_view.jpg';
          
          let imageType = 'image/jpeg';
          let fileName = imageName;
          
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].backView', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        if (variation.rightView) {
          const imageUri = variation.rightView.uri;
          let imageName = imageUri.split('/').pop() || 'right_view.jpg';
          
          let imageType = 'image/jpeg';
          let fileName = imageName;
          
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].rightView', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        if (variation.leftView) {
          const imageUri = variation.leftView.uri;
          let imageName = imageUri.split('/').pop() || 'left_view.jpg';
          
          let imageType = 'image/jpeg';
          let fileName = imageName;
          
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].leftView', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        // Optional close-up images
        if (variation.closeUp1) {
          const imageUri = variation.closeUp1.uri;
          let imageName = imageUri.split('/').pop() || 'close_up1.jpg';
          
          let imageType = 'image/jpeg';
          let fileName = imageName;
          
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].closeUp1', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        if (variation.closeUp2) {
          const imageUri = variation.closeUp2.uri;
          let imageName = imageUri.split('/').pop() || 'close_up2.jpg';
          
          let imageType = 'image/jpeg';
          let fileName = imageName;
          
          if (!fileName.includes('.')) {
            fileName = fileName + '.jpg';
          } else {
            const extension = fileName.split('.').pop().toLowerCase();
            if (extension === 'png') {
              imageType = 'image/png';
              fileName = fileName.split('.')[0] + '.png';
            } else if (extension === 'jpg' || extension === 'jpeg') {
              imageType = 'image/jpeg';
              fileName = fileName.split('.')[0] + '.jpg';
            } else {
              fileName = fileName.split('.')[0] + '.jpg';
              imageType = 'image/jpeg';
            }
          }
          
          formData.append('variations[0].closeUp2', {
            uri: imageUri,
            type: imageType,
            name: fileName
          });
        }
        
        // Add required 3D file - matching VariationDTO field name
        if (variation.file3D) {
          const fileUri = variation.file3D.uri;
          const fileName = variation.file3D.name || '3d_model.obj';
          
          // Determine MIME type based on file extension
          let fileType = 'application/octet-stream'; // Default fallback
          
          if (fileName.toLowerCase().endsWith('.obj')) {
            fileType = 'application/octet-stream';
          } else if (fileName.toLowerCase().endsWith('.fbx')) {
            fileType = 'application/octet-stream';
          } else if (fileName.toLowerCase().endsWith('.dae')) {
            fileType = 'application/octet-stream';
          }
          
          formData.append('variations[0].file3D', {
            uri: fileUri,
            type: fileType,
            name: fileName
          });
        }
        
        // Add required PDF file - matching VariationDTO field name
        if (variation.pdfFile) {
          const fileUri = variation.pdfFile.uri;
          const fileName = variation.pdfFile.name || 'specifications.pdf';
          
          formData.append('variations[0].pdfFile', {
            uri: fileUri,
            type: 'application/pdf',
            name: fileName
          });
        }
        
        // Add color information - matching VariationDTO field names
        formData.append('variations[0].colorCode', variation.colorCode);
        formData.append('variations[0].colorName', variation.colorName);
      }
      
      const response = await this.post('/folder-style/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Add timeout and upload progress handling like designService
        timeout: 30000, // 30 seconds timeout
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`📤 Upload progress: ${percentCompleted}%`);
        },
      });
      
      console.log('✅ Folder style created successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error creating folder style:', error);
      throw error;
    }
  }

  /**
   * Get all folder styles for the current user
   * @returns {Promise<Object>} The response data
   */
  async getMyFolderStyles() {
    try {
      const response = await this.get('/folder-style/my-folder-styles');
      return response;
    } catch (error) {
      console.error('❌ Error fetching folder styles:', error);
      throw error;
    }
  }

  /**
   * Get all folders for the current fashion designer
   * @returns {Promise<Object>} The response data with pagination
   */
  async getMyFolders() {
    try {
      const response = await this.get('/folder-style/fashion-designer/my-folders');
      return response;
    } catch (error) {
      console.error('❌ Error fetching my folders:', error);
      throw error;
    }
  }

  /**
   * Get a specific folder style by ID
   * @param {number} id - The folder style ID
   * @returns {Promise<Object>} The response data
   */
  async getFolderStyleById(id) {
    try {
      const response = await this.get(`/folder-style/${id}`);
      return response;
    } catch (error) {
      console.error('❌ Error fetching folder style:', error);
      throw error;
    }
  }

  /**
   * Update a folder style
   * @param {number} id - The folder style ID
   * @param {Object} folderStyleData - The updated folder style data
   * @returns {Promise<Object>} The response data
   */
  async updateFolderStyle(id, folderStyleData) {
    try {
      console.log('📝 Updating folder style with ID:', id);
      console.log('📝 Update data:', folderStyleData);

      const formData = new FormData();

      // Basic folder style fields
      formData.append('title', folderStyleData.title);
      formData.append('description', folderStyleData.description || '');
      formData.append('collection', folderStyleData.collection);
      
      // Map category to enum value
      const categoryEnumValue = this.getCategoryEnumValue(folderStyleData.category);
      formData.append('categoryFS', categoryEnumValue);
      
      formData.append('price', folderStyleData.price.toString());
      formData.append('composition', folderStyleData.composition);
      formData.append('fabric', folderStyleData.fabric);
      formData.append('neckline', folderStyleData.neckline);
      formData.append('fit_type', folderStyleData.fit_type);
      formData.append('length', folderStyleData.length);

      // Care instructions
      formData.append('machine_wash', folderStyleData.machine_wash.toString());
      formData.append('hand_wash', folderStyleData.hand_wash.toString());
      formData.append('max_wash_temperature', folderStyleData.max_wash_temperature.toString());
      formData.append('use_bleach', folderStyleData.use_bleach.toString());
      formData.append('use_iron', folderStyleData.use_iron.toString());
      formData.append('use_clean', folderStyleData.use_clean.toString());

      // Variation fields
      formData.append('colorCode', folderStyleData.colorCode);
      formData.append('colorName', folderStyleData.colorName);

      // Handle images
      const imageFields = [
        'front_view', 'back_view', 'right_view', 'left_view', 
        'close_up1', 'close_up2'
      ];

      imageFields.forEach(field => {
        if (folderStyleData.images && folderStyleData.images[field]) {
          const image = folderStyleData.images[field];
          const imageUri = image.uri || image;
          const imageName = image.fileName || `${field}_${Date.now()}.jpg`;
          const imageType = image.type || 'image/jpeg';

          formData.append(field, {
            uri: imageUri,
            name: imageName,
            type: imageType,
          });
        }
      });

      // Handle files
      if (folderStyleData.files && folderStyleData.files.file_3d) {
        const file3d = folderStyleData.files.file_3d;
        const fileUri = file3d.uri || file3d;
        const fileName = file3d.name || `3d_file_${Date.now()}.zip`;
        const fileType = file3d.mimeType || 'application/zip';

        formData.append('file_3d', {
          uri: fileUri,
          name: fileName,
          type: fileType,
        });
      }

      if (folderStyleData.files && folderStyleData.files.pdfFile) {
        const pdfFile = folderStyleData.files.pdfFile;
        const fileUri = pdfFile.uri || pdfFile;
        const fileName = pdfFile.name || `pdf_file_${Date.now()}.pdf`;
        const fileType = pdfFile.mimeType || 'application/pdf';

        formData.append('pdfFile', {
          uri: fileUri,
          name: fileName,
          type: fileType,
        });
      }

      console.log('📝 FormData prepared for update');

      const response = await this.put(`/folder-style/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`📤 Upload progress: ${progress}%`);
        },
      });

      console.log('✅ Folder style updated successfully');
      return response;
    } catch (error) {
      console.error('❌ Error updating folder style:', error);
      throw error;
    }
  }

  /**
   * Delete a folder style
   * @param {number} id - The folder style ID
   * @returns {Promise<Object>} The response data
   */
  async deleteFolderStyle(id) {
    try {
      console.log('🗑️ Deleting folder style with ID:', id);
      const response = await this.delete(`/folder-style/delete/${id}`);
      console.log('✅ Folder style deleted successfully');
      return response;
    } catch (error) {
      console.error('❌ Error deleting folder style:', error);
      throw error;
    }
  }

  /**
   * Get rejected folder styles for fashion designer
   * @returns {Promise<Object>} The rejected folder styles with pagination
   */
  async getRejectedFolderStyles() {
    try {
      console.log('📁 Fetching rejected folder styles...');
      const response = await this.get('/folder-style/folders-rejected');
      console.log('✅ Rejected folder styles received:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching rejected folder styles:', error);
      throw error;
    }
  }

}

// Create and export a singleton instance
export const folderStyleService = new FolderStyleService();
export default folderStyleService;
