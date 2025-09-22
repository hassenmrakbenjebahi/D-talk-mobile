import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../../constants';
import { authService } from '../../services';
import { ErrorAlert } from '../../components';
import { 
  handleLoginResponse, 
  storeAuthToken, 
  getDashboardByRole,
  formatErrorForLogging,
  getErrorMessage,
  getErrorSeverity,
  validateEmail
} from '../../utils';
import { useUser } from '../../context';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Error Alert State
  const [errorAlert, setErrorAlert] = useState({
    visible: false,
    message: '',
    type: 'error',
    title: 'Error'
  });
  
  // Use User Context
  const { login } = useUser();

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Email is required');
      return false;
    }
    
    if (!password) {
      Alert.alert('Error', 'Password is required');
      return false;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

 

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const credentials = {
        email: email.trim().toLowerCase(),
        password: password,
      };

      const response = await authService.login(credentials);



      // Handle login response and extract token and role
      const { token, role } = handleLoginResponse(response);

      // Store the authentication token
      await storeAuthToken(token);

      // Store user data in context
      await login({ 
        role, 
        email: email.trim().toLowerCase(),
        token 
      });



      // Navigate directly without showing success alert
      const dashboardRoute = getDashboardByRole(role);
      navigation.navigate(dashboardRoute);

    } catch (error) {
      // Log error for debugging
      formatErrorForLogging(error, 'LoginScreen.handleLogin');
      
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

  const handleForgotPassword = () => {
    // Navigate to forgot password screen
    navigation.navigate('ForgotPassword');
  };

  const handleDesignerSignup = () => {
    // Handle Designer signup navigation here
    navigation.navigate('SignUpDesigner');
  };

  const handleFashionDesignerSignup = () => {
    // Handle Fashion Designer signup navigation here
    navigation.navigate('SignUpFashionDesigner');
  };

  const handleBrandSignup = () => {
    // Handle Brand signup navigation here
    navigation.navigate('SignUpBrand');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo and Welcome Text */}
        <View style={styles.logoSection}>
          <Image
            source={require('../../../assets/images/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.welcomeText}>WELCOME TO D-TALK</Text>
        </View>

        {/* Hero Image Section */}
        <View style={styles.heroSection}>
          <Image
            source={require('../../../assets/images/3.jpg')}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroText}>
              The Future of Fashion Starts Here With D-talk
            </Text>
          </View>
        </View>

        {/* Login Form */}
        <View style={styles.formSection}>
          <TextInput
            style={styles.input}
            placeholder="Email *"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password *"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!isLoading}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              <Text style={styles.eyeIconText}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotPassword}
            onPress={handleForgotPassword}
            disabled={isLoading}
          >
            <Text style={styles.forgotPasswordText}>Forgot password {'>'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.loginButton,
              isLoading && styles.loginButtonDisabled
            ]} 
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          {/* Signup Options */}
          <View style={styles.signupSection}>
            <Text style={styles.signupTitle}>Don't have an account?</Text>
            
            <TouchableOpacity 
              style={styles.designerSignupButton} 
              onPress={handleDesignerSignup}
              disabled={isLoading}
            >
              <Text style={styles.designerSignupText}>Sign up as Designer</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.fashionDesignerSignupButton} 
              onPress={handleFashionDesignerSignup}
              disabled={isLoading}
            >
              <Text style={styles.fashionDesignerSignupText}>Sign up as Fashion Designer</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.brandSignupButton} 
              onPress={handleBrandSignup}
              disabled={isLoading}
            >
              <Text style={styles.brandSignupText}>Sign up as Brand</Text>
            </TouchableOpacity>
          </View>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 20,
  },
  logo: {
    width: 120,
    height: 60,
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 1,
  },
  heroSection: {
    position: 'relative',
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 12,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: 200,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 15,
  },
  heroText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  formSection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 16,
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  passwordInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingRight: 50,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 16,
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: 12,
  },
  eyeIconText: {
    fontSize: 20,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 25,
  },
  forgotPasswordText: {
    color: '#666',
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: COLORS.LOGIN_BUTTON,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  loginButtonDisabled: {
    backgroundColor: '#ccc',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  signupSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  signupTitle: {
    color: '#666',
    fontSize: 14,
    marginBottom: 15,
  },
  designerSignupButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    width: '100%',
    alignItems: 'center',
  },
  designerSignupText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  fashionDesignerSignupButton: {
    backgroundColor: COLORS.LOGIN_BUTTON,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: '100%',
    alignItems: 'center',
  },
  fashionDesignerSignupText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  brandSignupButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  brandSignupText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default LoginScreen; 