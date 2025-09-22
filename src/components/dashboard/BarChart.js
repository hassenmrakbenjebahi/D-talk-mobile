import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width * 0.8;
const CHART_HEIGHT = 200;
const BAR_WIDTH = 32;
const MAX_BAR_HEIGHT = CHART_HEIGHT - 60;

const BarChart = ({ data, title }) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.emptyChart}>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      </View>
    );
  }

  // Find max value for scaling - use 1000 as max for better visualization
  const maxValue = Math.max(1000, ...data.map(item => item.revenue));
  const scale = MAX_BAR_HEIGHT / maxValue;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {/* Y-axis labels with grid lines */}
          <View style={styles.yAxis}>
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((ratio, index) => (
              <View key={index} style={styles.yAxisItem}>
                <Text style={styles.yLabel}>
                  {Math.round(maxValue * ratio)}TND
                </Text>
                <View style={styles.gridLine} />
              </View>
            ))}
          </View>
          
          {/* Bars with exact reference styling */}
          <View style={styles.barsContainer}>
            {data.map((item, index) => {
              const barHeight = Math.max(item.revenue * scale, 4);
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    {/* Background bar (light beige) */}
                    <View
                      style={[
                        styles.barBackground,
                        { height: MAX_BAR_HEIGHT }
                      ]}
                    />
                    {/* Actual revenue bar (dark brown) */}
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                        }
                      ]}
                    />
                    {/* Dark line at base */}
                    <View style={styles.barBaseLine} />
                  </View>
                  <Text style={styles.xLabel}>{item.monthName.substring(0, 3)}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    overflow: 'hidden',
    width: '100%',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  chartContainer: {
    width: CHART_WIDTH,
    height: CHART_HEIGHT + 40, // Extra space for x-axis labels
    marginBottom: 16,
    overflow: 'hidden',
  },
  chart: {
    flexDirection: 'row',
    height: CHART_HEIGHT,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 20, // Space for x-axis labels
  },
  yAxis: {
    justifyContent: 'space-between',
    height: CHART_HEIGHT - 40,
    paddingVertical: 10,
    marginRight: 12,
    width: 50,
  },
  yAxisItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 1,
  },
  yLabel: {
    fontSize: 11,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'right',
    fontWeight: '500',
    minWidth: 40,
  },
  gridLine: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.08)',
    flex: 1,
    marginLeft: 6,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flex: 1,
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    paddingBottom: 20, // Space for x-axis labels
  },
  barContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: CHART_HEIGHT - 40,
  },
  barWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: MAX_BAR_HEIGHT - 20, // Account for x-axis label space
    marginBottom: 8,
    position: 'relative',
  },
  barBackground: {
    position: 'absolute',
    width: BAR_WIDTH,
    backgroundColor: '#F5F5DC', // Light beige like reference
    borderRadius: 6,
    bottom: 0,
  },
  bar: {
    width: BAR_WIDTH,
    backgroundColor: '#D2B48C', // Light brown like reference
    borderRadius: 6,
    minHeight: 4,
    position: 'relative',
    zIndex: 2,
  },
  barBaseLine: {
    position: 'absolute',
    width: BAR_WIDTH,
    height: 2,
    backgroundColor: '#8B4513', // Dark brown line at base
    bottom: 0,
    zIndex: 3,
  },
  xLabel: {
    fontSize: 11,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '500',
  },
  emptyChart: {
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default BarChart;
