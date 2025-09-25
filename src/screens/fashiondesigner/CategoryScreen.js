import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import ProductCard from '../../components/ProductCard';
import FashionDesignerSideMenu from '../../components/FashionDesignerSideMenu';
import { COLORS } from '../../constants';
import { folderStyleService } from '../../services';
import { imageService } from '../../services/imageService';
import { SuccessAlert, ErrorAlert } from '../../components';

// Custom hook to handle image URL generation
const useImageUrls = (folders) => {
  const [imageUrls, setImageUrls] = useState({});
  const [loadingImages, setLoadingImages] = useState(new Set());
  const [processedFolders, setProcessedFolders] = useState(new Set());

  const loadImageUrl = useCallback(async (folderId, imagePath) => {
    if (!imagePath || imageUrls[folderId] || loadingImages.has(folderId)) {
      return;
    }

    setLoadingImages(prev => new Set(prev).add(folderId));

    try {
      const url = await imageService.getImageUrl(imagePath);
      if (url) {
        setImageUrls(prev => ({ ...prev, [folderId]: url }));
      }
    } catch (error) {
      console.error(`Error loading image for folder ${folderId}:`, error);
    } finally {
      setLoadingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(folderId);
        return newSet;
      });
    }
  }, []);

  // Load image URLs for new folders
  useEffect(() => {
    const newFolders = folders.filter(folder => 
      folder.imagePath && 
      !processedFolders.has(folder.id) &&
      !imageUrls[folder.id] && 
      !loadingImages.has(folder.id)
    );

    if (newFolders.length > 0) {
      // Mark these folders as processed
      setProcessedFolders(prev => {
        const newSet = new Set(prev);
        newFolders.forEach(folder => newSet.add(folder.id));
        return newSet;
      });

      // Load images for new folders
      newFolders.forEach(folder => {
        loadImageUrl(folder.id, folder.imagePath);
      });
    }
  }, [folders, loadImageUrl, imageUrls, loadingImages, processedFolders]);

  return { imageUrls, loadingImages };
};

const CategoryScreen = ({ navigation, route }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeScreen] = useState('category');
  const [folders, setFolders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  
  // Alert state
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Map display category names to backend enum values
  const getCategoryEnumValue = (displayName) => {
    const mapping = {
      'Men': 'MEN',
      'Women': 'WOMEN', 
      'Uni-Sex': 'UNI_SEX',
      'Unisex': 'UNI_SEX',
      'Kids': 'KID'
    };
    return mapping[displayName] || displayName;
  };

  // Get category from route params
  const category = route?.params?.category || 'Men';
  
  // Debug: Log the category and route params
  console.log('🔍 CategoryScreen Debug:');
  console.log('  - Route params:', route?.params);
  console.log('  - Category from route:', category);
  console.log('  - Expected enum value:', getCategoryEnumValue(category));


  const filters = [
    { id: 'all', label: 'All Designs' },
    { id: 'ACCEPTED', label: 'Active' },
    { id: 'ON_HOLD', label: 'On Hold' },
  ];

  // Transform API data to match ProductCard format
  const transformFolderToProduct = (folder) => {
    const variation = folder.variations?.[0]; // Get first variation
    const colors = folder.variations?.map(v => v.colorCode) || ['#B8C5D6'];
    
    // Debug: Log the folder data for Uni-Sex category
    if (folder.categoryFS === 'UNI_SEX' || folder.title?.toLowerCase().includes('uni')) {
      console.log('🔍 Found Uni-Sex related folder:');
      console.log('  - Title:', folder.title);
      console.log('  - CategoryFS:', folder.categoryFS);
      console.log('  - Status:', folder.status);
      console.log('  - Full folder data:', JSON.stringify(folder, null, 2));
    }
    
    return {
      id: folder.idFolder.toString(),
      name: folder.title,
      price: folder.price.toString(),
      imagePath: variation?.front_view, // Store the image path for dynamic loading
      image: require('../../../assets/images/styles/t1.jpg'), // Default image
      colors: colors,
      timestamp: formatDate(folder.creationDate),
      category: folder.categoryFS,
      status: folder.status,
      description: folder.description,
      collection: folder.collection,
      rejection_reason: folder.rejection_reason,
    };
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Fetch folders from API
  const fetchFolders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await folderStyleService.getMyFolders();
      
      console.log('🔍 Full API Response:', JSON.stringify(response, null, 2));
      
      // Check different possible response structures
      let foldersData = null;
      
      if (response?.data?.content) {
        foldersData = response.data.content;
        console.log('📁 Found data in response.data.content');
      } else if (response?.content) {
        foldersData = response.content;
        console.log('📁 Found data in response.content');
      } else if (Array.isArray(response)) {
        foldersData = response;
        console.log('📁 Found data as direct array');
      } else if (response?.data && Array.isArray(response.data)) {
        foldersData = response.data;
        console.log('📁 Found data in response.data as array');
      }
      
      if (foldersData && Array.isArray(foldersData)) {
        console.log('📁 Raw folders data:', foldersData);
        const transformedFolders = foldersData.map(transformFolderToProduct);
        console.log('🔄 Transformed folders:', transformedFolders);
        setFolders(transformedFolders);
      } else {
        console.log('❌ No valid array found in response');
        console.log('Response structure:', Object.keys(response || {}));
        setFolders([]);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
      setError('Failed to load folders. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchFolders();
    setIsRefreshing(false);
  };

  // Load data on component mount
  useEffect(() => {
    fetchFolders();
  }, []);

  // Filter products based on selected filter and category
  const filteredProducts = folders.filter(product => {
    const expectedCategoryEnum = getCategoryEnumValue(category);
    const matchesCategory = product.category === expectedCategoryEnum;
    const matchesFilter = selectedFilter === 'all' ? true : product.status === selectedFilter;
    
    // Filter out rejected folders from all filters (like MyDesignScreen)
    const isNotRejected = product.status?.toLowerCase() !== 'rejected';
    
    // Enhanced debug for Uni-Sex category
    if (product.category === 'UNI_SEX' || product.name?.toLowerCase().includes('uni')) {
      console.log('🔍 Uni-Sex Product Filtering:');
      console.log('  - Product name:', product.name);
      console.log('  - Product category:', product.category);
      console.log('  - Expected category:', expectedCategoryEnum);
      console.log('  - Category match:', matchesCategory);
      console.log('  - Product status:', product.status);
      console.log('  - Selected filter:', selectedFilter);
      console.log('  - Status match:', matchesFilter);
      console.log('  - Not rejected:', isNotRejected);
      console.log('  - Final result:', matchesCategory && matchesFilter && isNotRejected);
      console.log('---');
    }
    
    console.log(`🔍 Filtering product: ${product.name}, category: ${product.category} (expected: ${expectedCategoryEnum}), status: ${product.status} (filter: ${selectedFilter})`);
    return matchesCategory && matchesFilter && isNotRejected;
  });

  console.log(`📊 Total folders: ${folders.length}, Filtered: ${filteredProducts.length}, Category: ${category} (${getCategoryEnumValue(category)}), Filter: ${selectedFilter}`);

  // Use the custom hook to handle image URLs
  const { imageUrls, loadingImages } = useImageUrls(filteredProducts);

  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const handleProductPress = (product) => {
    // Navigate to fashion design detail screen
    console.log('Product pressed:', product);
    navigation.navigate('FashionDesignDetail', { folderId: product.id });
  };

  const handleDeletePress = (product) => {
    console.log('🗑️ Delete pressed for product:', product);
    
    // Show confirmation dialog
    Alert.alert(
      'Delete Design',
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(product),
        },
      ]
    );
  };

  const confirmDelete = async (product) => {
    try {
      console.log('🗑️ Confirming deletion for product:', product.id);
      
      // Call delete API with correct endpoint
      await folderStyleService.deleteFolderStyle(product.id);
      
      // Remove from local state
      setFolders(prevFolders => prevFolders.filter(folder => folder.id !== product.id));
      
      console.log('✅ Product deleted successfully');
      setSuccessMessage('Design deleted successfully!');
      setShowSuccessAlert(true);
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      setErrorMessage('Failed to delete design. Please try again.');
      setShowErrorAlert(true);
    }
  };

  const renderProductCard = ({ item }) => {
    const imageUrl = imageUrls[item.id];
    const isImageLoading = loadingImages.has(item.id);
    
    // Create product with dynamic image
    const productWithImage = {
      ...item,
      image: imageUrl ? { uri: imageUrl } : item.image
    };

    return (
      <View style={styles.cardContainer}>
        <ProductCard
          product={productWithImage}
          onPress={handleProductPress}
          onDeletePress={handleDeletePress}
          showStatus={false}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category}'s Collection</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddFashionDesign')}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Design</Text>
        </TouchableOpacity>
      </View>

      {/* Fixed Filters Section */}
      <View style={styles.filtersSection}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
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

      {/* Products Grid */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading folders...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={48} color="#ff4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchFolders}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productsGrid}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[COLORS.PRIMARY]}
              tintColor={COLORS.PRIMARY}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="design-services" size={80} color="#ddd" />
              <Text style={styles.emptyText}>No Designs Found</Text>
              <Text style={styles.emptySubtext}>
                {selectedFilter === 'all' 
                  ? `You haven't uploaded any ${category.toLowerCase()} designs yet.`
                  : `No ${selectedFilter.toLowerCase()} ${category.toLowerCase()} designs found.`
                }
              </Text>
            </View>
          }
        />
      )}

      {/* Side Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleMenu}
      >
        <FashionDesignerSideMenu
          navigation={navigation}
          activeScreen={activeScreen}
          onClose={toggleMenu}
        />
      </Modal>

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={successMessage}
        onClose={() => setShowSuccessAlert(false)}
        autoClose={true}
        autoCloseDelay={2000}
      />

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={errorMessage}
        onClose={() => setShowErrorAlert(false)}
      />
    </SafeAreaView>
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
  filtersSection: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filtersContainer: {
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
  cardContainer: {
    flex: 1,
    margin: 6,
  },
  productsGrid: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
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
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#666',
    marginTop: 20,
    marginBottom: 12,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default CategoryScreen;
