import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView, 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { FilterPeriodModal } from '../../components';

const EarningScreen = ({ navigation, userType = 'designer' }) => {
  const [currentEarnings, setCurrentEarnings] = useState(120000);
  const [paymentThreshold] = useState(100000); // 100,000 TND
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [firstDate, setFirstDate] = useState('01/01/2024');
  const [lastDate, setLastDate] = useState('31/12/2024');
  const [filteredEarnings, setFilteredEarnings] = useState(currentEarnings);

  // Configuration based on user type
  const config = {
    designer: {
      title: 'Earnings',
      motivationText: 'Keep Inspiring With Your Designs & Reach Your Payout!',
      withdrawScreen: 'Withdraw',
      withdrawSuccessScreen: 'WithdrawSuccess',
    },
    fashionDesigner: {
      title: 'Earnings',
      motivationText: 'Keep Inspiring With Your Fashion Designs & Reach Your Payout!',
      withdrawScreen: 'FashionDesignerWithdraw',
      withdrawSuccessScreen: 'FashionDesignerWithdrawSuccess',
    }
  };

  const currentConfig = config[userType];

  const canWithdraw = currentEarnings >= 100000; // 100 TND minimum

  const handleBack = () => {
    navigation.goBack();
  };

  const handleWithdraw = () => {
    if (canWithdraw) {
      navigation.navigate(currentConfig.withdrawScreen, {
        currentEarnings,
        paymentThreshold,
        canWithdraw,
      });
    }
  };

  const handleDateFilter = () => {
    setShowDateFilter(true);
  };

  const handleFilterApply = (startDate, endDate) => {
    setFirstDate(startDate);
    setLastDate(endDate);
    setShowDateFilter(false);
    // Here you would typically filter earnings based on date range
    // For now, we'll just update the filtered amount
    setFilteredEarnings(currentEarnings * 0.8); // Simulate filtered results
  };

  const handleFilterCancel = () => {
    setShowDateFilter(false);
  };

  const progressPercentage = Math.min((currentEarnings / paymentThreshold) * 100, 100);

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

        {/* Earnings Overview */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <MaterialIcons name="account-balance-wallet" size={40} color={COLORS.SUCCESS} />
            <View style={styles.earningsText}>
              <Text style={styles.earningsLabel}>Your Current Earnings</Text>
              <Text style={styles.earningsAmount}>{currentEarnings.toLocaleString()} TND</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress to Payout</Text>
              <Text style={styles.progressValue}>{progressPercentage.toFixed(1)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[styles.progressFill, { width: `${progressPercentage}%` }]} 
              />
            </View>
            <Text style={styles.thresholdText}>
              {currentEarnings.toLocaleString()} / {paymentThreshold.toLocaleString()} TND
            </Text>
          </View>

          {/* Motivation Text */}
          <Text style={styles.motivationText}>{currentConfig.motivationText}</Text>
        </View>

        {/* Withdraw Button */}
        <TouchableOpacity
          style={[styles.withdrawButton, !canWithdraw && styles.withdrawButtonDisabled]}
          onPress={handleWithdraw}
          disabled={!canWithdraw}
        >
          <MaterialIcons name="account-balance-wallet" size={20} color={COLORS.WHITE} />
          <Text style={styles.withdrawButtonText}>
            {canWithdraw ? 'Withdraw' : 'Minimum 100 TND Required'}
          </Text>
        </TouchableOpacity>

        {/* Filter Section */}
        <View style={styles.filterSection}>
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>Recent Transactions</Text>
            <TouchableOpacity style={styles.filterButton} onPress={handleDateFilter}>
              <MaterialIcons name="filter-list" size={20} color={COLORS.PRIMARY} />
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>

          {/* Date Range Display */}
          <View style={styles.dateRange}>
            <Text style={styles.dateRangeText}>
              {firstDate} - {lastDate}
            </Text>
          </View>

          {/* Filtered Earnings */}
          <View style={styles.filteredEarnings}>
            <Text style={styles.filteredLabel}>Filtered Earnings:</Text>
            <Text style={styles.filteredAmount}>{filteredEarnings.toLocaleString()} TND</Text>
          </View>
        </View>

        {/* Recent Transactions Table */}
        <View style={styles.transactionsCard}>
          <Text style={styles.transactionsTitle}>Recent Transactions</Text>
          
          <View style={styles.tableHeader}>
            <Text style={styles.headerDate}>Date</Text>
            <Text style={styles.headerType}>Type</Text>
            <Text style={styles.headerAmount}>Amount</Text>
            <Text style={styles.headerStatus}>Status</Text>
          </View>

          {/* Sample Transaction Rows */}
          <View style={styles.tableRow}>
            <Text style={styles.cellDate}>15/12/2024</Text>
            <Text style={styles.cellType}>Sale</Text>
            <Text style={styles.cellAmount}>+25,000</Text>
            <Text style={styles.cellStatus}>Completed</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.cellDate}>12/12/2024</Text>
            <Text style={styles.cellType}>Sale</Text>
            <Text style={styles.cellAmount}>+18,500</Text>
            <Text style={styles.cellStatus}>Completed</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.cellDate}>10/12/2024</Text>
            <Text style={styles.cellType}>Sale</Text>
            <Text style={styles.cellAmount}>+32,000</Text>
            <Text style={styles.cellStatus}>Completed</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.cellDate}>08/12/2024</Text>
            <Text style={styles.cellType}>Sale</Text>
            <Text style={styles.cellAmount}>+15,750</Text>
            <Text style={styles.cellStatus}>Completed</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.cellDate}>05/12/2024</Text>
            <Text style={styles.cellType}>Sale</Text>
            <Text style={styles.cellAmount}>+28,750</Text>
            <Text style={styles.cellStatus}>Completed</Text>
          </View>
        </View>
      </ScrollView>

      {/* Date Filter Modal */}
      <FilterPeriodModal
        visible={showDateFilter}
        onApply={handleFilterApply}
        onCancel={handleFilterCancel}
        firstDate={firstDate}
        lastDate={lastDate}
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
  earningsCard: {
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  earningsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  earningsText: {
    marginLeft: 15,
    flex: 1,
  },
  earningsLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 5,
  },
  earningsAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.SUCCESS,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  progressValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.BORDER_LIGHT,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.SUCCESS,
    borderRadius: 4,
  },
  thresholdText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
  },
  motivationText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  withdrawButton: {
    backgroundColor: COLORS.SUCCESS,
    marginHorizontal: 20,
    borderRadius: 8,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  withdrawButtonDisabled: {
    backgroundColor: COLORS.BORDER_LIGHT,
  },
  withdrawButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  filterSection: {
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    borderRadius: 6,
  },
  filterButtonText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    marginLeft: 4,
  },
  dateRange: {
    marginBottom: 15,
  },
  dateRangeText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  filteredEarnings: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filteredLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  filteredAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  transactionsCard: {
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  transactionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
    marginBottom: 10,
  },
  headerDate: {
    flex: 2,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.TEXT_SECONDARY,
  },
  headerType: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.TEXT_SECONDARY,
  },
  headerAmount: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'right',
  },
  headerStatus: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  cellDate: {
    flex: 2,
    fontSize: 12,
    color: COLORS.TEXT_PRIMARY,
  },
  cellType: {
    flex: 1,
    fontSize: 12,
    color: COLORS.TEXT_PRIMARY,
  },
  cellAmount: {
    flex: 1,
    fontSize: 12,
    color: COLORS.SUCCESS,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  cellStatus: {
    flex: 1,
    fontSize: 12,
    color: COLORS.SUCCESS,
    fontWeight: 'bold',
    textAlign: 'right',
  },
});

export default EarningScreen;
