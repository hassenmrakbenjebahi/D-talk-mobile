import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { FilterPeriodModal, ErrorAlert, SuccessAlert } from '../../components';
import { designService } from '../../services/designService';
import { imageService } from '../../services/imageService';
import { handleApiError } from '../../utils';

const SalesOverviewScreen = ({ navigation, userType = 'designer' }) => {
  // State Management
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [firstDate, setFirstDate] = useState('01/01/2024');
  const [lastDate, setLastDate] = useState('31/12/2024');
  const [filterPeriod, setFilterPeriod] = useState('All Time');
  const [isDateFilterActive, setIsDateFilterActive] = useState(false);
  
  // API State
  const [overviewData, setOverviewData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [imageUrls, setImageUrls] = useState({});
  
  // Configuration based on user type
  const config = {
    designer: {
      title: 'Sales Overview',
      emptyStateTitle: 'No Sales Yet',
      emptyStateDescription: 'Your sales data will appear here once your designs start selling.',
      designImages: {
        bold: require('../../../assets/images/designs/bold.png'),
        elegant: require('../../../assets/images/designs/elegant.png'),
        minimalist: require('../../../assets/images/designs/minimalist.png'),
        vintage: require('../../../assets/images/designs/vintage.png'),
      }
    },
    fashionDesigner: {
      title: 'Sales Overview',
      emptyStateTitle: 'No Sales Yet',
      emptyStateDescription: 'Your sales data will appear here once your fashion designs start selling.',
      designImages: {
        bold: require('../../../assets/images/styles/t1.jpg'),
        elegant: require('../../../assets/images/styles/t1.jpg'),
        minimalist: require('../../../assets/images/styles/t1.jpg'),
        vintage: require('../../../assets/images/styles/t1.jpg'),
      }
    }
  };

  const currentConfig = config[userType];
  
  // Load overview data from API
  const loadOverviewData = useCallback(async (page = 0, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      // Only apply date filters if user has explicitly set them
      let startDate = null;
      let endDate = null;
      
      if (isDateFilterActive) {
        // Convert date format for API (DD/MM/YYYY to YYYY-MM-DD)
        const formatDateForAPI = (dateString) => {
          if (!dateString) return null;
          const [day, month, year] = dateString.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        };
        
        startDate = formatDateForAPI(firstDate);
        endDate = formatDateForAPI(lastDate);
      }

      console.log('🔍 Loading overview data:', { page, startDate, endDate, isDateFilterActive });
      
      const response = await designService.getDesignsOverview(page, 10, startDate, endDate);
      
      if (response && response.content) {
        const newData = response.content;
        
        if (page === 0 || refresh) {
          setOverviewData(newData);
        } else {
          setOverviewData(prev => [...prev, ...newData]);
        }
        
        setCurrentPage(page);
        setHasMorePages(!response.last);
        
        // Load image URLs for new data
        loadImageUrls(newData);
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
  }, [firstDate, lastDate, isDateFilterActive]);

  // Load image URLs for overview data
  const loadImageUrls = useCallback(async (data) => {
    for (const item of data) {
      if (item.imagePath && !imageUrls[item.designName]) {
        try {
          const url = await imageService.getImageUrl(item.imagePath);
          if (url) {
            setImageUrls(prev => ({ ...prev, [item.designName]: url }));
          }
        } catch (error) {
          console.error(`Error loading image for ${item.designName}:`, error);
        }
      }
    }
  }, [imageUrls]);

  // Load more data
  const loadMoreData = useCallback(() => {
    if (!loadingMore && hasMorePages) {
      loadOverviewData(currentPage + 1);
    }
  }, [loadingMore, hasMorePages, currentPage, loadOverviewData]);

  // Refresh data
  const onRefresh = useCallback(() => {
    loadOverviewData(0, true);
  }, [loadOverviewData]);

  // Initial load
  useEffect(() => {
    loadOverviewData(0);
  }, [loadOverviewData]);

  // Memoized Calculations
  const totalSales = useMemo(() => {
    return overviewData.reduce((total, item) => total + (item.totalPrice || 0), 0);
  }, [overviewData]);

  const totalPurchases = useMemo(() => {
    return overviewData.reduce((total, item) => total + (item.totalQuantity || 0), 0);
  }, [overviewData]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleFilterByDateRange = useCallback(() => {
    console.log('Filtering sales between:', firstDate, 'and', lastDate);
    setFilterPeriod(`${firstDate} - ${lastDate}`);
    setIsDateFilterActive(true);
    setShowDateFilter(false);
    // Reload data with new date range
    loadOverviewData(0, true);
  }, [firstDate, lastDate, loadOverviewData]);

  const handleClearDateFilter = useCallback(() => {
    console.log('Clearing date filter');
    setFilterPeriod('All Time');
    setIsDateFilterActive(false);
    // Reload data without date filters
    loadOverviewData(0, true);
  }, [loadOverviewData]);


  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{currentConfig.title}</Text>
          {overviewData.length > 0 && (
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryText}>
                Total Sales: ${totalSales.toFixed(2)} | {totalPurchases} Orders
              </Text>
            </View>
          )}
        </View>
      </View>
      
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowDateFilter(true)}
        >
          <View style={styles.filterIconContainer}>
            <MaterialIcons name="calendar-today" size={16} color={COLORS.TEXT_SECONDARY} />
          </View>
          <View style={styles.filterTextContainer}>
            <Text style={styles.filterButtonText}>Filter Periode</Text>
            <Text style={styles.filterPeriodText}>{filterPeriod}</Text>
          </View>
          <MaterialIcons name="keyboard-arrow-down" size={16} color={COLORS.TEXT_SECONDARY} />
        </TouchableOpacity>
        
        {isDateFilterActive && (
          <TouchableOpacity 
            style={styles.clearFilterButton}
            onPress={handleClearDateFilter}
          >
            <MaterialIcons name="clear" size={16} color={COLORS.TEXT_SECONDARY} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderSalesCard = ({ item }) => {
    const imageUrl = imageUrls[item.designName];
    const defaultImage = require('../../../assets/images/designs/elegant.png');
    
    // Format dates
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

    return (
      <View style={styles.salesCard}>
        <View style={styles.salesCardContent}>
          <View style={styles.salesCardLeft}>
            <Text style={styles.designName}>{item.designName}</Text>
            
            <View style={styles.salesDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Design Price:</Text>
                <Text style={styles.priceValue}>${(item.priceDesign || 0).toFixed(2)}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Orders:</Text>
                <View style={styles.purchasesBadge}>
                  <Text style={styles.purchasesText}>{item.orderCount || 0} Order{(item.orderCount || 0) > 1 ? 's' : ''}</Text>
                </View>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Quantity:</Text>
                <Text style={styles.detailValue}>{item.totalQuantity || 0}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Revenue:</Text>
                <Text style={styles.priceValue}>${(item.totalPrice || 0).toFixed(2)}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Last Order:</Text>
                <Text style={styles.detailValue}>{formatDate(item.orderDate)}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Created:</Text>
                <Text style={styles.detailValue}>{formatDate(item.creationDate)}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.salesCardRight}>
            <Image 
              source={{ 
                uri: imageUrl || item.imagePath || defaultImage
              }} 
              style={styles.designImage}
              defaultSource={defaultImage}
              onError={() => {
                console.log(`Failed to load image for ${item.designName}`);
              }}
            />
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="shopping-cart" size={80} color={COLORS.TEXT_LIGHT} />
      <Text style={styles.emptyStateTitle}>{currentConfig.emptyStateTitle}</Text>
      <Text style={styles.emptyStateDescription}>
        {currentConfig.emptyStateDescription}
      </Text>
    </View>
  );

  const renderLoadingFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={COLORS.PRIMARY} />
        <Text style={styles.loadingText}>Loading more data...</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      {renderHeader()}

      {/* Sales Content */}
      {loading && overviewData.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading sales overview...</Text>
        </View>
      ) : (
        <FlatList
          data={overviewData}
          renderItem={renderSalesCard}
          keyExtractor={(item, index) => `${item.designName}-${index}`}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMoreData}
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
          contentContainerStyle={styles.scrollContent}
        />
      )}

      {/* Filter Period Modal */}
      <FilterPeriodModal
        visible={showDateFilter}
        onClose={() => setShowDateFilter(false)}
        onApplyFilter={handleFilterByDateRange}
        firstDate={firstDate}
        lastDate={lastDate}
        onFirstDateChange={setFirstDate}
        onLastDateChange={setLastDate}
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
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 5,
  },
  summaryContainer: {
    marginTop: 5,
  },
  summaryText: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 120,
  },
  clearFilterButton: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  filterTextContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  filterPeriodText: {
    fontSize: 10,
    color: COLORS.TEXT_LIGHT,
    marginTop: 1,
  },
  salesContent: {
    paddingHorizontal: 20,
  },
  salesCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  salesCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  salesCardLeft: {
    flex: 1,
    marginRight: 15,
  },
  salesCardRight: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
  },
  designImage: {
    width: '100%',
    height: '100%',
  },
  designName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 10,
  },
  salesDetails: {
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ERROR,
  },
  purchasesBadge: {
    backgroundColor: '#FFE4B5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  purchasesText: {
    fontSize: 12,
    color: '#FF8C00',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  addSampleButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addSampleButtonText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 12,
    color: COLORS.TEXT_SECONDARY,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SalesOverviewScreen;
