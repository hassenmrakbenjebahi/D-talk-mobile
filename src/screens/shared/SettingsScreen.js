import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Image,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../constants';
import { userService, imageService } from '../../services';
import { useUser } from '../../context';
import { CustomDatePicker, SuccessAlert, ErrorAlert } from '../../components';

const SettingsScreen = ({ navigation, userType = 'designer' }) => {
  // State Management
  const [activeTab, setActiveTab] = useState('personal');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImage, setProfileImage] = useState(require('../../../assets/images/user.jpeg'));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  
  
  // Alert states
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  
  // Use User Context
  const { userRole, isFashionDesigner, updateUser } = useUser();
  
  // Configuration based on user type
  const config = {
    designer: {
      title: 'Setting',
      professionalLabel: 'Portfolio link',
      professionalPlaceholder: 'https://portfoliodesigner.com',
    },
    fashionDesigner: {
      title: 'Setting',
      professionalLabel: 'Portfolio link',
      professionalPlaceholder: 'https://portfoliofashiondesigner.com',
    }
  };

  const currentConfig = config[userType];
  
  // Alert helper functions
  const showSuccess = (title, message) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setShowSuccessAlert(true);
  };
  
  const showError = (title, message) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setShowErrorAlert(true);
  };
  
  const hideAlerts = () => {
    setShowSuccessAlert(false);
    setShowErrorAlert(false);
  };

  // Email validation function (matching backend @Email and @NotBlank)
  const validateEmail = (email) => {
    if (!email || email.trim() === '') {
      return 'Email is mandatory';
    }
    
    // Email regex pattern matching backend @Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return 'Email must be valid';
    }
    
    return '';
  };

  // Password validation functions
  const validateNewPassword = (password) => {
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters';
    }
    return '';
  };

  const validateConfirmPassword = (confirmPassword, newPassword) => {
    if (!confirmPassword) {
      return 'Please confirm your password';
    }
    if (confirmPassword !== newPassword) {
      return 'New password and confirmation do not match';
    }
    return '';
  };

  const validateAllPasswords = () => {
    const newPasswordError = validateNewPassword(authInfo.newPassword);
    const confirmPasswordError = validateConfirmPassword(authInfo.confirmPassword, authInfo.newPassword);
    
    setPasswordErrors({
      newPassword: newPasswordError,
      confirmPassword: confirmPasswordError,
    });
    
    return !newPasswordError && !confirmPasswordError;
  };

  const validateAllAuthFields = () => {
    const emailValidation = validateEmail(authInfo.email);
    setEmailError(emailValidation);
    
    // Only validate passwords if they are provided
    const hasPasswordFields = authInfo.newPassword || authInfo.confirmPassword;
    if (hasPasswordFields) {
      const passwordValidation = validateAllPasswords();
      return !emailValidation && passwordValidation;
    }
    
    return !emailValidation;
  };

  // Contact validation functions (matching backend DTO)
  const validateCountry = (country) => {
    if (!country || country.trim() === '') {
      return 'Country is mandatory';
    }
    return '';
  };

  const validateCountryCode = (countryCode) => {
    if (countryCode && countryCode.length > 4) {
      return 'Country code must be less than 4 characters';
    }
    return '';
  };

  const validateAddress = (address) => {
    if (!address || address.trim() === '') {
      return 'Address is mandatory';
    }
    return '';
  };

  const validatePhone = (phone) => {
    if (!phone || phone.trim() === '') {
      return 'Phone number is required';
    }
    // Phone regex matching backend pattern: ^\\+?[0-9. ()-]{7,25}$
    const phoneRegex = /^\+?[0-9. ()-]{7,25}$/;
    if (!phoneRegex.test(phone.trim())) {
      return 'Phone number must be valid';
    }
    return '';
  };

  const validateAllContactFields = () => {
    const countryError = validateCountry(contactInfo.country);
    const countryCodeError = validateCountryCode(contactInfo.countryCode);
    const addressError = validateAddress(contactInfo.state);
    const phoneError = validatePhone(contactInfo.phoneNumber);
    
    setContactErrors({
      country: countryError,
      countryCode: countryCodeError,
      address: addressError,
      phone: phoneError,
    });
    
    return !countryError && !countryCodeError && !addressError && !phoneError;
  };
  
  // Form States
  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
  });
  
  const [authInfo, setAuthInfo] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Email validation state
  const [emailError, setEmailError] = useState('');

  // Password validation states
  const [passwordErrors, setPasswordErrors] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  // Contact validation states
  const [contactErrors, setContactErrors] = useState({
    country: '',
    countryCode: '',
    address: '',
    phone: '',
  });
  
  const [contactInfo, setContactInfo] = useState({
    country: '',
    countryCode: '',
    state: '',
    phoneNumber: '',
  });
  
  const [professionalInfo, setProfessionalInfo] = useState({
    portfolioLink: '',
    socialMediaLink: '',
  });

  // Fetch user profile data on component mount
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const profile = await userService.getUserProfile();
      setUserProfile(profile);
      
      // Update form states with fetched data
      const formattedDate = profile.dateOfBirth ? formatDate(profile.dateOfBirth) : '';
      setPersonalInfo({
        firstName: profile.name || '',
        lastName: profile.lastName || '',
        dateOfBirth: formattedDate,
      });
      
      setAuthInfo(prev => ({
        ...prev,
        email: profile.email || '',
      }));
      
      // Debug logging to check email initialization
      console.log('🔍 Profile email loaded:', profile.email);
      console.log('🔍 AuthInfo email set to:', profile.email || '');
      
      setContactInfo({
        country: profile.country || '',
        countryCode: profile.countryCode || '',
        state: profile.adress || '',
        phoneNumber: profile.phoneNumber || '',
      });

      // Debug logging to check contact info initialization
      console.log('🔍 Profile contact info loaded:', {
        country: profile.country,
        countryCode: profile.countryCode,
        adress: profile.adress,
        phoneNumber: profile.phoneNumber,
      });
      console.log('🔍 ContactInfo set to:', {
        country: profile.country || '',
        countryCode: profile.countryCode || '',
        state: profile.adress || '',
        phoneNumber: profile.phoneNumber || '',
      });
      
      setProfessionalInfo({
        portfolioLink: profile.portfolioUrl || '',
        socialMediaLink: profile.instagramUrl || '',
      });

      // Update profile image if available
      if (profile.image) {
        try {
          // Use imageService to get the proper SAS URL for the image
          const imageUrl = await imageService.getImageUrl(profile.image);
          if (imageUrl) {
            setProfileImage({ uri: imageUrl });
          } else {
            // Fallback to default image if SAS URL generation fails
            setProfileImage(require('../../../assets/images/user.jpeg'));
          }
        } catch (error) {
          console.error('Error loading profile image:', error);
          // Fallback to default image if there's an error
          setProfileImage(require('../../../assets/images/user.jpeg'));
        }
      } else {
        // No profile image, use default
        setProfileImage(require('../../../assets/images/user.jpeg'));
      }
      
    } catch (error) {
      console.error('Error fetching user profile:', error);
      showError('Error', 'Failed to load profile data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
    } catch (error) {
      return dateString;
    }
  };

  const handleDateChange = (formattedDate) => {
    setPersonalInfo(prev => ({
      ...prev,
      dateOfBirth: formattedDate
    }));
  };

  const convertToISOFormat = (dateString) => {
    if (!dateString) return null;
    try {
      // Return the date in DD/MM/YYYY format as expected by the backend
      // (same format used in signup screens)
      return dateString;
    } catch (error) {
      console.error('Error converting date to ISO format:', error);
      return null;
    }
  };

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    // Debug logging to check if email is preserved during tab changes
    console.log('🔍 Tab changed to:', tab, 'Email value:', authInfo.email);
  }, [authInfo.email]);

  const handleSaveChanges = useCallback(async () => {
    try {
      setIsSaving(true);
      
      let response;
      
      switch (activeTab) {
        case 'personal':
          // Validate required fields for personal info
          if (!personalInfo.firstName.trim()) {
            showError('Validation Error', 'First name is required');
            setIsSaving(false);
            return;
          }
          if (!personalInfo.lastName.trim()) {
            showError('Validation Error', 'Last name is required');
            setIsSaving(false);
            return;
          }

          const personalData = {
            name: personalInfo.firstName.trim(),
            lastName: personalInfo.lastName.trim(),
            dateOfBirth: personalInfo.dateOfBirth ? convertToISOFormat(personalInfo.dateOfBirth) : null,
          };
          
          // Add image file if it was changed (not the default asset image)
          if (profileImage && profileImage.uri && !profileImage.uri.includes('assets')) {
            personalData.imageFile = profileImage;
          }
          
          response = await userService.updatePersonalInfo(personalData);
          break;
          
        case 'auth':
          // Validate only email field
          if (!validateAllAuthFields()) {
            showError('Validation Error', 'Please fix email validation errors before saving');
            setIsSaving(false);
            return;
          }

          const authData = {
            email: authInfo.email.trim(),
            currentPassword: authInfo.currentPassword.trim(),
            newPassword: authInfo.newPassword.trim(),
            confirmPassword: authInfo.confirmPassword.trim(),
          };
          
          // Debug logging to check data before sending
          console.log('🔍 Auth data being sent:', authData);
          console.log('🔍 Email value:', authData.email);
          console.log('🔍 Email type:', typeof authData.email);
          
          // Additional validation to ensure email is not null or empty
          if (!authData.email || authData.email === '') {
            showError('Validation Error', 'Email cannot be empty');
            setIsSaving(false);
            return;
          }

          // Ensure email is a valid string
          if (typeof authData.email !== 'string') {
            showError('Validation Error', 'Email must be a valid string');
            setIsSaving(false);
            return;
          }
          
          response = await userService.updateAuthInfo(authData);
          break;
          
        case 'contact':
          // Validate all contact fields
          if (!validateAllContactFields()) {
            showError('Validation Error', 'Please fix all validation errors before saving');
            setIsSaving(false);
            return;
          }

          const contactData = {
            country: contactInfo.country.trim(),
            countryCode: contactInfo.countryCode.trim(),
            adress: contactInfo.state.trim(),
            phone: contactInfo.phoneNumber.trim(),
          };

          // Debug logging to check data before sending
          console.log('🔍 Contact data being sent:', contactData);
          
          response = await userService.updateContactInfo(contactData);
          break;
          
        case 'professional':
          const professionalData = {
            portfolioUrl: professionalInfo.portfolioLink?.trim() || '',
            instagramUrl: professionalInfo.socialMediaLink?.trim() || '',
          };

          // Debug logging to check data before sending
          console.log('🔍 Professional data being sent:', professionalData);
          
          response = await userService.updateProfessionalInfo(professionalData);
          break;
          
        default:
          throw new Error('Invalid tab selected');
      }
      
      // Show success message
      showSuccess('Success', 'Your changes have been saved successfully!');
      
      // Refresh profile data to show updated information
      await fetchUserProfile();
      
    } catch (error) {
      console.error('Error saving profile:', error);
      
      // Extract more specific error message from API response
      let errorMessage = 'Failed to save changes. Please try again.';
      let errorTitle = 'Error';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.details) {
        errorMessage = error.response.data.details;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Handle specific backend validation errors
      if (errorMessage.includes('Email already in use')) {
        errorTitle = 'Email Error';
        errorMessage = 'This email is already in use by another account.';
      } else if (errorMessage.includes('Old password is incorrect')) {
        errorTitle = 'Password Error';
        errorMessage = 'Current password is incorrect.';
      } else if (errorMessage.includes('New password and confirmation do not match')) {
        errorTitle = 'Password Error';
        errorMessage = 'New password and confirmation do not match.';
      } else if (errorMessage.includes('Email is mandatory')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Email is required.';
      } else if (errorMessage.includes('Email must be valid')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Please enter a valid email address.';
      } else if (errorMessage.includes('country is mandatory')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Country is required.';
      } else if (errorMessage.includes('address is mandatory')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Address is required.';
      } else if (errorMessage.includes('Phone number must be valid')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Please enter a valid phone number.';
      } else if (errorMessage.includes('Country code must be less than 4 characters')) {
        errorTitle = 'Validation Error';
        errorMessage = 'Country code must be less than 4 characters.';
      } else if (errorMessage.includes('Invalid image file')) {
        errorTitle = 'Image Error';
        errorMessage = 'Invalid image file. Only JPG, JPEG or PNG formats are allowed.';
      }
      
      showError(errorTitle, errorMessage);
    } finally {
      setIsSaving(false);
    }
  }, [activeTab, personalInfo, authInfo, contactInfo, professionalInfo, profileImage]);

  const handleCancel = useCallback(() => {
    // For now, just go back without confirmation
    // You can implement a custom confirmation modal if needed
    navigation.goBack();
  }, [navigation]);

  const handleUploadPhoto = useCallback(async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        showError('Permission Required', 'Sorry, we need camera roll permissions to upload photos.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        
        // Debug logging for image picker
        console.log('🔍 Image picker result (upload):', {
          uri: asset.uri,
          mimeType: asset.mimeType,
          width: asset.width,
          height: asset.height,
          fileName: asset.fileName,
        });
        
        // Store the full asset object which includes uri, mimeType, etc.
        setProfileImage({
          uri: asset.uri,
          mimeType: asset.mimeType,
          width: asset.width,
          height: asset.height,
        });
        showSuccess('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      showError('Error', 'Failed to upload photo. Please try again.');
      console.error('Upload photo error:', error);
    }
  }, []);

  const handleTakePhoto = useCallback(async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        showError('Permission Required', 'Sorry, we need camera permissions to take photos.');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        
        // Debug logging for camera
        console.log('🔍 Image picker result (camera):', {
          uri: asset.uri,
          mimeType: asset.mimeType,
          width: asset.width,
          height: asset.height,
          fileName: asset.fileName,
        });
        
        // Store the full asset object which includes uri, mimeType, etc.
        setProfileImage({
          uri: asset.uri,
          mimeType: asset.mimeType,
          width: asset.width,
          height: asset.height,
        });
        showSuccess('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      showError('Error', 'Failed to take photo. Please try again.');
      console.error('Take photo error:', error);
    }
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{currentConfig.title}</Text>
      <View style={styles.placeholder} />
    </View>
  );

  const renderTabs = () => {
    
    return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabsContainer}
    >
      <TouchableOpacity
        style={[styles.tab, activeTab === 'personal' && styles.activeTab]}
        onPress={() => handleTabChange('personal')}
      >
        <MaterialIcons 
          name="person" 
          size={16} 
          color={activeTab === 'personal' ? COLORS.WHITE : COLORS.TEXT_SECONDARY} 
        />
        <Text style={[styles.tabText, activeTab === 'personal' && styles.activeTabText]}>
          Personal Info
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'auth' && styles.activeTab]}
        onPress={() => handleTabChange('auth')}
      >
        <MaterialIcons 
          name="lock" 
          size={16} 
          color={activeTab === 'auth' ? COLORS.WHITE : COLORS.TEXT_SECONDARY} 
        />
        <Text style={[styles.tabText, activeTab === 'auth' && styles.activeTabText]}>
          Authentication
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'contact' && styles.activeTab]}
        onPress={() => handleTabChange('contact')}
      >
        <MaterialIcons 
          name="phone" 
          size={16} 
          color={activeTab === 'contact' ? COLORS.WHITE : COLORS.TEXT_SECONDARY} 
        />
        <Text style={[styles.tabText, activeTab === 'contact' && styles.activeTabText]}>
          Contact Info
        </Text>
      </TouchableOpacity>
      
        {/* Only show professional info tab for designers, not fashion designers */}
        {!isFashionDesigner && (
        <TouchableOpacity 
        style={[styles.tab, activeTab === 'professional' && styles.activeTab]}
        onPress={() => handleTabChange('professional')}
      >
        <MaterialIcons 
          name="work" 
          size={16} 
          color={activeTab === 'professional' ? COLORS.WHITE : COLORS.TEXT_SECONDARY} 
        />
        <Text style={[styles.tabText, activeTab === 'professional' && styles.activeTabText]}>
          Professional Info
        </Text>
      </TouchableOpacity>
        )}
    </ScrollView>
  );
  };

  const renderPersonalInfo = () => (
    <View style={styles.content}>
      {/* Profile Photo Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Change Profile Photo</Text>
        <View style={styles.profilePhotoContainer}>
          <Image 
            source={profileImage} 
            style={styles.profilePhoto} 
          />
          <View style={styles.photoButtons}>
            <TouchableOpacity style={styles.uploadButton} onPress={handleUploadPhoto}>
              <MaterialIcons name="cloud-upload" size={16} color={COLORS.WHITE} />
              <Text style={styles.uploadButtonText}>Upload Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.takePhotoButton} onPress={handleTakePhoto}>
              <MaterialIcons name="camera-alt" size={16} color={COLORS.BLACK} />
              <Text style={styles.takePhotoButtonText}>Take Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Edit Profile Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Edit Profile Info</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>First name</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={personalInfo.firstName}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, firstName: text }))}
            />
            <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
          </View>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Last name</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={personalInfo.lastName}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, lastName: text }))}
            />
            <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
          </View>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Date of birth</Text>
          <CustomDatePicker
              value={personalInfo.dateOfBirth}
            onDateChange={handleDateChange}
            placeholder="Select date"
            style={styles.datePickerStyle}
            />
        </View>
      </View>
    </View>
  );

  const renderAuthentication = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Edit Email & Password</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Email</Text>
        <View style={[
          styles.inputContainer,
          emailError && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={authInfo.email}
            onChangeText={(text) => {
              setAuthInfo(prev => ({ ...prev, email: text }));
              // Real-time email validation
              const error = validateEmail(text);
              setEmailError(error);
              // Debug logging
              console.log('🔍 Email input changed to:', text);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
        {emailError ? (
          <Text style={styles.errorText}>{emailError}</Text>
        ) : null}
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Current Password</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={authInfo.currentPassword}
            onChangeText={(text) => setAuthInfo(prev => ({ ...prev, currentPassword: text }))}
            placeholder="Current Password"
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialIcons 
              name={showPassword ? "visibility" : "visibility-off"} 
              size={16} 
              color={COLORS.TEXT_SECONDARY} 
            />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>New Password</Text>
        <View style={[
          styles.inputContainer,
          passwordErrors.newPassword && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={authInfo.newPassword}
            onChangeText={(text) => {
              setAuthInfo(prev => ({ ...prev, newPassword: text }));
              // Real-time password validation
              const newPasswordError = validateNewPassword(text);
              const confirmPasswordError = validateConfirmPassword(authInfo.confirmPassword, text);
              setPasswordErrors(prev => ({ 
                ...prev, 
                newPassword: newPasswordError,
                confirmPassword: confirmPasswordError
              }));
            }}
            placeholder="Add New Password"
            secureTextEntry={!showNewPassword}
          />
          <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
            <MaterialIcons 
              name={showNewPassword ? "visibility" : "visibility-off"} 
              size={16} 
              color={COLORS.TEXT_SECONDARY} 
            />
          </TouchableOpacity>
        </View>
        {passwordErrors.newPassword ? (
          <Text style={styles.errorText}>{passwordErrors.newPassword}</Text>
        ) : null}
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Confirm Password</Text>
        <View style={[
          styles.inputContainer,
          passwordErrors.confirmPassword && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={authInfo.confirmPassword}
            onChangeText={(text) => {
              setAuthInfo(prev => ({ ...prev, confirmPassword: text }));
              // Real-time confirm password validation
              const error = validateConfirmPassword(text, authInfo.newPassword);
              setPasswordErrors(prev => ({ ...prev, confirmPassword: error }));
            }}
            placeholder="Confirm New Password"
            secureTextEntry={!showConfirmPassword}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
            <MaterialIcons 
              name={showConfirmPassword ? "visibility" : "visibility-off"} 
              size={16} 
              color={COLORS.TEXT_SECONDARY} 
            />
        </TouchableOpacity>
        </View>
        {passwordErrors.confirmPassword ? (
          <Text style={styles.errorText}>{passwordErrors.confirmPassword}</Text>
        ) : null}
      </View>
    </View>
  );

  const renderContactInfo = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Edit Address & Contact</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Country</Text>
        <View style={[
          styles.inputContainer,
          contactErrors.country && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.country}
            onChangeText={(text) => {
              setContactInfo(prev => ({ ...prev, country: text }));
              // Real-time validation
              const error = validateCountry(text);
              setContactErrors(prev => ({ ...prev, country: error }));
            }}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
        {contactErrors.country ? (
          <Text style={styles.errorText}>{contactErrors.country}</Text>
        ) : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Address</Text>
        <View style={[
          styles.inputContainer,
          contactErrors.address && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.state}
            onChangeText={(text) => {
              setContactInfo(prev => ({ ...prev, state: text }));
              // Real-time validation
              const error = validateAddress(text);
              setContactErrors(prev => ({ ...prev, address: error }));
            }}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
        {contactErrors.address ? (
          <Text style={styles.errorText}>{contactErrors.address}</Text>
        ) : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Country Code</Text>
        <View style={[
          styles.inputContainer,
          contactErrors.countryCode && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.countryCode}
            onChangeText={(text) => {
              setContactInfo(prev => ({ ...prev, countryCode: text }));
              // Real-time validation
              const error = validateCountryCode(text);
              setContactErrors(prev => ({ ...prev, countryCode: error }));
            }}
            placeholder="e.g., +1, +33, +216"
            maxLength={4}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
        {contactErrors.countryCode ? (
          <Text style={styles.errorText}>{contactErrors.countryCode}</Text>
        ) : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Phone number</Text>
        <View style={[
          styles.inputContainer,
          contactErrors.phone && styles.inputContainerError
        ]}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.phoneNumber}
            onChangeText={(text) => {
              setContactInfo(prev => ({ ...prev, phoneNumber: text }));
              // Real-time validation
              const error = validatePhone(text);
              setContactErrors(prev => ({ ...prev, phone: error }));
            }}
            keyboardType="phone-pad"
            placeholder="e.g., +1234567890"
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
        {contactErrors.phone ? (
          <Text style={styles.errorText}>{contactErrors.phone}</Text>
        ) : null}
      </View>
    </View>
  );

  const renderProfessionalInfo = () => (
      <View style={styles.content}>
      <Text style={styles.sectionTitle}>Social Engaging</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>{currentConfig.professionalLabel}</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={professionalInfo.portfolioLink}
            onChangeText={(text) => setProfessionalInfo(prev => ({ ...prev, portfolioLink: text }))}
            placeholder="https://yourportfolio.com"
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Social media link</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={professionalInfo.socialMediaLink}
            onChangeText={(text) => setProfessionalInfo(prev => ({ ...prev, socialMediaLink: text }))}
            placeholder="https://instagram.com/yourusername"
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
      </View>
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity 
        style={[styles.saveButton, isSaving && styles.disabledButton]} 
        onPress={handleSaveChanges}
        disabled={isSaving}
      >
        {isSaving ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.WHITE} />
            <Text style={styles.saveButtonText}>SAVING...</Text>
          </View>
        ) : (
        <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.cancelButton, isSaving && styles.disabledButton]} 
        onPress={handleCancel}
        disabled={isSaving}
      >
        <Text style={styles.cancelButtonText}>CANCEL</Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    
    switch (activeTab) {
      case 'personal':
        return renderPersonalInfo();
      case 'auth':
        return renderAuthentication();
      case 'contact':
        return renderContactInfo();
      case 'professional':
        // If fashion designer somehow gets to professional tab, redirect to personal
        if (isFashionDesigner) {
          setActiveTab('personal');
          return renderPersonalInfo();
        }
        return renderProfessionalInfo();
      default:
        return renderPersonalInfo();
    }
  };

  // Show loading screen while fetching profile data
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingScreen}>
          <ActivityIndicator size="large" color={COLORS.BLACK} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        {renderHeader()}
        
        {/* Tabs */}
        {renderTabs()}
        
        {/* Content */}
        {renderContent()}
      </ScrollView>
      
      {/* Action Buttons */}
      {renderActionButtons()}
      
      {/* Custom Alert Components */}
      <SuccessAlert
        visible={showSuccessAlert}
        title={alertTitle}
        message={alertMessage}
        onClose={hideAlerts}
        autoClose={true}
        autoCloseDelay={3000}
      />
      
      <ErrorAlert
        visible={showErrorAlert}
        title={alertTitle}
        message={alertMessage}
        onClose={hideAlerts}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  scrollContent: {
    paddingBottom: 100, // Space for action buttons
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  placeholder: {
    width: 34, // Same width as back button for centering
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 2,
    borderRadius: 6,
    backgroundColor: COLORS.WHITE,
  },
  activeTab: {
    backgroundColor: COLORS.BLACK,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: 4,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.WHITE,
  },
  content: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 20,
  },
  profilePhotoContainer: {
    alignItems: 'center',
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  uploadButton: {
    backgroundColor: COLORS.BLACK,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 6,
  },
  uploadButtonText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
  takePhotoButton: {
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.BLACK,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 6,
  },
  takePhotoButtonText: {
    color: COLORS.BLACK,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
  },
  datePickerStyle: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    marginBottom: 0,
  },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER_LIGHT,
  },
  saveButton: {
    backgroundColor: COLORS.BLACK,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  saveButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.BLACK,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.BLACK,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  inputContainerError: {
    borderColor: COLORS.ERROR,
    borderWidth: 2,
  },
  errorText: {
    color: COLORS.ERROR,
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
});

export default SettingsScreen;
