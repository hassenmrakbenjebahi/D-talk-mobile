import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

const DropdownInput = ({ 
  placeholder, 
  value, 
  onChangeText, 
  onPress,
  style = {}
}) => {
  return (
    <View style={[styles.dropdownContainer, style]}>
      <TextInput
        style={styles.dropdownInput}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        editable={false}
      />
      <TouchableOpacity style={styles.dropdownIcon} onPress={onPress}>
        <Text style={styles.dropdownIconText}>▼</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownContainer: {
    position: 'relative',
  },
  dropdownInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingRight: 50,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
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
});

export default DropdownInput; 