import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { CountryPicker, StatePicker, CityPicker } from './index';
import { 
  getCountryInfo, 
  getCountryCode, 
  getISOCountryCode,
  getAllCountries,
  getStatesForCountry,
  getCitiesForState
} from '../utils/countryStates';

/**
 * Example component demonstrating the comprehensive country, state, and city management system
 * This shows how to use the CountryPicker, StatePicker, and CityPicker components together
 * with the country-state-city library that provides ALL countries with their states and cities
 */
const LocationFormExample = () => {
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const handleCountrySelect = (countryName) => {
    setSelectedCountry(countryName);
    // Clear state and city when country changes
    setSelectedState('');
    setSelectedCity('');
    
    // Get comprehensive country info
    const countryInfo = getCountryInfo(getISOCountryCode(countryName));
    console.log('🌍 Selected country info:', countryInfo);
    
    // Show country details
    Alert.alert(
      'Country Selected',
      `Country: ${countryInfo.name}\nISO Code: ${countryInfo.isoCode}\nCalling Code: ${countryInfo.phoneCode}\nFlag: ${countryInfo.flag}\nCurrency: ${countryInfo.currency}\nHas States: ${countryInfo.hasStates ? 'Yes' : 'No'}\nStates Count: ${countryInfo.statesCount}\nCities Count: ${countryInfo.citiesCount}`,
      [{ text: 'OK' }]
    );
  };

  const handleStateSelect = (stateName) => {
    setSelectedState(stateName);
    // Clear city when state changes
    setSelectedCity('');
    console.log('🏛️ Selected state:', stateName);
  };

  const handleCitySelect = (cityName) => {
    setSelectedCity(cityName);
    console.log('🏙️ Selected city:', cityName);
  };

  const handleSubmit = () => {
    if (!selectedCountry) {
      Alert.alert('Error', 'Please select a country');
      return;
    }

    const countryInfo = getCountryInfo(getISOCountryCode(selectedCountry));
    const callingCode = getCountryCode(selectedCountry);
    const isoCode = getISOCountryCode(selectedCountry);

    Alert.alert(
      'Location Information',
      `Country: ${selectedCountry}\nISO Code: ${isoCode}\nCalling Code: ${callingCode}\nFlag: ${countryInfo.flag}\nCurrency: ${countryInfo.currency}\nState/Province: ${selectedState || 'Not selected'}\nCity: ${selectedCity || 'Not selected'}\nHas States: ${countryInfo.hasStates ? 'Yes' : 'No'}\nStates Count: ${countryInfo.statesCount}\nCities Count: ${countryInfo.citiesCount}`,
      [{ text: 'OK' }]
    );
  };

  const handleShowStats = () => {
    const allCountries = getAllCountries();
    const countriesWithStates = allCountries.filter(country => {
      const info = getCountryInfo(country.isoCode);
      return info && info.hasStates;
    });
    
    const countriesWithCities = allCountries.filter(country => {
      const info = getCountryInfo(country.isoCode);
      return info && info.hasCities;
    });

    Alert.alert(
      'Global Statistics',
      `Total Countries: ${allCountries.length}\nCountries with States: ${countriesWithStates.length}\nCountries with Cities: ${countriesWithCities.length}\n\nThis system provides comprehensive data for ALL countries worldwide!`,
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🌍 Comprehensive Location Form</Text>
      <Text style={styles.subtitle}>ALL Countries • ALL States • ALL Cities</Text>
      <Text style={styles.description}>
        Using the professional country-state-city library that provides comprehensive global data
      </Text>
      
      <View style={styles.form}>
        <Text style={styles.label}>Country *</Text>
        <CountryPicker
          value={selectedCountry}
          onSelect={handleCountrySelect}
          placeholder="Select your country"
          showPopularFirst={true}
        />

        <Text style={styles.label}>State/Province</Text>
        <StatePicker
          value={selectedState}
          onSelect={handleStateSelect}
          selectedCountry={selectedCountry}
          placeholder="Select your state/province"
        />

        <Text style={styles.label}>City</Text>
        <CityPicker
          value={selectedCity}
          onSelect={handleCitySelect}
          selectedCountry={selectedCountry}
          selectedState={selectedState}
          placeholder="Select your city"
        />

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Selected Information:</Text>
          <Text style={styles.infoText}>
            Country: {selectedCountry || 'Not selected'}
          </Text>
          <Text style={styles.infoText}>
            State: {selectedState || 'Not selected'}
          </Text>
          <Text style={styles.infoText}>
            City: {selectedCity || 'Not selected'}
          </Text>
          {selectedCountry && (
            <>
              <Text style={styles.infoText}>
                Calling Code: {getCountryCode(selectedCountry)}
              </Text>
              <Text style={styles.infoText}>
                ISO Code: {getISOCountryCode(selectedCountry)}
              </Text>
              <Text style={styles.infoText}>
                Flag: {getCountryInfo(getISOCountryCode(selectedCountry))?.flag || 'N/A'}
              </Text>
            </>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <Text 
            style={[styles.submitButton, !selectedCountry && styles.disabledButton]}
            onPress={handleSubmit}
          >
            Get Location Info
          </Text>
          
          <Text 
            style={styles.statsButton}
            onPress={handleShowStats}
          >
            Show Global Statistics
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>✨ Features:</Text>
          <Text style={styles.featureText}>• ALL 200+ countries with flags and calling codes</Text>
          <Text style={styles.featureText}>• ALL states/provinces for each country</Text>
          <Text style={styles.featureText}>• ALL cities for each state/province</Text>
          <Text style={styles.featureText}>• Real-time search functionality</Text>
          <Text style={styles.featureText}>• Professional UI with loading states</Text>
          <Text style={styles.featureText}>• ISO 3166-1 alpha-2 country codes</Text>
          <Text style={styles.featureText}>• Comprehensive error handling</Text>
          <Text style={styles.featureText}>• Backward compatibility</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  infoContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  buttonContainer: {
    marginTop: 24,
    gap: 12,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    color: '#999',
  },
  statsButton: {
    backgroundColor: '#28a745',
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  featuresContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});

export default LocationFormExample;
