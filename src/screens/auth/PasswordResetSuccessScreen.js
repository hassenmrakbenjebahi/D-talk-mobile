import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

const PasswordResetSuccessScreen = ({ navigation }) => {
  const handleLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Success Text */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>All Done!</Text>
          <Text style={styles.subtitle}>
            Password reset successful! You can now log in.
          </Text>
        </View>

        {/* Success Illustration */}
        <View style={styles.illustrationContainer}>
          {/* Success Circle */}
          <View style={styles.successCircle}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
          
          {/* Decorative Elements */}
          <View style={styles.decorativeElements}>
            <View style={styles.plant} />
            <View style={styles.person} />
            <View style={styles.redShape} />
            <View style={styles.greyShape} />
            <View style={styles.smallRedShape} />
          </View>
        </View>

        {/* Login Button */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>LOGIN</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  illustrationContainer: {
    position: 'relative',
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  successCircle: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f5f5dc',
    borderWidth: 3,
    borderColor: '#8b4513',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  checkmark: {
    fontSize: 40,
    color: '#8b4513',
    fontWeight: 'bold',
  },
  decorativeElements: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  plant: {
    position: 'absolute',
    top: 60,
    left: 100,
    width: 40,
    height: 60,
    backgroundColor: '#90ee90',
    borderRadius: 20,
    zIndex: 2,
  },
  person: {
    position: 'absolute',
    top: 80,
    right: 30,
    width: 30,
    height: 50,
    backgroundColor: '#8b4513',
    borderRadius: 15,
    zIndex: 2,
  },
  redShape: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 20,
    height: 20,
    backgroundColor: '#ff6b6b',
    borderRadius: 10,
    zIndex: 1,
  },
  greyShape: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    width: 15,
    height: 15,
    backgroundColor: '#d3d3d3',
    borderRadius: 7.5,
    zIndex: 1,
  },
  smallRedShape: {
    position: 'absolute',
    bottom: 20,
    right: 60,
    width: 10,
    height: 10,
    backgroundColor: '#ff6b6b',
    borderRadius: 5,
    zIndex: 1,
  },
  loginButton: {
    backgroundColor: '#000',
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
    width: '100%',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});

export default PasswordResetSuccessScreen; 