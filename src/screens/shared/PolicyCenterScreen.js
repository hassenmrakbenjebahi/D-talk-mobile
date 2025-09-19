import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  FlatList,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { PaymentIssueCard, RejectedDesignCard } from '../../components';
import { designService } from '../../services/designService';
import { bankTransactionService } from '../../services/bankTransactionService';
import { folderStyleService } from '../../services/folderStyleService';
import { handleApiError } from '../../utils';
import { ErrorAlert, SuccessAlert } from '../../components';
import { useUser } from '../../context/UserContext';

const PolicyCenterScreen = ({ navigation }) => {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('paymentIssues');
  const [rejectedDesigns, setRejectedDesigns] = useState([]);
  const [failedTransactions, setFailedTransactions] = useState([]);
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
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Check if user is a fashion designer
  const isFashionDesigner = user?.role === 'FASHIONDESIGNER';
  
  // Debug logging
  console.log('👤 User role:', user?.role);
  console.log('👤 Is fashion designer:', isFashionDesigner);

  // Configuration
  const currentConfig = {
    title: 'Policy Center',
    paymentIssuesTitle: 'Payment issue',
    rejectedDesignsTitle: 'Rejected designs',
    learnMoreText: 'This section displays designs that were rejected by the D-TALK admin team due to policy violations.',
  };

  // Load failed transactions from API
  const loadFailedTransactions = useCallback(async () => {
    try {
      setLoadingTransactions(true);
      console.log('🚀 Loading failed transactions...');
      
      const response = await bankTransactionService.getFailedTransactions();
      
      if (response && response.content) {
        const allTransactions = response.content;
        console.log('✅ All transactions loaded:', allTransactions);
        
        // Filter only ECHEC (failed) transactions
        const failedTransactionsOnly = allTransactions.filter(transaction => 
          transaction.status === 'ECHEC'
        );
        
        console.log('🔍 Filtered ECHEC transactions:', failedTransactionsOnly);
        
        // Transform API data to match PaymentIssueCard format
        const transformedTransactions = failedTransactionsOnly.map(transaction => ({
          id: transaction.idTransaction?.toString() || 'unknown',
          paymentMethod: getPaymentMethodLabel(transaction.bankAccount?.modePayment),
          issueDescription: transaction.issue || 'Payment failed - Technical error',
          amount: transaction.montant ? transaction.montant.toFixed(2) : '0.00',
          date: formatDate(transaction.date),
          status: getStatusLabel(transaction.status),
          statusColor: getStatusColor(transaction.status),
          bankAccount: transaction.bankAccount,
          // Keep original data for compatibility
          idTransaction: transaction.idTransaction,
          montant: transaction.montant
        }));
        
        setFailedTransactions(transformedTransactions);
      } else {
        console.log('⚠️ No transactions found or invalid response format');
        setFailedTransactions([]);
      }
    } catch (error) {
      console.error('❌ Error loading failed transactions:', error);
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
      setFailedTransactions([]);
    } finally {
      setLoadingTransactions(false);
    }
  }, []);

  // Helper function to get payment method label
  const getPaymentMethodLabel = (modePayment) => {
    const labels = {
      'D17': 'Direct Bank Transfer',
      'CARTE_CREDIT': 'Credit Card',
      'WESTERN': 'Western Union'
    };
    return labels[modePayment] || modePayment;
  };

  // Helper function to get status label
  const getStatusLabel = (status) => {
    const labels = {
      'ECHEC': 'Failed',
      'EN_ATTENTE': 'Pending',
      'REUSSI': 'Success'
    };
    return labels[status] || status;
  };

  // Helper function to get status color
  const getStatusColor = (status) => {
    const colors = {
      'ECHEC': '#FFCDD2', // Light red
      'EN_ATTENTE': '#E0E0E0', // Light gray
      'REUSSI': '#C8E6C9' // Light green
    };
    return colors[status] || '#E0E0E0';
  };

  // Helper function to format date - keep original format from API
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return dateString; // Keep the original format from API (YYYY-MM-DD)
  };

  // Load rejected folder styles for fashion designers
  const loadRejectedFolderStyles = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🚀 Loading rejected folder styles for fashion designer...');
      console.log('👤 User role in loadRejectedFolderStyles:', user?.role);
      
      const response = await folderStyleService.getRejectedFolderStyles();
      
      if (response && response.content && Array.isArray(response.content)) {
        console.log('✅ Rejected folder styles loaded:', response.content);
        
        // Transform API data to match RejectedDesignCard format
        const transformedFolders = response.content.map(folder => {
          const variation = folder.variations?.[0]; // Get first variation for front image
          
          return {
            idDesign: folder.idFolder,
            name: folder.title,
            imagePath: variation?.front_view, // Front view image
            rejection_reason: folder.rejection_reason,
            creationDate: folder.creationDate,
            status: folder.status,
            // Keep original data for compatibility
            originalData: folder
          };
        });
        
        setRejectedDesigns(transformedFolders);
      } else {
        console.log('⚠️ No rejected folder styles found or invalid response format');
        setRejectedDesigns([]);
      }
    } catch (error) {
      console.error('❌ Error loading rejected folder styles:', error);
      const errorMsg = handleApiError(error);
      setErrorMessage(errorMsg);
      setShowErrorAlert(true);
      setRejectedDesigns([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load rejected designs from API (for regular designers)
  const loadRejectedDesigns = useCallback(async (page = 0, refresh = false) => {
    try {
      console.log('🚀 Loading rejected designs for regular designer...');
      console.log('👤 User role in loadRejectedDesigns:', user?.role);
      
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
      if (isFashionDesigner) {
        // Fashion designers don't have pagination for folder styles
        console.log('📁 Fashion designers don\'t support pagination for folder styles');
        return;
      } else {
        loadRejectedDesigns(currentPage + 1);
      }
    }
  }, [loadingMore, hasMorePages, currentPage, activeTab, isFashionDesigner, loadRejectedDesigns]);

  // Refresh data based on active tab
  const onRefresh = useCallback(() => {
    console.log('🔄 onRefresh called - activeTab:', activeTab, 'isFashionDesigner:', isFashionDesigner);
    
    if (activeTab === 'rejectedDesigns') {
      if (isFashionDesigner) {
        console.log('📁 Refreshing folder styles for fashion designer');
        loadRejectedFolderStyles();
      } else {
        console.log('🎨 Refreshing designs for regular designer');
        loadRejectedDesigns(0, true);
      }
    } else if (activeTab === 'paymentIssues') {
      setRefreshing(true);
      loadFailedTransactions().finally(() => {
        setRefreshing(false);
      });
    }
  }, [activeTab, isFashionDesigner, loadRejectedDesigns, loadRejectedFolderStyles, loadFailedTransactions]);

  // Load data when tab changes
  useEffect(() => {
    console.log('🔄 useEffect triggered - activeTab:', activeTab, 'isFashionDesigner:', isFashionDesigner, 'rejectedDesigns.length:', rejectedDesigns.length);
    
    if (activeTab === 'rejectedDesigns' && rejectedDesigns.length === 0) {
      if (isFashionDesigner) {
        console.log('📁 Calling loadRejectedFolderStyles for fashion designer');
        loadRejectedFolderStyles();
      } else {
        console.log('🎨 Calling loadRejectedDesigns for regular designer');
        loadRejectedDesigns(0);
      }
    } else if (activeTab === 'paymentIssues' && failedTransactions.length === 0) {
      loadFailedTransactions();
    }
  }, [activeTab, isFashionDesigner, rejectedDesigns.length, failedTransactions.length, loadRejectedDesigns, loadRejectedFolderStyles, loadFailedTransactions]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleTabChange = (tab) => {
    console.log('🔄 Tab changed to:', tab);
    setActiveTab(tab);
  };


  const handleLearnMore = () => {
    if (isFashionDesigner) {
      // For fashion designers, navigate to guidelines screen
      navigation.navigate('FashionDesignGuidelines');
    } else {
      // For regular designers, show alert
      Alert.alert(
        'Learn More',
        'Learn more about our policy guidelines and why designs might be rejected.',
        [{ text: 'OK' }]
      );
    }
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
      
      // Use appropriate service based on user type
      if (isFashionDesigner) {
        await folderStyleService.deleteFolderStyle(designId);
      } else {
        await designService.deleteDesign(designId);
      }
      
      console.log('✅ Rejected design deleted successfully');
      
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

      {loadingTransactions ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading payment issues...</Text>
        </View>
      ) : failedTransactions.length > 0 ? (
        failedTransactions.map((issue) => (
        <PaymentIssueCard
          key={issue.id}
          issue={issue}
          />
        ))
      ) : (
        <View style={styles.emptyState}>
          <MaterialIcons name="payment" size={80} color={COLORS.TEXT_LIGHT} />
          <Text style={styles.emptyStateTitle}>No Payment Issues</Text>
          <Text style={styles.emptyStateText}>
            You don't have any failed payment transactions at the moment.
          </Text>
        </View>
      )}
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

  // If showing payment issues, render with ScrollView and refresh control
  if (activeTab === 'paymentIssues') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.mainContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.PRIMARY]}
              tintColor={COLORS.PRIMARY}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          {renderHeader()}

          {/* Tabs */}
          {renderTabs()}

          {/* Content */}
          {renderMainContent()}
        </ScrollView>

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
