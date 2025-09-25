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
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import FashionDesignerSideMenu from '../../components/FashionDesignerSideMenu';
import SuccessAlert from '../../components/SuccessAlert';
import ErrorAlert from '../../components/ErrorAlert';
import { COLORS } from '../../constants';
import { folderStyleService } from '../../services';

const AddFashionDesignScreen = ({ navigation }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [activeScreen] = useState('add-design');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  // Alert states
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isFormSubmission, setIsFormSubmission] = useState(false);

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
  });

  // Variations state - array of color variations
  const [variations, setVariations] = useState([
    {
      id: 1,
      colorCode: '',
      colorName: '',
      frontView: null,
      backView: null,
      leftView: null,
      rightView: null,
      closeUp1: null,
      closeUp2: null,
      threeDFile: null,
      pdfFile: null,
    }
  ]);

  const categories = ['Men', 'Women', 'Uni-Sex', 'Kids'];
  
  // Map display names to backend enum values
  const getCategoryEnumValue = (displayName) => {
    const mapping = {
      'Men': 'MEN',
      'Women': 'WOMEN', 
      'Uni-Sex': 'UNI_SEX',
      'Kids': 'KID'
    };
    return mapping[displayName] || displayName;
  };

  // Care & Wash state
  const [careWash, setCareWash] = useState({
    machineWash: '',
    handWash: '',
    useBleach: '',
    useIron: '',
    dryClean: '',
  });


  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  // Variation management functions
  const addNewVariation = () => {
    const newVariation = {
      id: Date.now(), // Use timestamp as unique ID
      colorCode: '',
      colorName: '',
      frontView: null,
      backView: null,
      leftView: null,
      rightView: null,
      closeUp1: null,
      closeUp2: null,
      threeDFile: null,
      pdfFile: null,
    };
    setVariations(prev => [...prev, newVariation]);
  };

  const removeVariation = (variationId) => {
    if (variations.length > 1) {
      setVariations(prev => prev.filter(v => v.id !== variationId));
    }
  };

  const updateVariation = (variationId, field, value) => {
    setVariations(prev => 
      prev.map(variation => 
        variation.id === variationId 
          ? { ...variation, [field]: value }
          : variation
      )
    );
  };

  // Validation function for variation fields
  const validateVariationField = (field, value) => {
    switch (field) {
      case 'colorCode':
        if (!value || value.trim() === '') return 'Color code is required';
        const hexColorRegex = /^#([0-9A-Fa-f]{3}){1,2}$/;
        if (!hexColorRegex.test(value)) return 'Please enter a valid hex color code (e.g., #ABC or #A1B2C3)';
        return '';
      case 'colorName':
        if (!value || value.trim() === '') return 'Color name is required';
        if (value.trim().length < 2) return 'Color name must be at least 2 characters';
        return '';
      default:
        return '';
    }
  };

  // Input validation functions
  const validateField = (name, value) => {
    switch (name) {
      case 'category':
        if (!value || value.trim() === '') return 'Category is required';
        return '';
      case 'collection':
        if (!value || value.trim() === '') return 'Collection is required';
        if (value.trim().length < 2) return 'Collection must be at least 2 characters';
        if (value.trim().length > 50) return 'Collection must be less than 50 characters';
        return '';
      case 'title':
        if (!value || value.trim() === '') return 'Title is required';
        if (value.trim().length < 3) return 'Title must be at least 3 characters';
        if (value.trim().length > 100) return 'Title must be less than 100 characters';
        return '';
      case 'description':
        if (value && value.trim().length > 255) return 'Description must be less than 255 characters';
        return '';
      case 'unitPrice':
        if (!value || value.trim() === '') return 'Price is required';
        const price = parseFloat(value);
        if (isNaN(price) || price <= 0) return 'Please enter a valid price greater than 0';
        if (price > 999999) return 'Price must be less than 1,000,000 TND';
        return '';
      case 'composition':
        if (!value || value.trim() === '') return 'Composition is required';
        if (value.trim().length < 2) return 'Composition must be at least 2 characters';
        return '';
      case 'fabric':
        if (!value || value.trim() === '') return 'Fabric is required';
        if (value.trim().length < 2) return 'Fabric must be at least 2 characters';
        return '';
      case 'neckline':
        if (!value || value.trim() === '') return 'Neckline is required';
        if (value.trim().length < 2) return 'Neckline must be at least 2 characters';
        return '';
      case 'fitType':
        if (!value || value.trim() === '') return 'Fit type is required';
        if (value.trim().length < 2) return 'Fit type must be at least 2 characters';
        return '';
      case 'length':
        if (!value || value.trim() === '') return 'Length is required';
        if (value.trim().length < 2) return 'Length must be at least 2 characters';
        return '';
      case 'maxWashTemp':
        if (!value || value.trim() === '') return 'Temperature is required';
        const temp = parseInt(value);
        if (isNaN(temp) || temp < 0 || temp > 100) return 'Please enter a valid temperature (0-100°C)';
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

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateCareWash = (field, value) => {
    setCareWash(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (imageType, variationId) => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setAlertMessage('Please grant camera roll permissions to select images.');
        setShowErrorAlert(true);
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
        updateVariation(variationId, imageType, { uri: result.assets[0].uri });
        
        // Clear image error if exists
        if (errors[`${variationId}_${imageType}Image`]) {
          setErrors(prev => ({ ...prev, [`${variationId}_${imageType}Image`]: '' }));
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      setAlertMessage('Failed to select image. Please try again.');
      setShowErrorAlert(true);
    }
  };

  const handleFileUpload = async (fileType, variationId) => {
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
        
        // Store file info in the specific variation
        updateVariation(variationId, fileType === '3d' ? 'threeDFile' : 'pdfFile', { name: fileName, uri: fileUri });
        
        // Clear file error if exists
        const errorKey = `${variationId}_${fileType === '3d' ? 'threeDFile' : 'pdfFile'}`;
        if (errors[errorKey]) {
          setErrors(prev => ({ ...prev, [errorKey]: '' }));
        }
        
        setAlertMessage(`${fileType.toUpperCase()} file selected: ${fileName}`);
        setIsFormSubmission(false); // This is not a form submission
        setShowSuccessAlert(true);
      }
    } catch (error) {
      console.error('Error picking file:', error);
      setAlertMessage('Failed to select file. Please try again.');
      setShowErrorAlert(true);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate all form fields
    const fieldsToValidate = [
      'category', 'collection', 'title', 'description', 'unitPrice', 
      'composition', 'fabric', 'neckline', 'fitType', 'length', 
      'maxWashTemp'
    ];
    
    fieldsToValidate.forEach(field => {
      newErrors[field] = validateField(field, formData[field]);
    });
    
    // Validate files in each variation
    variations.forEach((variation) => {
      if (!variation.threeDFile) {
        newErrors[`${variation.id}_threeDFile`] = '3D file is required';
      }
      if (!variation.pdfFile) {
        newErrors[`${variation.id}_pdfFile`] = 'PDF file is required';
      }
    });
    
    // Validate each variation
    variations.forEach((variation, index) => {
      // Validate color fields
      newErrors[`${variation.id}_colorCode`] = validateVariationField('colorCode', variation.colorCode);
      newErrors[`${variation.id}_colorName`] = validateVariationField('colorName', variation.colorName);
      
      // Validate required images
      if (!variation.frontView) {
        newErrors[`${variation.id}_frontViewImage`] = 'Front view image is required';
      }
      if (!variation.backView) {
        newErrors[`${variation.id}_backViewImage`] = 'Back view image is required';
      }
      if (!variation.leftView) {
        newErrors[`${variation.id}_leftViewImage`] = 'Left view image is required';
      }
      if (!variation.rightView) {
        newErrors[`${variation.id}_rightViewImage`] = 'Right view image is required';
      }
    });
    
    setErrors(newErrors);
    
    // Mark all fields as touched
    const allTouched = {};
    fieldsToValidate.forEach(field => {
      allTouched[field] = true;
    });
    
    // Mark variation files as touched
    variations.forEach(variation => {
      allTouched[`${variation.id}_threeDFile`] = true;
      allTouched[`${variation.id}_pdfFile`] = true;
    });
    
    // Mark variation fields as touched
    variations.forEach(variation => {
      allTouched[`${variation.id}_colorCode`] = true;
      allTouched[`${variation.id}_colorName`] = true;
      allTouched[`${variation.id}_frontViewImage`] = true;
      allTouched[`${variation.id}_backViewImage`] = true;
      allTouched[`${variation.id}_leftViewImage`] = true;
      allTouched[`${variation.id}_rightViewImage`] = true;
      allTouched[`${variation.id}_threeDFile`] = true;
      allTouched[`${variation.id}_pdfFile`] = true;
    });
    
    setTouched(allTouched);
    
    // Check if there are any errors
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Prepare the data structure for the API
      const submissionData = {
        ...formData,
        careWash,
        variations: variations.map(variation => ({
          frontView: variation.frontView,
          backView: variation.backView,
          leftView: variation.leftView,
          rightView: variation.rightView,
          closeUp1: variation.closeUp1,
          closeUp2: variation.closeUp2,
          colorCode: variation.colorCode,
          colorName: variation.colorName,
          file3D: variation.threeDFile,
          pdfFile: variation.pdfFile,
        }))
      };
      
      console.log('Submitting folder style:', submissionData);
      
      const response = await folderStyleService.createFolderStyle(submissionData);
      
      setAlertMessage('Your fashion design has been submitted successfully and is pending admin approval.');
      setIsFormSubmission(true); // This is a form submission
      setShowSuccessAlert(true);
      
    } catch (error) {
      console.error('Error submitting folder style:', error);
      
      let errorMessage = 'Failed to submit design. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setAlertMessage(errorMessage);
      setShowErrorAlert(true);
    } finally {
      setIsLoading(false);
    }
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

  const renderImageUpload = (label, imageType, placeholder, variationId) => {
    // Get placeholder image based on image type
    const getPlaceholderImage = () => {
      switch (imageType) {
        case 'frontView':
          return require('../../../assets/images/styles/variation/front.jpg');
        case 'backView':
          return require('../../../assets/images/styles/variation/back.jpg');
        case 'leftView':
          return require('../../../assets/images/styles/variation/left.jpg');
        case 'rightView':
          return require('../../../assets/images/styles/variation/right.jpg');
        case 'closeUp1':
          return require('../../../assets/images/styles/variation/closeup1.jpg');
        case 'closeUp2':
          return require('../../../assets/images/styles/variation/closeup2.jpg');
        default:
          return null;
      }
    };

    const placeholderImage = getPlaceholderImage();
    const hasUploadedImage = variations.find(v => v.id === variationId)?.[imageType];

    return (
      <View style={styles.imageUploadContainer}>
        <Text style={styles.imageUploadLabel}>{label}</Text>
        <TouchableOpacity
          style={[
            styles.imageUploadButton,
            touched[`${variationId}_${imageType}Image`] && errors[`${variationId}_${imageType}Image`] && styles.inputError
          ]}
          onPress={() => handleImageUpload(imageType, variationId)}
        >
          {hasUploadedImage ? (
            <Image source={hasUploadedImage} style={styles.uploadedImage} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              {placeholderImage ? (
                <Image source={placeholderImage} style={styles.placeholderImage} />
              ) : (
                <MaterialIcons name="add-photo-alternate" size={32} color="#ccc" />
              )}
              <Text style={styles.uploadPlaceholderText}>{placeholder}</Text>
            </View>
          )}
        </TouchableOpacity>
        {touched[`${variationId}_${imageType}Image`] && errors[`${variationId}_${imageType}Image`] && (
          <Text style={styles.errorText}>{errors[`${variationId}_${imageType}Image`]}</Text>
        )}
      </View>
    );
  };

  const renderFileUpload = (fileType, icon, text, variationId) => {
    const fieldName = fileType === '3d' ? 'threeDFile' : 'pdfFile';
    const errorKey = `${variationId}_${fieldName}`;
    const variation = variations.find(v => v.id === variationId);
    const fileName = variation?.[fieldName]?.name;
    
    return (
      <View>
        <TouchableOpacity
          style={[
            styles.fileUploadButton,
            touched[errorKey] && errors[errorKey] && styles.inputError
          ]}
          onPress={() => handleFileUpload(fileType, variationId)}
        >
          <MaterialIcons name={icon} size={24} color="#fff" />
          <Text style={styles.fileUploadText} numberOfLines={1}>
            {fileName || text}
          </Text>
        </TouchableOpacity>
        {touched[errorKey] && errors[errorKey] && (
          <Text style={styles.errorText}>{errors[errorKey]}</Text>
        )}
      </View>
    );
  };

  const renderVariation = (variation, index) => (
    <View key={variation.id} style={styles.variationContainer}>
      <View style={styles.variationHeader}>
        <Text style={styles.variationTitle}>Color Variation {index + 1}</Text>
        {variations.length > 1 && (
          <TouchableOpacity
            style={styles.removeVariationButton}
            onPress={() => removeVariation(variation.id)}
          >
            <MaterialIcons name="close" size={20} color="#ff4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* Color Code Section */}
      <View style={styles.formRow}>
        <View style={[
          styles.inputContainer,
          touched[`${variation.id}_colorCode`] && errors[`${variation.id}_colorCode`] && styles.inputError
        ]}>
          <TextInput
            style={styles.input}
            value={variation.colorCode}
            onChangeText={(text) => updateVariation(variation.id, 'colorCode', text)}
            onBlur={() => {
              setTouched(prev => ({ ...prev, [`${variation.id}_colorCode`]: true }));
              const error = validateVariationField('colorCode', variation.colorCode);
              setErrors(prev => ({ ...prev, [`${variation.id}_colorCode`]: error }));
            }}
            placeholder="#FFFFFF"
            autoCapitalize="none"
          />
          {variation.colorCode && /^#([0-9A-Fa-f]{3}){1,2}$/.test(variation.colorCode) && (
            <View style={[styles.colorPreview, { backgroundColor: variation.colorCode }]} />
          )}
          <MaterialIcons name="edit" size={20} color="#666" />
        </View>
        {touched[`${variation.id}_colorCode`] && errors[`${variation.id}_colorCode`] && (
          <Text style={styles.errorText}>{errors[`${variation.id}_colorCode`]}</Text>
        )}
      </View>

      <View style={styles.formRow}>
        <View style={[
          styles.inputContainer,
          touched[`${variation.id}_colorName`] && errors[`${variation.id}_colorName`] && styles.inputError
        ]}>
          <TextInput
            style={styles.input}
            value={variation.colorName}
            onChangeText={(text) => updateVariation(variation.id, 'colorName', text)}
            onBlur={() => {
              setTouched(prev => ({ ...prev, [`${variation.id}_colorName`]: true }));
              const error = validateVariationField('colorName', variation.colorName);
              setErrors(prev => ({ ...prev, [`${variation.id}_colorName`]: error }));
            }}
            placeholder="Enter color name"
          />
          <MaterialIcons name="edit" size={20} color="#666" />
        </View>
        {touched[`${variation.id}_colorName`] && errors[`${variation.id}_colorName`] && (
          <Text style={styles.errorText}>{errors[`${variation.id}_colorName`]}</Text>
        )}
      </View>

      {/* Images Section */}
      <Text style={styles.sectionTitle}>Add design images</Text>
      <Text style={styles.instructionText}>
        Upload max 6 high-quality images of the clothing design. Show the product from different angles to provide customers with a better view.
      </Text>
      
      <View style={styles.imagesGrid}>
        <View style={styles.imagesRow}>
          {renderImageUpload('Front View', 'frontView', 'Front', variation.id)}
          {renderImageUpload('Back View', 'backView', 'Back', variation.id)}
        </View>
        <View style={styles.imagesRow}>
          {renderImageUpload('Left View', 'leftView', 'Left', variation.id)}
          {renderImageUpload('Right View', 'rightView', 'Right', variation.id)}
        </View>
        <View style={styles.imagesRow}>
          {renderImageUpload('Close Up 1', 'closeUp1', 'Close Up', variation.id)}
          {renderImageUpload('Close Up 2', 'closeUp2', 'Close Up', variation.id)}
        </View>
      </View>

      {/* 3D Design Image Section */}
      <Text style={styles.sectionTitle}>Add 3D design image</Text>
      <Text style={styles.instructionText}>
        Upload the original source file 3D model (in .extension format) for 360-degree rotation.
      </Text>
      
      {renderFileUpload('3d', 'view-in-ar', 'Add 3D file', variation.id)}

      {/* PDF Specifications Section */}
      <Text style={styles.sectionTitle}>PDF containing your complete fashion design specifications:</Text>
      <Text style={styles.instructionText}>
        This file should provide the production team with all the necessary details such as measurement, sketches, fabric cuts
      </Text>
      
      {renderFileUpload('pdf', 'picture-as-pdf', 'PDF file', variation.id)}

    </View>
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
            <View style={[
              styles.inputContainer,
              touched.collection && errors.collection && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.collection}
                onChangeText={(text) => handleInputChange('collection', text)}
                onBlur={() => handleInputBlur('collection')}
                placeholder="Enter collection name"
                maxLength={50}
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.collection && errors.collection && (
              <Text style={styles.errorText}>{errors.collection}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.title && errors.title && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => handleInputChange('title', text)}
                onBlur={() => handleInputBlur('title')}
                placeholder="Enter design title"
                maxLength={100}
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            <Text style={styles.characterCount}>
              {formData.title.length}/100
            </Text>
            {touched.title && errors.title && (
              <Text style={styles.errorText}>{errors.title}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.description && errors.description && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.description}
                onChangeText={(text) => handleInputChange('description', text)}
                onBlur={() => handleInputBlur('description')}
                placeholder="Enter design description"
                multiline
                maxLength={255}
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            <Text style={styles.characterCount}>
              {formData.description.length}/255
            </Text>
            {touched.description && errors.description && (
              <Text style={styles.errorText}>{errors.description}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.unitPrice && errors.unitPrice && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.unitPrice}
                onChangeText={(text) => handleInputChange('unitPrice', formatPrice(text))}
                onBlur={() => handleInputBlur('unitPrice')}
                placeholder="Enter price"
                keyboardType="numeric"
              />
              <Text style={styles.currencyText}>TND</Text>
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.unitPrice && errors.unitPrice && (
              <Text style={styles.errorText}>{errors.unitPrice}</Text>
            )}
          </View>

          <Text style={styles.commissionNote}>
            Note: We will deduct a commission of [X]% from every fashion design you sell on the platform.
          </Text>
        </View>

        {/* Composition Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Composition</Text>
          
          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.composition && errors.composition && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.composition}
                onChangeText={(text) => handleInputChange('composition', text)}
                onBlur={() => handleInputBlur('composition')}
                placeholder="Enter composition"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.composition && errors.composition && (
              <Text style={styles.errorText}>{errors.composition}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.fabric && errors.fabric && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.fabric}
                onChangeText={(text) => handleInputChange('fabric', text)}
                onBlur={() => handleInputBlur('fabric')}
                placeholder="Enter fabric type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.fabric && errors.fabric && (
              <Text style={styles.errorText}>{errors.fabric}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.neckline && errors.neckline && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.neckline}
                onChangeText={(text) => handleInputChange('neckline', text)}
                onBlur={() => handleInputBlur('neckline')}
                placeholder="Enter neckline type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.neckline && errors.neckline && (
              <Text style={styles.errorText}>{errors.neckline}</Text>
            )}
          </View>
        </View>

        {/* Fit & Length Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fit & Length</Text>
          
          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.fitType && errors.fitType && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.fitType}
                onChangeText={(text) => handleInputChange('fitType', text)}
                onBlur={() => handleInputBlur('fitType')}
                placeholder="Enter fit type"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.fitType && errors.fitType && (
              <Text style={styles.errorText}>{errors.fitType}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[
              styles.inputContainer,
              touched.length && errors.length && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.length}
                onChangeText={(text) => handleInputChange('length', text)}
                onBlur={() => handleInputBlur('length')}
                placeholder="Enter length"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.length && errors.length && (
              <Text style={styles.errorText}>{errors.length}</Text>
            )}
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
            <View style={[
              styles.inputContainer,
              touched.maxWashTemp && errors.maxWashTemp && styles.inputError
            ]}>
              <TextInput
                style={styles.input}
                value={formData.maxWashTemp}
                onChangeText={(text) => handleInputChange('maxWashTemp', text)}
                onBlur={() => handleInputBlur('maxWashTemp')}
                placeholder="Enter temperature"
                keyboardType="numeric"
              />
              <MaterialIcons name="edit" size={20} color="#666" />
            </View>
            {touched.maxWashTemp && errors.maxWashTemp && (
              <Text style={styles.errorText}>{errors.maxWashTemp}</Text>
            )}
          </View>
          
          {renderRadioButton('Use Bleach?', careWash.useBleach, ['Yes', 'No'], 
            (value) => updateCareWash('useBleach', value))}
          
          {renderRadioButton('Use Iron?', careWash.useIron, ['Yes', 'No'], 
            (value) => updateCareWash('useIron', value))}
          
          {renderRadioButton('Dry Clean?', careWash.dryClean, ['Yes', 'No'], 
            (value) => updateCareWash('dryClean', value))}
        </View>

        {/* Color Variations Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color Variations</Text>
          <Text style={styles.instructionText}>
            Add different color variations of your design. Each variation requires its own set of images and color information.
          </Text>
          
          {variations.map((variation, index) => renderVariation(variation, index))}
        </View>


        {/* Add More Colors Button */}
        <View style={styles.addMoreColorsContainer}>
          <TouchableOpacity 
            style={styles.addMoreColorsButton}
            onPress={addNewVariation}
          >
            <Text style={styles.addMoreColorsText}>+ Add More Colors</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.cancelButton, isLoading && styles.disabledButton]} 
            onPress={handleCancel}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>CANCEL</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.submitButton, isLoading && styles.disabledButton]} 
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={[styles.submitButtonText, styles.loadingText]}>SUBMITTING...</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>SUBMIT</Text>
            )}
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

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={alertMessage}
        onClose={() => {
          setShowSuccessAlert(false);
          // Only navigate back if it's a form submission, not for file uploads
          if (isFormSubmission) {
            navigation.goBack();
          }
        }}
        autoClose={true}
        autoCloseDelay={3000}
      />

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={alertMessage}
        onClose={() => setShowErrorAlert(false)}
      />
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
    overflow: 'hidden', // Ensure images don't overflow the container
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '80%',
    borderRadius: 8,
    opacity: 0.3, // Make it semi-transparent to show it's a placeholder
  },
  uploadPlaceholderText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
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
    backgroundColor: COLORS.PRIMARY,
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
    borderColor: COLORS.PRIMARY,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.PRIMARY,
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: 8,
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 8,
  },
  inputError: {
    borderColor: '#ff4444',
    borderWidth: 2,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  variationContainer: {
    backgroundColor: '#f8f9fa',
    marginBottom: 20,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  variationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  variationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  removeVariationButton: {
    padding: 8,
    borderRadius: 4,
    backgroundColor: '#ffebee',
  },
});

export default AddFashionDesignScreen;
