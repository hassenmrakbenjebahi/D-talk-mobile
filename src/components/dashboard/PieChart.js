import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, Platform } from 'react-native';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../../constants';

const { width, height } = Dimensions.get('window');
const CHART_SIZE = Math.min(width * 0.35, height * 0.25);

// Exact colors from reference image
const DEFAULT_COLORS = ['#00D4FF', '#FF6B35', '#FF1744', '#9C27B0'];
const SPECIAL_COLORS = {
  ZERO: '#4A90E2',      // Blue for 0%
  FULL: '#2196F3',      // Darker blue for 100%
  DEFAULT: '#00D4FF'    // Default blue for other cases
};

const PieChart = ({ data, colors = DEFAULT_COLORS }) => {
  // Check if we have data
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

  // Sort data by percentage (largest first)
  const sortedData = [...data].sort((a, b) => b.percentage - a.percentage);
  
  // Check if all categories have the same percentage
  const firstPercentage = sortedData[0]?.percentage || 0;
  const allSamePercentage = sortedData.every(item => item.percentage === firstPercentage);
  
  // If all categories have the same percentage, divide equally
  let processedData = sortedData;
  if (allSamePercentage && sortedData.length > 1) {
    const equalPercentage = 100 / sortedData.length;
    processedData = sortedData.map(item => ({
      ...item,
      percentage: equalPercentage
    }));
  }
  
  // Ensure minimum percentage for visibility (at least 1% for each segment)
  processedData = processedData.map(item => ({
    ...item,
    percentage: Math.max(item.percentage, 1)
  }));
  
  // Ensure we have valid data
  if (processedData.length === 0) {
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
  
  // Create segments with proper angle calculation
  let currentAngle = 0;
  const segments = processedData.map((item, index) => {
    const angle = (item.percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    
    // Determine color based on percentage
    let segmentColor;
    if (item.percentage === 0) {
      segmentColor = SPECIAL_COLORS.ZERO; // Blue for 0%
    } else if (item.percentage === 100) {
      segmentColor = SPECIAL_COLORS.FULL; // Darker blue for 100%
    } else {
      segmentColor = colors[index % colors.length];
    }
    
    // Debug logging
    console.log(`Segment ${index}: ${item.title || item.name || item.categoryName || `Category ${index + 1}`}`, {
      percentage: item.percentage,
      angle: angle,
      startAngle: startAngle,
      endAngle: endAngle,
      color: segmentColor
    });
    
    return {
      ...item,
      startAngle,
      endAngle,
      angle,
      color: segmentColor,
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
    const start = polarToCartesian(centerX, centerY, radius, startAngle);
    const end = polarToCartesian(centerX, centerY, radius, endAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    // Ensure minimum angle for visibility
    const angleDiff = endAngle - startAngle;
    if (angleDiff < 0.1) {
      // If angle is too small, make it at least 1 degree
      const adjustedEndAngle = startAngle + 1;
      const adjustedEnd = polarToCartesian(centerX, centerY, radius, adjustedEndAngle);
      return [
        "M", centerX, centerY,
        "L", start.x, start.y,
        "A", radius, radius, 0, "0", 1, adjustedEnd.x, adjustedEnd.y,
        "Z"
      ].join(" ");
    }
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 1, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const centerX = CHART_SIZE / 2;
  const centerY = CHART_SIZE / 2;
  const radius = (CHART_SIZE * 0.35);

  return (
    <View style={styles.container}>
      {/* Centered Pie Chart */}
      <View style={styles.chartContainer}>
        <Svg width={CHART_SIZE} height={CHART_SIZE} viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}>
          {segments.map((segment, index) => {
            const pathData = createArcPath(centerX, centerY, radius, segment.startAngle, segment.endAngle);
              
              return (
                <G key={index}>
                  <Path
                    d={pathData}
                    fill={segment.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  {/* Percentage labels positioned on segments */}
                  {segment.percentage > 8 && (
                    <SvgText
                      x={polarToCartesian(centerX, centerY, radius * 0.7, (segment.startAngle + segment.endAngle) / 2).x}
                      y={polarToCartesian(centerX, centerY, radius * 0.7, (segment.startAngle + segment.endAngle) / 2).y}
                      fontSize="12"
                      fontWeight="bold"
                      fill="#000000"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      stroke="#f0f0f0"
                      strokeWidth="0.5"
                      paintOrder="stroke fill"
                    >
                      {Math.round(segment.percentage)}%
                    </SvgText>
                  )}
                </G>
              );
            })}
        </Svg>
      </View>
      
      {/* Clean Legend */}
      <View style={styles.legendWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.legendScrollContainer}
          style={styles.legendScrollView}
        >
          {segments.map((segment, index) => {
            return (
              <View key={index} style={styles.legendItem}>
                <View 
                  style={[
                    styles.legendColor, 
                    { backgroundColor: segment.color }
                  ]} 
                />
                <Text style={styles.legendText} numberOfLines={1} ellipsizeMode="tail">
                  {segment.title || segment.name || segment.categoryName || `Category ${index + 1}`}
                </Text>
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
    paddingVertical: 20,
    paddingHorizontal: 20,
    overflow: 'hidden',
    width: '100%',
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
    marginBottom: 20,
    overflow: 'hidden',
    zIndex: 1,
    borderRadius: CHART_SIZE / 2,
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
    marginTop: 12,
    width: '100%',
    zIndex: 10,
    elevation: 10,
    position: 'relative',
    paddingBottom: 8,
  },
  legendScrollView: {
    height: 60,
    zIndex: 10,
    elevation: 10,
  },
  legendScrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
    marginRight: 12,
    minWidth: 120,
    maxWidth: 200,
    flexShrink: 0,
    zIndex: 15,
    elevation: 15,
    // Clean shadow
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
  legendText: {
    fontSize: 13,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
    lineHeight: 16,
    textAlign: 'left',
    letterSpacing: 0.2,
    flex: 1,
    flexShrink: 0,
    includeFontPadding: false,
  },
});

export default PieChart;