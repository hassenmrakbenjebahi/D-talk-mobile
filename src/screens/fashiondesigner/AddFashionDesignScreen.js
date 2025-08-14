import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Modal,
  Image,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import FashionDesignerSideMenu from '../../components/FashionDesignerSideMenu';
import { COLORS } from '../../constants';

const AddFashionDesignScreen = ({ navigation }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [activeScreen] = useState('add-design');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    category: '',
    collection: '',
    title: '',
    description: '',
    unitPrice: '',
    composition: '',
    fabric: '',
    neckline: '',
    fitType: '',
    length: '',
    maxWashTemp: '',
    colorCode: '',
    colorName: '',
  });

  const categories = ['Men', 'Women', 'Uni-Sex', 'Kids'];

  // Care & Wash state
  const [careWash, setCareWash] = useState({
    machineWash: '',
    handWash: '',
    useBleach: '',
    useIron: '',
    dryClean: '',
  });

  // Images state
  const [images, setImages] = useState({
    frontView: null,
    backView: null,
    leftView: null,
    rightView: null,
    closeUp1: null,
    closeUp2: null,
  });

  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateCareWash = (field, value) => {
    setCareWash(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (imageType) => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to select images.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages(prev => ({
          ...prev,
          [imageType]: { uri: result.assets[0].uri }
        }));
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const handleFileUpload = async (fileType) => {
    try {
      let result;
      
      if (fileType === '3d') {
        result = await DocumentPicker.getDocumentAsync({
          type: ['application/octet-stream', 'model/*', '*/*'],
          copyToCacheDirectory: true,
        });
      } else if (fileType === 'pdf') {
        result = await DocumentPicker.getDocumentAsync({
          type: 'application/pdf',
          copyToCacheDirectory: true,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const fileName = result.assets[0].name;
        const fileUri = result.assets[0].uri;
        
        // Store file info
        if (fileType === '3d') {
          setFormData(prev => ({ ...prev, threeDFile: { name: fileName, uri: fileUri } }));
        } else if (fileType === 'pdf') {
          setFormData(prev => ({ ...prev, pdfFile: { name: fileName, uri: fileUri } }));
        }
        
        Alert.alert('Success', `${fileType.toUpperCase()} file selected: ${fileName}`);
      }
    } catch (error) {
      console.error('Error picking file:', error);
      Alert.alert('Error', 'Failed to select file. Please try again.');
    }
  };

  const handleSubmit = () => {
    // TODO: Submit form data
    console.log('Submitting form:', { formData, careWash, images });
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const renderRadioButton = (label, value, options, onChange) => (
    <View style={styles.radioGroup}>
      <Text style={styles.radioLabel}>{label}</Text>
      <View style={styles.radioOptions}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={styles.radioOption}
            onPress={() => onChange(option)}
          >
            <View style={[
              styles.radioButton,
              value === option && styles.radioButtonSelected
            ]}>
              {value === option && <View style={styles.radioButtonInner} />}
            </View>
            <Text style={styles.radioText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderImageUpload = (label, imageType, placeholder) => (
    <View style={styles.imageUploadContainer}>
      <Text style={styles.imageUploadLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.imageUploadButton}
        onPress={() => handleImageUpload(imageType)}
      >
        {images[imageType] ? (
          <Image source={images[imageType]} style={styles.uploadedImage} />
        ) : (
          <View style={styles.uploadPlaceholder}>
            <MaterialIcons name="add-photo-alternate" size={32} color="#ccc" />
            <Text style={styles.uploadPlaceholderText}>{placeholder}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderFileUpload = (fileType, icon, text) => (
    <TouchableOpacity
      style={styles.fileUploadButton}
      onPress={() => handleFileUpload(fileType)}
    >
      <MaterialIcons name={icon} size={24} color="#fff" />
      <Text style={styles.fileUploadText} numberOfLines={1}>
        {fileType === '3d' && formData.threeDFile ? formData.threeDFile.name : text}
        {fileType === 'pdf' && formData.pdfFile ? formData.pdfFile.name : text}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={toggleMenu} style={styles.menuButton}>
          <MaterialIcons name="menu" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Design Info</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Instructions Section */}
        <View style={styles.instructionsSection}>
          <Text style={styles.instructionText}>
            Upload high-quality images and complete all input fields with detailed design descriptions for quick D-Talk admin approval.
          </Text>
          <Text style={styles.instructionText}>
            For designs with technical specifications, attach a PDF outlining sketches, sizes, cuts, and production details.
          </Text>
          <TouchableOpacity 
            style={styles.learnMoreButton}
            onPress={() => navigation.navigate('FashionDesignGuidelines')}
          >
            <MaterialIcons name="arrow-forward" size={16} color={COLORS.PRIMARY} />
            <Text style={styles.learnMoreText}>Learn more about our guidelines for submitting Fashion designs.</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <View style={styles.formRow}>
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
              >
                <Text style={[
                  styles.dropdownText,
                  !formData.category && styles.placeholderText
                ]}>
                  {formData.category || 'Select Category'}
                </Text>
                <MaterialIcons 
                  name={showCategoryDropdown ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                  size={20} 
                  color="#666" 
                />
              </TouchableOpacity>
              
              {showCategoryDropdown && (
                <View style={styles.dropdownOptions}>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={styles.dropdownOption}
                      onPress={() => {
                        updateFormData('category', category);
                        setShowCategoryDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownOptionText}>{category}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.collection}
                onChangeText={(text) => updateFormData('collection', text)}
                placeholder="Enter collection name"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => updateFormData('title', text)}
                placeholder="Enter design title"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.description}
                onChangeText={(text) => updateFormData('description', text)}
                placeholder="Enter design description"
                multiline
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.unitPrice}
                onChangeText={(text) => updateFormData('unitPrice', text)}
                placeholder="Enter price"
                keyboardType="numeric"
              />
              <Text style={styles.currencyText}>TND</Text>
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <Text style={styles.commissionNote}>
            Note: We will deduct a commission of [X]% from every fashion design you sell on the platform.
          </Text>
        </View>

        {/* Composition Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Composition</Text>
          
          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.composition}
                onChangeText={(text) => updateFormData('composition', text)}
                placeholder="Enter composition"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.fabric}
                onChangeText={(text) => updateFormData('fabric', text)}
                placeholder="Enter fabric type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.neckline}
                onChangeText={(text) => updateFormData('neckline', text)}
                placeholder="Enter neckline type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>
        </View>

        {/* Fit & Length Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fit & Length</Text>
          
          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.fitType}
                onChangeText={(text) => updateFormData('fitType', text)}
                placeholder="Enter fit type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.length}
                onChangeText={(text) => updateFormData('length', text)}
                placeholder="Enter length"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>
        </View>

        {/* Care & Wash Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Care & Wash</Text>
          
          {renderRadioButton('Machine wash?', careWash.machineWash, ['Yes', 'No'], 
            (value) => updateCareWash('machineWash', value))}
          
          {renderRadioButton('Hand Wash?', careWash.handWash, ['Yes', 'No'], 
            (value) => updateCareWash('handWash', value))}
          
          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.maxWashTemp}
                onChangeText={(text) => updateFormData('maxWashTemp', text)}
                placeholder="Enter temperature"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>
          
          {renderRadioButton('Use Bleach?', careWash.useBleach, ['Yes', 'No'], 
            (value) => updateCareWash('useBleach', value))}
          
          {renderRadioButton('Use Iron?', careWash.useIron, ['Yes', 'No'], 
            (value) => updateCareWash('useIron', value))}
          
          {renderRadioButton('Dry Clean?', careWash.dryClean, ['Yes', 'No'], 
            (value) => updateCareWash('dryClean', value))}
        </View>

        {/* Add Design Images Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add design images</Text>
          <Text style={styles.instructionText}>
            Upload max 6 high-quality images of the clothing design. Show the product from different angles to provide customers with a better view.
          </Text>
          
          <View style={styles.imagesGrid}>
            <View style={styles.imagesRow}>
              {renderImageUpload('Front View', 'frontView', 'Front')}
              {renderImageUpload('Back View', 'backView', 'Back')}
            </View>
            <View style={styles.imagesRow}>
              {renderImageUpload('Left View', 'leftView', 'Left')}
              {renderImageUpload('Right View', 'rightView', 'Right')}
            </View>
            <View style={styles.imagesRow}>
              {renderImageUpload('Close Up 1', 'closeUp1', 'Close Up')}
              {renderImageUpload('Close Up 2', 'closeUp2', 'Close Up')}
            </View>
          </View>
        </View>

        {/* Color Code Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add color code for this design</Text>
          
          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.colorCode}
                onChangeText={(text) => updateFormData('colorCode', text)}
                placeholder="#FFFFFF"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.colorName}
                onChangeText={(text) => updateFormData('colorName', text)}
                placeholder="Enter color name"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
          </View>
        </View>

        {/* 3D Design Image Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add 3D design image</Text>
          <Text style={styles.instructionText}>
            Upload the original source file 3D model (in .extension format) for 360-degree rotation.
          </Text>
          
          {renderFileUpload('3d', 'view-in-ar', 'Add 3D file')}
        </View>

        {/* PDF Specifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PDF containing your complete fashion design specifications:</Text>
          <Text style={styles.instructionText}>
            This file should provide the production team with all the necessary details such as measurement, sketches, fabric cuts
          </Text>
          
          {renderFileUpload('pdf', 'picture-as-pdf', 'PDF file')}
        </View>

        {/* Add More Colors Button */}
        <View style={styles.addMoreColorsContainer}>
          <TouchableOpacity style={styles.addMoreColorsButton}>
            <Text style={styles.addMoreColorsText}>+ Add More Colors</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>CANCEL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>SUBMIT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Side Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleMenu}
      >
        <FashionDesignerSideMenu
          navigation={navigation}
          activeScreen={activeScreen}
          onClose={toggleMenu}
        />
      </Modal>
    </SafeAreaView>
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
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  menuButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    width: 34,
  },
  scrollView: {
    flex: 1,
  },
  instructionsSection: {
    backgroundColor: '#f5f5dc',
    padding: 20,
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  learnMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  learnMoreText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    marginLeft: 4,
    textDecorationLine: 'underline',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 50,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    minHeight: 30,
  },
  currencyText: {
    fontSize: 16,
    color: '#666',
    marginRight: 8,
  },
  dropdownContainer: {
    flex: 1,
    position: 'relative',
    zIndex: 1000,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 50,
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  dropdownOptions: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    zIndex: 1001,
    marginTop: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    maxHeight: 200,
  },
  dropdownOption: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownOptionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  commissionNote: {
    fontSize: 12,
    color: '#d32f2f',
    fontStyle: 'italic',
    marginTop: 8,
  },
  radioGroup: {
    marginBottom: 16,
  },
  radioLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 8,
  },
  radioOptions: {
    flexDirection: 'row',
    gap: 20,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: COLORS.PRIMARY,
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.PRIMARY,
  },
  radioText: {
    fontSize: 14,
    color: '#333',
  },
  imagesGrid: {
    marginTop: 16,
  },
  imagesRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  imageUploadContainer: {
    flex: 1,
  },
  imageUploadLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  imageUploadButton: {
    height: 120,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadPlaceholderText: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 4,
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  fileUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
    maxWidth: '80%',
  },
  fileUploadText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  addMoreColorsContainer: {
    alignItems: 'flex-end',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  addMoreColorsButton: {
    backgroundColor: '#000',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addMoreColorsText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 16,
    marginHorizontal: 20,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#000',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddFashionDesignScreen;
