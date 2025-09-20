import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width * 0.7;
const CHART_HEIGHT = 160;
const BAR_WIDTH = 20;
const MAX_BAR_HEIGHT = CHART_HEIGHT - 40;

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
          {/* Y-axis labels */}
          <View style={styles.yAxis}>
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
              <Text key={index} style={styles.yLabel}>
                {Math.round(maxValue * ratio)}TND
              </Text>
            ))}
          </View>
          
          {/* Bars */}
          <View style={styles.barsContainer}>
            {data.map((item, index) => {
              const barHeight = Math.max(item.revenue * scale, 2);
              return (
                <View key={index} style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        backgroundColor: '#D4AF37',
                      }
                    ]}
                  />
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
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  chartContainer: {
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    marginBottom: 20,
  },
  chart: {
    flexDirection: 'row',
    height: CHART_HEIGHT,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  yAxis: {
    justifyContent: 'space-between',
    height: CHART_HEIGHT - 20,
    paddingVertical: 10,
    marginRight: 10,
  },
  yLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flex: 1,
    justifyContent: 'space-around',
  },
  barContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: CHART_HEIGHT - 20,
  },
  bar: {
    width: BAR_WIDTH,
    borderRadius: 4,
    marginBottom: 5,
    minHeight: 2,
  },
  xLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  emptyChart: {
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default BarChart;
