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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { designService } from '../../services/designService';
import { handleApiError } from '../../utils';
import { ErrorAlert } from '../../components';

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
    { id: 'ACTIVE', label: 'Active' },
    { id: 'ON_HOLD', label: 'On Hold' },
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
        case 'ACTIVE':
          loadApprovedDesigns(currentPage + 1);
          break;
        case 'ON_HOLD':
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
      case 'ACTIVE':
        loadApprovedDesigns(0, true);
        break;
      case 'ON_HOLD':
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
      case 'ACTIVE':
        if (approvedDesigns.length === 0) {
          loadApprovedDesigns(0);
        }
        break;
      case 'ON_HOLD':
        if (pendingDesigns.length === 0) {
          loadPendingDesigns(0);
        }
        break;
    }
  }, [selectedFilter, allDesigns.length, approvedDesigns.length, pendingDesigns.length, loadAllDesigns, loadApprovedDesigns, loadPendingDesigns]);

  // Get current designs based on selected filter
  const getCurrentDesigns = () => {
    switch (selectedFilter) {
      case 'all':
        return allDesigns;
      case 'ACTIVE':
        return approvedDesigns;
      case 'ON_HOLD':
        return pendingDesigns;
      default:
        return allDesigns;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return '#4CAF50';
      case 'ON_HOLD': return '#FF9800';
      case 'REJECTED': return '#F44336';
      case 'PENDING': return '#2196F3';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'ACTIVE': return 'Active';
      case 'ON_HOLD': return 'On Hold';
      case 'REJECTED': return 'Rejected';
      case 'PENDING': return 'Pending';
      default: return 'Unknown';
    }
  };

  const renderDesignCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.designCard}
      onPress={() => navigation.navigate('DetailDesignScreen', { design: item })}
    >
      <Image 
        source={{ 
          uri: `http://192.168.178.88:8089/api/v1/design/images/${item.imagePath}` 
        }} 
        style={styles.designImage}
        defaultSource={require('../../../assets/images/designs/elegant.png')}
      />
      <View style={styles.designInfo}>
        <Text style={styles.designTitle}>{item.name}</Text>
        <Text style={styles.designCategory}>{item.description || 'Design'}</Text>
        <View style={styles.designStats}>
          <Text style={styles.designPrice}>${item.price}</Text>
          <Text style={styles.designSales}>{item.tags?.length || 0} tags</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderLoadingFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#8B4513" />
        <Text style={styles.loadingText}>Loading more designs...</Text>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;
    
    return (
      <View style={styles.emptyState}>
        <MaterialIcons name="design-services" size={60} color="#ddd" />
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
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Add Design</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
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

      {/* Designs Grid */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Loading your designs...</Text>
        </View>
      ) : (
        <FlatList
          data={getCurrentDesigns()}
          renderItem={renderDesignCard}
          keyExtractor={(item) => item.idDesign.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.designsGrid,
            getCurrentDesigns().length === 0 && styles.emptyGrid
          ]}
          onEndReached={loadMoreDesigns}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderLoadingFooter}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#8B4513']}
              tintColor="#8B4513"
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B4513',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 0,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
  },
  activeFilterButton: {
    backgroundColor: '#8B4513',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 10,
    color: '#666',
    fontSize: 14,
  },
  designsGrid: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
  },
  emptyGrid: {
    flex: 1,
  },
  designCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 4,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  designImage: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    marginBottom: 10,
  },
  designInfo: {
    flex: 1,
  },
  designTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  designCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  designStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  designPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  designSales: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default MyDesignsScreen; 