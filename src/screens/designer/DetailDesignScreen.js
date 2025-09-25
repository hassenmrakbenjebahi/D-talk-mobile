import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { designService } from '../../services/designService';
import { imageService } from '../../services/imageService';
import { handleApiError } from '../../utils';
import EditDesignModal from '../../components/EditDesignModal';
import { SuccessAlert, ErrorAlert } from '../../components';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');

const DetailDesignScreen = ({ navigation, route }) => {
  // Get the design ID from navigation params
  const designId = route.params?.designId || route.params?.design?.idDesign;
  
  // State for design data and loading
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  
  // State for edit modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  
  // State for alerts
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch design details from API
  useEffect(() => {
    if (designId) {
      fetchDesignDetails();
    } else {
      setError('No design ID provided');
      setLoading(false);
    }
  }, [designId]);

  const fetchDesignDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🚀 Fetching design details for ID:', designId);
      const response = await designService.getDesignById(designId);
      
      console.log('✅ Design details received:', response);
      setDesign(response);
      
      // Load image URL if design has imagePath
      if (response.imagePath) {
        loadImageUrl(response.imagePath);
      }
    } catch (error) {
      console.error('❌ Error fetching design details:', error);
      const errorMessage = handleApiError(error);
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const loadImageUrl = async (imagePath) => {
    try {
      setImageLoading(true);
      const url = await imageService.getImageUrl(imagePath);
      if (url) {
        setImageUrl(url);
      }
    } catch (error) {
      console.error('Error loading image URL:', error);
    } finally {
      setImageLoading(false);
    }
  };

  // Handle edit modal
  const handleEditPress = () => {
    setEditModalVisible(true);
  };

  const handleEditSuccess = (updatedDesign) => {
    // Update the local design state with the updated data
    setDesign(updatedDesign);
    console.log('✅ Design updated locally:', updatedDesign);
  };

  const handleEditClose = () => {
    setEditModalVisible(false);
  };

  // Handle design deletion
  const handleDeletePress = () => {
    Alert.alert(
      'Delete Design',
      `Are you sure you want to delete "${design.name}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: handleDeleteDesign,
        },
      ]
    );
  };

  const handleDeleteDesign = async () => {
    try {
      console.log('🗑️ Deleting design with ID:', designId);
      await designService.deleteDesign(designId);
      
      console.log('✅ Design deleted successfully');
      
      setSuccessMessage('Design deleted successfully!');
      setShowSuccessAlert(true);
    } catch (error) {
      console.error('❌ Error deleting design:', error);
      const errorMessage = handleApiError(error);
      setErrorMessage(errorMessage);
      setShowErrorAlert(true);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'ACCEPTED': return '#4CAF50';
      case 'PENDING': return '#FF9800';
      case 'ON_HOLD':
      case 'ONHOLD': return '#FF9800';
      case 'REJECTED': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'ACCEPTED': return 'Active';
      case 'PENDING': return 'Pending Review';
      case 'ON_HOLD':
      case 'ONHOLD': return 'On Hold';
      case 'REJECTED': return 'Rejected';
      default: return 'Unknown';
    }
  };

  // Format date from API response
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Design Details</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading design details...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error || !design) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Design Details</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error" size={80} color="#F44336" />
          <Text style={styles.errorTitle}>Failed to Load Design</Text>
          <Text style={styles.errorMessage}>
            {error || 'Unable to load design details. Please try again.'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchDesignDetails}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Design Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.editButton} onPress={handleEditPress}>
            <MaterialIcons name="edit" size={24} color={COLORS.PRIMARY} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeletePress}>
            <MaterialIcons name="delete" size={24} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Design Image */}
        <View style={styles.imageContainer}>
          {imageLoading ? (
            <View style={[styles.designImage, styles.imageLoadingContainer]}>
              <ActivityIndicator size="large" color={COLORS.PRIMARY} />
              <Text style={styles.imageLoadingText}>Loading image...</Text>
            </View>
          ) : (
            <Image 
              source={{ 
                uri: imageUrl || design.imagePath || require('../../../assets/images/designs/elegant.png')
              }} 
              style={styles.designImage}
              defaultSource={require('../../../assets/images/designs/elegant.png')}
              onError={() => {
                console.log('Failed to load design image');
              }}
            />
          )}
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{getStatusText(design.status)}</Text>
          </View>
        </View>

        {/* Design Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.designTitle}>{design.name}</Text>
          <Text style={styles.designCategory}>{design.description || 'Design'}</Text>
          
          {/* Price and Status */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Price</Text>
              <Text style={styles.statValue}>{parseFloat(design.price || 0).toFixed(3)} TND</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Status</Text>
              <Text style={styles.statValue}>{getStatusText(design.status)}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Published</Text>
              <Text style={styles.statValue}>{design.isPublished ? 'Yes' : 'No'}</Text>
            </View>
          </View>

          {/* Description */}
          {design.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{design.description}</Text>
            </View>
          )}

          {/* Tags */}
          {design.tags && design.tags.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsContainer}>
                {design.tags.map((tag, index) => (
                  <View key={tag.id || index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Fields */}
          {design.fields && design.fields.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Fields</Text>
              <View style={styles.tagsContainer}>
                {design.fields.map((field, index) => (
                  <View key={field.id || index} style={styles.tag}>
                    <Text style={styles.tagText}>{field.title}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Dates */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timeline</Text>
            <View style={styles.dateRow}>
              <MaterialIcons name="schedule" size={16} color="#666" />
              <Text style={styles.dateText}>Created: {formatDate(design.creationDate)}</Text>
            </View>
            {design.rejection_reason && (
              <View style={styles.rejectionContainer}>
                <MaterialIcons name="error" size={16} color="#F44336" />
                <Text style={styles.rejectionText}>Rejection Reason: {design.rejection_reason}</Text>
              </View>
            )}
          </View>


        </View>
      </ScrollView>

      {/* Edit Design Modal */}
      <EditDesignModal
        visible={editModalVisible}
        onClose={handleEditClose}
        design={design}
        onSuccess={handleEditSuccess}
      />

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={successMessage}
        onClose={() => {
          setShowSuccessAlert(false);
          navigation.goBack();
        }}
        autoClose={true}
        autoCloseDelay={2000}
      />

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={errorMessage}
        onClose={() => setShowErrorAlert(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  designImage: {
    width: width,
    height: 300,
    resizeMode: 'cover',
  },
  imageLoadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  imageLoadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  statusBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 20,
  },
  designTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  designCategory: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    color: '#333',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  rejectionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#ffebee',
    borderRadius: 8,
  },
  rejectionText: {
    fontSize: 14,
    color: '#F44336',
    marginLeft: 8,
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 100,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DetailDesignScreen; 