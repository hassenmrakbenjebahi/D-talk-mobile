import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { COLORS } from '../constants';

const PaymentIssueCard = ({ issue }) => {
  // Helper function to format payment mode
  const formatPaymentMode = (mode) => {
    switch (mode) {
      case 'D17':
        return 'D17';
      case 'CARTE_CREDIT':
        return 'Credit Card';
      case 'WESTERN':
        return 'Western Union';
      default:
        return mode || 'Unknown';
    }
  };

  // Helper function to format date - keep original format from API
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return dateString; // Keep the original format from API (YYYY-MM-DD)
  };

  // Helper function to get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'ECHEC':
        return '#FFCDD2'; // Light red
      case 'EN_ATTENTE':
        return '#E0E0E0'; // Light gray
      case 'SUCCES':
        return '#C8E6C9'; // Light green
      default:
        return '#E0E0E0';
    }
  };

  // Helper function to get status text
  const getStatusText = (status) => {
    switch (status) {
      case 'ECHEC':
        return 'Failed';
      case 'EN_ATTENTE':
        return 'Pending';
      case 'SUCCES':
        return 'Success';
      default:
        return status || 'Unknown';
    }
  };

  return (
    <View style={styles.card}>
      {/* Transaction ID Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Transaction ID</Text>
        <Text style={styles.value}>{issue.idTransaction || issue.id}</Text>
      </View>

      {/* Payment Method Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Payment Method</Text>
        <Text style={styles.value}>
          {issue.bankAccount ? formatPaymentMode(issue.bankAccount.modePayment) : (issue.paymentMethod || 'N/A')}
        </Text>
      </View>

      {/* Bank Name Row */}
      {issue.bankAccount && (
        <View style={styles.row}>
          <Text style={styles.label}>Bank Name</Text>
          <Text style={styles.value}>{issue.bankAccount.bankName || 'N/A'}</Text>
        </View>
      )}

      {/* Account Holder Row */}
      {issue.bankAccount && (
        <View style={styles.row}>
          <Text style={styles.label}>Account Holder</Text>
          <Text style={styles.value}>{issue.bankAccount.accountHolderName || 'N/A'}</Text>
        </View>
      )}

      {/* Issue Description Row - only show if there's an issue */}
      {issue.issue && (
        <View style={styles.row}>
          <Text style={styles.label}>Issue Description</Text>
          <Text style={styles.value}>{issue.issue}</Text>
        </View>
      )}

      {/* Amount Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.amountValue}>{parseFloat(issue.montant || issue.amount || 0).toFixed(3)} TND</Text>
      </View>

      {/* Date Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{formatDate(issue.date)}</Text>
      </View>

      {/* Status Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Status</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
          <Text style={styles.statusText}>{getStatusText(issue.status)}</Text>
        </View>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  label: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    flex: 1,
    textAlign: 'right',
  },
  amountValue: {
    fontSize: 14,
    color: COLORS.SUCCESS,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.TEXT_PRIMARY,
  },
});

export default PaymentIssueCard;
