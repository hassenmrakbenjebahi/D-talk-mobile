import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../constants';

const NotificationItem = ({ notification, onDelete }) => {
  const renderIcon = () => {
    if (notification.type === 'designApproved' || notification.type === 'itemApproved') {
      return (
        <Image 
          source={notification.image} 
          style={styles.notificationImage}
          resizeMode="cover"
        />
      );
    } else if (notification.type === 'designRejected' || notification.type === 'itemRejected') {
      return (
        <Image 
          source={notification.image} 
          style={styles.notificationImage}
          resizeMode="cover"
        />
      );
    } else if (notification.type === 'withdrawalThreshold') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.SUCCESS }]}>
          <MaterialIcons name="account-balance-wallet" size={20} color={COLORS.WHITE} />
          <MaterialIcons name="trending-up" size={12} color={COLORS.WHITE} style={styles.trendIcon} />
        </View>
      );
    } else if (notification.type === 'paymentMethodIssue') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.ERROR }]}>
          <MaterialIcons name="error" size={20} color={COLORS.WHITE} />
          <MaterialIcons name="credit-card" size={12} color={COLORS.WHITE} style={styles.cardIcon} />
        </View>
      );
    } else if (notification.type === 'earnings') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.SUCCESS }]}>
          <MaterialIcons name="account-balance-wallet" size={20} color={COLORS.WHITE} />
          <MaterialIcons name="trending-up" size={12} color={COLORS.WARNING} style={styles.trendIcon} />
        </View>
      );
    } else if (notification.type === 'paymentFailed') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.ERROR }]}>
          <MaterialIcons name="chat-bubble" size={20} color={COLORS.WHITE} />
          <MaterialIcons name="error" size={12} color={COLORS.WHITE} style={styles.errorIcon} />
        </View>
      );
    }
    
    // Default icon
    return (
      <View style={[styles.iconContainer, { backgroundColor: COLORS.PRIMARY }]}>
        <MaterialIcons name="notifications" size={20} color={COLORS.WHITE} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Icon/Image */}
      <View style={styles.iconSection}>
        {renderIcon()}
      </View>

      {/* Content */}
      <View style={styles.contentSection}>
        <Text style={styles.notificationText} numberOfLines={2}>
          {notification.message}
        </Text>
        <Text style={styles.timestamp}>{notification.timestamp}</Text>
      </View>

      {/* Delete Button */}
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => onDelete(notification.id)}
      >
        <MaterialIcons name="delete" size={16} color={COLORS.TEXT_LIGHT} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconSection: {
    marginRight: 12,
  },
  notificationImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  trendIcon: {
    position: 'absolute',
    bottom: 2,
    right: 2,
  },
  cardIcon: {
    position: 'absolute',
    bottom: 2,
    right: 2,
  },
  errorIcon: {
    position: 'absolute',
    bottom: 2,
    right: 2,
  },
  contentSection: {
    flex: 1,
    marginRight: 12,
  },
  notificationText: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    lineHeight: 20,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
  },
  deleteButton: {
    padding: 4,
  },
});

export default NotificationItem;
