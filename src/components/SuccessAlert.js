import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { COLORS } from '../constants';

const { width } = Dimensions.get('window');

const SuccessAlert = ({ 
  visible, 
  message, 
  onClose, 
  type = 'success', // 'success', 'info', 'warning'
  title = 'Success',
  showIcon = true,
  autoClose = false,
  autoCloseDelay = 3000
}) => {
  const getAlertStyle = () => {
    switch (type) {
      case 'info':
        return {
          backgroundColor: '#D1ECF1',
          borderColor: '#BEE5EB',
          icon: 'ℹ️',
          titleColor: '#0C5460',
          messageColor: '#0C5460',
        };
      case 'warning':
        return {
          backgroundColor: '#FFF3CD',
          borderColor: '#FFEAA7',
          icon: '⚠️',
          titleColor: '#856404',
          messageColor: '#856404',
        };
      default: // success
        return {
          backgroundColor: '#D4EDDA',
          borderColor: '#C3E6CB',
          icon: '✅',
          titleColor: '#155724',
          messageColor: '#155724',
        };
    }
  };

  const alertStyle = getAlertStyle();

  // Auto close functionality
  React.useEffect(() => {
    if (visible && autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);
      
      return () => clearTimeout(timer);
    }
  }, [visible, autoClose, autoCloseDelay, onClose]);

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[
          styles.alertContainer,
          {
            backgroundColor: alertStyle.backgroundColor,
            borderColor: alertStyle.borderColor,
          }
        ]}>
          {showIcon && (
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{alertStyle.icon}</Text>
            </View>
          )}
          
          <Text style={[
            styles.title,
            { color: alertStyle.titleColor }
          ]}>
            {title}
          </Text>
          
          <Text style={[
            styles.message,
            { color: alertStyle.messageColor }
          ]}>
            {message}
          </Text>
          
          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: alertStyle.titleColor }
            ]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  alertContainer: {
    width: width - 40,
    backgroundColor: '#D4EDDA',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    marginBottom: 10,
  },
  icon: {
    fontSize: 32,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default SuccessAlert;
