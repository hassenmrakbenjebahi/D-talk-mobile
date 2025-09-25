import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { designService } from '../../services/designService';
import { handleApiError } from '../../utils';
import { SuccessAlert, ErrorAlert } from '../../components';
import { COLORS } from '../../constants';

const AddDesignScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    tagNames: [],
    fieldTitles: [],
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [originFile, setOriginFile] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [newFieldTitle, setNewFieldTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isOriginFileRequired, setIsOriginFileRequired] = useState(false);

  // Input validation functions
  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Design name is required';
        if (value.trim().length < 3) return 'Design name must be at least 3 characters';
        if (value.trim().length > 50) return 'Design name must be less than 50 characters';
        return '';
      case 'description':
        if (value.trim().length > 50) return 'Description must be less than 50 characters';
        return '';
      case 'price':
        if (!value.trim()) return 'Price is required';
        const price = parseFloat(value);
        if (isNaN(price) || price <= 0) return 'Please enter a valid price';
        if (price > 999999) return 'Price must be less than 1,000,000 TND';
        return '';
      case 'originFile':
        if (isOriginFileRequired && !originFile) return 'Origin file is required';
        return '';
      default:
        return '';
    }
  };

  // Handle input changes with validation
  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle input blur (mark as touched and validate)
  const handleInputBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Format price input
  const formatPrice = (text) => {
    // Remove all non-numeric characters except decimal point
    const cleaned = text.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit to 2 decimal places
    if (parts.length === 2 && parts[1].length > 2) {
      return parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    return cleaned;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      setAlertMessage('Please grant camera roll permissions to upload images.');
      setShowErrorAlert(true);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1.0,
      allowsMultipleSelection: false,
    });

    if (!result.canceled) {
      setImageFile(result.assets[0]);
      // Clear image error if exists
      if (errors.imageFile) {
        setErrors(prev => ({ ...prev, imageFile: '' }));
      }
    }
  };

  const pickOriginFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/postscript',
          'image/vnd.adobe.photoshop',
          'application/octet-stream'
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        const file = result.assets[0];
        
        const { validateDocumentFile } = require('../../utils');
        const validation = validateDocumentFile(file);
        
        if (!validation.valid) {
          setAlertMessage(validation.message);
          setShowErrorAlert(true);
          return;
        }
        
        setOriginFile(file);
        // Clear origin file error if exists
        if (errors.originFile) {
          setErrors(prev => ({ ...prev, originFile: '' }));
        }
      }
    } catch (err) {
      setAlertMessage('Failed to pick document');
      setShowErrorAlert(true);
    }
  };

  const addTag = () => {
    if (newTag.trim() && formData.tagNames.length < 5) {
      const trimmedTag = newTag.trim();
      // Check for duplicate tags
      if (formData.tagNames.includes(trimmedTag)) {
        setAlertMessage('This tag already exists');
        setShowErrorAlert(true);
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        tagNames: [...prev.tagNames, trimmedTag]
      }));
      setNewTag('');
    }
  };

  const removeTag = (index) => {
    setFormData(prev => ({
      ...prev,
      tagNames: prev.tagNames.filter((_, i) => i !== index)
    }));
  };

  const addFieldTitle = () => {
    if (newFieldTitle.trim() && formData.fieldTitles.length < 3) {
      const trimmedField = newFieldTitle.trim();
      // Check for duplicate field titles
      if (formData.fieldTitles.includes(trimmedField)) {
        setAlertMessage('This field title already exists');
        setShowErrorAlert(true);
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        fieldTitles: [...prev.fieldTitles, trimmedField]
      }));
      setNewFieldTitle('');
    }
  };

  const removeFieldTitle = (index) => {
    setFormData(prev => ({
      ...prev,
      fieldTitles: prev.fieldTitles.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate all fields
    newErrors.name = validateField('name', formData.name);
    newErrors.description = validateField('description', formData.description);
    newErrors.price = validateField('price', formData.price);
    newErrors.originFile = validateField('originFile');
    
    if (!imageFile) {
      newErrors.imageFile = 'Please upload a design image';
    }
    
    setErrors(newErrors);
    
    // Mark all fields as touched
    setTouched({
      name: true,
      description: true,
      price: true,
      imageFile: true,
      originFile: true,
    });
    
    // Check if there are any errors
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const designData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        tagNames: formData.tagNames,
        fieldTitles: formData.fieldTitles,
        imageFile: imageFile,
        originFile: originFile,
      };

      const response = await designService.addDesign(designData);

      setAlertMessage('Design submitted successfully!');
      setShowSuccessAlert(true);

    } catch (error) {
      const errorMessage = handleApiError(error);
      setAlertMessage(errorMessage);
      setShowErrorAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTag = (tag, index) => (
    <View key={index} style={styles.tagContainer}>
      <Text style={styles.tagText}>{tag}</Text>
      <TouchableOpacity onPress={() => removeTag(index)}>
        <MaterialIcons name="close" size={16} color="#666" />
      </TouchableOpacity>
    </View>
  );

  const renderFieldTitle = (field, index) => (
    <View key={index} style={styles.fieldContainer}>
      <Text style={styles.fieldText}>{field}</Text>
      <TouchableOpacity onPress={() => removeFieldTitle(index)}>
        <MaterialIcons name="close" size={16} color="#666" />
      </TouchableOpacity>
    </View>
  );

  const renderError = (fieldName) => {
    if (touched[fieldName] && errors[fieldName]) {
      return (
        <Text style={styles.errorText}>{errors[fieldName]}</Text>
      );
    }
    return null;
  };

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
        <Text style={styles.headerTitle}>Add New Design</Text>
        <TouchableOpacity 
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Submit</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Design Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Name *</Text>
          <TextInput
            style={[
              styles.input,
              touched.name && errors.name && styles.inputError
            ]}
            value={formData.name}
            onChangeText={(text) => handleInputChange('name', text)}
            onBlur={() => handleInputBlur('name')}
            placeholder="Enter design name (3-50 characters)"
            maxLength={50}
          />
          {renderError('name')}
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              touched.description && errors.description && styles.inputError
            ]}
            value={formData.description}
            onChangeText={(text) => handleInputChange('description', text)}
            onBlur={() => handleInputBlur('description')}
            placeholder="Describe your design (max 50 characters)"
            maxLength={50}
            multiline
            numberOfLines={3}
          />
          {renderError('description')}
        </View>

        {/* Price */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price *</Text>
          <View style={[
            styles.priceContainer,
            touched.price && errors.price && styles.inputError
          ]}>
            <Text style={styles.currencySymbol}>TND</Text>
            <TextInput
              style={styles.priceInput}
              value={formData.price}
              onChangeText={(text) => handleInputChange('price', formatPrice(text))}
              onBlur={() => handleInputBlur('price')}
              placeholder="0.00"
              keyboardType="numeric"
            />
          </View>
          {renderError('price')}
        </View>

        {/* Design Image */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Image *</Text>
          <TouchableOpacity 
            style={[
              styles.uploadButton,
              touched.imageFile && errors.imageFile && styles.uploadButtonError
            ]} 
            onPress={pickImage}
          >
            {imageFile ? (
              <Image source={{ uri: imageFile.uri }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialIcons name="add-photo-alternate" size={48} color="#D4BFAA" />
                <Text style={styles.uploadText}>Upload Design Image</Text>
              </View>
            )}
          </TouchableOpacity>
          {renderError('imageFile')}
        </View>

        {/* Origin File */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Origin File {isOriginFileRequired ? '*' : '(Optional)'}
            </Text>
            <TouchableOpacity 
              style={styles.requiredToggle}
              onPress={() => setIsOriginFileRequired(!isOriginFileRequired)}
            >
              <Text style={styles.requiredToggleText}>
                {isOriginFileRequired ? 'Required' : 'Optional'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionSubtitle}>Only AI (.ai) and PSD (.psd) files are allowed</Text>
          <TouchableOpacity 
            style={[
              styles.uploadButton,
              touched.originFile && errors.originFile && styles.uploadButtonError
            ]} 
            onPress={pickOriginFile}
          >
            {originFile ? (
              <View style={styles.fileContainer}>
                <MaterialIcons name="description" size={32} color="#D4BFAA" />
                <Text style={styles.fileName}>{originFile.name}</Text>
                <Text style={styles.fileSize}>{originFile.size ? `${(originFile.size / 1024 / 1024).toFixed(2)} MB` : ''}</Text>
              </View>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialIcons name="upload-file" size={48} color="#D4BFAA" />
                <Text style={styles.uploadText}>Upload AI or PSD File</Text>
                <Text style={styles.uploadSubtext}>Max size: 50MB</Text>
              </View>
            )}
          </TouchableOpacity>
          {renderError('originFile')}
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tags (max 5)</Text>
          <View style={styles.tagInputContainer}>
            <TextInput
              style={styles.tagInput}
              value={newTag}
              onChangeText={setNewTag}
              placeholder="Add a tag"
              onSubmitEditing={addTag}
              maxLength={20}
            />
            <TouchableOpacity 
              style={[
                styles.addTagButton,
                (!newTag.trim() || formData.tagNames.length >= 5) && styles.addTagButtonDisabled
              ]}
              onPress={addTag}
              disabled={!newTag.trim() || formData.tagNames.length >= 5}
            >
              <MaterialIcons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsContainer}>
            {formData.tagNames.map(renderTag)}
          </View>
          <Text style={styles.helperText}>{formData.tagNames.length}/5 tags</Text>
        </View>

        {/* Field Titles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Field Titles (max 3)</Text>
          <View style={styles.tagInputContainer}>
            <TextInput
              style={styles.tagInput}
              value={newFieldTitle}
              onChangeText={setNewFieldTitle}
              placeholder="Add a field title"
              onSubmitEditing={addFieldTitle}
              maxLength={30}
            />
            <TouchableOpacity 
              style={[
                styles.addTagButton,
                (!newFieldTitle.trim() || formData.fieldTitles.length >= 3) && styles.addTagButtonDisabled
              ]}
              onPress={addFieldTitle}
              disabled={!newFieldTitle.trim() || formData.fieldTitles.length >= 3}
            >
              <MaterialIcons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsContainer}>
            {formData.fieldTitles.map(renderFieldTitle)}
          </View>
          <Text style={styles.helperText}>{formData.fieldTitles.length}/3 field titles</Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={alertMessage}
        onClose={() => {
          setShowSuccessAlert(false);
          navigation.navigate('MyDesigns');
        }}
        autoClose={true}
        autoCloseDelay={2000}
      />

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={alertMessage}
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
  submitButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  requiredToggle: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  requiredToggleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#ff4444',
    borderWidth: 2,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 12,
  },
  priceInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  uploadButtonError: {
    borderColor: '#ff4444',
    borderWidth: 2,
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadText: {
    marginTop: 8,
    fontSize: 16,
    color: '#666',
  },
  uploadSubtext: {
    marginTop: 4,
    fontSize: 12,
    color: '#999',
  },
  uploadedImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
  },
  fileContainer: {
    alignItems: 'center',
  },
  fileName: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  fileSize: {
    marginTop: 4,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  tagInputContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  addTagButton: {
    backgroundColor: COLORS.PRIMARY,
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTagButtonDisabled: {
    backgroundColor: '#ccc',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#333',
  },
  fieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  fieldText: {
    fontSize: 14,
    color: '#2e7d32',
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  helperText: {
    color: '#666',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  bottomPadding: {
    height: 20,
  },
});

export default AddDesignScreen; 