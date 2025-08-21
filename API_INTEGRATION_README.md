# D-Talk Mobile App - API Integration

This document outlines the API integration for the D-Talk mobile application, transforming it from a static app to a dynamic one that communicates with the backend server.

## 🚀 Overview

The app has been transformed to integrate with the D-Talk backend API, enabling real-time data exchange for user authentication, design management, and other features.

## 📁 Project Structure

```
src/
├── constants/
│   └── index.js          # API configuration and endpoints
├── services/
│   └── index.js          # API service classes
├── utils/
│   └── index.js          # Utility functions for API handling
└── screens/
    ├── auth/
    │   ├── LoginScreen.js        # Updated with API integration
    │   └── SignUpDesigner.js     # Updated with API integration
    └── designer/
        └── AddDesignScreen.js    # Updated with API integration
```

## 🔧 API Configuration

### Base Configuration
- **Base URL**: `http://localhost:8089/api/v1`
- **Timeout**: 30 seconds
- **Content-Type**: `application/json` (with FormData support for file uploads)

### Endpoints

#### Authentication
- `POST /signup-designer` - Designer registration
- `POST /login` - User login
- `POST /forgot-password` - Password reset request
- `POST /reset-password` - Password reset

#### Designer Operations
- `POST /designer/designs` - Add new design
- `GET /designer/designs` - Get designer's designs
- `GET /designer/earnings` - Get earnings
- `POST /designer/withdraw` - Withdraw earnings

## 🛠️ Services Architecture

### Base API Service Class
The `ApiService` class provides the foundation for all API communications:

```javascript
class ApiService {
  async request(endpoint, options = {})
  async post(endpoint, data, options = {})
  async get(endpoint, options = {})
  async put(endpoint, data, options = {})
  async delete(endpoint, options = {})
}
```

### Authentication Service
Handles all authentication-related API calls:

```javascript
class AuthService extends ApiService {
  async signupDesigner(formData)
  async login(credentials)
  async forgotPassword(email)
  async resetPassword(token, newPassword)
}
```

### Designer Service
Manages designer-specific operations:

```javascript
class DesignerService extends ApiService {
  async addDesign(designData)
  async getDesigns()
  async getEarnings()
  async withdraw(amount)
}
```

## 📝 API Integration Features

### 1. Designer Signup Integration

**File**: `src/screens/auth/SignUpDesigner.js`

**Features**:
- ✅ Form validation using utility functions
- ✅ API integration with backend signup endpoint
- ✅ File upload support for profile images
- ✅ Loading states and error handling
- ✅ Success/error feedback to users
- ✅ **Fixed date handling** - Proper date formatting for API

**API Request Format**:
```javascript
{
  name: "John",
  lastName: "Doe",
  adress: "123 Main St",
  email: "john@example.com",
  password: "password123",
  country: "United States",
  countryCode: "+1",
  phone: "+1234567890",
  description: "Designer from United States",
  instagramUrl: "https://instagram.com/johndoe",
  portfolioUrl: "https://portfolio.com/johndoe",
  dateOfBirth: "1990-01-01T00:00:00.000Z", // Properly formatted ISO string
  imageFile: File // Optional profile image
}
```

### 2. Login Integration

**File**: `src/screens/auth/LoginScreen.js`

**Features**:
- ✅ Form validation using utility functions
- ✅ API integration with backend login endpoint
- ✅ Loading states and error handling
- ✅ Success/error feedback to users
- ✅ Proper credential handling

**API Request Format**:
```javascript
{
  email: "john@example.com",
  password: "password123"
}
```

### 3. Design Management Integration

**File**: `src/screens/designer/AddDesignScreen.js`

**Features**:
- ✅ Design creation with API integration
- ✅ Image and document upload support
- ✅ Tags and field titles management
- ✅ Form validation and error handling
- ✅ Loading states during submission

**API Request Format**:
```javascript
{
  name: "Design Name",
  description: "Design description",
  price: 99.99,
  tagNames: ["tag1", "tag2"],
  fieldTitles: ["field1", "field2"],
  imageFile: File, // Design image
  originFile: File // Optional origin file
}
```

## 🛡️ Error Handling

### Centralized Error Management
The app uses a centralized error handling system in `src/utils/index.js`:

```javascript
export const handleApiError = (error) => {
  // Handles various error types:
  // - Network errors
  // - Validation errors
  // - Authentication errors
  // - Server errors
  // Returns user-friendly error messages
}
```

### Error Types Handled
- Network connectivity issues
- Request timeouts
- Validation errors
- Authentication/authorization errors
- Server errors
- File upload errors

## 🔍 Validation

### Form Validation
Utility functions for client-side validation:

```javascript
validateEmail(email)      // Email format validation
validatePhone(phone)      // Phone number validation
validatePassword(password) // Password strength validation
```

### File Validation
```javascript
validateImageFile(file)     // Image file validation
validateDocumentFile(file)  // Document file validation
```

## 📊 Response Handling

### Standard Response Format
The API service expects responses in this format:

```javascript
{
  status: "success" | "error",
  data: {}, // Response data
  message: "Response message"
}
```

### Response Processing
```javascript
export const handleApiResponse = (response) => {
  if (response && response.status === 'success') {
    return response.data || response;
  }
  throw new Error(response.message || 'API request failed');
}
```

## 🔄 State Management

### Loading States
Each API-integrated screen includes loading states:

```javascript
const [isLoading, setIsLoading] = useState(false);

// During API calls
setIsLoading(true);
try {
  await apiCall();
} finally {
  setIsLoading(false);
}
```

### Form States
Comprehensive form state management with validation:

```javascript
const [formData, setFormData] = useState({
  name: '',
  description: '',
  price: '',
  tagNames: [],
  fieldTitles: [],
});
```

## 🚀 Usage Examples

### Designer Signup
```javascript
import { authService } from '../services';

const handleSignup = async () => {
  try {
    const response = await authService.signupDesigner(formData);
    // Handle success
  } catch (error) {
    const errorMessage = handleApiError(error);
    Alert.alert('Error', errorMessage);
  }
};
```

### Login
```javascript
import { authService } from '../services';

const handleLogin = async () => {
  try {
    const response = await authService.login(credentials);
    // Handle success
  } catch (error) {
    const errorMessage = handleApiError(error);
    Alert.alert('Error', errorMessage);
  }
};
```

### Add Design
```javascript
import { designerService } from '../services';

const handleAddDesign = async () => {
  try {
    const response = await designerService.addDesign(designData);
    // Handle success
  } catch (error) {
    const errorMessage = handleApiError(error);
    Alert.alert('Error', errorMessage);
  }
};
```

## 🔧 Configuration

### Environment Setup
To configure the API for different environments, update `src/constants/index.js`:

```javascript
export const API_CONFIG = {
  BASE_URL: process.env.API_BASE_URL || 'http://localhost:8089/api/v1',
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};
```

### Backend URL Configuration
The current configuration points to:
- **Development**: `http://localhost:8089/api/v1`
- **Production**: Update `API_CONFIG.BASE_URL` to your production server

## 📱 Features Implemented

### ✅ Completed
- [x] Designer signup with API integration
- [x] **Login with API integration**
- [x] Design creation with file upload
- [x] Form validation and error handling
- [x] Loading states and user feedback
- [x] Centralized error management
- [x] File validation and upload
- [x] API service architecture
- [x] **Fixed date handling for signup**

### 🔄 Next Steps
- [ ] Forgot password API integration
- [ ] Design listing and management
- [ ] Earnings and withdrawal features
- [ ] User profile management
- [ ] Authentication token management
- [ ] Offline support and caching

## 🐛 Troubleshooting

### Common Issues

1. **Network Error**: Check if the backend server is running
2. **CORS Error**: Ensure backend allows requests from the app
3. **File Upload Issues**: Verify file size and type restrictions
4. **Validation Errors**: Check form data against backend requirements
5. **Date Format Issues**: Fixed - Proper date parsing and formatting

### Debug Mode
Enable debug logging by checking console output for detailed error information.

## 📚 Dependencies

The API integration uses these key dependencies:
- `expo-image-picker` - Image selection and upload
- `expo-document-picker` - Document selection and upload
- React Native's built-in `fetch` API for HTTP requests

## 🔧 Recent Fixes

### Date Handling Fix
- **Issue**: `[RangeError: Date value out of bounds]` when submitting signup form
- **Solution**: Added proper date parsing and validation in `formatDateForAPI()` function
- **Implementation**: Converts DD/MM/YYYY format to ISO string for backend compatibility

## 🤝 Contributing

When adding new API integrations:

1. Add new endpoints to `API_ENDPOINTS` in constants
2. Create service methods in appropriate service class
3. Implement proper error handling
4. Add loading states to UI components
5. Update this documentation

---

**Note**: This integration follows senior developer practices with proper error handling, validation, and user experience considerations.
