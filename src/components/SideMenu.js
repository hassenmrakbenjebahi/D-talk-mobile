import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../constants';
import { useLogout } from '../hooks';

const SideMenu = ({ navigation, activeScreen, onClose }) => {
  // Use logout hook
  const { confirmLogout } = useLogout();
  const menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: 'dashboard',
      screen: 'DashboardDesigner',
    },
    {
      id: 'myDesigns',
      title: 'My designs',
      icon: 'palette',
      screen: 'MyDesigns',
    },
    {
      id: 'salesOverview',
      title: 'Sales overview',
      icon: 'bar-chart',
      screen: 'SalesOverview',
    },
    {
      id: 'earning',
      title: 'Earning',
      icon: 'account-balance-wallet',
      screen: 'Earning',
    },
    {
      id: 'policyCenter',
      title: 'Policy Center',
      icon: 'security',
      screen: 'PolicyCenter',
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      screen: 'Settings',
    },
  ];

  const handleMenuPress = (screen, itemId = null) => {
    if (screen) {
      navigation.navigate(screen);
    }
    if (onClose) {
      onClose();
    }
  };

  const renderMenuItem = (item) => {
    const isActive = activeScreen === item.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isActive && styles.activeMenuItem,
        ]}
        onPress={() => handleMenuPress(item.screen, item.id)}
      >
        <MaterialIcons
          name={item.icon}
          size={24}
          color={isActive ? '#8B4513' : '#666'}
          style={styles.menuIcon}
        />
        <Text
          style={[
            styles.menuText,
            isActive && styles.activeMenuText,
          ]}
        >
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Image
          source={require('../../assets/images/logo.jpg')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.logoText}>D-talk</Text>
        <Text style={styles.arabicText}>التصاميم للتكلم</Text>
      </View>

      {/* Menu Items */}
      <ScrollView style={styles.menuContainer} showsVerticalScrollIndicator={false}>
        {menuItems.map(renderMenuItem)}
      </ScrollView>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={() => confirmLogout(navigation)}
      >
        <MaterialIcons name="logout" size={24} color="#fff" />
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      {/* Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        <MaterialIcons name="close" size={24} color="#666" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    width: 280,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  logoSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
    marginTop: 10,
  },
  arabicText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
    paddingBottom: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  activeMenuItem: {
    backgroundColor: '#8B4513',
  },
  menuIcon: {
    marginRight: 15,
  },
  menuText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeMenuText: {
    color: '#fff',
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC3545',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  closeButton: {
    alignSelf: 'center',
    padding: 15,
    marginBottom: 20,
  },
});

export default SideMenu; 