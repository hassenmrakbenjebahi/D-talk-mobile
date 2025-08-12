import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../constants';

const ProductCard = ({ 
  product, 
  onPress, 
  onOptionsPress,
  showStatus = false,
  getStatusColor,
  getStatusText
}) => {
  const {
    id,
    name,
    price,
    image,
    colors = [],
    timestamp = '5 days ago',
    status
  } = product;

  const handleCardPress = () => {
    if (onPress) {
      onPress(product);
    }
  };

  const handleOptionsPress = () => {
    if (onOptionsPress) {
      onOptionsPress(product);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={handleCardPress}>
      {/* Product Image Section */}
      <View style={styles.imageContainer}>
        <Image 
          source={image || require('../../assets/images/styles/t1.jpg')} 
          style={styles.productImage}
          resizeMode="contain"
        />
        <TouchableOpacity 
          style={styles.optionsButton}
          onPress={handleOptionsPress}
        >
          <MaterialIcons name="more-vert" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Product Information Section */}
      <View style={styles.infoContainer}>
        {/* Product Name */}
        <Text style={styles.productName} numberOfLines={1}>
          {name || 'Basic T-shirt'}
        </Text>

        {/* Price */}
        <Text style={styles.price}>
          {price || '55.00'}TND
        </Text>

        {/* Color Swatches */}
        {colors.length > 0 && (
          <View style={styles.colorSwatches}>
            {colors.map((color, index) => (
              <View
                key={index}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  index === 0 && styles.selectedColorSwatch
                ]}
              />
            ))}
          </View>
        )}

        {/* Timestamp */}
        <Text style={styles.timestamp}>
          {timestamp}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
    height: 180,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    resizeMode: 'contain',
  },
  optionsButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    padding: 4,
  },
  infoContainer: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  colorSwatches: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  colorSwatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedColorSwatch: {
    borderWidth: 2,
    borderColor: '#333',
  },
  timestamp: {
    fontSize: 13,
    color: '#666',
    textAlign: 'right',
  },
});

export default ProductCard;
