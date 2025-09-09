import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { FilterPeriodModal } from '../../components';
import { earningService } from '../../services';

const EarningScreen = ({ navigation, userType = 'designer' }) => {
  // State for earnings data
  const [currentEarnings, setCurrentEarnings] = useState(0);
  const [paymentThreshold] = useState(100000); // 100,000 TND
  const [earningsMessage, setEarningsMessage] = useState('');
  const [loadingEarnings, setLoadingEarnings] = useState(true);
  
  // State for transactions
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreTransactions, setHasMoreTransactions] = useState(true);
  
  // State for date filtering
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [firstDate, setFirstDate] = useState('01/01/2024');
  const [lastDate, setLastDate] = useState('31/12/2024');
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [isFiltered, setIsFiltered] = useState(false);

  // Configuration based on user type
  const config = {
    designer: {
      title: 'Earning',
      motivationText: 'Keep Inspiring With Your Designs & Reach Your Payout!',
      withdrawScreen: 'Withdraw',
      withdrawSuccessScreen: 'WithdrawSuccess',
    },
    fashionDesigner: {
      title: 'Earning',
      motivationText: 'Keep Inspiring With Your Fashion Designs & Reach Your Payout!',
      withdrawScreen: 'FashionDesignerWithdraw',
      withdrawSuccessScreen: 'FashionDesignerWithdrawSuccess',
    }
  };

  const currentConfig = config[userType];

  // Load earnings data on component mount
  useEffect(() => {
    loadEarningsData();
    loadTransactions();
  }, []);

  // Load earnings data from API
  const loadEarningsData = async () => {
    try {
      setLoadingEarnings(true);
      const response = await earningService.getSold(userType);
      
      if (response && response.data !== undefined) {
        setCurrentEarnings(response.data);
        setEarningsMessage(response.message || '');
      }
    } catch (error) {
      console.error('Error loading earnings:', error);
      Alert.alert('Error', 'Failed to load earnings data. Please try again.');
    } finally {
      setLoadingEarnings(false);
    }
  };

  // Load transactions from API
  const loadTransactions = async (page = 0, reset = false) => {
    try {
      setLoadingTransactions(true);
      const response = await earningService.getTransactions({ page, userType });
      
      if (response && response.data) {
        // Handle Page<BankTransaction> structure
        const pageData = response.data;
        const newTransactions = pageData.content || pageData;
        
        if (reset) {
          setTransactions(newTransactions);
        } else {
          setTransactions(prev => [...prev, ...newTransactions]);
        }
        
        // Check if there are more pages using Page structure
        const totalPages = pageData.totalPages || 0;
        const isLastPage = pageData.last || false;
        setHasMoreTransactions(!isLastPage && page < totalPages - 1);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
      Alert.alert('Error', 'Failed to load transactions. Please try again.');
    } finally {
      setLoadingTransactions(false);
    }
  };

  // Load more transactions (pagination)
  const loadMoreTransactions = () => {
    if (!loadingTransactions && hasMoreTransactions) {
      loadTransactions(currentPage + 1, false);
    }
  };

  // Calculate progress percentage
  const progressPercentage = Math.min((currentEarnings / paymentThreshold) * 100, 100);

  // Check if withdraw button should be enabled (100 TND or more)
  const canWithdraw = currentEarnings >= 100;

  const handleBack = () => {
    navigation.goBack();
  };

  const handleWithdraw = () => {
    if (canWithdraw) {
      // Navigate to WithdrawScreen with current earnings data
      navigation.navigate(currentConfig.withdrawScreen, {
        currentEarnings,
        paymentThreshold,
        canWithdraw,
      });
    } else {
      console.log('Earnings must reach 100 TND to withdraw');
    }
  };

  const handleAddPaymentMethod = () => {
    // Navigate to payment method screen
    console.log('Add payment method');
  };

  const handleFilterByDateRange = async () => {
    try {
      setLoadingTransactions(true);
      console.log('Filtering transactions between:', firstDate, 'and', lastDate);

      // Convert date format from DD/MM/YYYY to YYYY-MM-DD for API
      const formatDateForAPI = (dateStr) => {
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      };

      const startDate = formatDateForAPI(firstDate);
      const endDate = formatDateForAPI(lastDate);

      const response = await earningService.getTransactions({
        page: 0,
        startDate,
        endDate,
        userType
      });

      if (response && response.data) {
        // Handle Page<BankTransaction> structure for filtered data
        const pageData = response.data;
        const filteredData = pageData.content || pageData;
        setFilteredTransactions(filteredData);
        setIsFiltered(true);
      }
    } catch (error) {
      console.error('Error filtering transactions:', error);
      Alert.alert('Error', 'Failed to filter transactions. Please try again.');
    } finally {
      setLoadingTransactions(false);
      setShowDateFilter(false);
    }
  };

  // Clear date filter and reload all transactions
  const clearDateFilter = () => {
    setIsFiltered(false);
    setFilteredTransactions([]);
    setCurrentPage(0);
    setHasMoreTransactions(true);
    loadTransactions(0, true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{currentConfig.title}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Informational Text */}
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            Track your earnings, view payment history, and manage your withdrawal settings
          </Text>
        </View>

        {/* Your Earnings Section */}
        <View style={styles.earningsCard}>
          <Text style={styles.earningsTitle}>Your Earnings</Text>

          <View style={styles.earningsContent}>
            <View style={styles.earningsLeft}>
              <View style={styles.earningsIllustration}>
                <MaterialIcons name="person" size={40} color={COLORS.INFO} />
                <MaterialIcons name="lightbulb" size={24} color={COLORS.WARNING} style={styles.lightbulbIcon} />
                <View style={styles.coinsContainer}>
                  <MaterialIcons name="monetization-on" size={16} color={COLORS.WARNING} />
                  <MaterialIcons name="monetization-on" size={16} color={COLORS.WARNING} />
                  <MaterialIcons name="monetization-on" size={16} color={COLORS.WARNING} />
                </View>
              </View>
            </View>

            <View style={styles.earningsRight}>
              <View style={styles.currencyIllustration}>
                <MaterialIcons name="attach-money" size={32} color={COLORS.SUCCESS} />
                <MaterialIcons name="attach-money" size={28} color={COLORS.SUCCESS} />
                <MaterialIcons name="attach-money" size={24} color={COLORS.SUCCESS} />
              </View>
            </View>
          </View>

          {loadingEarnings ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.PRIMARY} />
              <Text style={styles.loadingText}>Loading earnings...</Text>
            </View>
          ) : (
            <Text style={styles.earningsAmount}>
              {currentEarnings.toLocaleString()} TND
            </Text>
          )}

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progressPercentage}%` }
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              You're {progressPercentage.toFixed(1)}% of your payment threshold
            </Text>
            <Text style={styles.thresholdText}>
              Payment threshold: {paymentThreshold.toLocaleString()} TND
            </Text>
          </View>

          <TouchableOpacity style={styles.motivationLink}>
            <Text style={styles.motivationText}>
              {currentConfig.motivationText}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Withdraw Section */}
        <View style={styles.withdrawSection}>
          <TouchableOpacity
            style={[
              styles.withdrawButton,
              canWithdraw && styles.withdrawButtonActive
            ]}
            onPress={handleWithdraw}
            disabled={!canWithdraw}
          >
            <Text style={[
              styles.withdrawButtonText,
              canWithdraw && styles.withdrawButtonTextActive
            ]}>
              Withdraw
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addPaymentMethod} onPress={handleAddPaymentMethod}>
            <Text style={styles.addPaymentMethodText}>
              Add a payment method to receive your earning
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions Section */}
        <View style={styles.transactionsSection}>
          <View style={styles.transactionsHeader}>
            <Text style={styles.transactionsTitle}>Recent Transaction:</Text>

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowDateFilter(true)}
            >
              <MaterialIcons name="calendar-today" size={16} color={COLORS.TEXT_SECONDARY} />
              <Text style={styles.filterButtonText}>Filter Period</Text>
              <MaterialIcons name="keyboard-arrow-down" size={16} color={COLORS.TEXT_SECONDARY} />
            </TouchableOpacity>
          </View>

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


          {/* Loading indicator for transactions */}
          {loadingTransactions && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={COLORS.PRIMARY} />
              <Text style={styles.loadingText}>Loading transactions...</Text>
            </View>
          )}

          {/* Clear filter button when filtered */}
          {isFiltered && (
            <TouchableOpacity style={styles.clearFilterButton} onPress={clearDateFilter}>
              <Text style={styles.clearFilterText}>Clear Filter</Text>
            </TouchableOpacity>
          )}

          {/* Transactions List */}
          {!loadingTransactions && (
            <>
              {/* Filtered Transactions */}
              {isFiltered && filteredTransactions.length > 0 && (
                <View style={styles.filteredTransactions}>
                  <Text style={styles.filteredTitle}>
                    Transactions from {firstDate} to {lastDate}:
                  </Text>
                  {filteredTransactions.map((transaction, index) => (
                    <View key={transaction.idTransaction || index} style={styles.transactionItem}>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Transaction ID:</Text>
                        <Text style={styles.transactionValue}>{transaction.idTransaction || 'N/A'}</Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Date:</Text>
                        <Text style={styles.transactionValue}>
                          {transaction.date ? 
                            new Date(transaction.date).toLocaleDateString() : 
                            'N/A'
                          }
                        </Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Amount:</Text>
                        <Text style={styles.transactionValue}>
                          {transaction.montant ? `${transaction.montant} TND` : 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Status:</Text>
                        <Text style={[
                          styles.transactionValue,
                          (transaction.status === 'COMPLETED' || transaction.status === 'COMPLETE') && styles.statusCompleted,
                          (transaction.status === 'EN_ATTENTE' || transaction.status === 'PENDING') && styles.statusPending,
                          (transaction.status === 'FAILED' || transaction.status === 'ECHEC') && styles.statusFailed,
                        ]}>
                          {transaction.status || 'N/A'}
                        </Text>
                      </View>
                      {transaction.issue && (
                        <View style={styles.transactionRow}>
                          <Text style={styles.transactionLabel}>Issue:</Text>
                          <Text style={styles.transactionValue}>{transaction.issue}</Text>
                        </View>
                      )}
                      {transaction.bankAccount && (
                        <View style={styles.transactionRow}>
                          <Text style={styles.transactionLabel}>Bank:</Text>
                          <Text style={styles.transactionValue}>
                            {transaction.bankAccount.bankName || 'N/A'}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}

              {/* All Transactions */}
              {!isFiltered && transactions.length > 0 && (
                <View style={styles.filteredTransactions}>
                  <Text style={styles.filteredTitle}>Recent Transactions:</Text>
                  {transactions.map((transaction, index) => (
                    <View key={transaction.idTransaction || index} style={styles.transactionItem}>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Transaction ID:</Text>
                        <Text style={styles.transactionValue}>{transaction.idTransaction || 'N/A'}</Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Date:</Text>
                        <Text style={styles.transactionValue}>
                          {transaction.date ? 
                            new Date(transaction.date).toLocaleDateString() : 
                            'N/A'
                          }
                        </Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Amount:</Text>
                        <Text style={styles.transactionValue}>
                          {transaction.montant ? `${transaction.montant} TND` : 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.transactionRow}>
                        <Text style={styles.transactionLabel}>Status:</Text>
                        <Text style={[
                          styles.transactionValue,
                          (transaction.status === 'COMPLETED' || transaction.status === 'COMPLETE') && styles.statusCompleted,
                          (transaction.status === 'EN_ATTENTE' || transaction.status === 'PENDING') && styles.statusPending,
                          (transaction.status === 'FAILED' || transaction.status === 'ECHEC') && styles.statusFailed,
                        ]}>
                          {transaction.status || 'N/A'}
                        </Text>
                      </View>
                      {transaction.issue && (
                        <View style={styles.transactionRow}>
                          <Text style={styles.transactionLabel}>Issue:</Text>
                          <Text style={styles.transactionValue}>{transaction.issue}</Text>
                        </View>
                      )}
                      {transaction.bankAccount && (
                        <View style={styles.transactionRow}>
                          <Text style={styles.transactionLabel}>Bank:</Text>
                          <Text style={styles.transactionValue}>
                            {transaction.bankAccount.bankName || 'N/A'}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                  
                  {/* Load More Button */}
                  {hasMoreTransactions && (
                    <TouchableOpacity 
                      style={styles.loadMoreButton} 
                      onPress={loadMoreTransactions}
                      disabled={loadingTransactions}
                    >
                      <Text style={styles.loadMoreText}>
                        {loadingTransactions ? 'Loading...' : 'Load More'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* No transactions message */}
              {!loadingTransactions && transactions.length === 0 && !isFiltered && (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>No transactions found</Text>
                </View>
              )}

              {/* No filtered transactions message */}
              {!loadingTransactions && isFiltered && filteredTransactions.length === 0 && (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>No transactions found for the selected date range</Text>
                </View>
              )}
            </>
          )}
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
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
  infoSection: {
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  earningsCard: {
    backgroundColor: '#FFE4E1', // Light peach-to-pink gradient effect
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  earningsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  earningsContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  earningsLeft: {
    flex: 1,
  },
  earningsIllustration: {
    position: 'relative',
    alignItems: 'center',
  },
  lightbulbIcon: {
    position: 'absolute',
    top: -10,
    right: -10,
  },
  coinsContainer: {
    position: 'absolute',
    bottom: -10,
    right: -5,
    flexDirection: 'row',
  },
  earningsRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  currencyIllustration: {
    alignItems: 'center',
  },
  earningsAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#8B0000', // Dark red color
    textAlign: 'center',
    marginBottom: 20,
  },
  progressContainer: {
    marginBottom: 15,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.BORDER_LIGHT,
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.SUCCESS,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: 5,
  },
  thresholdText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  motivationLink: {
    alignItems: 'center',
  },
  motivationText: {
    fontSize: 14,
    color: COLORS.INFO,
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  withdrawSection: {
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  withdrawButton: {
    backgroundColor: COLORS.BORDER_LIGHT,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  withdrawButtonActive: {
    backgroundColor: COLORS.SUCCESS,
  },
  withdrawButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_SECONDARY,
  },
  withdrawButtonTextActive: {
    color: COLORS.WHITE,
  },
  addPaymentMethod: {
    alignItems: 'center',
  },
  addPaymentMethodText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  transactionsSection: {
    marginHorizontal: 20,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
  },
  filterButtonText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginHorizontal: 6,
  },
  transactionCategories: {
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
  transactionCategory: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  categoryLabel: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
  },
  categoryValue: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  filteredTransactions: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  filteredTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  transactionItem: {
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  transactionLabel: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
  },
  transactionValue: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 10,
  },
  clearFilterButton: {
    backgroundColor: COLORS.ERROR,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-end',
    marginBottom: 10,
  },
  clearFilterText: {
    color: COLORS.WHITE,
    fontSize: 12,
    fontWeight: '500',
  },
  loadMoreButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  loadMoreText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: '500',
  },
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  noDataText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  statusCompleted: {
    color: COLORS.SUCCESS,
    fontWeight: '500',
  },
  statusPending: {
    color: COLORS.WARNING,
    fontWeight: '500',
  },
  statusFailed: {
    color: COLORS.ERROR,
    fontWeight: '500',
  },
});

export default EarningScreen;
