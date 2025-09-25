import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { designService } from '../../services/designService';
import { imageService } from '../../services/imageService';
import { handleApiError } from '../../utils';
import { ErrorAlert } from '../../components';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');
const cardWidth = (width - 60) / 2; // Account for container padding and margins

// Custom hook to handle image URL generation
const useImageUrls = (designs) => {
  const [imageUrls, setImageUrls] = useState({});
  const [loadingImages, setLoadingImages] = useState(new Set());
  const [processedDesigns, setProcessedDesigns] = useState(new Set());

  const loadImageUrl = useCallback(async (designId, imagePath) => {
    if (!imagePath || imageUrls[designId] || loadingImages.has(designId)) {
      return;
    }

    setLoadingImages(prev => new Set(prev).add(designId));

    try {
      const url = await imageService.getImageUrl(imagePath);
      if (url) {
        setImageUrls(prev => ({ ...prev, [designId]: url }));
      }
    } catch (error) {
      console.error(`Error loading image for design ${designId}:`, error);
    } finally {
      setLoadingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(designId);
        return newSet;
      });
    }
  }, []);

  // Load image URLs for new designs
  useEffect(() => {
    const newDesigns = designs.filter(design => 
      design.imagePath && 
      !processedDesigns.has(design.idDesign) &&
      !imageUrls[design.idDesign] && 
      !loadingImages.has(design.idDesign)
    );

    if (newDesigns.length > 0) {
      // Mark these designs as processed
      setProcessedDesigns(prev => {
        const newSet = new Set(prev);
        newDesigns.forEach(design => newSet.add(design.idDesign));
        return newSet;
      });

      // Load images for new designs
      newDesigns.forEach(design => {
        loadImageUrl(design.idDesign, design.imagePath);
      });
    }
  }, [designs, loadImageUrl, imageUrls, loadingImages, processedDesigns]);

  return { imageUrls, loadingImages };
};

const MyDesignsScreen = ({ navigation }) => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [allDesigns, setAllDesigns] = useState([]);
  const [approvedDesigns, setApprovedDesigns] = useState([]);
  const [pendingDesigns, setPendingDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const filters = [
    { id: 'all', label: 'All Designs' },
    { id: 'accepted', label: 'Active' },
    { id: 'on_hold', label: 'On Hold' },
  ];

  // Load all designs from API
  const loadAllDesigns = useCallback(async (page = 0, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await designService.getMyDesigns(page);
      
      if (response && response.content) {
        const newDesigns = response.content;
        
        if (page === 0 || refresh) {
          setAllDesigns(newDesigns);
        } else {
          setAllDesigns(prev => [...prev, ...newDesigns]);
        }
        
        setCurrentPage(page);
        setHasMorePages(!response.last);
      }
    } catch (error) {
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  // Load approved designs from API
  const loadApprovedDesigns = useCallback(async (page = 0, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await designService.getApprovedDesigns(page);
      
      if (response && response.content) {
        const newDesigns = response.content;
        
        if (page === 0 || refresh) {
          setApprovedDesigns(newDesigns);
        } else {
          setApprovedDesigns(prev => [...prev, ...newDesigns]);
        }
        
        setCurrentPage(page);
        setHasMorePages(!response.last);
      }
    } catch (error) {
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  // Load pending designs from API
  const loadPendingDesigns = useCallback(async (page = 0, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await designService.getPendingDesigns(page);
      
      if (response && response.content) {
        const newDesigns = response.content;
        
        if (page === 0 || refresh) {
          setPendingDesigns(newDesigns);
        } else {
          setPendingDesigns(prev => [...prev, ...newDesigns]);
        }
        
        setCurrentPage(page);
        setHasMorePages(!response.last);
      }
    } catch (error) {
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  // Load more designs based on selected filter
  const loadMoreDesigns = useCallback(() => {
    if (!loadingMore && hasMorePages) {
      switch (selectedFilter) {
        case 'all':
          loadAllDesigns(currentPage + 1);
          break;
        case 'accepted':
          loadApprovedDesigns(currentPage + 1);
          break;
        case 'on_hold':
          loadPendingDesigns(currentPage + 1);
          break;
      }
    }
  }, [loadingMore, hasMorePages, currentPage, selectedFilter, loadAllDesigns, loadApprovedDesigns, loadPendingDesigns]);

  // Refresh designs based on selected filter
  const onRefresh = useCallback(() => {
    switch (selectedFilter) {
      case 'all':
        loadAllDesigns(0, true);
        break;
      case 'accepted':
        loadApprovedDesigns(0, true);
        break;
        case 'on_hold':
        loadPendingDesigns(0, true);
        break;
    }
  }, [selectedFilter, loadAllDesigns, loadApprovedDesigns, loadPendingDesigns]);

  // Initial load
  useEffect(() => {
    loadAllDesigns(0);
  }, [loadAllDesigns]);

  // Handle filter change
  useEffect(() => {
    setCurrentPage(0);
    setHasMorePages(true);
    
    switch (selectedFilter) {
      case 'all':
        if (allDesigns.length === 0) {
          loadAllDesigns(0);
        }
        break;
      case 'accepted':
        if (approvedDesigns.length === 0) {
          loadApprovedDesigns(0);
        }
        break;
      case 'on_hold':
        if (pendingDesigns.length === 0) {
          loadPendingDesigns(0);
        }
        break;
    }
  }, [selectedFilter, allDesigns.length, approvedDesigns.length, pendingDesigns.length, loadAllDesigns, loadApprovedDesigns, loadPendingDesigns]);

  // Get current designs based on selected filter
  const getCurrentDesigns = () => {
    let designs;
    switch (selectedFilter) {
      case 'all':
        designs = allDesigns;
        break;
      case 'accepted':
        designs = approvedDesigns;
        break;
      case 'on_hold':
        designs = pendingDesigns;
        break;
      default:
        designs = allDesigns;
    }
    
    // Filter out rejected designs from all filters
    return designs.filter(design => design.status?.toLowerCase() !== 'rejected');
  };

  // Use the custom hook to handle image URLs
  const currentDesigns = getCurrentDesigns();
  const { imageUrls, loadingImages } = useImageUrls(currentDesigns);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'ACCEPTED': return '#4CAF50';
      case 'ON_HOLD':
      case 'ONHOLD': return '#FF9800';
      case 'REJECTED': return '#F44336';
      case 'PENDING': return '#2196F3';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'ACCEPTED': return 'Active';
      case 'ON_HOLD':
      case 'ONHOLD': return 'On Hold';
      case 'REJECTED': return 'Rejected';
      case 'PENDING': return 'Pending';
      default: return 'Unknown';
    }
  };

  const renderDesignCard = ({ item }) => {
    const imageUrl = imageUrls[item.idDesign];
    const isImageLoading = loadingImages.has(item.idDesign);
    const defaultImage = require('../../../assets/images/designs/elegant.png');

    return (
      <TouchableOpacity 
        style={styles.designCard}
        onPress={() => navigation.navigate('DetailDesignScreen', { designId: item.idDesign })}
      >
        <View style={styles.imageContainer}>
          {isImageLoading ? (
            <View style={[styles.designImage, styles.imageLoadingContainer]}>
              <ActivityIndicator size="small" color={COLORS.PRIMARY} />
            </View>
          ) : (
            <Image 
              source={{ 
                uri: imageUrl || item.imagePath || defaultImage
              }} 
              style={styles.designImage}
              defaultSource={defaultImage}
              onError={() => {
                console.log(`Failed to load image for design ${item.idDesign}`);
              }}
            />
          )}
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>
        <View style={styles.designInfo}>
          <Text style={styles.designTitle} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.designCategory} numberOfLines={1}>{item.description || 'Design'}</Text>
          <View style={styles.designStats}>
            <Text style={styles.designPrice}>{parseFloat(item.price || 0).toFixed(3)} TND</Text>
            <Text style={styles.designTags}>{item.tags?.length || 0} tags</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderLoadingFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#D4BFAA" />
        <Text style={styles.loadingText}>Loading more designs...</Text>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;
    
    return (
      <View style={styles.emptyState}>
        <MaterialIcons name="design-services" size={80} color="#ddd" />
        <Text style={styles.emptyStateTitle}>No Designs Found</Text>
        <Text style={styles.emptyStateDescription}>
          {selectedFilter === 'all' 
            ? "You haven't uploaded any designs yet."
            : `No ${getStatusText(selectedFilter).toLowerCase()} designs found.`
          }
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('DashboardDesigner')}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Designs</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddDesignScreen')}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Design</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScrollContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterButton,
                selectedFilter === filter.id && styles.activeFilterButton,
              ]}
              onPress={() => setSelectedFilter(filter.id)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter.id && styles.activeFilterText,
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Designs Grid */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading your designs...</Text>
        </View>
      ) : (
        <FlatList
          data={currentDesigns}
          renderItem={renderDesignCard}
          keyExtractor={(item) => item.idDesign.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.designsGrid,
            currentDesigns.length === 0 && styles.emptyGrid
          ]}
          onEndReached={loadMoreDesigns}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderLoadingFooter}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.PRIMARY]}
              tintColor={COLORS.PRIMARY}
            />
          }
        />
      )}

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
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filtersScrollContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 16,
    borderRadius: 25,
    backgroundColor: '#f5f5f5',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minWidth: 100,
    alignItems: 'center',
  },
  activeFilterButton: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  filterText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 12,
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  designsGrid: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  emptyGrid: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 60,
  },
  designCard: {
    width: cardWidth,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    marginHorizontal: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 160,
  },
  designImage: {
    width: '100%',
    height: '100%',
  },
  imageLoadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  designInfo: {
    padding: 16,
  },
  designTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  designCategory: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 16,
  },
  designStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  designPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  designTags: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  statusText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
    marginTop: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#666',
    marginTop: 20,
    marginBottom: 12,
  },
  emptyStateDescription: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default MyDesignsScreen; 