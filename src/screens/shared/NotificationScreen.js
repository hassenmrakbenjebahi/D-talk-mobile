import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { NotificationItem } from '../../components';
import { notificationService } from '../../services/notificationService';

// Helper function to determine notification type based on message content
const getNotificationType = (message, design) => {
  if (!message) return 'default';
  
  const messageLower = message.toLowerCase();
  
  if (messageLower.includes('approved') && messageLower.includes('successfully')) {
    return 'designApproved';
  } else if (messageLower.includes('rejected') && messageLower.includes('policy')) {
    return 'designRejected';
  } else if (messageLower.includes('withdrawal') || messageLower.includes('threshold')) {
    return 'withdrawalThreshold';
  } else if (messageLower.includes('payment') && messageLower.includes('issue')) {
    return 'paymentMethodIssue';
  } else if (messageLower.includes('earnings')) {
    return 'earnings';
  } else if (messageLower.includes('payment') && messageLower.includes('failed')) {
    return 'paymentFailed';
  }
  
  return 'default';
};

const NotificationScreen = ({ navigation, userType = 'designer' }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Fetch notifications from API
  const fetchNotifications = async (page = 0, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (page === 0) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await notificationService.getMyNotifications(page);
      
      if (response && response.content) {
        const newNotifications = response.content || [];
        console.log('📱 Notifications received:', newNotifications.length, 'items');
        console.log('📱 First notification:', newNotifications[0]);
        
        if (page === 0 || isRefresh) {
          setNotifications(newNotifications);
        } else {
          setNotifications(prev => [...prev, ...newNotifications]);
        }
        
        setHasMorePages(!response.last);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      Alert.alert('Error', 'Failed to load notifications. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  // Load initial notifications
  useEffect(() => {
    fetchNotifications(0);
  }, []);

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
          onPress: async () => {
            try {
              await notificationService.deleteNotification(notificationId);
              // Remove the notification from the local state
              setNotifications(prev => prev.filter(notification => notification.idNotification !== notificationId));
              console.log('✅ Notification deleted successfully');
            } catch (error) {
              console.error('❌ Error deleting notification:', error);
              Alert.alert('Error', 'Failed to delete notification. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Mark All as Read',
      'Are you sure you want to mark all notifications as read?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Mark as Read', 
          onPress: async () => {
            try {
              await notificationService.markNotificationsAsRead();
              // Refresh notifications to update the read status
              fetchNotifications(0, true);
            } catch (error) {
              console.error('Error marking notifications as read:', error);
              Alert.alert('Error', 'Failed to mark notifications as read. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleRefresh = () => {
    fetchNotifications(0, true);
  };

  const handleLoadMore = () => {
    if (hasMorePages && !loadingMore) {
      fetchNotifications(currentPage + 1);
    }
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
            <Text style={styles.clearAllText}>Mark All Read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.notificationsList} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.PRIMARY]}
              tintColor={COLORS.PRIMARY}
            />
          }
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const paddingToBottom = 20;
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom) {
              handleLoadMore();
            }
          }}
          scrollEventThrottle={400}
        >
          {notifications.length > 0 ? (
            <>
              {notifications.map((notification) => {
                const mappedNotification = {
                  id: notification.idNotification,
                  message: notification.message,
                  timestamp: notification.timeAgo || 'Just now',
                  isVued: notification.vued, // API uses 'vued' not 'isVued'
                  type: getNotificationType(notification.message, notification.design),
                };
                // console.log('📱 Mapped notification:', mappedNotification);
                return (
                  <NotificationItem
                    key={notification.idNotification}
                    notification={mappedNotification}
                    onDelete={handleDeleteNotification}
                  />
                );
              })}
              {loadingMore && (
                <View style={styles.loadingMoreContainer}>
                  <ActivityIndicator size="small" color={COLORS.PRIMARY} />
                  <Text style={styles.loadingMoreText}>Loading more...</Text>
                </View>
              )}
            </>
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
      )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.TEXT_LIGHT,
    marginTop: 10,
  },
  loadingMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingMoreText: {
    fontSize: 14,
    color: COLORS.TEXT_LIGHT,
    marginLeft: 10,
  },
});

export default NotificationScreen;
