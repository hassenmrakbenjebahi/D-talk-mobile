import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { DatePicker, CountryPicker, CustomDatePicker, ErrorAlert, SuccessAlert } from '../../components';
import { COLORS } from '../../constants';
import { authService } from '../../services';
import { getCountryCode, getCountryByName, testCountries, getErrorMessage, formatErrorForLogging } from '../../utils';

const SignUpFashionDesigner = ({ navigation }) => {
  // Profile Info State
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');

  // Email & Password State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Address & Contact State
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [adress, setAdress] = useState('');

  // Additional Fields
  const [description, setDescription] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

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

  // Test countries on component mount
  useEffect(() => {
    console.log('🧪 Testing countries...');
    testCountries();
  }, []);

  const handleBack = () => {
    navigation.goBack();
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
    try {
      // Validate all required fields
      if (!name || !lastName || !email || !password || !confirmPassword || 
          !phone || !country || !adress || !description || !acceptTerms) {
        Alert.alert('Error', 'Please fill in all required fields and accept terms & conditions');
        return;
      }

      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }

      if (password.length < 8) {
        Alert.alert('Error', 'Password must be at least 8 characters long');
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      // Phone validation (basic)
      if (phone.length < 7 || phone.length > 25) {
        Alert.alert('Error', 'Phone number must be between 7 and 25 characters');
        return;
      }

      // Name validation
      if (name.length > 50) {
        Alert.alert('Error', 'Name must be less than 50 characters');
        return;
      }

      if (lastName.length > 50) {
        Alert.alert('Error', 'Last name must be less than 50 characters');
        return;
      }

      // Address validation
      if (adress.length > 50) {
        Alert.alert('Error', 'Address must be less than 50 characters');
        return;
      }

      // Get country code automatically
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

      // Prepare form data for API
      const formData = {
        name: name.trim(),
        lastName: lastName.trim(),
        adress: adress.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        country: country,
        countryCode: finalCountryCode || '',
        phone: phone.trim(),
        description: description.trim(),
        instagramUrl: instagramUrl.trim() || '',
        portfolioUrl: portfolioUrl.trim() || '',
        dateOfBirth: formatDateForAPI(dateOfBirth),
        imageFile: null,
      };

      console.log('🚀 Creating fashion designer account with:', formData);

      setIsLoading(true);

      // Call the API
      const response = await authService.signupFashionDesigner(formData);
      
      console.log('✅ Account created successfully:', response);

      // Show success alert
      setSuccessAlert({
        visible: true,
        message: 'Account created successfully! Please check your email for verification.',
        type: 'success',
        title: 'Success'
      });

    } catch (error) {
      // Log error for debugging
      formatErrorForLogging(error, 'SignUpFashionDesigner.handleCreateAccount');
      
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
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Info</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <TextInput
            style={styles.input}
            placeholder="Last name"
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
          />

          <CustomDatePicker
            value={dateOfBirth}
            onDateChange={setDateOfBirth}
            placeholder="DD/MM/YYYY"
          />

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description (Tell us about your fashion design experience)"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Email & Password Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Email & Password</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeIconText}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Text style={styles.eyeIconText}>
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Address & Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address & Contact</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Address"
            value={adress}
            onChangeText={setAdress}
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

           <TextInput
            style={styles.input}
            placeholder="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        {/* Social Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Instagram URL (Optional)"
            value={instagramUrl}
            onChangeText={setInstagramUrl}
            autoCapitalize="none"
            keyboardType="url"
          />

          <TextInput
            style={styles.input}
            placeholder="Portfolio URL (Optional)"
            value={portfolioUrl}
            onChangeText={setPortfolioUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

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
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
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
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    minHeight: 80,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  passwordInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingRight: 50,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: 12,
  },
  eyeIconText: {
    fontSize: 20,
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingRight: 50,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dropdownIcon: {
    position: 'absolute',
    right: 15,
    top: 12,
  },
  dropdownIconText: {
    fontSize: 16,
    color: '#666',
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
  createAccountButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  createAccountButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.7,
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
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  countryCodeText: {
    fontSize: 14,
    color: '#333',
  },
  phoneInputContainer: {
    marginBottom: 15,
  },
});

export default SignUpFashionDesigner; 