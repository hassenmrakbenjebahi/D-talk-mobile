import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');

const ChartCard = ({ title, children, height = 200, onPress, showExpand = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [scaleValue] = useState(new Animated.Value(1));

  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          height: isExpanded ? height * 1.5 : height,
          transform: [{ scale: scaleValue }]
        }
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.headerActions}>
          {showExpand && (
            <TouchableOpacity 
              style={styles.expandButton}
              onPress={handleExpand}
              activeOpacity={0.7}
            >
              <MaterialIcons 
                name={isExpanded ? "fullscreen-exit" : "fullscreen"} 
                size={20} 
                color={COLORS.TEXT_SECONDARY} 
              />
            </TouchableOpacity>
          )}
          {onPress && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handlePress}
              activeOpacity={0.7}
            >
              <MaterialIcons 
                name="arrow-forward" 
                size={20} 
                color={COLORS.PRIMARY} 
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <View style={styles.chartContainer}>
        {children}
      </View>
      
      {/* Decorative elements */}
      <View style={styles.decorativeElements}>
        <View style={styles.decorativeDot1} />
        <View style={styles.decorativeDot2} />
        <View style={styles.decorativeDot3} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 2,
    marginVertical: 8,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
    overflow: 'visible',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.TEXT_PRIMARY,
    letterSpacing: 0.4,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f4ff',
  },
  chartContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
    flex: 1,
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 60,
    height: 60,
    zIndex: 0,
  },
  decorativeDot1: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#667eea',
    opacity: 0.3,
  },
  decorativeDot2: {
    position: 'absolute',
    top: 25,
    right: 25,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#764ba2',
    opacity: 0.2,
  },
  decorativeDot3: {
    position: 'absolute',
    top: 40,
    right: 15,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4facfe',
    opacity: 0.4,
  },
});

export default ChartCard;
