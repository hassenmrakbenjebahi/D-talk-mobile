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

const BrandSideMenu = ({ navigation, activeScreen, onClose }) => {
  const [collectionExpanded, setCollectionExpanded] = useState(false);
  const [activeSubItem, setActiveSubItem] = useState(null);
  
  // Use logout hook
  const { confirmLogout } = useLogout();

  const menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: 'dashboard',
      screen: 'BrandDashboard',
    },
    {
      id: 'myCollection',
      title: 'My collection',
      icon: 'grid-view',
      screen: 'BrandCollection',
      subItems: [
        { id: 'men', title: 'Men', screen: 'BrandCollectionMen' },
        { id: 'women', title: 'Women', screen: 'BrandCollectionWomen' },
        { id: 'kids', title: 'Kids', screen: 'BrandCollectionKids' },
        { id: 'unisex', title: 'Uni-sex', screen: 'BrandCollectionUnisex' },
      ],
    },
    {
      id: 'cart',
      title: 'Cart',
      icon: 'shopping-cart',
      screen: 'BrandCart',
    },
    {
      id: 'favourite',
      title: 'Favourite',
      icon: 'favorite-border',
      screen: 'BrandFavourite',
    },
    {
      id: 'payment',
      title: 'Payement',
      icon: 'payment',
      screen: 'BrandPayment',
    },
    {
      id: 'myDelivery',
      title: 'My delivery',
      icon: 'local-shipping',
      screen: 'BrandDelivery',
    },
    {
      id: 'feedbacks',
      title: 'Feedbacks',
      icon: 'feedback',
      screen: 'BrandFeedbacks',
    },
    {
      id: 'policyCenter',
      title: 'Policy Center',
      icon: 'security',
      screen: 'BrandPolicyCenter',
    },
    {
      id: 'notification',
      title: 'Notification',
      icon: 'notifications-none',
      screen: 'BrandNotification',
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      screen: 'BrandSettings',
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

  const handleCollectionPress = () => {
    setCollectionExpanded(!collectionExpanded);
  };

  const handleSubItemPress = (screen, subItemId) => {
    setActiveSubItem(subItemId);
    // Navigate to collection screen with category parameter
    if (screen.startsWith('BrandCollection')) {
      const categoryMap = {
        'BrandCollectionMen': 'Men',
        'BrandCollectionWomen': 'Women', 
        'BrandCollectionUnisex': 'Unisex',
        'BrandCollectionKids': 'Kids'
      };
      const category = categoryMap[screen] || 'Men';
      navigation.navigate('BrandCollection', { category });
    } else {
      handleMenuPress(screen, subItemId);
    }
    if (onClose) {
      onClose();
    }
  };

  const renderMenuItem = (item) => {
    const isActive = activeScreen === item.id;
    const isCollection = item.id === 'myCollection';
    const isCollectionActive = activeScreen === 'BrandCollection' || 
                           activeScreen === 'BrandCollectionMen' || 
                           activeScreen === 'BrandCollectionWomen' || 
                           activeScreen === 'BrandCollectionUnisex' || 
                           activeScreen === 'BrandCollectionKids';

    return (
      <View key={item.id}>
        <TouchableOpacity
          style={[
            styles.menuItem,
            (isActive || (isCollection && isCollectionActive)) && styles.activeMenuItem,
          ]}
          onPress={() => {
            if (isCollection) {
              handleCollectionPress();
            } else {
              handleMenuPress(item.screen, item.id);
            }
          }}
        >
          <MaterialIcons
            name={item.icon}
            size={24}
            color={(isActive || (isCollection && isCollectionActive)) ? '#8B4513' : '#666'}
            style={styles.menuIcon}
          />
          <Text
            style={[
              styles.menuText,
              (isActive || (isCollection && isCollectionActive)) && styles.activeMenuText,
            ]}
          >
            {item.title}
          </Text>
          {isCollection && (
            <MaterialIcons
              name={collectionExpanded ? 'expand-less' : 'expand-more'}
              size={20}
              color={(isActive || isCollectionActive) ? '#8B4513' : '#666'}
              style={styles.expandIcon}
            />
          )}
        </TouchableOpacity>

        {/* Render sub-items for My Collection */}
        {isCollection && collectionExpanded && item.subItems && (
          <View style={styles.subMenuContainer}>
            {item.subItems.map((subItem) => {
              const isSubItemActive = activeScreen === subItem.screen || activeSubItem === subItem.id;
              return (
                <TouchableOpacity
                  key={subItem.id}
                  style={[
                    styles.subMenuItem,
                    isSubItemActive && styles.activeSubMenuItem,
                  ]}
                  onPress={() => handleSubItemPress(subItem.screen, subItem.id)}
                >
                  <View style={[styles.subMenuLine, isSubItemActive && styles.activeSubMenuLine]} />
                  <Text style={[
                    styles.subMenuText,
                    isSubItemActive && styles.activeSubMenuText,
                  ]}>
                    {subItem.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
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
    height: 40,
    marginBottom: 10,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  arabicText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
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
    marginHorizontal: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  activeMenuItem: {
    backgroundColor: COLORS.CONNECTED_BUTTON,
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
    color: '#8B4513',
    fontWeight: '600',
  },
  subMenuContainer: {
    marginLeft: 20,
  },
  subMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginLeft: 20,
  },
  subMenuLine: {
    width: 2,
    height: 20,
    backgroundColor: '#ddd',
    marginRight: 15,
  },
  subMenuText: {
    fontSize: 14,
    color: '#666',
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
  expandIcon: {
    marginLeft: 'auto',
  },
  activeSubMenuItem: {
    backgroundColor: COLORS.CONNECTED_BUTTON,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  activeSubMenuLine: {
    backgroundColor: '#8B4513',
  },
  activeSubMenuText: {
    color: '#8B4513',
    fontWeight: '600',
  },
});

export default BrandSideMenu;
