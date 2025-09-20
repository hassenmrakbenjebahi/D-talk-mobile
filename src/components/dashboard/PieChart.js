import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, Platform } from 'react-native';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../../constants';

const { width, height } = Dimensions.get('window');
const CHART_SIZE = Math.min(width * 0.35, height * 0.25); // Better responsive sizing

// Colors matching the image design
const DEFAULT_COLORS = ['#00D4FF', '#FF6B35', '#FF1744', '#9C27B0', '#4CAF50'];

const PieChart = ({ data, colors = DEFAULT_COLORS }) => {
  // Debug: Log the data being passed to PieChart
  console.log('📊 PieChart received data:', data);
  
  // Check if we have real data
  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.chartTitle}>Sales by Design Category</Text>
        <View style={styles.emptyChart}>
          <Text style={styles.emptyText}>No data available</Text>
          <Text style={styles.emptySubtext}>Your sales data will appear here</Text>
        </View>
      </View>
    );
  }

  // Sort data by percentage (largest first) to match the image layout
  const sortedData = [...data].sort((a, b) => b.percentage - a.percentage);
  
  // Senior Developer Solution: Handle overlapping percentages and normalize data
  const totalPercentage = sortedData.reduce((sum, item) => sum + item.percentage, 0);
  const normalizedData = totalPercentage > 100 ? 
    // If total > 100%, normalize based on actual sales data
    sortedData.map(item => ({
      ...item,
      percentage: (item.totalSales / sortedData.reduce((sum, i) => sum + i.totalSales, 0)) * 100
    })) :
    // If total <= 100%, use percentages as-is
    sortedData;
  
  // Create segments with proper angle calculation
  let currentAngle = 0; // Start from 0 degrees (right side)
  const segments = normalizedData.map((item, index) => {
    const angle = (item.percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    
    return {
      ...item,
      startAngle,
      endAngle,
      angle,
      color: colors[index % colors.length],
      originalPercentage: sortedData[index].percentage, // Keep original for display
    };
  });

  // Helper function to convert polar coordinates to cartesian
  const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  // Helper function to create arc path
  const createArcPath = (centerX, centerY, radius, startAngle, endAngle) => {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const centerX = CHART_SIZE / 2;
  const centerY = CHART_SIZE / 2;
  const radius = (CHART_SIZE * 0.38); // Perfect radius for optimal visibility

  return (
    <View style={styles.container}>
      {/* Chart Title */}
      <Text style={styles.chartTitle}>Sales by Design Category</Text>
      
      {/* Centered Pie Chart */}
      <View style={styles.chartContainer}>
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          <G x={centerX} y={centerY}>
            {segments.map((segment, index) => {
              const pathData = createArcPath(0, 0, radius, segment.startAngle, segment.endAngle);
              
              // Calculate label position (middle of the segment)
              const labelAngle = (segment.startAngle + segment.endAngle) / 2;
              const labelRadius = radius * 0.7;
              const labelPos = polarToCartesian(0, 0, labelRadius, labelAngle);
              
              return (
                <G key={index}>
                  <Path
                    d={pathData}
                    fill={segment.color}
                    stroke="white"
                    strokeWidth="2"
                  />
                  {/* Percentage labels on segments */}
                  {segment.percentage > 3 && ( // Show percentage for segments > 3%
                    <SvgText
                      x={labelPos.x}
                      y={labelPos.y + 4}
                      fontSize="12"
                      fontWeight="bold"
                      fill="white"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      stroke="black"
                      strokeWidth="1"
                      paintOrder="stroke fill"
                    >
                      {Math.round(segment.percentage)}%
                    </SvgText>
                  )}
                </G>
              );
            })}
          </G>
        </Svg>
      </View>
      
      {/* Legend below the chart - Horizontal Scrolling */}
      <View style={styles.legendWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.legendScrollContainer}
          style={styles.legendScrollView}
        >
          {normalizedData.map((item, index) => {
            console.log(`📊 Legend item ${index}:`, { title: item.title, percentage: item.percentage });
            return (
              <View key={index} style={styles.legendItem}>
                <View 
                  style={[
                    styles.legendColor, 
                    { backgroundColor: colors[index % colors.length] }
                  ]} 
                />
                <View style={styles.legendTextContainer}>
                  <Text style={styles.legendText} numberOfLines={2} ellipsizeMode="tail">
                    {item.title || item.name || item.categoryName || `Category ${index + 1}`}
                  </Text>
                  <Text style={styles.legendPercentage}>
                    {Math.round(item.percentage)}%
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    overflow: 'visible',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  chartContainer: {
    width: CHART_SIZE,
    height: CHART_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'visible',
    zIndex: 1,
  },
  emptyChart: {
    width: CHART_SIZE,
    height: CHART_SIZE,
    borderRadius: CHART_SIZE / 2,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontWeight: '400',
    opacity: 0.8,
    marginTop: 4,
  },
  legendWrapper: {
    marginTop: 20,
    width: '100%',
    zIndex: 10,
    elevation: 10,
    position: 'relative',
  },
  legendScrollView: {
    height: 50,
    zIndex: 10,
    elevation: 10,
  },
  legendScrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    zIndex: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    marginRight: 12,
    minWidth: 100,
    maxWidth: 150,
    zIndex: 15,
    elevation: 15,
    // Modern shadow
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  legendColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.15)',
  },
  legendTextContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  legendText: {
    fontSize: 13,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
    lineHeight: 16,
    textAlign: 'left',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  legendPercentage: {
    fontSize: 11,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
});

export default PieChart;