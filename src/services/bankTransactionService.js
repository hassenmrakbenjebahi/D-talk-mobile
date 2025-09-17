import { BaseApiService } from './baseApiService';
import { API_ENDPOINTS } from '../constants';

/**
 * Bank Transaction Service
 * Handles all bank transaction related API calls
 */
class BankTransactionService extends BaseApiService {
  constructor() {
    super();
  }

  /**
   * Create a new bank transaction
   * @param {Object} transactionData - Transaction data
   * @param {string} transactionData.bankName - Bank name (max 20 chars)
   * @param {string} transactionData.rib - RIB/Account number (max 255 chars)
   * @param {string} transactionData.modePayment - Payment mode (D17, CARTE_CREDIT, WESTERN)
   * @param {string} transactionData.accountHolderName - Account holder name (max 20 chars)
   * @param {boolean} transactionData.defaultAccount - Whether to set as default account
   * @returns {Promise<Object>} API response
   */
  async createTransaction(transactionData) {
    try {
      // Create FormData for multipart/form-data submission
      const formData = new FormData();
      
      // Add all required fields to FormData
      formData.append('BankName', transactionData.bankName);
      formData.append('rib', transactionData.rib);
      formData.append('modePayment', transactionData.modePayment);
      formData.append('accountHolderName', transactionData.accountHolderName);
      formData.append('defaultAccount', transactionData.defaultAccount.toString());

      console.log('Creating bank transaction with data:', {
        bankName: transactionData.bankName,
        rib: transactionData.rib,
        modePayment: transactionData.modePayment,
        accountHolderName: transactionData.accountHolderName,
        defaultAccount: transactionData.defaultAccount
      });

      console.log('🚀 Sending API request to /transaction/add...');
      const startTime = Date.now();
      
      const response = await this.post('/transaction/add', formData);
      
      const endTime = Date.now();
      console.log(`✅ API response received in ${endTime - startTime}ms:`, response);
      
      return response;
    } catch (error) {
      console.error('Error creating bank transaction:', error);
      throw error;
    }
  }

  /**
   * Get user's bank accounts
   * @returns {Promise<Object>} API response with bank accounts data
   */
  async getMyBankAccounts() {
    try {
      console.log('🚀 Fetching user bank accounts...');
      const response = await this.get(API_ENDPOINTS.BANK_ACCOUNT.MY_ACCOUNTS);
      console.log('✅ Bank accounts fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching bank accounts:', error);
      throw error;
    }
  }

  /**
   * Delete a bank account
   * @param {number} accountId - Bank account ID to delete
   * @returns {Promise<Object>} API response
   */
  async deleteBankAccount(accountId) {
    try {
      console.log('🚀 Deleting bank account:', accountId);
      const response = await this.delete(`/bank-account/delete/${accountId}`);
      console.log('✅ Bank account deleted successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error deleting bank account:', error);
      throw error;
    }
  }

  /**
   * Get failed payment transactions (ECHEC status only)
   * @returns {Promise<Object>} API response with failed transactions only
   */
  async getFailedTransactions() {
    try {
      console.log('🚀 Fetching failed payment transactions (ECHEC status only)...');
      const response = await this.get(`/transaction/my-transactions?status=ECHEC`);
      console.log('✅ Failed transactions fetched successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error fetching failed transactions:', error);
      throw error;
    }
  }

  /**
   * Get available payment modes
   * @returns {Array} Available payment modes
   */
  getPaymentModes() {
    return [
      { value: 'D17', label: 'D17' },
      { value: 'CARTE_CREDIT', label: 'Credit Card' },
      { value: 'WESTERN', label: 'Western Union' }
    ];
  }

  /**
   * Validate transaction data
   * @param {Object} data - Transaction data to validate
   * @returns {Object} Validation result with isValid and errors
   */
  validateTransactionData(data) {
    const errors = {};

    // Validate bank name
    if (!data.bankName || data.bankName.trim().length === 0) {
      errors.bankName = 'Bank name is mandatory';
    } else if (data.bankName.length > 20) {
      errors.bankName = 'Bank name must be less than 20 characters';
    }

    // Validate RIB
    if (data.rib && data.rib.length > 255) {
      errors.rib = 'RIB must be less than 255 characters';
    }

    // Validate payment mode
    if (!data.modePayment) {
      errors.modePayment = 'Payment mode is mandatory';
    } else if (!['D17', 'CARTE_CREDIT', 'WESTERN'].includes(data.modePayment)) {
      errors.modePayment = 'Invalid payment mode';
    }

    // Validate account holder name
    if (!data.accountHolderName || data.accountHolderName.trim().length === 0) {
      errors.accountHolderName = 'Account holder name is mandatory';
    } else if (data.accountHolderName.length > 20) {
      errors.accountHolderName = 'Account holder name must be less than 20 characters';
    }


    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

// Create and export a singleton instance
export const bankTransactionService = new BankTransactionService();
export default bankTransactionService;
