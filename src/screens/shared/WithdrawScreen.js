import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const WithdrawScreen = ({ navigation, route, userType = 'designer' }) => {
  // Get parameters from EarningScreen
  const { currentEarnings = 120000, paymentThreshold = 100000, canWithdraw = true } = route?.params || {};
  
  // Configuration based on user type
  const config = {
    designer: {
      withdrawSuccessScreen: 'WithdrawSuccess',
    },
    fashionDesigner: {
      withdrawSuccessScreen: 'FashionDesignerWithdrawSuccess',
    }
  };

  const currentConfig = config[userType];
  
  // State Management
  const [totalBalance] = useState(currentEarnings); // Use earnings from EarningScreen
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showNewAccount, setShowNewAccount] = useState(false);
  const [primaryAccount, setPrimaryAccount] = useState({
    bankName: 'Banque de l\'Habitat "BH"',
    accountNumber: '***4586',
    isDefault: true,
  });
  
  // New Account Form State
  const [newAccount, setNewAccount] = useState({
    fullName: '',
    bankName: '',
    accountNumber: '',
    password: '',
    setAsDefault: false,
  });

  // Validation State
  const [errors, setErrors] = useState({});

  // Memoized Calculations
  const minimumWithdraw = 100000; // 100 TND in millimes
  const isAmountValid = useMemo(() => {
    const amount = parseFloat(withdrawAmount.replace(/[^\d]/g, ''));
    return amount >= minimumWithdraw && amount <= totalBalance;
  }, [withdrawAmount, totalBalance]);

  const canProceed = useMemo(() => {
    // If using primary account (default), only need valid amount
    if (!showNewAccount && primaryAccount) {
      return canWithdraw && isAmountValid;
    }
    // If adding new account, need all fields filled
    if (showNewAccount) {
      return canWithdraw && isAmountValid && newAccount.fullName && newAccount.bankName && newAccount.accountNumber && newAccount.password;
    }
    return false;
  }, [canWithdraw, isAmountValid, showNewAccount, newAccount, primaryAccount]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleAmountChange = useCallback((text) => {
    // Only allow numbers and format with commas
    const cleaned = text.replace(/[^\d]/g, '');
    const formatted = cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    setWithdrawAmount(formatted);
    
    // Clear amount error when user types
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: null }));
    }
  }, [errors.amount]);

  const handleDeletePrimaryAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your primary account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setPrimaryAccount(null)
        }
      ]
    );
  }, []);

  const handleContinue = useCallback(() => {
    // Validate all required fields
    const newErrors = {};
    
    if (!isAmountValid) {
      newErrors.amount = `Amount must be between ${minimumWithdraw.toLocaleString()} and ${totalBalance.toLocaleString()} TND`;
    }
    
    if (showNewAccount) {
      if (!newAccount.fullName) newErrors.fullName = 'Full name is required';
      if (!newAccount.bankName) newErrors.bankName = 'Bank name is required';
      if (!newAccount.accountNumber) newErrors.accountNumber = 'Account number is required';
      if (!newAccount.password) newErrors.password = 'Password is required';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Process withdrawal
    Alert.alert(
      'Confirm Withdrawal',
      `Are you sure you want to withdraw ${withdrawAmount} TND?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: () => {
            console.log('Processing withdrawal:', {
              amount: withdrawAmount,
              account: showNewAccount ? newAccount : primaryAccount
            });
            
            // Navigate to success screen with withdrawal details
            navigation.navigate(currentConfig.withdrawSuccessScreen, {
              withdrawalDetails: {
                amount: withdrawAmount,
                transactionId: `WLKD${Math.floor(Math.random() * 10000000)}`,
                account: showNewAccount ? newAccount : primaryAccount
              }
            });
          }
        }
      ]
    );
  }, [withdrawAmount, isAmountValid, showNewAccount, newAccount, primaryAccount, navigation, currentConfig]);

  const handleNewAccountChange = useCallback((field, value) => {
    setNewAccount(prev => ({ ...prev, [field]: value }));
    // Clear field error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  // Render Methods
  const renderBalanceSection = () => (
    <View style={styles.balanceSection}>
      <View style={styles.balanceContent}>
        <MaterialIcons name="account-balance-wallet" size={40} color={COLORS.SUCCESS} />
        <View style={styles.balanceText}>
          <Text style={styles.balanceLabel}>Your Total Balance is:</Text>
          <Text style={styles.balanceAmount}>{totalBalance.toLocaleString()} TND</Text>
        </View>
      </View>
      {!canWithdraw ? (
        <View style={styles.warningSection}>
          <MaterialIcons name="warning" size={16} color={COLORS.ERROR} />
          <Text style={styles.warningText}>
            You need at least 100 TND to withdraw. Current earnings: {(totalBalance / 1000).toFixed(1)} TND
          </Text>
        </View>
      ) : (
        <View style={styles.warningSection}>
          <MaterialIcons name="warning" size={16} color={COLORS.WARNING} />
          <Text style={styles.warningText}>
            Your payments are on D-TALK Hold. Action is required to release a payment.
          </Text>
        </View>
      )}
    </View>
  );

  const renderAmountSection = () => (
    <View style={styles.amountSection}>
      <Text style={styles.sectionTitle}>Add amount to withdraw:</Text>
      <View style={styles.amountInputContainer}>
        <Text style={styles.currencyLabel}>TND</Text>
        <TextInput
          style={[styles.amountInput, errors.amount && styles.inputError, !canWithdraw && styles.inputDisabled]}
          value={withdrawAmount}
          onChangeText={handleAmountChange}
          placeholder="000,000"
          keyboardType="numeric"
          placeholderTextColor={COLORS.TEXT_LIGHT}
          editable={canWithdraw}
        />
      </View>
      {errors.amount && <Text style={styles.errorText}>{errors.amount}</Text>}
      <Text style={styles.minAmountText}>
        Minimum amount {minimumWithdraw.toLocaleString()} TND
      </Text>
    </View>
  );

  const renderPrimaryAccount = () => (
    <View style={styles.accountSection}>
      <View style={styles.sectionHeader}>
        <MaterialIcons name="account-balance" size={20} color={COLORS.TEXT_PRIMARY} />
        <Text style={styles.sectionTitle}>
          Transfer the money to your bank / Post account:
        </Text>
      </View>
      
      {primaryAccount && (
        <View style={styles.primaryAccountCard}>
          <View style={styles.accountInfo}>
            <Text style={styles.accountLabel}>Primary account:</Text>
            <Text style={styles.accountDetails}>
              {primaryAccount.bankName} ({primaryAccount.accountNumber})
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={handleDeletePrimaryAccount}
          >
            <MaterialIcons name="delete" size={20} color={COLORS.ERROR} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderNewAccountSection = () => (
    <View style={styles.newAccountSection}>
      <View style={styles.toggleContainer}>
        <Text style={styles.toggleLabel}>Add new Account</Text>
        <Switch
          value={showNewAccount}
          onValueChange={setShowNewAccount}
          trackColor={{ false: COLORS.BORDER_LIGHT, true: COLORS.PRIMARY }}
          thumbColor={COLORS.WHITE}
        />
      </View>

      {showNewAccount && (
        <View style={styles.newAccountForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full name of account holder</Text>
            <TextInput
              style={[styles.textInput, errors.fullName && styles.inputError]}
              value={newAccount.fullName}
              onChangeText={(text) => handleNewAccountChange('fullName', text)}
              placeholder="Enter full name"
              placeholderTextColor={COLORS.TEXT_LIGHT}
            />
            {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bank / Post Name</Text>
            <TextInput
              style={[styles.textInput, errors.bankName && styles.inputError]}
              value={newAccount.bankName}
              onChangeText={(text) => handleNewAccountChange('bankName', text)}
              placeholder="Enter bank name"
              placeholderTextColor={COLORS.TEXT_LIGHT}
            />
            {errors.bankName && <Text style={styles.errorText}>{errors.bankName}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Account Number (RIB)</Text>
            <TextInput
              style={[styles.textInput, errors.accountNumber && styles.inputError]}
              value={newAccount.accountNumber}
              onChangeText={(text) => handleNewAccountChange('accountNumber', text)}
              placeholder="Enter account number"
              placeholderTextColor={COLORS.TEXT_LIGHT}
            />
            {errors.accountNumber && <Text style={styles.errorText}>{errors.accountNumber}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>D-talk account Password</Text>
            <TextInput
              style={[styles.textInput, errors.password && styles.inputError]}
              value={newAccount.password}
              onChangeText={(text) => handleNewAccountChange('password', text)}
              placeholder="Enter password"
              secureTextEntry
              placeholderTextColor={COLORS.TEXT_LIGHT}
            />
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <View style={styles.checkboxContainer}>
            <Switch
              value={newAccount.setAsDefault}
              onValueChange={(value) => handleNewAccountChange('setAsDefault', value)}
              trackColor={{ false: COLORS.BORDER_LIGHT, true: COLORS.PRIMARY }}
              thumbColor={COLORS.WHITE}
            />
            <Text style={styles.checkboxLabel}>Set as your default payment method.</Text>
          </View>

          <Text style={styles.verificationText}>
            This payment method may need to be verified.
          </Text>
        </View>
      )}
    </View>
  );

  const renderContinueButton = () => (
    <TouchableOpacity
      style={[styles.continueButton, !canProceed && styles.continueButtonDisabled]}
      onPress={handleContinue}
      disabled={!canProceed}
    >
      <Text style={[styles.continueButtonText, !canProceed && styles.continueButtonTextDisabled]}>
        CONTINUE
      </Text>
      <MaterialIcons name="arrow-forward" size={20} color={canProceed ? COLORS.WHITE : COLORS.TEXT_LIGHT} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Withdraw</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Balance Section */}
        {renderBalanceSection()}

        {/* Amount Section */}
        {renderAmountSection()}

        {/* Account Section */}
        {renderPrimaryAccount()}

        {/* New Account Section */}
        {renderNewAccountSection()}

        {/* Continue Button */}
        {renderContinueButton()}

        {/* Withdrawal Information */}
        <View style={styles.withdrawalInfoSection}>
          <Text style={styles.infoSectionTitle}>Withdrawal Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <MaterialIcons name="schedule" size={20} color={COLORS.INFO} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Processing Time</Text>
                <Text style={styles.infoValue}>3-5 business days</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <MaterialIcons name="account-balance" size={20} color={COLORS.INFO} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Bank Transfer Fee</Text>
                <Text style={styles.infoValue}>2.5 TND per transaction</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <MaterialIcons name="security" size={20} color={COLORS.INFO} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Security</Text>
                <Text style={styles.infoValue}>SSL encrypted transfer</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <MaterialIcons name="notifications" size={20} color={COLORS.INFO} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Notifications</Text>
                <Text style={styles.infoValue}>Email & SMS updates</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.termsSection}>
            <Text style={styles.termsTitle}>Important Notes:</Text>
            <Text style={styles.termsText}>
              • Minimum withdrawal amount: 100 TND{'\n'}
              • Maximum daily withdrawal: 50,000 TND{'\n'}
              • Withdrawals are processed during business hours{'\n'}
              • You will receive confirmation via email and SMS
            </Text>
          </View>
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
  balanceSection: {
    backgroundColor: '#E8F5E8',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  balanceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  balanceText: {
    marginLeft: 15,
    flex: 1,
  },
  balanceLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.SUCCESS,
  },
  warningSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
  },
  warningText: {
    fontSize: 12,
    color: COLORS.ERROR,
    marginLeft: 8,
    flex: 1,
  },
  amountSection: {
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  currencyLabel: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginRight: 10,
  },
  amountInput: {
    flex: 1,
    fontSize: 18,
    color: COLORS.TEXT_PRIMARY,
    paddingVertical: 12,
  },
  inputError: {
    borderColor: COLORS.ERROR,
    borderWidth: 1,
  },
  inputDisabled: {
    color: COLORS.TEXT_LIGHT,
    opacity: 0.7,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.ERROR,
    marginTop: 5,
  },
  minAmountText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
  },
  accountSection: {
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  primaryAccountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    borderRadius: 8,
    padding: 15,
  },
  accountInfo: {
    flex: 1,
  },
  accountLabel: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 5,
  },
  accountDetails: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 8,
  },
  newAccountSection: {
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
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
  },
  newAccountForm: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER_LIGHT,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 10,
    flex: 1,
  },
  verificationText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
  },
  continueButton: {
    backgroundColor: COLORS.BLACK,
    marginHorizontal: 20,
    borderRadius: 8,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.BORDER_LIGHT,
  },
  continueButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  continueButtonTextDisabled: {
    color: COLORS.TEXT_LIGHT,
  },
  withdrawalInfoSection: {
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
  infoSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  infoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%', // Two items per row
    marginBottom: 10,
  },
  infoContent: {
    marginLeft: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  termsSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER_LIGHT,
    paddingTop: 20,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 10,
  },
  termsText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    lineHeight: 20,
  },
});

export default WithdrawScreen;
