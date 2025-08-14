import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const WithdrawSuccessScreen = ({ navigation, route, userType = 'designer' }) => {
  // Get withdrawal details from navigation params or use defaults
  const withdrawalDetails = route?.params?.withdrawalDetails || {
    amount: '150.000',
    transactionId: 'WLKD7896693',
  };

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

  const handleBack = () => {
    navigation.goBack();
  };

  const handleViewTransactionTable = () => {
    // Navigate to transaction table or earnings screen
    navigation.navigate(currentConfig.earningScreen);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Withdraw</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Success Content */}
      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.currencyStack}>
            <MaterialIcons name="attach-money" size={40} color={COLORS.SUCCESS} />
            <MaterialIcons name="attach-money" size={36} color={COLORS.SUCCESS} />
            <MaterialIcons name="attach-money" size={32} color={COLORS.SUCCESS} />
          </View>
          <View style={styles.checkmarkOverlay}>
            <MaterialIcons name="check-circle" size={30} color={COLORS.SUCCESS} />
          </View>
        </View>

        {/* Success Message */}
        <Text style={styles.successMessage}>Your funds are on the way</Text>

        {/* Transaction Details */}
        <View style={styles.transactionDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Withdraw request submitted.</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount :</Text>
            <Text style={styles.detailValue}>{withdrawalDetails.amount} TND</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID :</Text>
            <Text style={styles.detailValue}>{withdrawalDetails.transactionId}</Text>
          </View>
        </View>

        {/* Informational Text */}
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            Visit your transaction table to check status. We'll send you a confirmation notification shortly.
          </Text>
        </View>
      </View>

      {/* Action Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.viewTransactionButton}
          onPress={handleViewTransactionTable}
        >
          <Text style={styles.viewTransactionButtonText}>
            View Transaction Table
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 30,
  },
  currencyStack: {
    alignItems: 'center',
    position: 'relative',
  },
  checkmarkOverlay: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.WHITE,
    borderRadius: 15,
  },
  successMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.SUCCESS,
    textAlign: 'center',
    marginBottom: 30,
  },
  transactionDetails: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.SUCCESS,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    width: '100%',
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
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  viewTransactionButton: {
    backgroundColor: COLORS.BLACK,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
  },
  viewTransactionButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WithdrawSuccessScreen;
