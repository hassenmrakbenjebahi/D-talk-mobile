import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import ProductCard from '../../components/ProductCard';
import FashionDesignerSideMenu from '../../components/FashionDesignerSideMenu';
import { COLORS } from '../../constants';

const CategoryScreen = ({ navigation, route }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeScreen] = useState('category');

  // Get category from route params
  const category = route?.params?.category || 'Men';

  const filters = [
    { id: 'all', label: 'All Designs' },
    { id: 'active', label: 'Active' },
    { id: 'pending', label: 'Pending' },
    { id: 'rejected', label: 'Rejected' },
  ];

  // Sample products data - in the future this will come from API
  const products = [
    {
      id: '1',
      name: 'Basic Tshirt',
      price: '90.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#B8C5D6', '#8B7355', '#9CAF88', '#E8B4B8', '#F4E4C1'],
      timestamp: '1 day ago',
      category: category,
      status: 'active',
    },
    {
      id: '2',
      name: 'Basic Shirt',
      price: '50.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#F4E4C1', '#B8C5D6', '#9CAF88'],
      timestamp: '2 days ago',
      category: category,
      status: 'active',
    },
    {
      id: '3',
      name: 'Casual Hoodie',
      price: '85.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#9CAF88', '#B8C5D6', '#E8B4B8', '#F4E4C1', '#4A4A4A'],
      timestamp: '3 days ago',
      category: category,
      status: 'pending',
    },
    {
      id: '4',
      name: 'Denim Jacket',
      price: '120.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#4A4A4A', '#B8C5D6', '#9CAF88'],
      timestamp: '1 week ago',
      category: category,
      status: 'rejected',
    },
    {
      id: '5',
      name: 'Summer Dress',
      price: '95.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#E8B4B8', '#F4E4C1', '#D8BFD8', '#B8C5D6'],
      timestamp: '4 days ago',
      category: category,
      status: 'active',
    },
    {
      id: '6',
      name: 'Slim Fit Jeans',
      price: '75.00',
      image: require('../../../assets/images/styles/t1.jpg'),
      colors: ['#4A4A4A', '#B8C5D6', '#9CAF88'],
      timestamp: '5 days ago',
      category: category,
      status: 'active',
    },
  ];

  const filteredProducts = products.filter(product => 
    selectedFilter === 'all' ? true : product.status === selectedFilter
  );

  const toggleMenu = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const handleProductPress = (product) => {
    // Navigate to product detail screen
    console.log('Product pressed:', product);
    // navigation.navigate('ProductDetailScreen', { product });
  };

  const handleOptionsPress = (product) => {
    // Show product options (edit, delete, etc.)
    console.log('Options pressed for:', product);
  };

  const renderProductCard = ({ item }) => (
    <View style={styles.cardContainer}>
              <ProductCard
          product={item}
          onPress={handleProductPress}
          onOptionsPress={handleOptionsPress}
          showStatus={false}
        />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={toggleMenu} style={styles.menuButton}>
          <MaterialIcons name="menu" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category}'s Collection</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddFashionDesign')}
        >
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Upload New</Text>
        </TouchableOpacity>
      </View>

      {/* Fixed Filters Section */}
      <View style={styles.filtersSection}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterButton,
                selectedFilter === filter.id && styles.activeFilterButton,
              ]}
              onPress={() => setSelectedFilter(filter.id)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter.id && styles.activeFilterText,
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Products Grid */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.productsGrid}
      />

      {/* Side Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleMenu}
      >
        <FashionDesignerSideMenu
          navigation={navigation}
          activeScreen={activeScreen}
          onClose={toggleMenu}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  menuButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B4513',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  filtersSection: {
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    zIndex: 1,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
  },
  activeFilterButton: {
    backgroundColor: COLORS.PRIMARY,
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: COLORS.WHITE,
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    margin: 6,
  },
  productsGrid: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 20,
  },
});

export default CategoryScreen;
