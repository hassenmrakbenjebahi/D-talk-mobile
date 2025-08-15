import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS } from '../constants';

const PaymentIssueCard = ({ issue, onViewDetails }) => {
  return (
    <View style={styles.card}>
      {/* Transaction ID Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Transaction ID</Text>
        <Text style={styles.value}>{issue.id}</Text>
      </View>

      {/* Payment Method Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Payment Method</Text>
        <Text style={styles.value}>{issue.paymentMethod}</Text>
      </View>

      {/* Issue Description Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Issue Description</Text>
        <Text style={styles.value}>{issue.issueDescription}</Text>
      </View>

      {/* Amount Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.amountValue}>{issue.amount}TND</Text>
      </View>

      {/* Date Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{issue.date}</Text>
      </View>

      {/* Status Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Status</Text>
        <View style={[styles.statusBadge, { backgroundColor: issue.statusColor }]}>
          <Text style={styles.statusText}>{issue.status}</Text>
        </View>
      </View>

      {/* View Details Row */}
      <View style={styles.row}>
        <Text style={styles.label}>Payment Method</Text>
        <TouchableOpacity onPress={() => onViewDetails(issue.id)}>
          <Text style={styles.viewDetailsText}>View details</Text>
        </TouchableOpacity>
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
  viewDetailsText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    textDecorationLine: 'underline',
    flex: 1,
    textAlign: 'right',
  },
});

export default PaymentIssueCard;
