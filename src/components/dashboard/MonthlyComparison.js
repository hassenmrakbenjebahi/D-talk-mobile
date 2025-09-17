import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants';

const MonthlyComparison = ({ salesGrowth }) => {
  const getGrowthColor = (growth) => {
    if (growth === 0) return COLORS.TEXT_SECONDARY;
    return growth > 0 ? COLORS.SUCCESS : COLORS.ERROR;
  };

  const getGrowthText = (growth) => {
    if (growth === 0) return 'Same as last month';
    return growth > 0 ? 'Higher compared to last month' : 'Lower compared to last month';
  };

  const formatGrowth = (growth) => {
    const sign = growth > 0 ? '+' : '';
    return `${sign}${Math.round(growth)}%`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.comparisonItem}>
        <View style={styles.indicatorContainer}>
          <View style={[
            styles.indicator,
            { backgroundColor: getGrowthColor(salesGrowth) }
          ]}>
            <Text style={styles.indicatorText}>
              {formatGrowth(salesGrowth)}
            </Text>
          </View>
        </View>
        <Text style={styles.label}>Sales</Text>
        <Text style={styles.description}>
          {getGrowthText(salesGrowth)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 4,
    marginVertical: 6,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
  },
  comparisonItem: {
    alignItems: 'center',
    marginBottom: 16,
  },
  indicatorContainer: {
    marginBottom: 8,
  },
  indicator: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicatorText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
});

export default MonthlyComparison;
