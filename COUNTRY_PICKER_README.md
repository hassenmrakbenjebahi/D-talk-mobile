# Country and State Picker Implementation

## Overview
This implementation provides country and state/province selection with flags for the D-TALK mobile app signup forms.

## Components Added

### 1. CountryPicker Component (`src/components/CountryPicker.js`)
- Uses `react-native-country-picker-modal` library
- Provides country selection with flags, emojis, and calling codes
- Includes search functionality
- Modal-based interface
- Supports all countries with their respective flags

### 2. StatePicker Component (`src/components/StatePicker.js`)
- Custom component for state/province selection
- Includes states/provinces from major countries:
  - United States (50 states)
  - Canada (13 provinces/territories)
  - United Kingdom (4 countries)
  - Australia (8 states/territories)
  - Germany (16 states)
  - France (13 regions)
  - Italy (20 regions)
  - Spain (17 autonomous communities)
  - Japan (8 regions)
  - India (28 states)
  - Brazil (27 states)
- Includes search functionality
- Modal-based interface

## Installation
The required library has been installed:
```bash
npm install react-native-country-picker-modal --legacy-peer-deps
```

## Usage

### In SignUpDesigner.js
```javascript
import { CountryPicker, StatePicker } from '../components';

// Country selection
<CountryPicker
  placeholder="Country"
  value={country}
  onSelect={handleCountrySelect}
/>

// State selection
<StatePicker
  placeholder="State"
  value={state}
  onSelect={handleStateSelect}
/>
```

### In SignUpFashionDesigner.js
```javascript
import { CountryPicker, StatePicker } from '../components';

// Region selection (using CountryPicker)
<CountryPicker
  placeholder="Region"
  value={region}
  onSelect={setRegion}
/>

// State selection
<StatePicker
  placeholder="State"
  value={state}
  onSelect={setState}
/>
```

## Features

### CountryPicker Features:
- ✅ Country flags with emojis
- ✅ Country names in English
- ✅ Calling codes
- ✅ Currency information
- ✅ Search functionality
- ✅ Modal interface
- ✅ Responsive design
- ✅ Customizable theme

### StatePicker Features:
- ✅ Comprehensive list of states/provinces
- ✅ Search functionality
- ✅ Modal interface
- ✅ Responsive design
- ✅ Easy to extend with more states

## Library Details
- **Library**: `react-native-country-picker-modal`
- **Version**: Latest stable
- **Features**: Flags, emojis, calling codes, currencies
- **Countries**: All UN-recognized countries
- **Languages**: Multiple language support

## Customization
Both components can be customized by modifying the styles in their respective files:
- Colors and themes
- Modal appearance
- Search functionality
- List styling

## Dependencies
- `react-native-country-picker-modal` - For country data and flags
- React Native core components (View, Text, TouchableOpacity, Modal, etc.)

## Notes
- The country picker includes all UN-recognized countries with their flags
- The state picker includes major states/provinces from popular countries
- Both components are fully integrated with the existing form validation
- Search functionality works in real-time
- Components are reusable across the app 