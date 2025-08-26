import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../../constants';
import { authService } from '../../services';
import { getErrorMessage, formatErrorForLogging } from '../../utils';
import SuccessAlert from '../../components/SuccessAlert';

const EmailVerificationScreen = ({ navigation, route }) => {
  const { email, userType } = route.params || { email: 'user@example.com', userType: 'designer' };
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isCodeInvalid, setIsCodeInvalid] = useState(false);
  const [successAlert, setSuccessAlert] = useState({
    visible: false,
    message: '',
    title: 'Success'
  });
  const inputRefs = useRef([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCodeChange = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    // Clear invalid state when user starts typing
    if (isCodeInvalid) {
      setIsCodeInvalid(false);
    }

    // Auto-focus next input
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (retryCount = 0) => {
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit verification code');
      return;
    }

    setIsLoading(true);
    setIsCodeInvalid(false); // Reset invalid state

    try {
      // Call the verification API
      const response = await authService.verifyEmail(email, fullCode);
      
      // If we reach here, the verification was successful
      console.log('Email verification successful:', response);
      
      // Show success message with SuccessAlert
      setSuccessAlert({
        visible: true,
        title: '🎉 Success!',
        message: 'Your email has been verified successfully! You can now login to your account.'
      });

    } catch (error) {
      console.log('EmailVerificationScreen.handleVerify error:', error);
      formatErrorForLogging(error, 'EmailVerificationScreen.handleVerify');
      
      // Check if the server returned a success message as an error (backend issue)
      if (error.message && error.message.includes('User verified successfully')) {
        console.log('Server returned success as error, treating as success');
        setSuccessAlert({
          visible: true,
          title: '🎉 Success!',
          message: 'Your email has been verified successfully! You can now login to your account.'
        });
        return;
      }
      
      // Check if it's a network error but the verification might have succeeded
      if (!error.response) {
        // Try to retry once for network errors
        if (retryCount < 1) {
          console.log('Network error, retrying verification...');
          setTimeout(() => {
            handleVerify(retryCount + 1);
          }, 2000); // Wait 2 seconds before retry
          return;
        }
        
        // After retry, give the user options
        Alert.alert(
          '⚠️ Connection Issue', 
          'There was a connection issue, but your verification might have been successful. Please try logging in, or try verifying again if login doesn\'t work.',
          [
            {
              text: 'Try Login',
              onPress: () => navigation.navigate('Login')
            },
            {
              text: 'Try Again',
              style: 'cancel',
              onPress: () => {
                // Clear the code and let user try again
                setCode(['', '', '', '', '', '']);
                setTimeout(() => {
                  inputRefs.current[0]?.focus();
                }, 100);
              }
            }
          ]
        );
        return;
      }
      
      // Check for timeout errors
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        Alert.alert(
          '⏰ Timeout', 
          'The request took too long. Your verification might have been successful. Please try logging in, or try verifying again.',
          [
            {
              text: 'Try Login',
              onPress: () => navigation.navigate('Login')
            },
            {
              text: 'Try Again',
              style: 'cancel',
              onPress: () => {
                // Clear the code and let user try again
                setCode(['', '', '', '', '', '']);
                setTimeout(() => {
                  inputRefs.current[0]?.focus();
                }, 100);
              }
            }
          ]
        );
        return;
      }
      
      // Check for specific verification code errors
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || '';
        
        if (errorMessage.toLowerCase().includes('invalid') || 
            errorMessage.toLowerCase().includes('already used') ||
            errorMessage.toLowerCase().includes('verification code')) {
          
          // Set invalid state for visual feedback
          setIsCodeInvalid(true);
          
          // Clear the code input for invalid codes
          setCode(['', '', '', '', '', '']);
          
          // Focus on the first input
          setTimeout(() => {
            inputRefs.current[0]?.focus();
          }, 100);
          
          Alert.alert(
            '❌ Invalid Code', 
            'The verification code you entered is invalid or has already been used. Please check your email and enter the correct code, or request a new one.',
            [
              {
                text: '📧 Request New Code',
                onPress: () => handleResend()
              },
              {
                text: 'Try Again',
                style: 'cancel'
              }
            ]
          );
          return;
        }
      }
      
      // For other server errors, show the error message
      const userFriendlyMessage = getErrorMessage(error);
      Alert.alert('Error', userFriendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    
    setIsResending(true);

    try {
      // Call the resend verification code API
      await authService.resendVerificationCode(email, userType);
      
      setTimer(30);
      setCode(['', '', '', '', '', '']);
      setIsCodeInvalid(false); // Reset invalid state
      Alert.alert('📧 Code Sent!', 'A new verification code has been sent to your email. Please check your inbox.');
      
         } catch (error) {
       console.log('EmailVerificationScreen.handleResend error:', error);
       formatErrorForLogging(error, 'EmailVerificationScreen.handleResend');
      
      // Check if it's a 404 error (endpoint not found)
      if (error.response?.status === 404) {
        Alert.alert(
          'Feature Not Available', 
          'Resend verification code feature is not available yet. Please check your email for the verification code or contact support if you need assistance.'
        );
      } else {
        // Get user-friendly error message
        const userFriendlyMessage = getErrorMessage(error);
        Alert.alert('Error', userFriendlyMessage);
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Form Section */}
      <View style={styles.formContainer}>
        <Text style={styles.title}>Email Verification</Text>
        <Text style={styles.subtitle}>
          We sent a verification code to{'\n'}
          <Text style={styles.emailText}>{email}</Text>
        </Text>

        {/* Code Input */}
        <View style={styles.codeContainer}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={[
                styles.codeInput,
                isCodeInvalid && styles.codeInputInvalid
              ]}
              value={digit}
              onChangeText={(text) => {
                handleCodeChange(text, index);
                if (isCodeInvalid) setIsCodeInvalid(false); // Clear invalid state when user starts typing
              }}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="numeric"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>
        
        {isCodeInvalid && (
          <Text style={styles.errorText}>
            Invalid verification code. Please try again or request a new code.
          </Text>
        )}

        <TouchableOpacity 
          style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]} 
          onPress={handleVerify}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.verifyButtonText}>VERIFY EMAIL</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.resendButton, (timer > 0 || isResending) && styles.resendButtonDisabled]} 
          onPress={handleResend}
          disabled={timer > 0 || isResending}
        >
          {isResending ? (
            <ActivityIndicator color="#007AFF" size="small" />
          ) : (
            <Text style={[styles.resendText, (timer > 0 || isResending) && styles.resendTextDisabled]}>
              Didn't receive the code? Resend {timer > 0 ? `(${timer}s)` : ''} {'>'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.backToLoginButton} onPress={handleBackToLogin}>
          <Text style={styles.backToLoginText}>← Back to login</Text>
        </TouchableOpacity>
      </View>
      
      {/* Success Alert */}
      <SuccessAlert
        visible={successAlert.visible}
        title={successAlert.title}
        message={successAlert.message}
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

  formContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 30,
    paddingTop: 60,
    paddingBottom: 30,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    lineHeight: 22,
    textAlign: 'center',
  },
  emailText: {
    fontWeight: 'bold',
    color: '#333',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  codeInput: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    backgroundColor: '#f8f9fa',
  },
  codeInputInvalid: {
    borderColor: '#ff6b6b',
    backgroundColor: '#fff5f5',
  },
  verifyButton: {
    backgroundColor: COLORS.LOGIN_BUTTON,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resendButton: {
    alignItems: 'center',
    marginBottom: 20,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  resendTextDisabled: {
    color: '#999',
  },
  backToLoginButton: {
    alignItems: 'center',
    marginTop: 10,
  },
  backToLoginText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
});

export default EmailVerificationScreen;
