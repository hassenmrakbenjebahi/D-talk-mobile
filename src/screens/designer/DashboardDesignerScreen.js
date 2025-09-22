import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import SideMenu from '../../components/SideMenu';
import FashionDesignerSideMenu from '../../components/FashionDesignerSideMenu';
import NotificationIcon from '../../components/NotificationIcon';
import { useLogout } from '../../hooks';
import { COLORS } from '../../constants';
import {
  KPICard,
  StatCard,
  ChartCard,
  PieChart,
  BarChart,
  ArtworkCarousel,
  MonthlyComparison,
  EmptyDashboardState,
} from '../../components/dashboard';
import FilterPeriodModal from '../../components/FilterPeriodModal';
import { dashboardService } from '../../services';
import { useUser } from '../../context';

const DashboardDesignerScreen = ({ navigation, route }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [activeScreen] = useState('dashboard');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [firstDate, setFirstDate] = useState(null);
  const [lastDate, setLastDate] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState('All Time');
  const [hasDateFilter, setHasDateFilter] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Get user context
  const { isFashionDesigner, userRole } = useUser();
  
  // Debug logging
  console.log('🔍 Dashboard - userRole:', userRole);
  console.log('🔍 Dashboard - isFashionDesigner:', isFashionDesigner);

  // Use logout hook with navigation
  const { confirmLogout } = useLogout();

  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const closeMenu = () => {
    setIsMenuVisible(false);
  };

  // Fetch dashboard data from API
  const fetchDashboardData = async (useDateFilter = false) => {
    try {
      setLoading(true);
      
      let startDate = null;
      let endDate = null;
      
      // Only apply date filter if user has selected dates and useDateFilter is true
      if (useDateFilter && hasDateFilter && firstDate && lastDate) {
        // Convert dates from DD/MM/YYYY to YYYY-MM-DD format for API
        const convertDateFormat = (dateStr) => {
          if (!dateStr) return null;
          const [day, month, year] = dateStr.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        };
        
        startDate = convertDateFormat(firstDate);
        endDate = convertDateFormat(lastDate);
      }
      
      const response = await dashboardService.getDesignerStats(startDate, endDate);
      setDashboardData(response);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Alert.alert(
        'Error',
        'Failed to load dashboard data. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load data on component mount (without date filter)
  useEffect(() => {
    fetchDashboardData(false); // No date filter on initial load
  }, []);

  // Refresh data (maintain current filter state)
  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData(hasDateFilter); // Use current filter state on refresh
  };

  // Handle filter application (with date filter)
  const handleApplyFilter = () => {
    setIsFilterModalVisible(false);
    setHasDateFilter(true); // Mark that user has applied date filter
    fetchDashboardData(true); // Apply date filter when user selects dates
  };

  // Handle clearing date filter
  const handleClearFilter = () => {
    setFirstDate(null);
    setLastDate(null);
    setFilterPeriod('All Time');
    setHasDateFilter(false);
    fetchDashboardData(false); // Load all data without date filter
  };

  // Handle artwork press
  const handleArtworkPress = (artwork) => {
    navigation.navigate('DetailDesign', { designId: artwork.id });
  };

  // Handle navigation to different screens
  const handleNavigateToDesigns = () => {
    if (isFashionDesigner) {
      navigation.navigate('CategoryScreen');
    } else {
      navigation.navigate('MyDesigns');
    }
  };

  const handleNavigateToPendingDesigns = () => {
    if (isFashionDesigner) {
      navigation.navigate('CategoryScreen');
    } else {
      navigation.navigate('MyDesigns', { filter: 'pending' });
    }
  };

  // Check if we have data to display
  const hasData = dashboardData && (
    dashboardData.totalEarnings > 0 || 
    dashboardData.totalSales > 0 || 
    (dashboardData.categorySales && dashboardData.categorySales.length > 0)
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuButton} onPress={toggleMenu}>
          <MaterialIcons name="menu" size={24} color={COLORS.TEXT_PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dashboard Overview</Text>
        <View style={styles.headerActions}>
          <NotificationIcon navigation={navigation} />
          <TouchableOpacity style={styles.logoutButton} onPress={() => confirmLogout(navigation)}>
            <MaterialIcons name="logout" size={24} color={COLORS.TEXT_PRIMARY} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Section - Only show when there's data */}
      {hasData && (
        <View style={styles.filterSection}>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setIsFilterModalVisible(true)}
          >
            <View style={styles.filterIconContainer}>
              <MaterialIcons name="calendar-today" size={16} color={COLORS.TEXT_SECONDARY} />
            </View>
            <View style={styles.filterTextContainer}>
              <Text style={styles.filterButtonText}>Filter Periode</Text>
              <Text style={styles.filterPeriodText}>
                {hasDateFilter && firstDate && lastDate 
                  ? `${firstDate} - ${lastDate}` 
                  : filterPeriod
                }
              </Text>
            </View>
            <MaterialIcons name="keyboard-arrow-down" size={16} color={COLORS.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard data...</Text>
        </View>
      ) : !hasData ? (
        <EmptyDashboardState onRefresh={onRefresh} />
      ) : (
        <ScrollView 
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
        {/* KPI Cards */}
        <View style={styles.kpiContainer}>
          <KPICard
            title="Earning"
            value={dashboardData.totalEarnings || 0}
            period="Today"
            icon="attach-money"
            trend={true}
            trendValue={10}
          />
          <KPICard
            title="Sales"
            value={dashboardData.totalSales || 0}
            period="Today"
            icon="shopping-bag"
            trend={true}
            trendValue={5}
          />
        </View>

          {/* Design Status Cards */}
          <View style={styles.statContainer}>
            <StatCard
              title="Design Collection"
              value={`${dashboardData.approvedDesigns || 0} Designs`}
              icon="collections"
              onPress={handleNavigateToDesigns}
            />
            <StatCard
              title="Design Pending"
              value={`${dashboardData.pendingDesigns || 0} In process`}
              icon="schedule"
              onPress={handleNavigateToPendingDesigns}
            />
          </View>

          {/* Sales by Design Category Chart */}
          <View style={styles.chartContainer}>
            <ChartCard title="Sales by Design Category" height={320}>
              <PieChart data={dashboardData.categorySales || []} />
            </ChartCard>
          </View>

          {/* Monthly Revenue Chart */}
          <View style={styles.chartContainer}>
            <ChartCard title="Monthly Revenue" subtitle="Jun-Nov, 2024" height={300}>
              <BarChart 
                data={dashboardData.monthlyRevenues || []} 
                title=""
              />
            </ChartCard>
          </View>

          {/* Artwork Carousels */}
          {dashboardData.topSellingDesigns && dashboardData.topSellingDesigns.length > 0 && (
            <View style={styles.artworkContainer}>
              <ArtworkCarousel
                title="5 Best seller Artworks"
                data={dashboardData.topSellingDesigns}
                onItemPress={handleArtworkPress}
              />
            </View>
          )}

        {/* Monthly Comparison */}
        <View style={styles.comparisonContainer}>
          <MonthlyComparison
            salesGrowth={dashboardData.monthlySalesGrowth || 0}
          />
        </View>
        </ScrollView>
      )}

      {/* Side Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeMenu}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.menuContainer}>
            {isFashionDesigner ? (
              <>
                {console.log('🎨 Using FashionDesignerSideMenu')}
                <FashionDesignerSideMenu
                  navigation={navigation}
                  activeScreen={activeScreen}
                  onClose={closeMenu}
                />
              </>
            ) : (
              <>
                {console.log('👨‍💻 Using Designer SideMenu')}
                <SideMenu
                  navigation={navigation}
                  activeScreen={activeScreen}
                  onClose={closeMenu}
                />
              </>
            )}
          </View>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={closeMenu}
            activeOpacity={1}
          />
        </View>
      </Modal>

      {/* Filter Period Modal */}
      <FilterPeriodModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        onApplyFilter={handleApplyFilter}
        onClearFilter={handleClearFilter}
        firstDate={firstDate}
        lastDate={lastDate}
        onFirstDateChange={setFirstDate}
        onLastDateChange={setLastDate}
        hasActiveFilter={hasDateFilter}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  menuButton: {
    padding: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
    marginLeft: 12,
    letterSpacing: 0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutButton: {
    padding: 10,
  },
  filterSection: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
    alignItems: 'flex-end',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  filterIconContainer: {
    marginRight: 8,
  },
  filterTextContainer: {
    marginRight: 6,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
    lineHeight: 14,
  },
  filterPeriodText: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '400',
    lineHeight: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 24,
    paddingBottom: 24,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  kpiContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 8,
  },
  statContainer: {
    marginBottom: 24,
    gap: 8,
  },
  chartContainer: {
    marginBottom: 24,
  },
  artworkContainer: {
    marginBottom: 24,
  },
  comparisonContainer: {
    marginBottom: 24,
  },
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
  },
  menuContainer: {
    zIndex: 1000,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});

export default DashboardDesignerScreen; 