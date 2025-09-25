import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { imageService } from '../../services/imageService';
import { COLORS } from '../../constants';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = width * 0.4;

const ArtworkCarousel = ({ title, data, onItemPress }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageUrls, setImageUrls] = useState({});
  const [loadingImages, setLoadingImages] = useState(new Set());

  // Load image URLs for artworks
  useEffect(() => {
    if (!data || data.length === 0) return;

    const loadImageUrls = async () => {
      const newImageUrls = {};
      const newLoadingImages = new Set();

      // Mark all items as loading
      data.forEach(item => {
        if (item.imagePath) {
          // Use designName + imagePath as unique identifier since there's no id field
          const itemKey = `${item.designName}_${item.imagePath}`;
          newLoadingImages.add(itemKey);
        }
      });

      setLoadingImages(newLoadingImages);

      // Load images for all items
      for (const item of data) {
        if (item.imagePath) {
          try {
            const itemKey = `${item.designName}_${item.imagePath}`;
            const url = await imageService.getImageUrl(item.imagePath);
            if (url) {
              newImageUrls[itemKey] = url;
            }
          } catch (error) {
            console.error(`Error loading image for artwork ${item.designName}:`, error);
          }
        }
      }

      // Update states
      setImageUrls(newImageUrls);
      setLoadingImages(new Set()); // Clear loading state
    };

    loadImageUrls();
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.emptyContainer}>
          <MaterialIcons name="image" size={48} color="#ccc" />
          <Text style={styles.emptyText}>No artworks available</Text>
        </View>
      </View>
    );
  }

  const handleNextItem = () => {
    setCurrentIndex((prev) => (prev + 1) % data.length);
  };

  const handlePrevItem = () => {
    setCurrentIndex((prev) => (prev - 1 + data.length) % data.length);
  };

  const currentItem = data[currentIndex];
  const itemKey = `${currentItem.designName}_${currentItem.imagePath}`;
  const imageUrl = imageUrls[itemKey];
  const isImageLoading = loadingImages.has(itemKey);
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.carouselContainer}>
        <TouchableOpacity style={styles.navButton} onPress={handlePrevItem}>
          <MaterialIcons name="chevron-left" size={24} color={COLORS.PRIMARY} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.itemContainer} 
          onPress={() => onItemPress && onItemPress(currentItem)}
          activeOpacity={0.8}
        >
          {isImageLoading ? (
            <View style={[styles.artworkImage, styles.imageLoadingContainer]}>
              <ActivityIndicator size="small" color={COLORS.PRIMARY} />
            </View>
          ) : (
            <Image 
              source={{ 
                uri: imageUrl || currentItem.imagePath || 'https://via.placeholder.com/150x150/f5f5f5/666?text=Artwork'
              }} 
              style={styles.artworkImage}
              defaultSource={{ uri: 'https://via.placeholder.com/150x150/f5f5f5/666?text=Artwork' }}
              onError={() => {
                console.log(`Failed to load image for artwork ${currentItem.designName}`);
              }}
            />
          )}
          
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{currentItem.designName}</Text>
            <Text style={styles.itemPrice}>{parseFloat(currentItem.price || 0).toFixed(3)} TND</Text>
            <Text style={styles.itemStats}>
              {currentItem.orderCount} Purchase{currentItem.orderCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navButton} onPress={handleNextItem}>
          <MaterialIcons name="chevron-right" size={24} color={COLORS.PRIMARY} />
        </TouchableOpacity>
      </View>
      
      {/* Pagination dots */}
      <View style={styles.pagination}>
        {data.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentIndex && styles.activeDot
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    padding: 20,
    marginVertical: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.TEXT_LIGHT,
    marginTop: 12,
    textAlign: 'center',
  },
  carouselContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER_LIGHT,
  },
  itemContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  artworkImage: {
    width: ITEM_WIDTH * 0.8,
    height: ITEM_WIDTH * 0.8,
    borderRadius: 8,
    backgroundColor: COLORS.BACKGROUND_LIGHT,
  },
  imageLoadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_LIGHT,
  },
  itemInfo: {
    marginTop: 12,
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
    textAlign: 'center',
  },
  itemPrice: {
    fontSize: 16,
    color: COLORS.PRIMARY,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemStats: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.BORDER_MEDIUM,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: COLORS.PRIMARY,
  },
});

export default ArtworkCarousel;
