import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { bankTransactionService, earningService } from '../../services';

const WithdrawScreen = ({ navigation, route, userType = 'designer' }) => {
  // Get parameters from EarningScreen
  const { currentEarnings, paymentThreshold = 100000, canWithdraw = true } = route?.params || {};
  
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
  const [totalBalance, setTotalBalance] = useState(0);
  const [loadingEarnings, setLoadingEarnings] = useState(true);
  const [earningsError, setEarningsError] = useState(null);
  const [showNewAccount, setShowNewAccount] = useState(false);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loadingBankAccounts, setLoadingBankAccounts] = useState(true);
  const [bankAccountsError, setBankAccountsError] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  
  // New Account Form State
  const [newAccount, setNewAccount] = useState({
    fullName: '',
    bankName: '',
    accountNumber: '',
    setAsDefault: false,
    modePayment: 'D17', // Default payment mode
  });

  // Validation State
  const [errors, setErrors] = useState({});
  
  // Loading State
  const [isLoading, setIsLoading] = useState(false);
  
  // Payment Modes
  const paymentModes = bankTransactionService.getPaymentModes();

  // Load data on component mount
  useEffect(() => {
    loadEarningsData();
    loadBankAccounts();
  }, [userType]);

  // Load earnings data from API
  const loadEarningsData = async () => {
    try {
      setLoadingEarnings(true);
      setEarningsError(null);
      
      const response = await earningService.getSold(userType);
      
      if (response && response.data !== undefined) {
        setTotalBalance(response.data);
        console.log('Earnings loaded successfully:', response.data);
      } else {
        console.warn('No earnings data received from API');
        // Fallback to route params if API fails
        if (currentEarnings && currentEarnings > 0) {
          setTotalBalance(currentEarnings);
          console.log('Using fallback earnings from route params:', currentEarnings);
        } else {
          setTotalBalance(0);
        }
      }
    } catch (error) {
      console.error('Error loading earnings:', error);
      setEarningsError(error.message || 'Failed to load earnings data');
      // Fallback to route params if API fails
      if (currentEarnings && currentEarnings > 0) {
        setTotalBalance(currentEarnings);
      } else {
        setTotalBalance(0);
      }
    } finally {
      setLoadingEarnings(false);
    }
  };

  // Load bank accounts from API
  const loadBankAccounts = async () => {
    try {
      setLoadingBankAccounts(true);
      setBankAccountsError(null);
      
      const response = await bankTransactionService.getMyBankAccounts();
      
      console.log('🔍 Full API Response:', response);
      
      // Check if response is directly an array or wrapped in data property
      let accounts;
      if (Array.isArray(response)) {
        accounts = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        accounts = response.data;
      } else {
        console.warn('No bank accounts data received from API');
        setBankAccounts([]);
        setSelectedAccount(null);
        return;
      }
      
      if (accounts && accounts.length > 0) {
        
        // Extract and clean account data
        const cleanedAccounts = accounts.map(account => ({
          idBankAccount: account.idBankAccount,
          bankName: account.bankName,
          accountHolderName: account.accountHolderName,
          rib: account.rib,
          creationDate: account.creationDate,
          default: account.default,
          modePayment: account.modePayment,
          isActive: account.isActive
        }));
        
        // Sort accounts: default account first, then others by creation date
        const sortedAccounts = cleanedAccounts.sort((a, b) => {
          if (a.default && !b.default) return -1;
          if (!a.default && b.default) return 1;
          return new Date(b.creationDate) - new Date(a.creationDate);
        });
        
        setBankAccounts(sortedAccounts);
        
        // Set the default account as selected, or first account if no default
        const defaultAccount = sortedAccounts.find(account => account.default);
        const accountToSelect = defaultAccount || sortedAccounts[0];
        setSelectedAccount(accountToSelect);
        
        console.log('Bank accounts loaded successfully:', {
          totalAccounts: sortedAccounts.length,
          defaultAccount: defaultAccount?.bankName || 'None',
          selectedAccount: accountToSelect?.bankName || 'None'
        });
      } else {
        console.warn('No bank accounts found in response');
        setBankAccounts([]);
        setSelectedAccount(null);
      }
    } catch (error) {
      console.error('Error loading bank accounts:', error);
      setBankAccountsError(error.message || 'Failed to load bank accounts');
      setBankAccounts([]);
      setSelectedAccount(null);
    } finally {
      setLoadingBankAccounts(false);
    }
  };

  // Memoized Calculations
  const minimumWithdraw = 100; // 100 TND (API returns amounts in TND, not millimes)

  const canProceed = useMemo(() => {
    // Don't allow proceeding if data is still loading
    if (loadingEarnings || loadingBankAccounts) {
      return false;
    }

    // If using existing account, only need canWithdraw and selectedAccount
    if (!showNewAccount && selectedAccount) {
      return canWithdraw && !isLoading;
    }
    
    // If adding new account, need all fields filled
    if (showNewAccount) {
      const hasAllFields = newAccount.fullName && 
                          newAccount.bankName && 
                          newAccount.accountNumber && 
                          newAccount.modePayment;
      
      return canWithdraw && hasAllFields && !isLoading;
    }
    
    return false;
  }, [canWithdraw, showNewAccount, newAccount, selectedAccount, isLoading, loadingEarnings, loadingBankAccounts]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleRefreshEarnings = useCallback(() => {
    loadEarningsData();
  }, []);

  const handleRefreshBankAccounts = useCallback(() => {
    loadBankAccounts();
  }, []);

  const handleAccountSelect = useCallback((account) => {
    setSelectedAccount(account);
  }, []);

  const handleContinue = useCallback(async () => {
    // Validate all required fields
    const newErrors = {};
    
    if (showNewAccount) {
      if (!newAccount.fullName) newErrors.fullName = 'Full name is required';
      if (!newAccount.bankName) newErrors.bankName = 'Bank name is required';
      if (!newAccount.accountNumber) newErrors.accountNumber = 'Account number is required';
      if (!newAccount.modePayment) newErrors.modePayment = 'Payment mode is required';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Process withdrawal
    Alert.alert(
      'Confirm Withdrawal',
      `Are you sure you want to withdraw your total balance of ${totalBalance} TND?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: async () => {
            setIsLoading(true);
            try {
              // Determine which account data to use for transaction
              let transactionData;
              let accountToUse;
              
              if (showNewAccount) {
                // Scenario 3: User created a new account - use new account data
                transactionData = {
                  bankName: newAccount.bankName,
                  rib: newAccount.accountNumber,
                  modePayment: newAccount.modePayment,
                  accountHolderName: newAccount.fullName,
                  defaultAccount: newAccount.setAsDefault,
                  amount: totalBalance
                };
                
                accountToUse = {
                  bankName: newAccount.bankName,
                  rib: newAccount.accountNumber,
                  modePayment: newAccount.modePayment,
                  accountHolderName: newAccount.fullName,
                  isNewAccount: true
                };
                
                console.log('🔄 Creating transaction with NEW account data:', transactionData);
                
              } else if (selectedAccount) {
                // Scenario 2: User selected a specific account - use selected account data
                transactionData = {
                  bankName: selectedAccount.bankName,
                  rib: selectedAccount.rib,
                  modePayment: selectedAccount.modePayment,
                  accountHolderName: selectedAccount.accountHolderName,
                  defaultAccount: false, // Don't change default status for existing account
                  amount: totalBalance
                };
                
                accountToUse = {
                  idBankAccount: selectedAccount.idBankAccount,
                  bankName: selectedAccount.bankName,
                  rib: selectedAccount.rib,
                  modePayment: selectedAccount.modePayment,
                  accountHolderName: selectedAccount.accountHolderName,
                  isSelectedAccount: true
                };
                
                console.log('🔄 Creating transaction with SELECTED account data:', transactionData);
                
              } else {
                // Scenario 1: No account selected - use default account data
                const defaultAccount = bankAccounts.find(account => account.default);
                if (!defaultAccount) {
                  throw new Error('No default account found');
                }
                
                transactionData = {
                  bankName: defaultAccount.bankName,
                  rib: defaultAccount.rib,
                  modePayment: defaultAccount.modePayment,
                  accountHolderName: defaultAccount.accountHolderName,
                  defaultAccount: false, // Don't change default status
                  amount: totalBalance
                };
                
                accountToUse = {
                  idBankAccount: defaultAccount.idBankAccount,
                  bankName: defaultAccount.bankName,
                  rib: defaultAccount.rib,
                  modePayment: defaultAccount.modePayment,
                  accountHolderName: defaultAccount.accountHolderName,
                  isDefaultAccount: true
                };
                
                console.log('🔄 Creating transaction with DEFAULT account data:', transactionData);
              }

              // Validate transaction data
              const validation = bankTransactionService.validateTransactionData(transactionData);
              if (!validation.isValid) {
                setErrors(validation.errors);
                setIsLoading(false);
                return;
              }

              // ALWAYS call the transaction service with the determined data
              console.log('🔄 Calling transaction API with data:', transactionData);
              const response = await bankTransactionService.createTransaction(transactionData);
              console.log('✅ Transaction created successfully:', response);
              
              console.log('Processing withdrawal:', {
                amount: totalBalance,
                account: accountToUse
              });
              
              // Navigate to success screen with withdrawal details
              navigation.navigate(currentConfig.withdrawSuccessScreen, {
                withdrawalDetails: {
                  amount: totalBalance,
                  transactionId: `WLKD${Math.floor(Math.random() * 10000000)}`,
                  account: accountToUse
                }
              });
            } catch (error) {
              console.error('Error processing withdrawal:', error);
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Failed to process withdrawal. Please try again.',
                [{ text: 'OK' }]
              );
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  }, [totalBalance, showNewAccount, newAccount, selectedAccount, navigation, currentConfig]);

  const handleNewAccountChange = useCallback((field, value) => {
    setNewAccount(prev => ({ ...prev, [field]: value }));
    // Clear field error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  const handleDeleteAccount = useCallback(async (accountId, accountName) => {
    Alert.alert(
      'Delete Bank Account',
      `Are you sure you want to delete the account "${accountName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deleting bank account:', accountId);
              const response = await bankTransactionService.deleteBankAccount(accountId);
              console.log('Bank account deleted successfully:', response);
              
              // Remove the account from the local state
              setBankAccounts(prev => prev.filter(account => account.idBankAccount !== accountId));
              
              // If the deleted account was selected, select another account or clear selection
              if (selectedAccount && selectedAccount.idBankAccount === accountId) {
                const remainingAccounts = bankAccounts.filter(account => account.idBankAccount !== accountId);
                if (remainingAccounts.length > 0) {
                  const defaultAccount = remainingAccounts.find(account => account.default);
                  setSelectedAccount(defaultAccount || remainingAccounts[0]);
                } else {
                  setSelectedAccount(null);
                }
              }
              
              Alert.alert('Success', 'Bank account deleted successfully');
            } catch (error) {
              console.error('Error deleting bank account:', error);
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Failed to delete bank account. Please try again.',
                [{ text: 'OK' }]
              );
            }
          }
        }
      ]
    );
  }, [selectedAccount, bankAccounts]);

  // Render Methods
  const renderBalanceSection = () => (
    <View style={styles.balanceSection}>
      <View style={styles.balanceContent}>
        <MaterialIcons name="account-balance-wallet" size={40} color={COLORS.SUCCESS} />
        <View style={styles.balanceText}>
          <Text style={styles.balanceLabel}>Your Total Balance is:</Text>
          {loadingEarnings ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={COLORS.SUCCESS} />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : (
            <Text style={styles.balanceAmount}>{totalBalance.toLocaleString()} TND</Text>
          )}
        </View>
        {!loadingEarnings && (
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={handleRefreshEarnings}
          >
            <MaterialIcons name="refresh" size={20} color={COLORS.SUCCESS} />
          </TouchableOpacity>
        )}
      </View>
      {earningsError && (
        <View style={styles.errorSection}>
          <MaterialIcons name="error" size={16} color={COLORS.ERROR} />
          <Text style={styles.errorText}>{earningsError}</Text>
        </View>
      )}
      {!loadingEarnings && !earningsError && (
        <>
          {!canWithdraw ? (
            <View style={styles.warningSection}>
              <MaterialIcons name="warning" size={16} color={COLORS.ERROR} />
              <Text style={styles.warningText}>
                You need at least 100 TND to withdraw. Current earnings: {totalBalance.toFixed(1)} TND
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
        </>
      )}
    </View>
  );


  const renderBankAccounts = () => {
    return (
      <View style={styles.accountSection}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="account-balance" size={20} color={COLORS.TEXT_PRIMARY} />
          <Text style={styles.sectionTitle}>
            Select bank account for withdrawal:
          </Text>
          {!loadingBankAccounts && (
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={handleRefreshBankAccounts}
            >
              <MaterialIcons name="refresh" size={20} color={COLORS.PRIMARY} />
            </TouchableOpacity>
          )}
        </View>
        
        {loadingBankAccounts ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.PRIMARY} />
            <Text style={styles.loadingText}>Loading bank accounts...</Text>
          </View>
        ) : bankAccountsError ? (
          <View style={styles.errorSection}>
            <MaterialIcons name="error" size={16} color={COLORS.ERROR} />
            <Text style={styles.errorText}>{bankAccountsError}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={handleRefreshBankAccounts}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : bankAccounts.length > 0 ? (
          <View style={styles.accountsList}>
            {bankAccounts.map((account) => (
              <TouchableOpacity
                key={account.idBankAccount}
                style={[
                  styles.accountCard,
                  selectedAccount?.idBankAccount === account.idBankAccount && styles.selectedAccountCard
                ]}
                onPress={() => handleAccountSelect(account)}
              >
                <View style={styles.accountInfo}>
                  <View style={styles.accountHeader}>
                    <Text style={styles.accountBankName}>{account.bankName}</Text>
                    {account.default && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.accountNumber}>{account.rib}</Text>
                </View>
                <View style={styles.accountActions}>
                  <View style={styles.accountSelection}>
                    <MaterialIcons 
                      name={selectedAccount?.idBankAccount === account.idBankAccount ? "radio-button-checked" : "radio-button-unchecked"} 
                      size={24} 
                      color={selectedAccount?.idBankAccount === account.idBankAccount ? COLORS.PRIMARY : COLORS.TEXT_LIGHT} 
                    />
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteAccount(account.idBankAccount, account.bankName)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialIcons name="delete-outline" size={18} color={COLORS.TEXT_LIGHT} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.noAccountsContainer}>
            <MaterialIcons name="account-balance-wallet" size={48} color={COLORS.TEXT_LIGHT} />
            <Text style={styles.noAccountsText}>No bank accounts found</Text>
            <Text style={styles.noAccountsSubtext}>
              Add a new account below to start withdrawing your earnings
            </Text>
            <TouchableOpacity 
              style={styles.addAccountHint}
              onPress={() => setShowNewAccount(true)}
            >
              <MaterialIcons name="add" size={16} color={COLORS.PRIMARY} />
              <Text style={styles.addAccountHintText}>Tap to add account</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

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
            <Text style={styles.inputLabel}>Payment Mode</Text>
            <View style={styles.paymentModeContainer}>
              {paymentModes.map((mode) => (
                <TouchableOpacity
                  key={mode.value}
                  style={[
                    styles.paymentModeButton,
                    newAccount.modePayment === mode.value && styles.paymentModeButtonSelected
                  ]}
                  onPress={() => handleNewAccountChange('modePayment', mode.value)}
                >
                  <Text style={[
                    styles.paymentModeText,
                    newAccount.modePayment === mode.value && styles.paymentModeTextSelected
                  ]}>
                    {mode.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.modePayment && <Text style={styles.errorText}>{errors.modePayment}</Text>}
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
      {isLoading ? (
        <ActivityIndicator color={COLORS.WHITE} size="small" />
      ) : (
        <>
          <Text style={[styles.continueButtonText, !canProceed && styles.continueButtonTextDisabled]}>
            CONTINUE
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color={canProceed ? COLORS.WHITE : COLORS.TEXT_LIGHT} />
        </>
      )}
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

        {/* Bank Accounts Section */}
        {renderBankAccounts()}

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
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  inputError: {
    borderColor: COLORS.ERROR,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.ERROR,
    marginTop: 5,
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
  paymentModeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  paymentModeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    backgroundColor: COLORS.WHITE,
  },
  paymentModeButtonSelected: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  paymentModeText: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
  },
  paymentModeTextSelected: {
    color: COLORS.WHITE,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.SUCCESS,
    marginLeft: 8,
  },
  errorSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(40, 167, 69, 0.1)',
  },
  accountsList: {
    marginTop: 10,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedAccountCard: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: 'rgba(139, 69, 19, 0.05)',
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  accountBankName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
  },
  defaultBadge: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  defaultBadgeText: {
    fontSize: 10,
    color: COLORS.WHITE,
    fontWeight: 'bold',
  },
  accountHolderName: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 2,
  },
  accountNumber: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
    marginBottom: 2,
  },
  paymentMode: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
  },
  accountActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 60,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 15,
    backgroundColor: 'transparent',
    opacity: 0.6,
  },
  accountSelection: {
    marginLeft: 0,
  },
  noAccountsContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  noAccountsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginTop: 10,
    marginBottom: 5,
  },
  noAccountsSubtext: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
  },
  retryButtonText: {
    color: COLORS.WHITE,
    fontSize: 12,
    fontWeight: '500',
  },
  addAccountHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(139, 69, 19, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
  },
  addAccountHintText: {
    color: COLORS.PRIMARY,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
});

export default WithdrawScreen;
