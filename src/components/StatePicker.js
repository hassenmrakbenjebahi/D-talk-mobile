import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, TextInput } from 'react-native';
import { getStatesForCountry, searchStates, hasStates, getISOCountryCode } from '../utils/countryStates';

const StatePickerComponent = ({ 
  value, 
  onSelect, 
  selectedCountry,
  placeholder = "Select State/Province",
  style = {},
  disabled = false
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [states, setStates] = useState([]);
  const [filteredStates, setFilteredStates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load states when selected country changes
  useEffect(() => {
    if (selectedCountry) {
      loadStates();
    } else {
      setStates([]);
      setFilteredStates([]);
    }
  }, [selectedCountry]);

  // Filter states when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const countryIsoCode = getISOCountryCode(selectedCountry);
      const filtered = searchStates(searchQuery, countryIsoCode);
      setFilteredStates(filtered);
    } else {
      setFilteredStates(states);
    }
  }, [searchQuery, states, selectedCountry]);

  const loadStates = async () => {
    if (!selectedCountry) return;
    
    setIsLoading(true);
    try {
      const countryIsoCode = getISOCountryCode(selectedCountry);
      const countryStates = getStatesForCountry(countryIsoCode);
      
      // Sort states alphabetically
      countryStates.sort((a, b) => a.name.localeCompare(b.name));
      
      setStates(countryStates);
      setFilteredStates(countryStates);
    } catch (error) {
      console.error('Error loading states:', error);
      setStates([]);
      setFilteredStates([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (state) => {
    onSelect(state.name);
    setIsVisible(false);
    setSearchQuery('');
  };

  const handleOpen = () => {
    if (!disabled && selectedCountry && hasStates(getISOCountryCode(selectedCountry))) {
      setIsVisible(true);
      setSearchQuery('');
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
    if (!hasStates(getISOCountryCode(selectedCountry))) {
      return "No states/provinces for this country";
    }
    return placeholder;
  };

  const isDisabled = disabled || !selectedCountry || !hasStates(getISOCountryCode(selectedCountry));

  const renderStateItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.stateItem, value === item.name && styles.selectedStateItem]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.stateInfo}>
        <Text style={[styles.stateName, value === item.name && styles.selectedStateName]}>
          {item.name}
        </Text>
        <Text style={styles.stateCode}>
          {item.isoCode}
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
        Select State/Province {selectedCountry && `(${selectedCountry})`}
      </Text>
      <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <TextInput
      style={styles.searchInput}
      placeholder="Search states/provinces..."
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
        {searchQuery ? 'No states found matching your search' : 'No states available for this country'}
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading states...</Text>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity 
        style={[styles.dropdownContainer, isDisabled && styles.disabledContainer]} 
        onPress={handleOpen}
        disabled={isDisabled}
      >
        <View style={[styles.dropdownInput, isDisabled && styles.disabledInput]}>
          <Text style={[styles.dropdownText, !value && styles.placeholderText, isDisabled && styles.disabledText]}>
            {value || getPlaceholderText()}
          </Text>
        </View>
        <View style={styles.dropdownIcon}>
          <Text style={[styles.dropdownIconText, isDisabled && styles.disabledText]}>▼</Text>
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
            ) : filteredStates.length === 0 ? (
              renderEmptyState()
            ) : (
              <FlatList
                data={filteredStates}
                keyExtractor={(item) => item.isoCode}
                renderItem={renderStateItem}
                style={styles.stateList}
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
  stateList: {
    flex: 1,
  },
  stateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedStateItem: {
    backgroundColor: '#f0f8ff',
  },
  stateInfo: {
    flex: 1,
  },
  stateName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  selectedStateName: {
    color: '#007AFF',
  },
  stateCode: {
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

export default StatePickerComponent; 