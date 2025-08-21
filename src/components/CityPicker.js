import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, TextInput } from 'react-native';
import { getCitiesForState, searchCities, hasCities, getISOCountryCode, getStateByName } from '../utils/countryStates';

const CityPickerComponent = ({ 
  value, 
  onSelect, 
  selectedCountry,
  selectedState,
  placeholder = "Select City",
  style = {},
  disabled = false
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load cities when selected country or state changes
  useEffect(() => {
    if (selectedCountry && selectedState) {
      loadCities();
    } else {
      setCities([]);
      setFilteredCities([]);
    }
  }, [selectedCountry, selectedState]);

  // Filter cities when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const countryIsoCode = getISOCountryCode(selectedCountry);
      const stateData = getStateByName(selectedState, countryIsoCode);
      if (stateData) {
        const filtered = searchCities(searchQuery, countryIsoCode, stateData.isoCode);
        setFilteredCities(filtered);
      }
    } else {
      setFilteredCities(cities);
    }
  }, [searchQuery, cities, selectedCountry, selectedState]);

  const loadCities = async () => {
    if (!selectedCountry || !selectedState) return;
    
    setIsLoading(true);
    try {
      const countryIsoCode = getISOCountryCode(selectedCountry);
      const stateData = getStateByName(selectedState, countryIsoCode);
      
      if (stateData) {
        const stateCities = getCitiesForState(countryIsoCode, stateData.isoCode);
        
        // Sort cities alphabetically
        stateCities.sort((a, b) => a.name.localeCompare(b.name));
        
        setCities(stateCities);
        setFilteredCities(stateCities);
      } else {
        setCities([]);
        setFilteredCities([]);
      }
    } catch (error) {
      console.error('Error loading cities:', error);
      setCities([]);
      setFilteredCities([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (city) => {
    onSelect(city.name);
    setIsVisible(false);
    setSearchQuery('');
  };

  const handleOpen = () => {
    if (!disabled && selectedCountry && selectedState) {
      const countryIsoCode = getISOCountryCode(selectedCountry);
      const stateData = getStateByName(selectedState, countryIsoCode);
      
      if (stateData && hasCities(countryIsoCode, stateData.isoCode)) {
        setIsVisible(true);
        setSearchQuery('');
      }
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setSearchQuery('');
  };

  const getPlaceholderText = () => {
    if (!selectedCountry) {
      return "Select a country first";
    }
    if (!selectedState) {
      return "Select a state/province first";
    }
    
    const countryIsoCode = getISOCountryCode(selectedCountry);
    const stateData = getStateByName(selectedState, countryIsoCode);
    
    if (!stateData) {
      return "Invalid state/province";
    }
    
    if (!hasCities(countryIsoCode, stateData.isoCode)) {
      return "No cities available for this state";
    }
    
    return placeholder;
  };

  const isDisabled = () => {
    if (disabled) return true;
    if (!selectedCountry || !selectedState) return true;
    
    const countryIsoCode = getISOCountryCode(selectedCountry);
    const stateData = getStateByName(selectedState, countryIsoCode);
    
    return !stateData || !hasCities(countryIsoCode, stateData.isoCode);
  };

  const renderCityItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.cityItem, value === item.name && styles.selectedCityItem]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.cityInfo}>
        <Text style={[styles.cityName, value === item.name && styles.selectedCityName]}>
          {item.name}
        </Text>
        <Text style={styles.cityLocation}>
          {selectedState}, {selectedCountry}
        </Text>
      </View>
      {value === item.name && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.modalHeader}>
      <Text style={styles.modalTitle}>
        Select City {selectedState && `(${selectedState}, ${selectedCountry})`}
      </Text>
      <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <TextInput
      style={styles.searchInput}
      placeholder="Search cities..."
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
        {searchQuery ? 'No cities found matching your search' : 'No cities available for this state'}
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading cities...</Text>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity 
        style={[styles.dropdownContainer, isDisabled() && styles.disabledContainer]} 
        onPress={handleOpen}
        disabled={isDisabled()}
      >
        <View style={[styles.dropdownInput, isDisabled() && styles.disabledInput]}>
          <Text style={[styles.dropdownText, !value && styles.placeholderText, isDisabled() && styles.disabledText]}>
            {value || getPlaceholderText()}
          </Text>
        </View>
        <View style={styles.dropdownIcon}>
          <Text style={[styles.dropdownIconText, isDisabled() && styles.disabledText]}>▼</Text>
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
              renderLoadingState()
            ) : filteredCities.length === 0 ? (
              renderEmptyState()
            ) : (
              <FlatList
                data={filteredCities}
                keyExtractor={(item, index) => `${item.name}-${index}`}
                renderItem={renderCityItem}
                style={styles.cityList}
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
  cityList: {
    flex: 1,
  },
  cityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedCityItem: {
    backgroundColor: '#f0f8ff',
  },
  cityInfo: {
    flex: 1,
  },
  cityName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  selectedCityName: {
    color: '#007AFF',
  },
  cityLocation: {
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

export default CityPickerComponent;
