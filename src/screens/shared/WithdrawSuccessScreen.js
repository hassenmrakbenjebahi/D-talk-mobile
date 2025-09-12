import React from 'react';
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

const WithdrawSuccessScreen = ({ navigation, route, userType = 'designer' }) => {
  // Get withdrawal details from navigation params or use defaults
  const withdrawalDetails = route?.params?.withdrawalDetails || {};

  // Configuration based on user type
  const config = {
    designer: {
      earningScreen: 'Earning',
    },
    fashionDesigner: {
      earningScreen: 'FashionDesignerEarning',
    }
  };

  const currentConfig = config[userType];

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return new Date().toLocaleDateString();
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Generate transaction ID if not provided
  const transactionId = withdrawalDetails.transactionId || `WLKD${Date.now().toString().slice(-8)}`;
  
  // Get current date/time
  const currentDate = new Date().toISOString();

  const handleViewTransactionTable = () => {
    // Navigate to transaction table or earnings screen
    navigation.navigate(currentConfig.earningScreen);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Withdrawal Successful</Text>
        </View>

        {/* Success Content */}
        <View style={styles.content}>
          {/* Success Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.successIcon}>
              <MaterialIcons name="check-circle" size={80} color={COLORS.SUCCESS} />
            </View>
            <View style={styles.iconBackground}>
              <MaterialIcons name="account-balance-wallet" size={40} color={COLORS.PRIMARY} />
            </View>
          </View>

          {/* Success Message */}
          <Text style={styles.successTitle}>Withdrawal Request Submitted!</Text>
          <Text style={styles.successSubtitle}>Your funds are being processed</Text>

          {/* Transaction Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <MaterialIcons name="receipt" size={20} color={COLORS.PRIMARY} />
              <Text style={styles.summaryTitle}>Transaction Summary</Text>
            </View>
            
            <View style={styles.summaryContent}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Amount</Text>
                <Text style={styles.summaryValue}>
                  {withdrawalDetails.amount ? `${withdrawalDetails.amount.toLocaleString()} TND` : 'N/A'}
                </Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Transaction ID</Text>
                <Text style={styles.summaryValue}>{transactionId}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Date & Time</Text>
                <Text style={styles.summaryValue}>{formatDate(currentDate)}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Status</Text>
                <View style={styles.statusContainer}>
                  <MaterialIcons name="schedule" size={16} color={COLORS.WARNING} />
                  <Text style={styles.statusText}>Processing</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Bank Account Details */}
          {withdrawalDetails.account && (
            <View style={styles.bankDetailsCard}>
              <View style={styles.bankHeader}>
                <MaterialIcons name="account-balance" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.bankTitle}>Destination Account</Text>
              </View>
              
              <View style={styles.bankContent}>
                <View style={styles.bankRow}>
                  <Text style={styles.bankLabel}>Bank</Text>
                  <Text style={styles.bankValue}>{withdrawalDetails.account.bankName || 'N/A'}</Text>
                </View>
                
                <View style={styles.bankRow}>
                  <Text style={styles.bankLabel}>Account Holder</Text>
                  <Text style={styles.bankValue}>{withdrawalDetails.account.accountHolderName || 'N/A'}</Text>
                </View>
                
                <View style={styles.bankRow}>
                  <Text style={styles.bankLabel}>Account Number</Text>
                  <Text style={styles.bankValue}>{withdrawalDetails.account.rib || 'N/A'}</Text>
                </View>
                
                <View style={styles.bankRow}>
                  <Text style={styles.bankLabel}>Payment Mode</Text>
                  <Text style={styles.bankValue}>{withdrawalDetails.account.modePayment || 'N/A'}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Processing Information */}
          <View style={styles.processingCard}>
            <View style={styles.processingHeader}>
              <MaterialIcons name="info" size={20} color={COLORS.INFO} />
              <Text style={styles.processingTitle}>Processing Information</Text>
            </View>
            
            <View style={styles.processingContent}>
              <View style={styles.processingItem}>
                <MaterialIcons name="schedule" size={16} color={COLORS.INFO} />
                <Text style={styles.processingText}>Processing Time: 3-5 business days</Text>
              </View>
              
              <View style={styles.processingItem}>
                <MaterialIcons name="notifications" size={16} color={COLORS.INFO} />
                <Text style={styles.processingText}>You'll receive email & SMS notifications</Text>
              </View>
              
              <View style={styles.processingItem}>
                <MaterialIcons name="security" size={16} color={COLORS.INFO} />
                <Text style={styles.processingText}>SSL encrypted transfer for security</Text>
              </View>
            </View>
          </View>

          {/* Next Steps */}
          <View style={styles.nextStepsCard}>
            <Text style={styles.nextStepsTitle}>What's Next?</Text>
            <Text style={styles.nextStepsText}>
              • Check your transaction history for updates{'\n'}
              • You'll receive confirmation when processed{'\n'}
              • Contact support if you have any questions
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleViewTransactionTable}
          >
            <MaterialIcons name="list" size={20} color={COLORS.WHITE} />
            <Text style={styles.primaryButtonText}>View Transaction History</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="home" size={20} color={COLORS.PRIMARY} />
            <Text style={styles.secondaryButtonText}>Back to Dashboard</Text>
          </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: COLORS.WHITE,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  successIcon: {
    marginBottom: 10,
  },
  iconBackground: {
    backgroundColor: 'rgba(139, 69, 19, 0.1)',
    borderRadius: 30,
    padding: 15,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.SUCCESS,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: 30,
  },
  summaryCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 8,
  },
  summaryContent: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: COLORS.WARNING,
    fontWeight: '600',
    marginLeft: 4,
  },
  bankDetailsCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  bankTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 8,
  },
  bankContent: {
    gap: 12,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  bankLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  bankValue: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  processingCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  processingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 8,
  },
  processingContent: {
    gap: 12,
  },
  processingItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: 8,
  },
  nextStepsCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.INFO,
  },
  nextStepsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 10,
  },
  nextStepsText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  primaryButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
  },
  secondaryButtonText: {
    color: COLORS.PRIMARY,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default WithdrawSuccessScreen;
