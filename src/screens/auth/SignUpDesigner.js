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
} from 'react-native';
import {
  FormSection,
  FormInput,
  PasswordInput,
  DropdownInput,
  DatePicker,
  CountryPicker,
  CustomDatePicker,
  ErrorAlert,
  SuccessAlert,
} from '../../components';
import { COLORS } from '../../constants';
import { authService } from '../../services';
import { validateEmail, validatePhone, validatePassword, handleApiError, testNetworkConnection, getErrorMessage, formatErrorForLogging } from '../../utils';
import { getCountryCode, getCountryByName } from '../../utils/countryStates';

const SignUpDesigner = ({ navigation }) => {
  // Profile Info State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [description, setDescription] = useState('');

  // Email & Password State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Address & Contact State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [address, setAddress] = useState('');

  // Social State
  const [socialMediaLink, setSocialMediaLink] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');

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

  const handleBack = () => {
    navigation.goBack();
  };

  const validateForm = () => {
    // Required fields validation
    if (!firstName.trim()) {
      Alert.alert('Error', 'First name is required');
      return false;
    }
    if (!lastName.trim()) {
      Alert.alert('Error', 'Last name is required');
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
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Phone number is required');
      return false;
    }
    if (!country.trim()) {
      Alert.alert('Error', 'Country is required');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Address is required');
      return false;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Description is required');
      return false;
    }
    if (description.length > 50) {
      Alert.alert('Error', 'Description must be less than 50 characters');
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

    // Password validation
    if (!validatePassword(password)) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    // Phone validation
    if (!validatePhone(phoneNumber)) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return false;
    }

    return true;
  };

  const formatDateForAPI = (dateString) => {
    if (!dateString) return null;
    
    console.log('📅 Original date string:', dateString);
    
    try {
      // Handle month names and convert to DD/MM/YYYY format
      let processedDateString = dateString;
      
      // Convert month names to numbers
      const monthMap = {
        'January': '01', 'February': '02', 'March': '03', 'April': '04',
        'May': '05', 'June': '06', 'July': '07', 'August': '08',
        'September': '09', 'October': '10', 'November': '11', 'December': '12'
      };
      
      // Replace month names with numbers
      Object.keys(monthMap).forEach(monthName => {
        processedDateString = processedDateString.replace(monthName, monthMap[monthName]);
      });
      
      console.log('📅 Processed date string:', processedDateString);
      
      // Parse the date string (now in DD/MM/YYYY format)
      const parts = processedDateString.split('/');
      if (parts.length === 3) {
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);
        
        console.log('📅 Parsed parts:', { day, month, year });
        
        // Validate the date
        const date = new Date(year, month - 1, day);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date format:', dateString);
          return null;
        }
        
        console.log('📅 Final formatted date:', processedDateString);
        // Return the date in DD/MM/YYYY format as expected by the backend
        return processedDateString;
      }
    } catch (error) {
      console.error('Error formatting date:', error);
    }
    
    return null;
  };

  const handleCreateAccount = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Test network connection first
      console.log('🔍 Testing network connection...');
      const isConnected = await testNetworkConnection();
      
      if (!isConnected) {
        Alert.alert(
          'Connection Error', 
          'Cannot connect to the server. Please check:\n\n1. Your backend server is running on http://localhost:8089\n2. Your internet connection\n3. Try using 10.0.2.2 instead of localhost if using Android emulator',
          [{ text: 'OK' }]
        );
        return;
      }

      // Prepare form data for API
      console.log('🌍 Using country code from state:', countryCode);
      console.log('🌍 Selected country:', country);
      
      // Get the final country code to send to server
      let finalCountryCode = countryCode;
      
      // If country code is still empty, try to find the correct one
      if (!finalCountryCode && country) {
        const countryInfo = getCountryByName(country);
        if (countryInfo && countryInfo.phoneCode) {
          console.log('🔍 Found country info:', countryInfo);
          finalCountryCode = countryInfo.phoneCode;
        }
      }
      
      console.log('🌍 Final country code to send:', finalCountryCode);
      
      const formData = {
        name: firstName.trim(),
        lastName: lastName.trim(),
        adress: address.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        country: country.trim(),
        countryCode: finalCountryCode || '',
        phone: phoneNumber.trim(),
        description: description.trim(),
        instagramUrl: socialMediaLink.trim() || '',
        portfolioUrl: portfolioLink.trim() || '',
        dateOfBirth: formatDateForAPI(dateOfBirth),
      };

      console.log('📤 Sending signup request with data:', formData);
      console.log('📅 Date of birth (original):', dateOfBirth);
      console.log('📅 Date of birth (formatted):', formData.dateOfBirth);

      // Call the API
      const response = await authService.signupDesigner(formData);

      console.log('✅ Signup response:', response);

      // Show success alert
      setSuccessAlert({
        visible: true,
        message: 'Account created successfully! Please check your email for verification.',
        type: 'success',
        title: 'Account Created'
      });

    } catch (error) {
      // Log error for debugging
      formatErrorForLogging(error, 'SignUpDesigner.handleCreateAccount');
      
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
    console.log('Privacy Policy pressed');
  };

  const handleTermsConditions = () => {
    // Handle terms & conditions navigation
    console.log('Terms & Conditions pressed');
  };

  const handleCountrySelect = (countryName) => {
    setCountry(countryName);
  };

  const handleDateChange = (date) => {
    console.log('📅 Date selected:', date);
    setDateOfBirth(date);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Your Account</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Profile Info Section */}
        <FormSection title="Profile Info">
          <FormInput
            placeholder="First name *"
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
          />

          <FormInput
            placeholder="Last name *"
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
          />

          <CustomDatePicker
            value={dateOfBirth}
            onDateChange={handleDateChange}
            placeholder="Date of birth (Optional)"
          />

          <FormInput
            placeholder="Description (Tell us about your design experience) *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={{ minHeight: 80, paddingTop: 10 }}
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

        {/* Address & Contact Section */}
        <FormSection title="Address & Contact">
          <FormInput
            placeholder="Address *"
            value={address}
            onChangeText={setAddress}
            autoCapitalize="words"
          />

                     <CountryPicker
             placeholder="Country"
             value={country}
             onSelect={(countryName, phoneCode) => {
               console.log('🌍 Country selected:', countryName);
               console.log('🌍 Phone code received:', phoneCode);
               setCountry(countryName);
               setCountryCode(phoneCode);
             }}
           />

           <FormInput
            placeholder="Phone number *"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
        </FormSection>

        {/* Social Section */}
        <FormSection title="Social">
          <FormInput
            placeholder="Instagram URL (Optional)"
            value={socialMediaLink}
            onChangeText={setSocialMediaLink}
            autoCapitalize="none"
          />

          <FormInput
            placeholder="Portfolio URL (Optional)"
            value={portfolioLink}
            onChangeText={setPortfolioLink}
            autoCapitalize="none"
          />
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
            <Text style={styles.createAccountButtonText}>CREATE ACCOUNT</Text>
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
        onClose={() => {
          setSuccessAlert({ ...successAlert, visible: false });
          navigation.navigate('Login');
        }}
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
  subtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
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
    backgroundColor: COLORS.LOGIN_BUTTON,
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
  countryCodeDisplay: {
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginTop: 10,
    marginHorizontal: 20,
    alignItems: 'center',
  },
  countryCodeText: {
    fontSize: 14,
    color: '#333',
  },
});

export default SignUpDesigner; 