import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { designService } from '../services/designService';
import { handleApiError } from '../utils';
import { SuccessAlert, ErrorAlert } from './index';

const EditDesignModal = ({ visible, onClose, design, onSuccess }) => {
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    tagNames: [],
    fieldTitles: [],
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [tagInput, setTagInput] = useState('');
  const [fieldInput, setFieldInput] = useState('');
  
  // Alert state
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // Initialize form data when design changes
  useEffect(() => {
    if (design && visible) {
      setFormData({
        name: design.name || '',
        description: design.description || '',
        price: design.price ? design.price.toString() : '',
        tagNames: design.tags ? design.tags.map(tag => tag.name || tag) : [],
        fieldTitles: design.fields ? design.fields.map(field => field.title || field) : [],
      });
      setErrors({});
    }
  }, [design, visible]);

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Name must be less than 50 characters';
    }

    if (formData.description && formData.description.length > 50) {
      newErrors.description = 'Description must be less than 50 characters';
    }

    if (formData.price && (isNaN(formData.price) || parseFloat(formData.price) < 0)) {
      newErrors.price = 'Price must be a valid positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      const submitData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: formData.price ? parseFloat(formData.price) : null,
        tagNames: formData.tagNames.filter(tag => tag.trim()),
        fieldTitles: formData.fieldTitles.filter(field => field.trim()),
      };

      console.log('🚀 Submitting design modification:', submitData);
      
      const updatedDesign = await designService.modifyDesign(design.idDesign, submitData);
      
      console.log('✅ Design modified successfully:', updatedDesign);
      
      setAlertMessage('Design updated successfully!');
      setShowSuccessAlert(true);
    } catch (error) {
      console.error('❌ Error modifying design:', error);
      const errorMessage = handleApiError(error);
      setAlertMessage(errorMessage);
      setShowErrorAlert(true);
    } finally {
      setLoading(false);
    }
  };

  // Add tag
  const addTag = () => {
    if (tagInput.trim() && !formData.tagNames.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tagNames: [...prev.tagNames, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  // Remove tag
  const removeTag = (index) => {
    setFormData(prev => ({
      ...prev,
      tagNames: prev.tagNames.filter((_, i) => i !== index),
    }));
  };

  // Add field
  const addField = () => {
    if (fieldInput.trim() && !formData.fieldTitles.includes(fieldInput.trim())) {
      setFormData(prev => ({
        ...prev,
        fieldTitles: [...prev.fieldTitles, fieldInput.trim()],
      }));
      setFieldInput('');
    }
  };

  // Remove field
  const removeField = (index) => {
    setFormData(prev => ({
      ...prev,
      fieldTitles: prev.fieldTitles.filter((_, i) => i !== index),
    }));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Design</Text>
          <TouchableOpacity 
            onPress={handleSubmit} 
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Name Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Name *</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter design name"
              maxLength={50}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Description Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea, errors.description && styles.inputError]}
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              placeholder="Enter design description"
              multiline
              numberOfLines={3}
              maxLength={50}
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
          </View>

          {/* Price Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Price</Text>
            <TextInput
              style={[styles.input, errors.price && styles.inputError]}
              value={formData.price}
              onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
              placeholder="Enter price"
              keyboardType="numeric"
            />
            {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
          </View>

          {/* Tags Section */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Tags</Text>
            <View style={styles.addItemContainer}>
              <TextInput
                style={[styles.input, styles.addItemInput]}
                value={tagInput}
                onChangeText={setTagInput}
                placeholder="Add a tag"
                onSubmitEditing={addTag}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addButton} onPress={addTag}>
                <MaterialIcons name="add" size={20} color="#D4BFAA" />
              </TouchableOpacity>
            </View>
            <View style={styles.tagsContainer}>
              {formData.tagNames.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => removeTag(index)}>
                    <MaterialIcons name="close" size={16} color="#666" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>

          {/* Fields Section */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Fields</Text>
            <View style={styles.addItemContainer}>
              <TextInput
                style={[styles.input, styles.addItemInput]}
                value={fieldInput}
                onChangeText={setFieldInput}
                placeholder="Add a field"
                onSubmitEditing={addField}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addButton} onPress={addField}>
                <MaterialIcons name="add" size={20} color="#D4BFAA" />
              </TouchableOpacity>
            </View>
            <View style={styles.tagsContainer}>
              {formData.fieldTitles.map((field, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{field}</Text>
                  <TouchableOpacity onPress={() => removeField(index)}>
                    <MaterialIcons name="close" size={16} color="#666" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={alertMessage}
        onClose={() => {
          setShowSuccessAlert(false);
          onSuccess?.(design);
          onClose();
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
    </Modal>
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
  cancelButton: {
    padding: 8,
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveButton: {
    backgroundColor: '#D4BFAA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  fieldContainer: {
    marginTop: 20,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  inputError: {
    borderColor: '#F44336',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#F44336',
    fontSize: 14,
    marginTop: 4,
  },
  addItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  addItemInput: {
    flex: 1,
    marginRight: 10,
    marginBottom: 0,
  },
  addButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#333',
  },
});

export default EditDesignModal;
