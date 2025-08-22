import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, TextInput } from 'react-native';
import { getAllCountries, searchCountries, getPopularCountries, getDefaultCountryIsoCode } from '../utils/countryStates';

const CountryPickerComponent = ({ 
  value, 
  onSelect, 
  placeholder = "Select Country",
  style = {},
  disabled = false,
  showPopularFirst = true
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load countries on component mount
  useEffect(() => {
    loadCountries();
  }, []);

  // Filter countries when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = searchCountries(searchQuery);
      setFilteredCountries(filtered);
    } else {
      setFilteredCountries(countries);
    }
  }, [searchQuery, countries]);

  const loadCountries = async () => {
    setIsLoading(true);
    try {
      let allCountries = getAllCountries();
      
      if (showPopularFirst) {
        const popularCountries = getPopularCountries();
        const popularCodes = popularCountries.map(c => c.isoCode);
        
        // Sort: popular countries first (Tunisia will be first), then alphabetically
        allCountries.sort((a, b) => {
          const aIsPopular = popularCodes.includes(a.isoCode);
          const bIsPopular = popularCodes.includes(b.isoCode);
          
          if (aIsPopular && !bIsPopular) return -1;
          if (!aIsPopular && bIsPopular) return 1;
          return a.name.localeCompare(b.name);
        });
      } else {
        // Sort alphabetically
        allCountries.sort((a, b) => a.name.localeCompare(b.name));
      }
      
      setCountries(allCountries);
      setFilteredCountries(allCountries);
    } catch (error) {
      console.error('Error loading countries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (country) => {
    onSelect(country.name, country.phoneCode);
    setIsVisible(false);
    setSearchQuery('');
  };

  const handleOpen = () => {
    if (!disabled) {
      setIsVisible(true);
      setSearchQuery('');
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setSearchQuery('');
  };

  const renderCountryItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.countryItem, value === item.name && styles.selectedCountryItem]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.countryInfo}>
        <Text style={styles.countryFlag}>{item.flag}</Text>
        <View style={styles.countryDetails}>
          <Text style={[styles.countryName, value === item.name && styles.selectedCountryName]}>
            {item.name}
          </Text>
          <Text style={styles.countryCode}>
            {item.isoCode} • {item.phoneCode}
          </Text>
        </View>
      </View>
      {value === item.name && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.modalHeader}>
      <Text style={styles.modalTitle}>Select Country</Text>
      <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <TextInput
      style={styles.searchInput}
      placeholder="Search countries..."
      value={searchQuery}
      onChangeText={setSearchQuery}
      autoCapitalize="none"
      autoCorrect={false}
      clearButtonMode="while-editing"
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>
        {searchQuery ? 'No countries found matching your search' : 'No countries available'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity 
        style={[styles.dropdownContainer, disabled && styles.disabledContainer]} 
        onPress={handleOpen}
        disabled={disabled}
      >
        <View style={[styles.dropdownInput, disabled && styles.disabledInput]}>
          <Text style={[styles.dropdownText, !value && styles.placeholderText, disabled && styles.disabledText]}>
            {value || placeholder}
          </Text>
        </View>
        <View style={styles.dropdownIcon}>
          <Text style={[styles.dropdownIconText, disabled && styles.disabledText]}>▼</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {renderHeader()}
            {renderSearchBar()}
            
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading countries...</Text>
              </View>
            ) : filteredCountries.length === 0 ? (
              renderEmptyState()
            ) : (
              <FlatList
                data={filteredCountries}
                keyExtractor={(item) => item.isoCode}
                renderItem={renderCountryItem}
                style={styles.countryList}
                showsVerticalScrollIndicator={false}
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={10}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingRight: 50,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  dropdownIcon: {
    position: 'absolute',
    right: 15,
    top: 12,
  },
  dropdownIconText: {
    fontSize: 16,
    color: '#666',
  },
  disabledContainer: {
    opacity: 0.6,
  },
  disabledInput: {
    backgroundColor: '#f0f0f0',
  },
  disabledText: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '80%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  searchInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginBottom: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  countryList: {
    flex: 1,
  },
  countryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedCountryItem: {
    backgroundColor: '#f0f8ff',
  },
  countryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  countryFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  countryDetails: {
    flex: 1,
  },
  countryName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  selectedCountryName: {
    color: '#007AFF',
  },
  countryCode: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  checkmark: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default CountryPickerComponent; 