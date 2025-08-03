import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, TextInput } from 'react-native';
import { getStatesForCountry } from '../utils/countryStates';

const StatePickerComponent = ({ 
  value, 
  onSelect, 
  selectedCountry,
  placeholder = "Select State/Province",
  style = {}
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Get states based on selected country
  const getAvailableStates = () => {
    if (!selectedCountry) {
      return [];
    }
    return getStatesForCountry(selectedCountry);
  };

  const states = getAvailableStates();

  const filteredStates = states.filter(state =>
    state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (state) => {
    onSelect(state);
    setIsVisible(false);
    setSearchQuery('');
  };

  const handleOpen = () => {
    setIsVisible(true);
  };

  const handleClose = () => {
    setIsVisible(false);
    setSearchQuery('');
  };

  const getPlaceholderText = () => {
    if (!selectedCountry) {
      return "Select a country first";
    }
    return placeholder;
  };

  const isDisabled = !selectedCountry;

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
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select State/Province</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search states/provinces..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
            />

            <FlatList
              data={filteredStates}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.stateItem}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.stateText}>{item}</Text>
                </TouchableOpacity>
              )}
              style={styles.stateList}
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
  },
  closeButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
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
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  stateText: {
    fontSize: 16,
    color: '#333',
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
});

export default StatePickerComponent; 