import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { folderStyleService } from '../../services/folderStyleService';
import { imageService } from '../../services/imageService';
import { handleApiError } from '../../utils';
import { SuccessAlert, ErrorAlert } from '../../components';

const { width } = Dimensions.get('window');

const EditFashionDesignScreen = ({ navigation, route }) => {
  const { folderId, folderData } = route.params;
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    collection: '',
    category: '',
    price: '',
    composition: '',
    fabric: '',
    neckline: '',
    fit_type: '',
    length: '',
    machine_wash: false,
    hand_wash: false,
    max_wash_temperature: '',
    use_bleach: false,
    use_iron: false,
    use_clean: false,
    colorCode: '',
    colorName: '',
  });

  // Images and files state
  const [images, setImages] = useState({
    front_view: null,
    back_view: null,
    right_view: null,
    left_view: null,
    close_up1: null,
    close_up2: null,
  });
  
  const [files, setFiles] = useState({
    file_3d: null,
    pdfFile: null,
  });

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  // Alert state
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Categories
  const categories = ['Men', 'Women', 'Uni-Sex', 'Kids'];

  // Load existing data
  useEffect(() => {
    if (folderData) {
      loadExistingData();
    } else if (folderId) {
      fetchFolderData();
    }
  }, [folderData, folderId]);

  const loadExistingData = () => {
    try {
      console.log('📁 Loading existing folder data:', folderData);
      
      // Map category from enum to display name
      const getCategoryDisplayName = (categoryEnum) => {
        const mapping = {
          'MEN': 'Men',
          'WOMEN': 'Women',
          'UNI_SEX': 'Uni-Sex',
          'KID': 'Kids'
        };
        return mapping[categoryEnum] || categoryEnum;
      };

      setFormData({
        title: folderData.title || '',
        description: folderData.description || '',
        collection: folderData.collection || '',
        category: getCategoryDisplayName(folderData.categoryFS) || '',
        price: folderData.price?.toString() || '',
        composition: folderData.composition || '',
        fabric: folderData.fabric || '',
        neckline: folderData.neckline || '',
        fit_type: folderData.fit_type || '',
        length: folderData.length || '',
        machine_wash: folderData.machine_wash || false,
        hand_wash: folderData.hand_wash || false,
        max_wash_temperature: folderData.max_wash_temperature?.toString() || '',
        use_bleach: folderData.use_bleach || false,
        use_iron: folderData.use_iron || false,
        use_clean: folderData.use_clean || false,
        colorCode: folderData.variations?.[0]?.colorCode || '',
        colorName: folderData.variations?.[0]?.colorName || '',
      });

      // Load existing images if available
      if (folderData.variations?.[0]) {
        const variation = folderData.variations[0];
        setImages({
          front_view: variation.front_view ? { uri: variation.front_view } : null,
          back_view: variation.back_view ? { uri: variation.back_view } : null,
          right_view: variation.right_view ? { uri: variation.right_view } : null,
          left_view: variation.left_view ? { uri: variation.left_view } : null,
          close_up1: variation.close_up1 ? { uri: variation.close_up1 } : null,
          close_up2: variation.close_up2 ? { uri: variation.close_up2 } : null,
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('❌ Error loading existing data:', error);
      setErrorMessage('Failed to load existing data');
      setShowErrorAlert(true);
      setLoading(false);
    }
  };

  const fetchFolderData = async () => {
    try {
      setLoading(true);
      console.log('📁 Fetching folder data for ID:', folderId);
      const response = await folderStyleService.getFolderStyleById(folderId);
      console.log('✅ Folder data received:', response);
      
      // Set the folderData and reload
      loadExistingData();
    } catch (error) {
      console.error('❌ Error fetching folder data:', error);
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
      setLoading(false);
    }
  };

  // Validation functions
  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'title':
        if (!value.trim()) {
          newErrors.title = 'Title is required';
        } else if (value.length > 100) {
          newErrors.title = 'Title must be less than 100 characters';
        } else {
          delete newErrors.title;
        }
        break;
      case 'description':
        if (value.length > 255) {
          newErrors.description = 'Description must be less than 255 characters';
        } else {
          delete newErrors.description;
        }
        break;
      case 'collection':
        if (!value.trim()) {
          newErrors.collection = 'Collection is required';
        } else {
          delete newErrors.collection;
        }
        break;
      case 'category':
        if (!value) {
          newErrors.category = 'Category is required';
        } else {
          delete newErrors.category;
        }
        break;
      case 'price':
        if (!value.trim()) {
          newErrors.price = 'Price is required';
        } else if (isNaN(parseFloat(value)) || parseFloat(value) <= 0) {
          newErrors.price = 'Price must be a valid positive number';
        } else {
          delete newErrors.price;
        }
        break;
      case 'colorCode':
        if (!value.trim()) {
          newErrors.colorCode = 'Color code is required';
        } else if (!/^#([0-9A-Fa-f]{3}){1,2}$/.test(value)) {
          newErrors.colorCode = 'Color code must be a valid hex code (e.g., #ABC or #A1B2C3)';
        } else {
          delete newErrors.colorCode;
        }
        break;
      case 'colorName':
        if (!value.trim()) {
          newErrors.colorName = 'Color name is required';
        } else {
          delete newErrors.colorName;
        }
        break;
      case 'max_wash_temperature':
        if (!value.trim()) {
          newErrors.max_wash_temperature = 'Max wash temperature is required';
        } else if (isNaN(parseInt(value)) || parseInt(value) < 0) {
          newErrors.max_wash_temperature = 'Max wash temperature must be a valid positive number';
        } else {
          delete newErrors.max_wash_temperature;
        }
        break;
      default:
        if (!value.trim()) {
          newErrors[name] = `${name.replace('_', ' ')} is required`;
        } else {
          delete newErrors[name];
        }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleInputBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  // Image upload functions
  const handleImageUpload = async (imageType) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages(prev => ({
          ...prev,
          [imageType]: result.assets[0]
        }));
        
        // Clear error for this image
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[imageType];
          return newErrors;
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      setErrorMessage('Failed to select image');
      setShowErrorAlert(true);
    }
  };

  // File upload functions
  const handleFileUpload = async (fileType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: fileType === 'file_3d' ? ['application/zip', 'application/x-zip-compressed'] : ['application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setFiles(prev => ({
          ...prev,
          [fileType]: result.assets[0]
        }));
        
        // Clear error for this file
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[fileType];
          return newErrors;
        });
      }
    } catch (error) {
      console.error('Error picking file:', error);
      setErrorMessage('Failed to select file');
      setShowErrorAlert(true);
    }
  };

  // Form validation
  const validateForm = () => {
    const requiredFields = [
      'title', 'collection', 'category', 'price', 'composition', 
      'fabric', 'neckline', 'fit_type', 'length', 'colorCode', 'colorName'
    ];
    
    const requiredImages = ['front_view', 'back_view', 'right_view', 'left_view'];
    const requiredFiles = ['file_3d', 'pdfFile'];
    
    let isValid = true;
    const newErrors = {};

    // Validate required fields
    requiredFields.forEach(field => {
      if (!formData[field] || (typeof formData[field] === 'string' && !formData[field].trim())) {
        newErrors[field] = `${field.replace('_', ' ')} is required`;
        isValid = false;
      }
    });

    // Validate required images
    requiredImages.forEach(imageType => {
      if (!images[imageType]) {
        newErrors[imageType] = `${imageType.replace('_', ' ')} image is required`;
        isValid = false;
      }
    });

    // Validate required files
    requiredFiles.forEach(fileType => {
      if (!files[fileType]) {
        newErrors[fileType] = `${fileType.replace('_', ' ')} file is required`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  // Submit form
  const handleSubmit = async () => {
    if (!validateForm()) {
      setErrorMessage('Please fill in all required fields');
      setShowErrorAlert(true);
      return;
    }

    try {
      setSaving(true);
      console.log('💾 Updating fashion design...');

      // Prepare form data
      const updateData = {
        ...formData,
        price: parseFloat(formData.price),
        max_wash_temperature: parseInt(formData.max_wash_temperature),
        images,
        files,
      };

      // Call update API
      await folderStyleService.updateFolderStyle(folderId, updateData);
      
      console.log('✅ Fashion design updated successfully');
      setSuccessMessage('Fashion design updated successfully!');
      setShowSuccessAlert(true);
      
    } catch (error) {
      console.error('❌ Error updating fashion design:', error);
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
    } finally {
      setSaving(false);
    }
  };

  // Format price input
  const formatPrice = (value) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    return numericValue;
  };

  // Get category enum value
  const getCategoryEnumValue = (displayName) => {
    const mapping = {
      'Men': 'MEN',
      'Women': 'WOMEN', 
      'Uni-Sex': 'UNI_SEX',
      'Kids': 'KID'
    };
    return mapping[displayName] || displayName;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Design</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Loading design data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Design</Text>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#8B4513" />
          ) : (
            <MaterialIcons name="save" size={24} color="#8B4513" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={[styles.input, touched.title && errors.title && styles.inputError]}
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
              onBlur={() => handleInputBlur('title')}
              placeholder="Enter design title"
              maxLength={100}
            />
            {touched.title && errors.title && (
              <Text style={styles.errorText}>{errors.title}</Text>
            )}
            <Text style={styles.characterCount}>{formData.title.length}/100</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.textArea, touched.description && errors.description && styles.inputError]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              onBlur={() => handleInputBlur('description')}
              placeholder="Enter design description"
              multiline
              numberOfLines={4}
              maxLength={255}
            />
            {touched.description && errors.description && (
              <Text style={styles.errorText}>{errors.description}</Text>
            )}
            <Text style={styles.characterCount}>{formData.description.length}/255</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Collection *</Text>
            <TextInput
              style={[styles.input, touched.collection && errors.collection && styles.inputError]}
              value={formData.collection}
              onChangeText={(value) => handleInputChange('collection', value)}
              onBlur={() => handleInputBlur('collection')}
              placeholder="Enter collection name"
            />
            {touched.collection && errors.collection && (
              <Text style={styles.errorText}>{errors.collection}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.categoryContainer}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    formData.category === category && styles.selectedCategory
                  ]}
                  onPress={() => handleInputChange('category', category)}
                >
                  <Text style={[
                    styles.categoryText,
                    formData.category === category && styles.selectedCategoryText
                  ]}>
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {touched.category && errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Price *</Text>
            <TextInput
              style={[styles.input, touched.price && errors.price && styles.inputError]}
              value={formData.price}
              onChangeText={(value) => handleInputChange('price', formatPrice(value))}
              onBlur={() => handleInputBlur('price')}
              placeholder="Enter price"
              keyboardType="numeric"
            />
            {touched.price && errors.price && (
              <Text style={styles.errorText}>{errors.price}</Text>
            )}
          </View>
        </View>

        {/* Design Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Composition *</Text>
            <TextInput
              style={[styles.input, touched.composition && errors.composition && styles.inputError]}
              value={formData.composition}
              onChangeText={(value) => handleInputChange('composition', value)}
              onBlur={() => handleInputBlur('composition')}
              placeholder="Enter composition"
            />
            {touched.composition && errors.composition && (
              <Text style={styles.errorText}>{errors.composition}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Fabric *</Text>
            <TextInput
              style={[styles.input, touched.fabric && errors.fabric && styles.inputError]}
              value={formData.fabric}
              onChangeText={(value) => handleInputChange('fabric', value)}
              onBlur={() => handleInputBlur('fabric')}
              placeholder="Enter fabric type"
            />
            {touched.fabric && errors.fabric && (
              <Text style={styles.errorText}>{errors.fabric}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Neckline *</Text>
            <TextInput
              style={[styles.input, touched.neckline && errors.neckline && styles.inputError]}
              value={formData.neckline}
              onChangeText={(value) => handleInputChange('neckline', value)}
              onBlur={() => handleInputBlur('neckline')}
              placeholder="Enter neckline type"
            />
            {touched.neckline && errors.neckline && (
              <Text style={styles.errorText}>{errors.neckline}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Fit Type *</Text>
            <TextInput
              style={[styles.input, touched.fit_type && errors.fit_type && styles.inputError]}
              value={formData.fit_type}
              onChangeText={(value) => handleInputChange('fit_type', value)}
              onBlur={() => handleInputBlur('fit_type')}
              placeholder="Enter fit type"
            />
            {touched.fit_type && errors.fit_type && (
              <Text style={styles.errorText}>{errors.fit_type}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Length *</Text>
            <TextInput
              style={[styles.input, touched.length && errors.length && styles.inputError]}
              value={formData.length}
              onChangeText={(value) => handleInputChange('length', value)}
              onBlur={() => handleInputBlur('length')}
              placeholder="Enter length"
            />
            {touched.length && errors.length && (
              <Text style={styles.errorText}>{errors.length}</Text>
            )}
          </View>
        </View>

        {/* Care Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Care Instructions</Text>
          
          <View style={styles.checkboxGroup}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleInputChange('machine_wash', !formData.machine_wash)}
            >
              <MaterialIcons 
                name={formData.machine_wash ? "check-box" : "check-box-outline-blank"} 
                size={24} 
                color="#8B4513" 
              />
              <Text style={styles.checkboxLabel}>Machine Wash</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleInputChange('hand_wash', !formData.hand_wash)}
            >
              <MaterialIcons 
                name={formData.hand_wash ? "check-box" : "check-box-outline-blank"} 
                size={24} 
                color="#8B4513" 
              />
              <Text style={styles.checkboxLabel}>Hand Wash</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleInputChange('use_bleach', !formData.use_bleach)}
            >
              <MaterialIcons 
                name={formData.use_bleach ? "check-box" : "check-box-outline-blank"} 
                size={24} 
                color="#8B4513" 
              />
              <Text style={styles.checkboxLabel}>Use Bleach</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleInputChange('use_iron', !formData.use_iron)}
            >
              <MaterialIcons 
                name={formData.use_iron ? "check-box" : "check-box-outline-blank"} 
                size={24} 
                color="#8B4513" 
              />
              <Text style={styles.checkboxLabel}>Use Iron</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => handleInputChange('use_clean', !formData.use_clean)}
            >
              <MaterialIcons 
                name={formData.use_clean ? "check-box" : "check-box-outline-blank"} 
                size={24} 
                color="#8B4513" 
              />
              <Text style={styles.checkboxLabel}>Use Clean</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Max Wash Temperature *</Text>
            <TextInput
              style={[styles.input, touched.max_wash_temperature && errors.max_wash_temperature && styles.inputError]}
              value={formData.max_wash_temperature}
              onChangeText={(value) => handleInputChange('max_wash_temperature', value)}
              onBlur={() => handleInputBlur('max_wash_temperature')}
              placeholder="Enter temperature in Celsius"
              keyboardType="numeric"
            />
            {touched.max_wash_temperature && errors.max_wash_temperature && (
              <Text style={styles.errorText}>{errors.max_wash_temperature}</Text>
            )}
          </View>
        </View>

        {/* Color Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Color Name *</Text>
            <TextInput
              style={[styles.input, touched.colorName && errors.colorName && styles.inputError]}
              value={formData.colorName}
              onChangeText={(value) => handleInputChange('colorName', value)}
              onBlur={() => handleInputBlur('colorName')}
              placeholder="Enter color name"
            />
            {touched.colorName && errors.colorName && (
              <Text style={styles.errorText}>{errors.colorName}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Color Code *</Text>
            <View style={styles.colorInputContainer}>
              <TextInput
                style={[styles.colorInput, touched.colorCode && errors.colorCode && styles.inputError]}
                value={formData.colorCode}
                onChangeText={(value) => handleInputChange('colorCode', value)}
                onBlur={() => handleInputBlur('colorCode')}
                placeholder="#FFFFFF"
                maxLength={7}
              />
              <View style={[styles.colorPreview, { backgroundColor: formData.colorCode || '#FFFFFF' }]} />
            </View>
            {touched.colorCode && errors.colorCode && (
              <Text style={styles.errorText}>{errors.colorCode}</Text>
            )}
          </View>
        </View>

        {/* Images Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Images</Text>
          
          <View style={styles.imageGrid}>
            {[
              { key: 'front_view', label: 'Front View', required: true },
              { key: 'back_view', label: 'Back View', required: true },
              { key: 'right_view', label: 'Right View', required: true },
              { key: 'left_view', label: 'Left View', required: true },
              { key: 'close_up1', label: 'Close Up 1', required: false },
              { key: 'close_up2', label: 'Close Up 2', required: false },
            ].map(({ key, label, required }) => (
              <View key={key} style={styles.imageUploadContainer}>
                <Text style={styles.imageLabel}>
                  {label} {required && '*'}
                </Text>
                <TouchableOpacity
                  style={[styles.imageUploadButton, touched[key] && errors[key] && styles.inputError]}
                  onPress={() => handleImageUpload(key)}
                >
                  {images[key] ? (
                    <View style={styles.imagePreview}>
                      <Text style={styles.imagePreviewText}>Image Selected</Text>
                    </View>
                  ) : (
                    <View style={styles.imageUploadPlaceholder}>
                      <MaterialIcons name="add-a-photo" size={32} color="#8B4513" />
                      <Text style={styles.imageUploadText}>Select Image</Text>
                    </View>
                  )}
                </TouchableOpacity>
                {touched[key] && errors[key] && (
                  <Text style={styles.errorText}>{errors[key]}</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Files Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Files</Text>
          
          <View style={styles.fileUploadContainer}>
            <View style={styles.fileUploadItem}>
              <Text style={styles.fileLabel}>3D File *</Text>
              <TouchableOpacity
                style={[styles.fileUploadButton, touched.file_3d && errors.file_3d && styles.inputError]}
                onPress={() => handleFileUpload('file_3d')}
              >
                {files.file_3d ? (
                  <View style={styles.filePreview}>
                    <MaterialIcons name="folder-zip" size={24} color="#8B4513" />
                    <Text style={styles.filePreviewText}>3D File Selected</Text>
                  </View>
                ) : (
                  <View style={styles.fileUploadPlaceholder}>
                    <MaterialIcons name="cloud-upload" size={32} color="#8B4513" />
                    <Text style={styles.fileUploadText}>Select 3D File</Text>
                  </View>
                )}
              </TouchableOpacity>
              {touched.file_3d && errors.file_3d && (
                <Text style={styles.errorText}>{errors.file_3d}</Text>
              )}
            </View>

            <View style={styles.fileUploadItem}>
              <Text style={styles.fileLabel}>PDF File *</Text>
              <TouchableOpacity
                style={[styles.fileUploadButton, touched.pdfFile && errors.pdfFile && styles.inputError]}
                onPress={() => handleFileUpload('pdfFile')}
              >
                {files.pdfFile ? (
                  <View style={styles.filePreview}>
                    <MaterialIcons name="picture-as-pdf" size={24} color="#8B4513" />
                    <Text style={styles.filePreviewText}>PDF File Selected</Text>
                  </View>
                ) : (
                  <View style={styles.fileUploadPlaceholder}>
                    <MaterialIcons name="cloud-upload" size={32} color="#8B4513" />
                    <Text style={styles.fileUploadText}>Select PDF File</Text>
                  </View>
                )}
              </TouchableOpacity>
              {touched.pdfFile && errors.pdfFile && (
                <Text style={styles.errorText}>{errors.pdfFile}</Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={successMessage}
        onClose={() => {
          setShowSuccessAlert(false);
          navigation.goBack();
        }}
        autoClose={true}
        autoCloseDelay={2000}
      />

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={errorMessage}
        onClose={() => setShowErrorAlert(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  saveButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    height: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#F44336',
  },
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginTop: 4,
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  selectedCategory: {
    backgroundColor: '#8B4513',
    borderColor: '#8B4513',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: '600',
  },
  checkboxGroup: {
    marginBottom: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  colorInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginRight: 12,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageUploadContainer: {
    width: '48%',
    marginBottom: 16,
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  imageUploadButton: {
    height: 120,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  imageUploadPlaceholder: {
    alignItems: 'center',
  },
  imageUploadText: {
    fontSize: 12,
    color: '#8B4513',
    marginTop: 4,
  },
  imagePreview: {
    alignItems: 'center',
  },
  imagePreviewText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  fileUploadContainer: {
    gap: 16,
  },
  fileUploadItem: {
    marginBottom: 16,
  },
  fileLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  fileUploadButton: {
    height: 80,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  fileUploadPlaceholder: {
    alignItems: 'center',
  },
  fileUploadText: {
    fontSize: 12,
    color: '#8B4513',
    marginTop: 4,
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filePreviewText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
});

export default EditFashionDesignScreen;
