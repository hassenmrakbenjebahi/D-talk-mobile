import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { designerService } from '../../services';
import { handleApiError } from '../../utils';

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

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageFile(result.assets[0]);
    }
  };

  const pickOriginFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setOriginFile(result.assets[0]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick document');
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
      Alert.alert('Error', 'Design name is required');
      return false;
    }
    
    if (!imageFile) {
      Alert.alert('Error', 'Please upload a design image');
      return false;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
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

      // Call the API
      const response = await designerService.addDesign(designData);

      console.log('Design submission response:', response);

      Alert.alert(
        'Success', 
        'Design submitted successfully!',
        [{ text: 'OK', onPress: () => navigation.navigate('MyDesignsScreen') }]
      );

    } catch (error) {
      console.error('Design submission error:', error);
      
      const errorMessage = handleApiError(error);
      Alert.alert('Error', errorMessage);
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
          <Text style={styles.sectionTitle}>Origin File</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={pickOriginFile}>
            {originFile ? (
              <View style={styles.fileContainer}>
                <MaterialIcons name="description" size={32} color="#8B4513" />
                <Text style={styles.fileName}>{originFile.name}</Text>
              </View>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialIcons name="upload-file" size={48} color="#8B4513" />
                <Text style={styles.uploadText}>Upload Origin File</Text>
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
    marginBottom: 12,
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