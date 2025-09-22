import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BrandSideMenu } from '../../components';
import { COLORS } from '../../constants';
import { useLogout } from '../../hooks';

const { width } = Dimensions.get('window');

const BrandDashboardScreen = ({ navigation }) => {
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  
  // Use logout hook
  const { confirmLogout } = useLogout();

  const handleMenuToggle = () => {
    setSideMenuVisible(!sideMenuVisible);
  };

  const handleSideMenuClose = () => {
    setSideMenuVisible(false);
  };

  const handleNotificationPress = () => {
    navigation.navigate('BrandNotification');
  };

  const handleLogoutPress = () => {
    confirmLogout(navigation);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.menuButton} 
          onPress={handleMenuToggle}
        >
          <MaterialIcons name="menu" size={24} color="#333" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Brand Dashboard</Text>
        
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.headerIcon} 
            onPress={handleNotificationPress}
          >
            <MaterialIcons name="notifications-none" size={24} color="#333" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.headerIcon} 
            onPress={handleLogoutPress}
          >
            <MaterialIcons name="logout" size={24} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome to D-Talk!</Text>
          <Text style={styles.welcomeSubtitle}>Your brand dashboard is ready</Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('BrandCollection')}
            >
              <MaterialIcons name="grid-view" size={32} color="#8B4513" />
              <Text style={styles.actionTitle}>My Collection</Text>
              <Text style={styles.actionSubtitle}>Manage your products</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('BrandCart')}
            >
              <MaterialIcons name="shopping-cart" size={32} color="#8B4513" />
              <Text style={styles.actionTitle}>Cart</Text>
              <Text style={styles.actionSubtitle}>View your cart</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('BrandFavourite')}
            >
              <MaterialIcons name="favorite" size={32} color="#8B4513" />
              <Text style={styles.actionTitle}>Favorites</Text>
              <Text style={styles.actionSubtitle}>Your saved items</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('BrandPayment')}
            >
              <MaterialIcons name="payment" size={32} color="#8B4513" />
              <Text style={styles.actionTitle}>Payment</Text>
              <Text style={styles.actionSubtitle}>Manage payments</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.recentActivity}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <MaterialIcons name="shopping-cart" size={20} color="#666" />
              <Text style={styles.activityText}>New items added to cart</Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
            
            <View style={styles.activityItem}>
              <MaterialIcons name="favorite" size={20} color="#666" />
              <Text style={styles.activityText}>Item added to favorites</Text>
              <Text style={styles.activityTime}>1 day ago</Text>
            </View>
            
            <View style={styles.activityItem}>
              <MaterialIcons name="local-shipping" size={20} color="#666" />
              <Text style={styles.activityText}>Delivery status updated</Text>
              <Text style={styles.activityTime}>3 days ago</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Side Menu */}
      {sideMenuVisible && (
        <View style={styles.sideMenuOverlay}>
          <TouchableOpacity 
            style={styles.overlay} 
            onPress={handleSideMenuClose}
          />
          <View style={styles.sideMenuContainer}>
            <BrandSideMenu 
              navigation={navigation}
              activeScreen="dashboard"
              onClose={handleSideMenuClose}
            />
          </View>
        </View>
      )}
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
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    padding: 8,
    marginLeft: 10,
  },
  content: {
    flex: 1,
  },
  welcomeSection: {
    backgroundColor: '#fff',
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#8B4513',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  quickActions: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
    marginBottom: 5,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  recentActivity: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 10,
  },
  activityTime: {
    fontSize: 12,
    color: '#666',
  },
  sideMenuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    zIndex: 1000,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sideMenuContainer: {
    width: 280,
  },
});

export default BrandDashboardScreen;
