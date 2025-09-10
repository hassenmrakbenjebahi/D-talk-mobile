import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { PaymentIssueCard, RejectedDesignCard } from '../../components';
import { designService } from '../../services/designService';
import { handleApiError } from '../../utils';
import { ErrorAlert, SuccessAlert } from '../../components';

const PolicyCenterScreen = ({ navigation, userType = 'designer' }) => {
  const [activeTab, setActiveTab] = useState('paymentIssues');
  const [rejectedDesigns, setRejectedDesigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [deletingDesignId, setDeletingDesignId] = useState(null);

  // Configuration based on user type
  const config = {
    designer: {
      title: 'Policy Center',
      paymentIssuesTitle: 'Payment issue',
      rejectedDesignsTitle: 'Rejected designs',
      learnMoreText: 'This section displays designs that were rejected by the D-TALK admin team due to policy violations.',
    },
    fashionDesigner: {
      title: 'Policy Center',
      paymentIssuesTitle: 'Payment issue',
      rejectedDesignsTitle: 'Rejected designs',
      learnMoreText: 'This section displays fashion designs that were rejected by the D-TALK admin team due to policy violations.',
    }
  };

  const currentConfig = config[userType];

  // Mock data for payment issues - updated to match Figma design
  const paymentIssues = [
    {
      id: '58496184495151611',
      paymentMethod: 'Direct Bank transfer',
      issueDescription: 'Bank Transfer Payment pending Awaiting confirmation',
      amount: '500.00',
      date: '30/10/2024',
      status: 'In review',
      statusColor: '#E0E0E0',
    },
    {
      id: '0129MSHARSANI',
      paymentMethod: 'credit card',
      issueDescription: 'Payment failed Technical error',
      amount: '590.00',
      date: '12/10/2024',
      status: 'Declined',
      statusColor: '#FFCDD2',
    },
    {
      id: '961344951561',
      paymentMethod: 'credit card',
      issueDescription: 'Payment declined Insufficient funds',
      amount: '550.00',
      date: '12/10/2024',
      status: 'Resolved',
      statusColor: '#C8E6C9',
    },
  ];

  // Load rejected designs from API
  const loadRejectedDesigns = useCallback(async (page = 0, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await designService.getRejectedDesigns(page);
      
      if (response && response.content) {
        const newDesigns = response.content;
        
        if (page === 0 || refresh) {
          setRejectedDesigns(newDesigns);
        } else {
          setRejectedDesigns(prev => [...prev, ...newDesigns]);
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

  // Load more designs
  const loadMoreDesigns = useCallback(() => {
    if (!loadingMore && hasMorePages && activeTab === 'rejectedDesigns') {
      loadRejectedDesigns(currentPage + 1);
    }
  }, [loadingMore, hasMorePages, currentPage, activeTab, loadRejectedDesigns]);

  // Refresh designs
  const onRefresh = useCallback(() => {
    if (activeTab === 'rejectedDesigns') {
      loadRejectedDesigns(0, true);
    }
  }, [activeTab, loadRejectedDesigns]);

  // Load rejected designs when tab changes
  useEffect(() => {
    if (activeTab === 'rejectedDesigns' && rejectedDesigns.length === 0) {
      loadRejectedDesigns(0);
    }
  }, [activeTab, rejectedDesigns.length, loadRejectedDesigns]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleViewDetails = (issueId) => {
    Alert.alert(
      'View Details',
      `Viewing details for issue: ${issueId}`,
      [{ text: 'OK' }]
    );
  };

  const handleLearnMore = () => {
    Alert.alert(
      'Learn More',
      'Learn more about our policy guidelines and why designs might be rejected.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteDesign = (designId) => {
    Alert.alert(
      'Delete Design',
      'Are you sure you want to delete this rejected design? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteDesign(designId) }
      ]
    );
  };

  const deleteDesign = async (designId) => {
    try {
      setDeletingDesignId(designId);
      
      console.log('🗑️ Deleting rejected design with ID:', designId);
      const response = await designService.deleteDesign(designId);
      
      console.log('✅ Rejected design deleted successfully:', response);
      
      // Remove the design from the rejected designs list
      setRejectedDesigns(prev => prev.filter(design => design.idDesign !== designId));
      
      setSuccessMessage('Rejected design deleted successfully!');
      setShowSuccessAlert(true);
    } catch (error) {
      console.error('❌ Error deleting rejected design:', error);
      const errorMessage = handleApiError(error);
      setErrorMessage(errorMessage);
      setShowErrorAlert(true);
    } finally {
      setDeletingDesignId(null);
    }
  };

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
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'paymentIssues' && styles.activeTab]}
        onPress={() => handleTabChange('paymentIssues')}
      >
        <Text style={[styles.tabText, activeTab === 'paymentIssues' && styles.activeTabText]}>
          Payment Issues
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'rejectedDesigns' && styles.activeTab]}
        onPress={() => handleTabChange('rejectedDesigns')}
      >
        <Text style={[styles.tabText, activeTab === 'rejectedDesigns' && styles.activeTabText]}>
          Rejected Designs
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPaymentIssues = () => (
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{currentConfig.paymentIssuesTitle}</Text>
      </View>

      {paymentIssues.map((issue) => (
        <PaymentIssueCard
          key={issue.id}
          issue={issue}
          onViewDetails={handleViewDetails}
        />
      ))}
    </View>
  );

  const renderLoadingFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={COLORS.PRIMARY} />
        <Text style={styles.loadingText}>Loading more designs...</Text>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;
    
    return (
      <View style={styles.emptyState}>
        <MaterialIcons name="inbox" size={80} color={COLORS.TEXT_LIGHT} />
        <Text style={styles.emptyStateTitle}>No Rejected Designs</Text>
        <Text style={styles.emptyStateText}>
          You don't have any rejected designs at the moment.
        </Text>
      </View>
    );
  };

  const renderRejectedDesigns = () => (
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{currentConfig.rejectedDesignsTitle}</Text>
      </View>

      <View style={styles.learnMoreSection}>
        <Text style={styles.learnMoreText}>
          {currentConfig.learnMoreText}{' '}
          <Text style={styles.learnMoreLink} onPress={handleLearnMore}>
            Learn more
          </Text>
        </Text>
      </View>

      {loading && rejectedDesigns.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading rejected designs...</Text>
        </View>
      ) : (
        <FlatList
          data={rejectedDesigns}
          renderItem={({ item }) => (
            <RejectedDesignCard
              key={item.idDesign}
              design={item}
              onDelete={handleDeleteDesign}
              isDeleting={deletingDesignId === item.idDesign}
            />
          )}
          keyExtractor={(item) => item.idDesign.toString()}
          showsVerticalScrollIndicator={false}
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
    </View>
  );

  // Render the main content based on active tab
  const renderMainContent = () => {
    if (activeTab === 'paymentIssues') {
      return renderPaymentIssues();
    } else {
      return renderRejectedDesigns();
    }
  };

  // If showing payment issues, render with regular View structure
  if (activeTab === 'paymentIssues') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.mainContainer}>
          {/* Header */}
          {renderHeader()}

          {/* Tabs */}
          {renderTabs()}

          {/* Content */}
          {renderMainContent()}
        </View>

        {/* Error Alert */}
        <ErrorAlert
          visible={showErrorAlert}
          message={errorMessage}
          onClose={() => setShowErrorAlert(false)}
        />

        {/* Success Alert */}
        <SuccessAlert
          visible={showSuccessAlert}
          message={successMessage}
          onClose={() => setShowSuccessAlert(false)}
          autoClose={true}
          autoCloseDelay={2000}
        />
      </SafeAreaView>
    );
  }

  // If showing rejected designs, use FlatList with ListHeaderComponent
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={rejectedDesigns}
        renderItem={({ item }) => (
          <RejectedDesignCard
            key={item.idDesign}
            design={item}
            onDelete={handleDeleteDesign}
            isDeleting={deletingDesignId === item.idDesign}
          />
        )}
        keyExtractor={(item) => item.idDesign.toString()}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMoreDesigns}
        onEndReachedThreshold={0.1}
        ListHeaderComponent={() => (
          <View>
            {/* Header */}
            {renderHeader()}

            {/* Tabs */}
            {renderTabs()}

            {/* Rejected Designs Header */}
            <View style={styles.content}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{currentConfig.rejectedDesignsTitle}</Text>
              </View>

              <View style={styles.learnMoreSection}>
                <Text style={styles.learnMoreText}>
                  {currentConfig.learnMoreText}{' '}
                  <Text style={styles.learnMoreLink} onPress={handleLearnMore}>
                    Learn more
                  </Text>
                </Text>
              </View>
            </View>
          </View>
        )}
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

      {/* Error Alert */}
      <ErrorAlert
        visible={showErrorAlert}
        message={errorMessage}
        onClose={() => setShowErrorAlert(false)}
      />

      {/* Success Alert */}
      <SuccessAlert
        visible={showSuccessAlert}
        message={successMessage}
        onClose={() => setShowSuccessAlert(false)}
        autoClose={true}
        autoCloseDelay={2000}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  mainContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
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
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.BLACK,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.TEXT_SECONDARY,
  },
  activeTabText: {
    color: COLORS.WHITE,
  },
  content: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  noIssueText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
  },
  learnMoreSection: {
    marginBottom: 20,
  },
  learnMoreText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    lineHeight: 20,
  },
  learnMoreLink: {
    color: COLORS.PRIMARY,
    textDecorationLine: 'underline',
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
    color: COLORS.TEXT_PRIMARY,
    marginTop: 20,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 15,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default PolicyCenterScreen;
