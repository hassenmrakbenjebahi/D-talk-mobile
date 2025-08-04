import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const MyDesignsScreen = ({ navigation }) => {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Designs' },
    { id: 'active', label: 'Active' },
    { id: 'pending', label: 'Pending' },
    { id: 'rejected', label: 'Rejected' },
  ];

  const designs = [
    {
      id: '1',
      title: 'Elegant Summer Dress',
      category: 'Dresses',
      status: 'active',
      price: '$45.00',
      sales: 23,
      image: require('../../../assets/images/designs/elegant.png'),
      description: 'A beautiful summer dress with elegant design and comfortable fit.',
      tags: ['Summer', 'Elegant', 'Comfortable', 'Fashion'],
      createdAt: '2024-01-15',
      lastUpdated: '2024-01-20',
    },
    {
      id: '2',
      title: 'Bold Street Style',
      category: 'Streetwear',
      status: 'pending',
      price: '$35.00',
      sales: 0,
      image: require('../../../assets/images/designs/bold.png'),
      description: 'Bold and trendy streetwear design with urban appeal.',
      tags: ['Streetwear', 'Bold', 'Urban', 'Trendy'],
      createdAt: '2024-01-18',
      lastUpdated: '2024-01-19',
    },
    {
      id: '3',
      title: 'Minimalist Collection',
      category: 'Casual',
      status: 'active',
      price: '$28.00',
      sales: 15,
      image: require('../../../assets/images/designs/minimalist.png'),
      description: 'Clean and simple minimalist design for everyday wear.',
      tags: ['Minimalist', 'Casual', 'Simple', 'Everyday'],
      createdAt: '2024-01-10',
      lastUpdated: '2024-01-15',
    },
    {
      id: '4',
      title: 'Retro Vibes',
      category: 'Vintage',
      status: 'rejected',
      price: '$42.00',
      sales: 0,
      image: require('../../../assets/images/designs/retro.png'),
      description: 'Vintage-inspired design with retro aesthetics.',
      tags: ['Vintage', 'Retro', 'Classic', 'Nostalgic'],
      createdAt: '2024-01-12',
      lastUpdated: '2024-01-14',
    },
  ];

  const filteredDesigns = designs.filter(design => 
    selectedFilter === 'all' ? true : design.status === selectedFilter
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'rejected': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'pending': return 'Pending Review';
      case 'rejected': return 'Rejected';
      default: return 'Unknown';
    }
  };

  const renderDesignCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.designCard}
      onPress={() => navigation.navigate('DetailDesignScreen', { design: item })}
    >
      <Image source={item.image} style={styles.designImage} />
      <View style={styles.designInfo}>
        <Text style={styles.designTitle}>{item.title}</Text>
        <Text style={styles.designCategory}>{item.category}</Text>
        <View style={styles.designStats}>
          <Text style={styles.designPrice}>{item.price}</Text>
          <Text style={styles.designSales}>{item.sales} sales</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('DashboardDesigner')}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Designs</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddDesignScreen')}
        >
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Add Design</Text>
        </TouchableOpacity>
      </View>



      {/* Filters */}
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

      {/* Designs Grid */}
      <FlatList
        data={filteredDesigns}
        renderItem={renderDesignCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.designsGrid}
      />
    </View>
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
  backButton: {
    padding: 8,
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
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 0,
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
    backgroundColor: '#8B4513',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  designsGrid: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
  },
  designCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 4,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  designImage: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    marginBottom: 10,
  },
  designInfo: {
    flex: 1,
  },
  designTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  designCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  designStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  designPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  designSales: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
});

export default MyDesignsScreen; 