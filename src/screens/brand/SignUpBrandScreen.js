import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import {
  FormSection,
  FormInput,
  PasswordInput,
  CountryPicker,
  ErrorAlert,
  SuccessAlert,
} from '../../components';
import { COLORS } from '../../constants';
import { authService } from '../../services';
import { 
  validateEmail, 
  validatePhone, 
  validatePassword, 
  testNetworkConnection, 
  getErrorMessage, 
  formatErrorForLogging,
  getErrorSeverity
} from '../../utils';
import { getCountryByName } from '../../utils/countryStates';

const SignUpBrandScreen = ({ navigation }) => {
  // Brand Info State
  const [name, setName] = useState('');
  const [brandAge, setBrandAge] = useState('');
  
  // Email & Password State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Contact & Location State
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');
  
  // Production Types State
  const [selectedProductionTypes, setSelectedProductionTypes] = useState([]);
  const [customProductionType, setCustomProductionType] = useState('');
  
  // Terms and Conditions State
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  // Loading State
  const [isLoading, setIsLoading] = useState(false);
  
  // Error Alert State
  const [errorAlert, setErrorAlert] = useState({
    visible: false,
    message: '',
    type: 'error',
    title: 'Error'
  });
  
  // Success Alert State
  const [successAlert, setSuccessAlert] = useState({
    visible: false,
    message: '',
    type: 'success',
    title: 'Success'
  });

  // Production types options
  const productionTypesOptions = [
    'Clothing',
    'Accessories',
    'Footwear',
    'Jewelry',
    'Bags',
    'Home Textiles',
    'Sportswear',
    'Luxury Goods',
    'Children\'s Wear',
    'Outerwear'
  ];

  const handleBack = () => {
    navigation.goBack();
  };

  const validateForm = () => {
    // Required fields validation based on DTO
    if (!name.trim()) {
      Alert.alert('Error', 'Brand name is required');
      return false;
    }
    
    if (name.length > 50) {
      Alert.alert('Error', 'Brand name must be less than 50 characters');
      return false;
    }
    
    if (!email.trim()) {
      Alert.alert('Error', 'Email is required');
      return false;
    }
    
    if (!password) {
      Alert.alert('Error', 'Password is required');
      return false;
    }
    
    if (!confirmPassword) {
      Alert.alert('Error', 'Please confirm your password');
      return false;
    }
    
    if (!country.trim()) {
      Alert.alert('Error', 'Country is required');
      return false;
    }
    
    if (!countryCode.trim()) {
      Alert.alert('Error', 'Country code is required');
      return false;
    }
    
    if (!phone.trim()) {
      Alert.alert('Error', 'Phone number is required');
      return false;
    }
    
    if (!acceptTerms) {
      Alert.alert('Error', 'Please accept terms & conditions');
      return false;
    }

    // Email validation
    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

    // Password validation - min 8 characters as per DTO
    if (!validatePassword(password)) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    // Phone validation - using pattern from DTO
    if (!validatePhone(phone)) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return false;
    }

    // Brand age validation (optional but if provided should be numeric)
    if (brandAge && (isNaN(brandAge) || parseInt(brandAge) < 0)) {
      Alert.alert('Error', 'Brand age must be a valid number');
      return false;
    }

    return true;
  };

  const handleCreateAccount = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Test network connection first
      const isConnected = await testNetworkConnection();
      
      if (!isConnected) {
        Alert.alert(
          'Connection Error', 
          'Cannot connect to the server. Please check:\n\n1. Your backend server is running\n2. Your internet connection\n3. Try using 10.0.2.2 instead of localhost if using Android emulator',
          [{ text: 'OK' }]
        );
        return;
      }

      // Get the final country code to send to server
      let finalCountryCode = countryCode;
      
      // If country code is still empty, try to find the correct one
      if (!finalCountryCode && country) {
        const countryInfo = getCountryByName(country);
        if (countryInfo && countryInfo.phoneCode) {
          finalCountryCode = countryInfo.phoneCode;
        }
      }
      
      const formData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        country: country.trim(),
        countryCode: finalCountryCode || '',
        phone: phone.trim(),
        BrandAge: brandAge ? parseInt(brandAge) : 0,
        productionTypes: selectedProductionTypes,
      };

      // Call the API
      const response = await authService.signupBrand(formData);

      // Show success alert
      setSuccessAlert({
        visible: true,
        message: 'Your brand account has been created! Please check your email for the verification code to complete your registration.',
        type: 'success',
        title: '🎉 Brand Account Created Successfully!'
      });

    } catch (error) {
      // Log error for debugging
      console.error('SignUpBrandScreen.handleCreateAccount error:', error);
      formatErrorForLogging(error, 'SignUpBrandScreen.handleCreateAccount');
      
      // Get user-friendly error message
      const userFriendlyMessage = getErrorMessage(error);
      const errorSeverity = getErrorSeverity(error);
      
      // Show custom error alert
      setErrorAlert({
        visible: true,
        message: userFriendlyMessage,
        type: errorSeverity,
        title: errorSeverity === 'warning' ? 'Warning' : 'Error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handlePrivacyPolicy = () => {
    // Handle privacy policy navigation
  };

  const handleTermsConditions = () => {
    // Handle terms & conditions navigation
  };

  const handleProductionTypeToggle = (type) => {
    setSelectedProductionTypes(prev => {
      if (prev.includes(type)) {
        return prev.filter(item => item !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  const handleAddCustomProductionType = () => {
    if (customProductionType.trim() && !selectedProductionTypes.includes(customProductionType.trim())) {
      setSelectedProductionTypes(prev => [...prev, customProductionType.trim()]);
      setCustomProductionType('');
    }
  };

  const handleRemoveProductionType = (type) => {
    setSelectedProductionTypes(prev => prev.filter(item => item !== type));
  };

  const handleCountrySelect = (countryName, phoneCode) => {
    setCountry(countryName);
    setCountryCode(phoneCode);
  };

  const handleSuccessAlertClose = () => {
    setSuccessAlert({ ...successAlert, visible: false });
    // Navigate to email verification screen
    navigation.navigate('EmailVerification', { 
      email: email.trim().toLowerCase(),
      userType: 'brand'
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Brand Account</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Brand Info Section */}
        <FormSection title="Brand Information">
          <FormInput
            placeholder="Brand Name *"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            maxLength={50}
          />

          <FormInput
            placeholder="Brand Age (years) - Optional"
            value={brandAge}
            onChangeText={setBrandAge}
            keyboardType="numeric"
          />
        </FormSection>

        {/* Email & Password Section */}
        <FormSection title="Email & Password">
          <FormInput
            placeholder="Email *"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <PasswordInput
            placeholder="Password * (min 8 characters)"
            value={password}
            onChangeText={setPassword}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />

          <PasswordInput
            placeholder="Confirm Password *"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
          />
        </FormSection>

        {/* Contact & Location Section */}
        <FormSection title="Contact & Location">
          <CountryPicker
            placeholder="Country *"
            value={country}
            onSelect={handleCountrySelect}
          />

          <FormInput
            placeholder="Phone Number *"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </FormSection>

        {/* Production Types Section */}
        <FormSection title="Production Types (Select all that apply)">
          <View style={styles.productionTypesContainer}>
            {productionTypesOptions.map((type, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.productionTypeButton,
                  selectedProductionTypes.includes(type) && styles.productionTypeButtonSelected
                ]}
                onPress={() => handleProductionTypeToggle(type)}
              >
                <Text style={[
                  styles.productionTypeText,
                  selectedProductionTypes.includes(type) && styles.productionTypeTextSelected
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* Custom Production Type Input */}
          <View style={styles.customProductionTypeContainer}>
            <Text style={styles.customProductionTypeLabel}>Add Custom Production Type:</Text>
            <View style={styles.customProductionTypeInputContainer}>
              <FormInput
                placeholder="Enter custom production type"
                value={customProductionType}
                onChangeText={setCustomProductionType}
                style={styles.customProductionTypeInput}
              />
              <TouchableOpacity
                style={styles.addCustomTypeButton}
                onPress={handleAddCustomProductionType}
              >
                <MaterialIcons name="add" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Selected Production Types Display */}
          {selectedProductionTypes.length > 0 && (
            <View style={styles.selectedTypesContainer}>
              <Text style={styles.selectedTypesLabel}>Selected Types:</Text>
              <View style={styles.selectedTypesList}>
                {selectedProductionTypes.map((type, index) => (
                  <View key={index} style={styles.selectedTypeItem}>
                    <Text style={styles.selectedTypeText}>{type}</Text>
                    <TouchableOpacity
                      style={styles.removeTypeButton}
                      onPress={() => handleRemoveProductionType(type)}
                    >
                      <MaterialIcons name="close" size={16} color="#666" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}
        </FormSection>

        {/* Terms and Conditions */}
        <View style={styles.termsContainer}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => setAcceptTerms(!acceptTerms)}
          >
            <Text style={styles.checkboxText}>
              {acceptTerms ? '☑️' : '☐'}
            </Text>
          </TouchableOpacity>
          <View style={styles.termsTextContainer}>
            <Text style={styles.termsText}>
              By creating an account, you confirm that you agree to{' '}
              <Text style={styles.linkText} onPress={handlePrivacyPolicy}>
                D-TALK Privacy Policy
              </Text>{' '}
              and accept the{' '}
              <Text style={styles.linkText} onPress={handleTermsConditions}>
                Terms & Conditions
              </Text>
              .
            </Text>
          </View>
        </View>

        {/* Create Account Button */}
        <TouchableOpacity 
          style={[
            styles.createAccountButton, 
            isLoading && styles.createAccountButtonDisabled
          ]} 
          onPress={handleCreateAccount}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.createAccountButtonText}>CREATE BRAND ACCOUNT</Text>
          )}
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>Login →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      {/* Custom Error Alert */}
      <ErrorAlert
        visible={errorAlert.visible}
        message={errorAlert.message}
        type={errorAlert.type}
        title={errorAlert.title}
        onClose={() => setErrorAlert({ ...errorAlert, visible: false })}
      />
      
      {/* Custom Success Alert */}
      <SuccessAlert
        visible={successAlert.visible}
        message={successAlert.message}
        type={successAlert.type}
        title={successAlert.title}
        onClose={handleSuccessAlertClose}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#333',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  productionTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  productionTypeButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginBottom: 8,
  },
  productionTypeButtonSelected: {
    backgroundColor: COLORS.LOGIN_BUTTON,
    borderColor: COLORS.LOGIN_BUTTON,
  },
  productionTypeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  productionTypeTextSelected: {
    color: '#fff',
  },
  termsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 25,
    alignItems: 'flex-start',
  },
  checkbox: {
    marginRight: 10,
    marginTop: 2,
  },
  checkboxText: {
    fontSize: 18,
  },
  termsTextContainer: {
    flex: 1,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  linkText: {
    textDecorationLine: 'underline',
    color: '#007AFF',
  },
  createAccountButton: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 15,
    marginHorizontal: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  createAccountButtonDisabled: {
    backgroundColor: '#ccc',
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  customProductionTypeContainer: {
    marginTop: 15,
    marginBottom: 10,
  },
  customProductionTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  customProductionTypeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customProductionTypeInput: {
    flex: 1,
    marginRight: 10,
    marginBottom: 0,
  },
  addCustomTypeButton: {
    backgroundColor: '#D4BFAA',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    height: 44,
  },
  selectedTypesContainer: {
    marginTop: 15,
  },
  selectedTypesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  selectedTypesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedTypeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedTypeText: {
    fontSize: 14,
    color: '#333',
    marginRight: 6,
  },
  removeTypeButton: {
    padding: 2,
  },
});

export default SignUpBrandScreen;
