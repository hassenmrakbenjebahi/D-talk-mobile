import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { NotificationItem } from '../../components';

const NotificationScreen = ({ navigation, userType = 'designer' }) => {
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      type: 'designApproved',
      message: 'Your design [Name] has been successfully approved and is now live on the platform.',
      timestamp: '6h',
      image: require('../../../assets/images/designs/bold.png'),
    },
    {
      id: '2',
      type: 'designRejected',
      message: 'Your design [Item Name] was rejected as it does not meet D-Talk\'s policy.',
      timestamp: '6h',
      image: require('../../../assets/images/designs/elegant.png'),
    },
    {
      id: '3',
      type: 'withdrawalThreshold',
      message: 'Congratulations! You\'ve reached the withdrawal threshold. You can now withdraw your earnings from the dashboard.',
      timestamp: '12h',
    },
    {
      id: '4',
      type: 'paymentMethodIssue',
      message: 'There\'s an issue with your payment method. Please update your payment details to avoid delays.',
      timestamp: '15h',
    },
    {
      id: '5',
      type: 'earnings',
      message: 'Great news! You earned [Amount] TND from a recent sale of [Item Name]. Keep designing and keep earning!',
      timestamp: '15h',
    },
    {
      id: '6',
      type: 'paymentFailed',
      message: 'Your recent payment has failed. Please review your payment information and try again.',
      timestamp: '16h',
    },
    {
      id: '7',
      type: 'itemApproved',
      message: 'Your item [Name] has been successfully approved and is now live on the platform.',
      timestamp: '20h',
      image: require('../../../assets/images/designs/minimalist.png'),
    },
    {
      id: '8',
      type: 'designApproved',
      message: 'Your design [Name] has been successfully approved and is now live on the platform.',
      timestamp: '1d',
      image: require('../../../assets/images/designs/vintage.png'),
    },
    {
      id: '9',
      type: 'itemApproved',
      message: 'Your item [Name] has been successfully approved and is now live on the platform.',
      timestamp: '1d',
      image: require('../../../assets/images/designs/retro.png'),
    },
    {
      id: '10',
      type: 'designApproved',
      message: 'Your design [Name] has been successfully approved and is now live on the platform.',
      timestamp: '1d',
      image: require('../../../assets/images/designs/surreal.png'),
    },
    {
      id: '11',
      type: 'designRejected',
      message: 'Your design [Item Name] was rejected as it does not meet D-Talk\'s policy.',
      timestamp: '2d',
      image: require('../../../assets/images/designs/pro.png'),
    },
  ]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleDeleteNotification = (notificationId) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
          }
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive', 
          onPress: () => {
            setNotifications([]);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        {notifications.length > 0 && (
          <TouchableOpacity style={styles.clearAllButton} onPress={handleClearAll}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
      <ScrollView style={styles.notificationsList} showsVerticalScrollIndicator={false}>
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onDelete={handleDeleteNotification}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="notifications-none" size={64} color={COLORS.TEXT_LIGHT} />
            <Text style={styles.emptyStateTitle}>No Notifications</Text>
            <Text style={styles.emptyStateText}>
              You're all caught up! New notifications will appear here.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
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
    flex: 1,
    textAlign: 'center',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearAllText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    fontWeight: '500',
  },
  notificationsList: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default NotificationScreen;
