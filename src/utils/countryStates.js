// Professional Country, State, and City Management
// Using country-state-city library for comprehensive global data

import { Country, State, City } from 'country-state-city';

// Get all countries with their information
export const getAllCountries = () => {
  try {
    return Country.getAllCountries().map(country => ({
      name: country.name,
      isoCode: country.isoCode,
      phoneCode: country.phonecode, // Fix: use lowercase 'phonecode' from library
      flag: country.flag,
      currency: country.currency,
      latitude: country.latitude,
      longitude: country.longitude
    }));
  } catch (error) {
    console.error('Error fetching countries:', error);
    return [];
  }
};

// Get states/provinces for a specific country by ISO code
export const getStatesForCountry = (countryIsoCode) => {
  try {
    return State.getStatesOfCountry(countryIsoCode).map(state => ({
      name: state.name,
      isoCode: state.isoCode,
      countryCode: state.countryCode,
      latitude: state.latitude,
      longitude: state.longitude
    }));
  } catch (error) {
    console.error('Error fetching states for country:', countryIsoCode, error);
    return [];
  }
};

// Get cities for a specific state by country and state ISO codes
export const getCitiesForState = (countryIsoCode, stateIsoCode) => {
  try {
    return City.getCitiesOfState(countryIsoCode, stateIsoCode).map(city => ({
      name: city.name,
      stateCode: city.stateCode,
      countryCode: city.countryCode,
      latitude: city.latitude,
      longitude: city.longitude
    }));
  } catch (error) {
    console.error('Error fetching cities for state:', countryIsoCode, stateIsoCode, error);
    return [];
  }
};

// Get all cities for a country
export const getAllCitiesForCountry = (countryIsoCode) => {
  try {
    return City.getCitiesOfCountry(countryIsoCode).map(city => ({
      name: city.name,
      stateCode: city.stateCode,
      countryCode: city.countryCode,
      latitude: city.latitude,
      longitude: city.longitude
    }));
  } catch (error) {
    console.error('Error fetching cities for country:', countryIsoCode, error);
    return [];
  }
};

// Get country by ISO code
export const getCountryByCode = (isoCode) => {
  try {
    const country = Country.getCountryByCode(isoCode);
    if (!country) return null;
    
    return {
      name: country.name,
      isoCode: country.isoCode,
      phoneCode: country.phonecode, // Fix: use lowercase 'phonecode' from library
      flag: country.flag,
      currency: country.currency,
      latitude: country.latitude,
      longitude: country.longitude
    };
  } catch (error) {
    console.error('Error fetching country by code:', isoCode, error);
    return null;
  }
};

// Get country by name - using search through all countries
export const getCountryByName = (name) => {
  try {
    console.log('🔍 getCountryByName searching for:', name);
    const allCountries = Country.getAllCountries();
    console.log('🔍 Total countries available:', allCountries.length);
    
    // Try exact match first
    let country = allCountries.find(c => c.name === name);
    console.log('🔍 Exact match result:', country);
    
    // If no exact match, try case-insensitive match
    if (!country) {
      country = allCountries.find(c => c.name.toLowerCase() === name.toLowerCase());
      console.log('🔍 Case-insensitive match result:', country);
    }
    
    // If still no match, try partial match
    if (!country) {
      country = allCountries.find(c => c.name.toLowerCase().includes(name.toLowerCase()));
      console.log('🔍 Partial match result:', country);
    }
    
    if (!country) {
      console.log('🔍 No country found for:', name);
      return null;
    }
    
    const result = {
      name: country.name,
      isoCode: country.isoCode,
      phoneCode: country.phonecode, // Fix: use lowercase 'phonecode' from library
      flag: country.flag,
      currency: country.currency,
      latitude: country.latitude,
      longitude: country.longitude
    };
    
    console.log('🔍 Returning country info:', result);
    return result;
  } catch (error) {
    console.error('Error fetching country by name:', name, error);
    return null;
  }
};

// Get state by name and country code
export const getStateByName = (stateName, countryIsoCode) => {
  try {
    const states = State.getStatesOfCountry(countryIsoCode);
    return states.find(state => state.name === stateName) || null;
  } catch (error) {
    console.error('Error fetching state by name:', stateName, countryIsoCode, error);
    return null;
  }
};

// Get comprehensive country info including states and cities count
export const getCountryInfo = (countryIsoCode) => {
  try {
    const country = Country.getCountryByCode(countryIsoCode);
    if (!country) return null;

    const states = getStatesForCountry(countryIsoCode);
    const cities = getAllCitiesForCountry(countryIsoCode);

    return {
      name: country.name,
      isoCode: country.isoCode,
      phoneCode: country.phonecode, // Fix: use lowercase 'phonecode' from library
      flag: country.flag,
      currency: country.currency,
      latitude: country.latitude,
      longitude: country.longitude,
      statesCount: states.length,
      citiesCount: cities.length,
      hasStates: states.length > 0,
      hasCities: cities.length > 0
    };
  } catch (error) {
    console.error('Error fetching country info:', countryIsoCode, error);
    return null;
  }
};

// Search countries by name
export const searchCountries = (searchTerm) => {
  try {
    const allCountries = getAllCountries();
    const term = searchTerm.toLowerCase();
    
    return allCountries.filter(country => 
      country.name.toLowerCase().includes(term) ||
      country.isoCode.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching countries:', error);
    return [];
  }
};

// Search states by name within a country
export const searchStates = (searchTerm, countryIsoCode) => {
  try {
    const states = getStatesForCountry(countryIsoCode);
    const term = searchTerm.toLowerCase();
    
    return states.filter(state => 
      state.name.toLowerCase().includes(term) ||
      state.isoCode.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching states:', error);
    return [];
  }
};

// Search cities by name within a state
export const searchCities = (searchTerm, countryIsoCode, stateIsoCode) => {
  try {
    const cities = getCitiesForState(countryIsoCode, stateIsoCode);
    const term = searchTerm.toLowerCase();
    
    return cities.filter(city => 
      city.name.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching cities:', error);
    return [];
  }
};

// Get phone code for a country
export const getCountryPhoneCode = (countryIsoCode) => {
  try {
    const country = Country.getCountryByCode(countryIsoCode);
    return country ? country.phoneCode : '+1';
  } catch (error) {
    console.error('Error fetching country phone code:', countryIsoCode, error);
    return '+1';
  }
};

// Get country flag emoji
export const getCountryFlag = (countryIsoCode) => {
  try {
    const country = Country.getCountryByCode(countryIsoCode);
    return country ? country.flag : null;
  } catch (error) {
    console.error('Error fetching country flag:', countryIsoCode, error);
    return null;
  }
};

// Check if a country has states
export const hasStates = (countryIsoCode) => {
  try {
    const states = getStatesForCountry(countryIsoCode);
    return states.length > 0;
  } catch (error) {
    console.error('Error checking if country has states:', countryIsoCode, error);
    return false;
  }
};

// Check if a state has cities
export const hasCities = (countryIsoCode, stateIsoCode) => {
  try {
    const cities = getCitiesForState(countryIsoCode, stateIsoCode);
    return cities.length > 0;
  } catch (error) {
    console.error('Error checking if state has cities:', countryIsoCode, stateIsoCode, error);
    return false;
  }
};

// Get popular countries (most commonly used)
export const getPopularCountries = () => {
  const popularCountryCodes = [
    'US', 'CA', 'GB', 'AU', 'DE', 'FR', 'IT', 'ES', 'JP', 'IN', 
    'BR', 'MX', 'AR', 'ZA', 'NG', 'EG', 'TN', 'CN', 'RU', 'KR'
  ];
  
  return popularCountryCodes
    .map(code => getCountryByCode(code))
    .filter(country => country !== null);
};

// Test function to see available countries
export const testCountries = () => {
  try {
    const allCountries = Country.getAllCountries();
    console.log('🔍 Total countries available:', allCountries.length);
    
    // Log some example countries
    const sampleCountries = allCountries.slice(0, 10);
    sampleCountries.forEach(country => {
      console.log(`🔍 Country: "${country.name}" -> Phone: "${country.phoneCode}"`);
    });
    
    // Check for Germany specifically
    const germany = allCountries.find(c => c.name === 'Germany');
    console.log('🔍 Germany found:', germany);
    
    // Check for France specifically
    const france = allCountries.find(c => c.name === 'France');
    console.log('🔍 France found:', france);
    
    return allCountries;
  } catch (error) {
    console.error('Error testing countries:', error);
    return [];
  }
};

// Legacy compatibility functions (for backward compatibility)
export const getCountryCode = (countryName) => {
  console.log('🔍 getCountryCode called with:', countryName);
  
  if (!countryName) {
    console.log('🔍 No country name provided');
    return null;
  }
  
  try {
    const allCountries = Country.getAllCountries();
    console.log('🔍 Total countries available:', allCountries.length);
    
    // Try exact match first
    let country = allCountries.find(c => c.name === countryName);
    console.log('🔍 Exact match result:', country);
    
    // If no exact match, try case-insensitive match
    if (!country) {
      country = allCountries.find(c => c.name.toLowerCase() === countryName.toLowerCase());
      console.log('🔍 Case-insensitive match result:', country);
    }
    
    // If still no match, try partial match
    if (!country) {
      country = allCountries.find(c => c.name.toLowerCase().includes(countryName.toLowerCase()));
      console.log('🔍 Partial match result:', country);
    }
    
    if (!country) {
      console.log('🔍 No country found for:', countryName);
      return null;
    }
    
    const result = country.phoneCode;
    console.log('🔍 getCountryCode returning:', result);
    return result;
  } catch (error) {
    console.error('Error in getCountryCode:', error);
    return null;
  }
};

export const getISOCountryCode = (countryName) => {
  const country = getCountryByName(countryName);
  return country ? country.isoCode : 'US';
};

export const getCountryNameFromCode = (isoCode) => {
  const country = getCountryByCode(isoCode);
  return country ? country.name : 'United States';
};

// Export the raw library functions for advanced usage
export { Country, State, City }; 