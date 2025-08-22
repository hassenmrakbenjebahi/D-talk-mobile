import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Modal, FlatList } from 'react-native';
import { getAllCountries, searchCountries, getPopularCountries } from '../utils/countryStates';

const PhoneInput = ({
  value,
  onChangeText,
  placeholder = "Phone number",
  style = {},
  onCountryChange,
  selectedCountry = '',
  ...props
}) => {
  const [countryCode, setCountryCode] = useState('');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);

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
    try {
      console.log('🌍 Loading countries...');
      let allCountries = getAllCountries();
      console.log('🌍 Total countries loaded:', allCountries.length);
      
      // Sort: popular countries first, then alphabetically
      const popularCountries = getPopularCountries();
      const popularCodes = popularCountries.map(c => c.isoCode);
      
      allCountries.sort((a, b) => {
        const aIsPopular = popularCodes.includes(a.isoCode);
        const bIsPopular = popularCodes.includes(b.isoCode);
        
        if (aIsPopular && !bIsPopular) return -1;
        if (!aIsPopular && bIsPopular) return 1;
        return a.name.localeCompare(b.name);
      });
      
      console.log('🌍 First few countries:', allCountries.slice(0, 5));
      setCountries(allCountries);
      setFilteredCountries(allCountries);
    } catch (error) {
      console.error('Error loading countries:', error);
    }
  };

  const handleCountrySelect = (country) => {
    console.log('🌍 Country selected in PhoneInput:', country);
    console.log('🌍 Country name:', country.name);
    console.log('🌍 Country phone code:', country.phoneCode);
    
    setCountryCode(country.phoneCode || '');
    if (onCountryChange) {
      onCountryChange(country.name, country.phoneCode);
    }
    setShowCountryPicker(false);
    setSearchQuery('');
  };

  const handlePhoneChange = (text) => {
    // Remove any non-digit characters
    const cleanedText = text.replace(/[^\d]/g, '');
    onChangeText(cleanedText);
  };

  const openCountryPicker = () => {
    console.log('🌍 Opening country picker...');
    console.log('🌍 Available countries:', countries.length);
    setShowCountryPicker(true);
  };

  const renderCountryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.countryItem}
      onPress={() => handleCountrySelect(item)}
    >
      <View style={styles.countryInfo}>
        <Text style={styles.countryFlag}>{item.flag}</Text>
        <View style={styles.countryDetails}>
          <Text style={styles.countryName}>{item.name}</Text>
          <Text style={styles.countryCode}>
            {item.isoCode} • +{item.phoneCode}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      <View style={styles.inputContainer}>
        {/* Country Code Button */}
        <TouchableOpacity
          style={styles.countryCodeButton}
          onPress={openCountryPicker}
        >
          <Text style={styles.countryCodeText}>
            {countryCode ? `+${countryCode}` : '+1'}
          </Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>

        {/* Phone Number Input */}
        <TextInput
          style={styles.phoneInput}
          placeholder={placeholder}
          value={value}
          onChangeText={handlePhoneChange}
          keyboardType="phone-pad"
          autoCapitalize="none"
          {...props}
        />
      </View>

      {/* Country Picker Modal */}
      <Modal
        visible={showCountryPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCountryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country</Text>
              <TouchableOpacity 
                onPress={() => setShowCountryPicker(false)} 
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <TextInput
              style={styles.searchInput}
              placeholder="Search countries..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />

            {/* Country List */}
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    minWidth: 80,
    justifyContent: 'space-between',
  },
  countryCodeText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginRight: 4,
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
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
  countryCode: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});

export default PhoneInput;
