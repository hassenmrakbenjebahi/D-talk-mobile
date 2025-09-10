import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../constants';

const NotificationItem = ({ notification, onDelete }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to horizontal swipes
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow left swipes (negative dx)
        if (gestureState.dx < 0) {
          translateX.setValue(Math.max(gestureState.dx, -80));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -40) {
          // Swipe threshold reached, show delete action
          Animated.spring(translateX, {
            toValue: -80,
            useNativeDriver: true,
          }).start();
        } else {
          // Snap back to original position
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const renderIcon = () => {
    if (notification.type === 'designApproved') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.SUCCESS }]}>
          <MaterialIcons name="check-circle" size={20} color={COLORS.WHITE} />
        </View>
      );
    } else if (notification.type === 'designRejected') {
      return (
        <View style={[styles.iconContainer, { backgroundColor: COLORS.ERROR }]}>
          <MaterialIcons name="cancel" size={20} color={COLORS.WHITE} />
        </View>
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

  // Dynamic container style based on read status
  const containerStyle = [
    styles.container,
    !notification.isVued && styles.unreadContainer
  ];

  return (
    <View style={styles.swipeContainer}>
      {/* Delete Action Background */}
      <View style={styles.deleteBackground}>
        <TouchableOpacity
          style={styles.deleteActionButton}
          onPress={() => onDelete(notification.id)}
        >
          <MaterialIcons name="delete" size={24} color={COLORS.WHITE} />
          <Text style={styles.deleteActionText}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Main Notification Content */}
      <Animated.View
        style={[
          containerStyle,
          {
            transform: [{ translateX }],
          },
        ]}
        {...panResponder.panHandlers}
      >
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
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  swipeContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  deleteBackground: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: COLORS.ERROR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: COLORS.WHITE,
  },
  unreadContainer: {
    backgroundColor: '#E5E5E5', // Strong gray background for unread notifications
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
  deleteActionButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    width: 80,
  },
  deleteActionText: {
    color: COLORS.WHITE,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
});

export default NotificationItem;
