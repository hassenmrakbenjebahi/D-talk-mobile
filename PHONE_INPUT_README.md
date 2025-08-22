# PhoneInput Component

A React Native component that combines a country picker with a phone number input field, automatically displaying the selected country's calling code.

## Features

- **Integrated Country Picker**: Tap the country code button to open a modal with all countries
- **Automatic Calling Code**: When a country is selected, its calling code automatically appears
- **Search Functionality**: Search through countries by name
- **Popular Countries**: Popular countries appear at the top of the list
- **Clean UI**: Modern, clean interface that matches your app's design
- **Validation**: Built-in phone number validation (digits only)

## Installation

The component is already included in your project at `src/components/PhoneInput.js` and exported from `src/components/index.js`.

## Usage

### Basic Usage

```jsx
import { PhoneInput } from '../components';

const MyComponent = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');

  const handleCountryChange = (countryName, code) => {
    setSelectedCountry(countryName);
    setCountryCode(code);
  };

  return (
    <PhoneInput
      placeholder="Enter phone number"
      value={phoneNumber}
      onChangeText={setPhoneNumber}
      selectedCountry={selectedCountry}
      onCountryChange={handleCountryChange}
    />
  );
};
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | `''` | The phone number value |
| `onChangeText` | `function` | - | Callback when phone number changes |
| `placeholder` | `string` | `'Phone number'` | Placeholder text for the input |
| `style` | `object` | `{}` | Additional styles for the container |
| `onCountryChange` | `function` | - | Callback when country is selected (countryName, code) |
| `selectedCountry` | `string` | `''` | Currently selected country name |
| `...props` | - | - | All other TextInput props are supported |

### Example Implementation

Here's how it's implemented in the sign-up screens:

```jsx
// In SignUpDesigner.js and SignUpFashionDesigner.js
<PhoneInput
  placeholder="Phone number *"
  value={phoneNumber}
  onChangeText={setPhoneNumber}
  selectedCountry={country}
  onCountryChange={(countryName, code) => {
    console.log('🌍 Country selected:', countryName);
    console.log('🌍 Country code:', code);
    setCountry(countryName);
    setCountryCode(code);
  }}
/>
```

## How It Works

1. **Country Code Button**: Shows the current country's calling code (e.g., +1, +33, +91)
2. **Country Picker Modal**: Tap the button to open a modal with all countries
3. **Search**: Use the search bar to find countries quickly
4. **Selection**: Tap a country to select it and close the modal
5. **Automatic Update**: The calling code automatically updates in the button
6. **Phone Input**: Enter your phone number in the input field

## Styling

The component uses a clean, modern design that matches your app's existing style:

- **Container**: Light gray background with rounded corners
- **Country Code Button**: Slightly darker background with a border separator
- **Modal**: Bottom sheet style with search functionality
- **Country List**: Each country shows flag, name, ISO code, and calling code

## Integration with Existing Code

The component has been integrated into:

- `src/screens/auth/SignUpDesigner.js`
- `src/screens/auth/SignUpFashionDesigner.js`

It replaces the previous implementation that had separate CountryPicker and phone number input fields.

## Demo

A demo screen is available at `src/screens/auth/PhoneInputDemo.js` that showcases all the features of the component.

## Dependencies

The component uses the existing utilities:
- `src/utils/countryStates.js` - For country data and phone codes
- `src/components/FormSection.js` - For consistent form styling

## Browser Support

This component works with React Native and Expo, supporting both iOS and Android platforms.

## Troubleshooting

### Common Issues

1. **Country code not showing**: Make sure the `onCountryChange` callback is properly set up
2. **Modal not opening**: Check that the component is properly imported and exported
3. **Styling issues**: The component inherits styles from your app's theme

### Debugging

The component includes console logs for debugging:
- Country selection: `🌍 Country selected: [countryName]`
- Country code: `🌍 Country code: [code]`

## Future Enhancements

Potential improvements:
- Phone number formatting as user types
- Country flag display in the button
- Default country based on device locale
- Phone number validation patterns per country
