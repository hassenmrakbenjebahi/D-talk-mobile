import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { folderStyleService } from '../../services';
import { imageService } from '../../services/imageService';
import { handleApiError } from '../../utils';
import SuccessAlert from '../../components/SuccessAlert';
import ErrorAlert from '../../components/ErrorAlert';

const { width } = Dimensions.get('window');

// Custom hook to handle image URL generation
const useImageUrls = (variation) => {
  const [imageUrls, setImageUrls] = useState({});
  const [loadingImages, setLoadingImages] = useState(new Set());

  const loadImageUrl = useCallback(async (imagePath, key) => {
    console.log(`🖼️ loadImageUrl called for ${key}:`, imagePath);
    console.log(`🖼️ Current imageUrls:`, imageUrls);
    console.log(`🖼️ Current loadingImages:`, Array.from(loadingImages));
    
    if (!imagePath || imageUrls[key] || loadingImages.has(key)) {
      console.log(`🖼️ Skipping ${key} - already loaded or loading`);
      return;
    }

    console.log(`🖼️ Starting to load image for ${key}`);
    setLoadingImages(prev => new Set(prev).add(key));

    try {
      console.log(`🖼️ Calling imageService.getImageUrl for ${key}`);
      const url = await imageService.getImageUrl(imagePath);
      console.log(`🖼️ Got URL for ${key}:`, url);
      if (url) {
        setImageUrls(prev => {
          const newUrls = { ...prev, [key]: url };
          console.log(`🖼️ Updated imageUrls:`, newUrls);
          return newUrls;
        });
      }
    } catch (error) {
      console.error(`❌ Error loading image for ${key}:`, error);
    } finally {
      setLoadingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        console.log(`🖼️ Removed ${key} from loadingImages`);
        return newSet;
      });
    }
  }, []);

  // Load image URLs for variation images
  useEffect(() => {
    if (variation) {
      console.log('🖼️ Loading images for variation:', variation);
      const imageKeys = [
        'frontView', 'backView', 'rightView', 'leftView', 
        'closeUp1', 'closeUp2'
      ];
      
      imageKeys.forEach(key => {
        // Map the key to the actual variation property name
        const variationKey = key === 'frontView' ? 'front_view' :
                            key === 'backView' ? 'back_view' :
                            key === 'rightView' ? 'right_view' :
                            key === 'leftView' ? 'left_view' :
                            key === 'closeUp1' ? 'close_up1' :
                            key === 'closeUp2' ? 'close_up2' : key;
        
        if (variation[variationKey]) {
          console.log(`🖼️ Loading image for ${key}:`, variation[variationKey]);
          loadImageUrl(variation[variationKey], key);
        }
      });
    }
  }, [variation, loadImageUrl]);

  return { imageUrls, loadingImages };
};

const FashionDesignDetailScreen = ({ navigation, route }) => {
  const { folderId } = route.params;
  
  const [folderData, setFolderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for alerts
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Get variation data and use image loading hook
  const variation = folderData?.variations?.[0];
  const { imageUrls, loadingImages } = useImageUrls(variation);
  
  // Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  console.log('🖼️ FashionDesignDetailScreen - folderData:', folderData);
  console.log('🖼️ FashionDesignDetailScreen - variation:', variation);
  console.log('🖼️ FashionDesignDetailScreen - imageUrls:', imageUrls);
  console.log('🖼️ FashionDesignDetailScreen - loadingImages:', Array.from(loadingImages));


  // Fetch folder details
  const fetchFolderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🚀 Fetching folder details for ID:', folderId);
      const response = await folderStyleService.getFolderStyleById(folderId);
      
      console.log('✅ Folder details received:', response);
      setFolderData(response);
    } catch (error) {
      console.error('❌ Error fetching folder details:', error);
      const errorMessage = handleApiError(error);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (folderId) {
      fetchFolderDetails();
    } else {
      setError('No folder ID provided');
      setLoading(false);
    }
  }, [folderId]);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED': return '#4CAF50';
      case 'ON_HOLD': return '#FF9800';
      case 'REJECTED': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED': return 'Active';
      case 'ON_HOLD': return 'On Hold';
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

  // Handle update button press
  const handleUpdatePress = () => {
    console.log('Edit button pressed, navigating to edit screen');
    navigation.navigate('EditFashionDesign', { 
      folderId: folderId,
      folderData: folderData 
    });
  };

  // Get carousel images data
  const getCarouselImages = () => {
    if (!variation) return [];
    
    const images = [
      { key: 'frontView', title: 'Front View', path: variation.front_view },
      { key: 'backView', title: 'Back View', path: variation.back_view },
      { key: 'rightView', title: 'Right View', path: variation.right_view },
      { key: 'leftView', title: 'Left View', path: variation.left_view },
    ];
    
    // Add close-up images if they exist
    if (variation.close_up1) {
      images.push({ key: 'closeUp1', title: 'Close Up 1', path: variation.close_up1 });
    }
    if (variation.close_up2) {
      images.push({ key: 'closeUp2', title: 'Close Up 2', path: variation.close_up2 });
    }
    
    return images;
  };

  const carouselImages = getCarouselImages();

  // Navigation functions
  const goToPrevious = () => {
    setCurrentImageIndex(prev => 
      prev === 0 ? carouselImages.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex(prev => 
      prev === carouselImages.length - 1 ? 0 : prev + 1
    );
  };

  const renderImageSection = (title, imagePath, imageKey) => {
    const imageUrl = imageUrls[imageKey];
    const isImageLoading = loadingImages.has(imageKey);

    return (
      <View style={styles.imageSection}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.galleryImageContainer}>
          {isImageLoading ? (
            <View style={[styles.galleryImage, styles.imageLoadingContainer]}>
              <ActivityIndicator size="large" color={COLORS.PRIMARY} />
              <Text style={styles.imageLoadingText}>Loading image...</Text>
            </View>
          ) : (
            <Image 
              source={{ 
                uri: imageUrl || require('../../../assets/images/styles/t1.jpg')
              }} 
              style={styles.galleryImage}
              defaultSource={require('../../../assets/images/styles/t1.jpg')}
              onError={() => {
                console.log(`Failed to load image for ${title}`);
              }}
            />
          )}
        </View>
      </View>
    );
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
  if (error || !folderData) {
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
          <TouchableOpacity style={styles.retryButton} onPress={fetchFolderDetails}>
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
          <TouchableOpacity style={styles.updateButton} onPress={handleUpdatePress}>
            <MaterialIcons name="edit" size={24} color={COLORS.PRIMARY} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Main Image */}
        <View style={styles.imageContainer}>
          {loadingImages.has('frontView') ? (
            <View style={[styles.designImage, styles.imageLoadingContainer]}>
              <ActivityIndicator size="large" color={COLORS.PRIMARY} />
              <Text style={styles.imageLoadingText}>Loading image...</Text>
            </View>
          ) : (
            <Image 
              source={{ 
                uri: imageUrls.frontView || require('../../../assets/images/styles/t1.jpg')
              }} 
              style={styles.designImage}
              defaultSource={require('../../../assets/images/styles/t1.jpg')}
              onError={() => {
                console.log('Failed to load design image');
              }}
            />
          )}
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(folderData.status) }]}>
            <Text style={styles.statusText}>{getStatusText(folderData.status)}</Text>
          </View>
        </View>

        {/* Design Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.designTitle}>{folderData.title}</Text>
          <Text style={styles.designCategory}>{folderData.description || 'Fashion Design'}</Text>
          
          {/* Price and Status */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Price</Text>
              <Text style={styles.statValue}>{parseFloat(folderData.price || 0).toFixed(3)} TND</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Status</Text>
              <Text style={styles.statValue}>{getStatusText(folderData.status)}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Category</Text>
              <Text style={styles.statValue}>{folderData.categoryFS}</Text>
            </View>
          </View>

          {/* Description */}
          {folderData.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{folderData.description}</Text>
            </View>
          )}

          {/* Design Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Design Details</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Collection</Text>
                <Text style={styles.detailValue}>{folderData.collection}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Composition</Text>
                <Text style={styles.detailValue}>{folderData.composition}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Fabric</Text>
                <Text style={styles.detailValue}>{folderData.fabric}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Neckline</Text>
                <Text style={styles.detailValue}>{folderData.neckline}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Fit Type</Text>
                <Text style={styles.detailValue}>{folderData.fit_type}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Length</Text>
                <Text style={styles.detailValue}>{folderData.length}</Text>
              </View>
            </View>
          </View>

          {/* Care Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Care Instructions</Text>
            <View style={styles.careGrid}>
              <View style={styles.careItem}>
                <MaterialIcons name="local-laundry-service" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.careText}>Machine Wash: {folderData.machine_wash ? 'Yes' : 'No'}</Text>
              </View>
              <View style={styles.careItem}>
                <MaterialIcons name="wash" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.careText}>Hand Wash: {folderData.hand_wash ? 'Yes' : 'No'}</Text>
              </View>
              <View style={styles.careItem}>
                <MaterialIcons name="thermostat" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.careText}>Max Temp: {folderData.max_wash_temperature}°C</Text>
              </View>
              <View style={styles.careItem}>
                <MaterialIcons name="iron" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.careText}>Iron: {folderData.use_iron ? 'Yes' : 'No'}</Text>
              </View>
            </View>
          </View>

          {/* Color Information */}
          {variation && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Color Information</Text>
              <View style={styles.colorContainer}>
                <View style={styles.colorInfo}>
                  <Text style={styles.colorLabel}>Color Name</Text>
                  <Text style={styles.colorValue}>{variation.colorName}</Text>
                </View>
                <View style={styles.colorInfo}>
                  <Text style={styles.colorLabel}>Color Code</Text>
                  <View style={styles.colorCodeRow}>
                    <View style={[styles.colorSwatch, { backgroundColor: variation.colorCode }]} />
                    <Text style={styles.colorValue}>{variation.colorCode}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Design Views - Simple Image Display */}
          {variation && carouselImages.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Design Views</Text>
              <View style={styles.imagesContainer}>
                {carouselImages.map((image, index) => (
                  <View key={index} style={styles.imageItem}>
                    <Text style={styles.imageLabel}>{image.title}</Text>
                    <View style={styles.imageWrapper}>
                      {loadingImages.has(image.key) ? (
                        <View style={styles.imageLoadingContainer}>
                          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
                          <Text style={styles.imageLoadingText}>Loading...</Text>
                        </View>
                      ) : (
                        <Image 
                          source={{ 
                            uri: imageUrls[image.key] || require('../../../assets/images/styles/t1.jpg')
                          }} 
                          style={styles.displayImage}
                          defaultSource={require('../../../assets/images/styles/t1.jpg')}
                          onError={() => {
                            console.log('Failed to load image:', image.title);
                          }}
                        />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Timeline */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timeline</Text>
            <View style={styles.dateRow}>
              <MaterialIcons name="schedule" size={16} color="#666" />
              <Text style={styles.dateText}>Created: {formatDate(folderData.creationDate)}</Text>
            </View>
            {folderData.rejection_reason && (
              <View style={styles.rejectionContainer}>
                <MaterialIcons name="error" size={16} color="#F44336" />
                <Text style={styles.rejectionText}>Rejection Reason: {folderData.rejection_reason}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={successMessage}
        onClose={() => setShowSuccessAlert(false)}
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
  updateButton: {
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
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
    color: '#D4BFAA',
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
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  careGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  careItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  careText: {
    fontSize: 12,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  colorContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  colorInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  colorLabel: {
    fontSize: 14,
    color: '#666',
  },
  colorValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  colorCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorSwatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  // Simple Image Display Styles
  imagesContainer: {
    backgroundColor: '#fff',
    padding: 20,
  },
  imageItem: {
    marginBottom: 20,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  imageWrapper: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  displayImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageLoadingContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  imageLoadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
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
  imageGallery: {
    marginTop: 10,
  },
  imageSection: {
    marginBottom: 20,
  },
  galleryImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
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
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  imageSection: {
    marginBottom: 20,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  detailImage: {
    width: '100%',
    height: '100%',
  },
  imageLoadingContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  lastInfoRow: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  colorInfo: {
    marginTop: 10,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  colorCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 2,
    justifyContent: 'flex-end',
  },
  colorSwatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  additionalImages: {
    marginTop: 10,
  },
  statusContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  rejectionContainer: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  rejectionText: {
    color: '#d32f2f',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default FashionDesignDetailScreen;
