import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const KPICard = ({ title, value, period, icon, trend, trendValue, showTrend = true }) => {
  // Skip views components as requested
  if (title.toLowerCase().includes('views')) {
    return null;
  }

  const getTrendColor = () => {
    if (!trend || trendValue === 0) return COLORS.TEXT_SECONDARY;
    return trendValue > 0 ? COLORS.SUCCESS : COLORS.ERROR;
  };

  const getTrendIcon = () => {
    if (!trend || trendValue === 0) return 'trending-flat';
    return trendValue > 0 ? 'trending-up' : 'trending-down';
  };

  const formatValue = (val, type) => {
    if (type === 'earnings') {
      return `${val.toFixed(2)} TND`;
    } else if (type === 'sales') {
      return `${val} Design${val !== 1 ? 's' : ''}`;
    }
    return val;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <MaterialIcons name={icon} size={24} color={COLORS.PRIMARY} />
        </View>
        {showTrend && trend && (
          <MaterialIcons 
            name={getTrendIcon()} 
            size={16} 
            color={getTrendColor()} 
          />
        )}
      </View>
      
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.period}>{period}</Text>
      <Text style={styles.value}>{formatValue(value, title.toLowerCase())}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 2,
    flex: 1,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.BACKGROUND_SECONDARY,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  period: {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
    fontWeight: '500',
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.TEXT_PRIMARY,
    letterSpacing: 0.3,
  },
});

export default KPICard;
