import React, { useState, useCallback } from 'react';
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
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../constants';

const SettingsScreen = ({ navigation, userType = 'designer' }) => {
  // State Management
  const [activeTab, setActiveTab] = useState('personal');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImage, setProfileImage] = useState(require('../../../assets/images/user.jpeg'));
  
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
  
  // Form States
  const [personalInfo, setPersonalInfo] = useState({
    firstName: 'Arij',
    lastName: 'Berriche',
    dateOfBirth: '13/02/1996',
  });
  
  const [authInfo, setAuthInfo] = useState({
    email: 'arijber96@gmail.com',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  const [contactInfo, setContactInfo] = useState({
    country: 'Tunis X',
    state: 'Les Jardins de Carthage, Tunis',
    phoneNumber: '+216 96 545 011',
  });
  
  const [professionalInfo, setProfessionalInfo] = useState({
    portfolioLink: currentConfig.professionalPlaceholder,
    socialMediaLink: 'https://socialmedialink.com',
  });

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  const handleSaveChanges = useCallback(() => {
    Alert.alert(
      'Success',
      'Your changes have been saved successfully!',
      [{ text: 'OK' }]
    );
  }, []);

  const handleCancel = useCallback(() => {
    Alert.alert(
      'Cancel Changes',
      'Are you sure you want to cancel? All unsaved changes will be lost.',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: () => navigation.goBack() }
      ]
    );
  }, [navigation]);

  const handleUploadPhoto = useCallback(async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need camera roll permissions to upload photos.',
          [{ text: 'OK' }]
        );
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
        setProfileImage({ uri: result.assets[0].uri });
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload photo. Please try again.');
      console.error('Upload photo error:', error);
    }
  }, []);

  const handleTakePhoto = useCallback(async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need camera permissions to take photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setProfileImage({ uri: result.assets[0].uri });
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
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

  const renderTabs = () => (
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
    </ScrollView>
  );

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
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={personalInfo.dateOfBirth}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, dateOfBirth: text }))}
            />
            <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
          </View>
        </View>
      </View>
    </View>
  );

  const renderAuthentication = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Edit Email & Password</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Email</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={authInfo.email}
            onChangeText={(text) => setAuthInfo(prev => ({ ...prev, email: text }))}
            keyboardType="email-address"
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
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
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={authInfo.newPassword}
            onChangeText={(text) => setAuthInfo(prev => ({ ...prev, newPassword: text }))}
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
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Confirm Password</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={authInfo.confirmPassword}
            onChangeText={(text) => setAuthInfo(prev => ({ ...prev, confirmPassword: text }))}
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
      </View>
    </View>
  );

  const renderContactInfo = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Edit Address & Contact</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Country</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.country}
            onChangeText={(text) => setContactInfo(prev => ({ ...prev, country: text }))}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>State</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.state}
            onChangeText={(text) => setContactInfo(prev => ({ ...prev, state: text }))}
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Phone number</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={contactInfo.phoneNumber}
            onChangeText={(text) => setContactInfo(prev => ({ ...prev, phoneNumber: text }))}
            keyboardType="phone-pad"
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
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
          />
          <MaterialIcons name="edit" size={16} color={COLORS.TEXT_SECONDARY} />
        </View>
      </View>
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
        <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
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
        return renderProfessionalInfo();
      default:
        return renderPersonalInfo();
    }
  };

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
});

export default SettingsScreen;
