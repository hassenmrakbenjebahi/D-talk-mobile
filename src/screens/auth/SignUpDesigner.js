import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import {
  FormSection,
  FormInput,
  PasswordInput,
  DropdownInput,
  DatePicker,
  CountryPicker,
  StatePicker,
  CustomDatePicker,
} from '../../components';
import { COLORS } from '../../constants';

const SignUpDesigner = ({ navigation }) => {
  // Profile Info State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');

  // Email & Password State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Address & Contact State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');

  // Social State
  const [socialMediaLink, setSocialMediaLink] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');

  // Terms and Conditions State
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCreateAccount = () => {
    // Validate all required fields
    if (!firstName || !lastName || !dateOfBirth || !email || !password || 
        !confirmPassword || !phoneNumber || !country || !state || !acceptTerms) {
      Alert.alert('Error', 'Please fill in all required fields and accept terms & conditions');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    // Handle account creation logic here
    console.log('Creating designer account with:', {
      firstName,
      lastName,
      dateOfBirth,
      email,
      password,
      phoneNumber,
      country,
      state,
      socialMediaLink,
      portfolioLink
    });

    Alert.alert('Success', 'Designer account created successfully!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('Login')
      }
    ]);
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
    // Clear state when country changes
    setState('');
  };

  const handleStateSelect = (stateName) => {
    setState(stateName);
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
            placeholder="First name"
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
          />

          <FormInput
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
        </FormSection>

        {/* Email & Password Section */}
        <FormSection title="Email & Password">
          <FormInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <PasswordInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />

          <PasswordInput
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
          />
        </FormSection>

        {/* Address & Contact Section */}
        <FormSection title="Address & Contact">
          <FormInput
            placeholder="Phone number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          <CountryPicker
            placeholder="Country"
            value={country}
            onSelect={handleCountrySelect}
          />

          <StatePicker
            placeholder="State"
            value={state}
            selectedCountry={country}
            onSelect={handleStateSelect}
          />
        </FormSection>

        {/* Social Section */}
        <FormSection title="Social">
          <FormInput
            placeholder="Social media link (Recommended)"
            value={socialMediaLink}
            onChangeText={setSocialMediaLink}
            autoCapitalize="none"
          />

          <FormInput
            placeholder="Portfolio link (Optional)"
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
        <TouchableOpacity style={styles.createAccountButton} onPress={handleCreateAccount}>
          <Text style={styles.createAccountButtonText}>CREATE ACCOUNT</Text>
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>Login →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
});

export default SignUpDesigner; 