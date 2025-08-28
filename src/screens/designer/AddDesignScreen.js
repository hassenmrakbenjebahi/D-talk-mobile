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

const AddDesignScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    tagNames: [],
    fieldTitles: [],
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [originFile, setOriginFile] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [newFieldTitle, setNewFieldTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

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
      quality: 1.0, // Use maximum quality to avoid format issues
      allowsMultipleSelection: false,
    });

    if (!result.canceled) {
      console.log('📸 Image picker result:', result.assets[0]);
      setImageFile(result.assets[0]);
    }
  };

  const pickOriginFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/postscript', // AI files
          'image/vnd.adobe.photoshop', // PSD files
          'application/octet-stream' // Fallback
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        const file = result.assets[0];
        console.log('📄 Document picker result:', file);
        
        // Validate the file format
        const { validateDocumentFile } = require('../../utils');
        const validation = validateDocumentFile(file);
        
        if (!validation.valid) {
          setAlertMessage(validation.message);
          setShowErrorAlert(true);
          return;
        }
        
        setOriginFile(file);
      }
    } catch (err) {
      console.error('Document picker error:', err);
      setAlertMessage('Failed to pick document');
      setShowErrorAlert(true);
    }
  };

  const addTag = () => {
    if (newTag.trim() && formData.tagNames.length < 5) {
      setFormData({
        ...formData,
        tagNames: [...formData.tagNames, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const removeTag = (index) => {
    setFormData({
      ...formData,
      tagNames: formData.tagNames.filter((_, i) => i !== index)
    });
  };

  const addFieldTitle = () => {
    if (newFieldTitle.trim() && formData.fieldTitles.length < 3) {
      setFormData({
        ...formData,
        fieldTitles: [...formData.fieldTitles, newFieldTitle.trim()]
      });
      setNewFieldTitle('');
    }
  };

  const removeFieldTitle = (index) => {
    setFormData({
      ...formData,
      fieldTitles: formData.fieldTitles.filter((_, i) => i !== index)
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setAlertMessage('Design name is required');
      setShowErrorAlert(true);
      return false;
    }
    
    if (!imageFile) {
      setAlertMessage('Please upload a design image');
      setShowErrorAlert(true);
      return false;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      setAlertMessage('Please enter a valid price');
      setShowErrorAlert(true);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Prepare design data for API
      const designData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        tagNames: formData.tagNames,
        fieldTitles: formData.fieldTitles,
        imageFile: imageFile,
        originFile: originFile,
      };

      console.log('📤 Submitting design data:', {
        name: designData.name,
        description: designData.description,
        price: designData.price,
        tagNames: designData.tagNames,
        fieldTitles: designData.fieldTitles,
        imageFile: imageFile ? {
          uri: imageFile.uri,
          type: imageFile.mimeType,
          name: imageFile.fileName || imageFile.uri.split('/').pop()
        } : null,
        originFile: originFile ? {
          uri: originFile.uri,
          type: originFile.mimeType,
          name: originFile.name
        } : null
      });

      // Call the API
      const response = await designService.addDesign(designData);

      console.log('Design submission response:', response);

      // Show success alert
      setAlertMessage('Design submitted successfully!');
      setShowSuccessAlert(true);

    } catch (error) {
      console.error('Design submission error:', error);
      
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
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({...formData, name: text})}
            placeholder="Enter design name (max 50 characters)"
            maxLength={50}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => setFormData({...formData, description: text})}
            placeholder="Describe your design (max 50 characters)"
            maxLength={50}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Price */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price *</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.priceInput}
              value={formData.price}
              onChangeText={(text) => setFormData({...formData, price: text})}
              placeholder="0.00"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Design Image */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Image *</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
            {imageFile ? (
              <Image source={{ uri: imageFile.uri }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialIcons name="add-photo-alternate" size={48} color="#8B4513" />
                <Text style={styles.uploadText}>Upload Design Image</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Origin File */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Origin File (Optional)</Text>
          <Text style={styles.sectionSubtitle}>Only AI (.ai) and PSD (.psd) files are allowed</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={pickOriginFile}>
            {originFile ? (
              <View style={styles.fileContainer}>
                <MaterialIcons name="description" size={32} color="#8B4513" />
                <Text style={styles.fileName}>{originFile.name}</Text>
                <Text style={styles.fileSize}>{originFile.size ? `${(originFile.size / 1024 / 1024).toFixed(2)} MB` : ''}</Text>
              </View>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialIcons name="upload-file" size={48} color="#8B4513" />
                <Text style={styles.uploadText}>Upload AI or PSD File</Text>
                <Text style={styles.uploadSubtext}>Max size: 50MB</Text>
              </View>
            )}
          </TouchableOpacity>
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
            />
            <TouchableOpacity 
              style={styles.addTagButton}
              onPress={addTag}
              disabled={!newTag.trim() || formData.tagNames.length >= 5}
            >
              <MaterialIcons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsContainer}>
            {formData.tagNames.map(renderTag)}
          </View>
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
            />
            <TouchableOpacity 
              style={styles.addTagButton}
              onPress={addFieldTitle}
              disabled={!newFieldTitle.trim() || formData.fieldTitles.length >= 3}
            >
              <MaterialIcons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsContainer}>
            {formData.fieldTitles.map(renderFieldTitle)}
          </View>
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
    backgroundColor: '#8B4513',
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
    backgroundColor: '#8B4513',
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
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
  bottomPadding: {
    height: 20,
  },
});

export default AddDesignScreen; 