import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { FilterPeriodModal } from '../../components';

const SalesOverviewScreen = ({ navigation, userType = 'designer' }) => {
  // State Management
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [firstDate, setFirstDate] = useState('01/01/2024');
  const [lastDate, setLastDate] = useState('31/12/2024');
  const [filterPeriod, setFilterPeriod] = useState('Recent');
  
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
  
  const [salesData, setSalesData] = useState([
    {
      id: 'SALE001',
      designName: userType === 'designer' ? 'Bold Design' : 'Basic Tshirt',
      designImage: currentConfig.designImages.bold,
      singlePrice: 150.00,
      purchases: 1,
      totalSalePrice: 150.00,
      saleDate: '20/06/2024',
      uploadDate: '05/06/2024',
    },
    {
      id: 'SALE002',
      designName: userType === 'designer' ? 'Elegant Style' : 'Basic Shirt',
      designImage: currentConfig.designImages.elegant,
      singlePrice: 100.00,
      purchases: 2,
      totalSalePrice: 200.00,
      saleDate: '15/08/2024',
      uploadDate: '30/07/2024',
    },
    {
      id: 'SALE003',
      designName: userType === 'designer' ? 'Minimalist Art' : 'Casual Hoodie',
      designImage: currentConfig.designImages.minimalist,
      singlePrice: 200.00,
      purchases: 3,
      totalSalePrice: 600.00,
      saleDate: '10/09/2024',
      uploadDate: '25/08/2024',
    },
    {
      id: 'SALE004',
      designName: userType === 'designer' ? 'Vintage Collection' : 'Denim Jacket',
      designImage: currentConfig.designImages.vintage,
      singlePrice: 180.00,
      purchases: 1,
      totalSalePrice: 180.00,
      saleDate: '05/10/2024',
      uploadDate: '20/09/2024',
    },
  ]);

  // Memoized Calculations
  const totalSales = useMemo(() => {
    return salesData.reduce((total, sale) => total + sale.totalSalePrice, 0);
  }, [salesData]);

  const totalPurchases = useMemo(() => {
    return salesData.reduce((total, sale) => total + sale.purchases, 0);
  }, [salesData]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleFilterByDateRange = useCallback(() => {
    console.log('Filtering sales between:', firstDate, 'and', lastDate);
    setFilterPeriod(`${firstDate} - ${lastDate}`);
    setShowDateFilter(false);
  }, [firstDate, lastDate]);

  const handleEmptyStateClick = useCallback(() => {
    Alert.alert(
      'Empty Sales Overview',
      `This page is currently empty. Sales data will appear here once your ${userType === 'designer' ? 'designs' : 'fashion designs'} start selling.`,
      [
        { text: 'OK' },
        { 
          text: 'Add Sample Data', 
          onPress: () => {
            // Add sample data for demonstration
            setSalesData([
              {
                id: 'SALE001',
                designName: userType === 'designer' ? 'Bold Design' : 'Basic Tshirt',
                designImage: currentConfig.designImages.bold,
                singlePrice: 150.00,
                purchases: 1,
                totalSalePrice: 150.00,
                saleDate: '20/06/2024',
                uploadDate: '05/06/2024',
              },
              {
                id: 'SALE002',
                designName: userType === 'designer' ? 'Elegant Style' : 'Basic Shirt',
                designImage: currentConfig.designImages.elegant,
                singlePrice: 100.00,
                purchases: 2,
                totalSalePrice: 200.00,
                saleDate: '15/08/2024',
                uploadDate: '30/07/2024',
              },
              {
                id: 'SALE003',
                designName: userType === 'designer' ? 'Minimalist Art' : 'Casual Hoodie',
                designImage: currentConfig.designImages.minimalist,
                singlePrice: 200.00,
                purchases: 3,
                totalSalePrice: 600.00,
                saleDate: '10/09/2024',
                uploadDate: '25/08/2024',
              },
              {
                id: 'SALE004',
                designName: userType === 'designer' ? 'Vintage Collection' : 'Denim Jacket',
                designImage: currentConfig.designImages.vintage,
                singlePrice: 180.00,
                purchases: 1,
                totalSalePrice: 180.00,
                saleDate: '05/10/2024',
                uploadDate: '20/09/2024',
              },
            ]);
          }
        }
      ]
    );
  }, [userType, currentConfig]);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{currentConfig.title}</Text>
          {salesData.length === 0 && (
            <TouchableOpacity onPress={handleEmptyStateClick}>
              <Text style={styles.emptyStateText}>
                Click here If Sales Overview Page is EMPTY
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      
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
    </View>
  );

  const renderSalesCard = (sale) => (
    <View key={sale.id} style={styles.salesCard}>
      <View style={styles.salesCardContent}>
        <View style={styles.salesCardLeft}>
          <Text style={styles.designName}>{sale.designName}</Text>
          
          <View style={styles.salesDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Single Price:</Text>
              <Text style={styles.priceValue}>{sale.singlePrice.toFixed(2)} TND</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Time Sold:</Text>
              <View style={styles.purchasesBadge}>
                <Text style={styles.purchasesText}>{sale.purchases} Purchase{sale.purchases > 1 ? 's' : ''}</Text>
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total Sale Price:</Text>
              <Text style={styles.priceValue}>{sale.totalSalePrice.toFixed(2)} TND</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Sale Date:</Text>
              <Text style={styles.detailValue}>{sale.saleDate}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Upload Date:</Text>
              <Text style={styles.detailValue}>{sale.uploadDate}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.salesCardRight}>
          <Image source={sale.designImage} style={styles.designImage} />
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="shopping-cart" size={80} color={COLORS.TEXT_LIGHT} />
      <Text style={styles.emptyStateTitle}>{currentConfig.emptyStateTitle}</Text>
      <Text style={styles.emptyStateDescription}>
        {currentConfig.emptyStateDescription}
      </Text>
      <TouchableOpacity style={styles.addSampleButton} onPress={handleEmptyStateClick}>
        <Text style={styles.addSampleButtonText}>Add Sample Data</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        {renderHeader()}

        {/* Sales Content */}
        {salesData.length > 0 ? (
          <View style={styles.salesContent}>
            {salesData.map(renderSalesCard)}
          </View>
        ) : (
          renderEmptyState()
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
      </ScrollView>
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
  emptyStateText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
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
});

export default SalesOverviewScreen;
