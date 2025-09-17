import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');

const ChartCard = ({ title, children, height = 200 }) => {
  return (
    <View style={[styles.container, { height }]}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.chartContainer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 2,
    marginVertical: 8,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'visible',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 24,
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 0.4,
  },
  chartContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
    flex: 1,
  },
});

export default ChartCard;
