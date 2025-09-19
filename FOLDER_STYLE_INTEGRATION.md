# Folder Style API Integration

## Overview
This document describes the complete integration of the Folder Style (Fashion Design) API with the React Native application. The integration allows fashion designers to submit their designs with all required information and files.

## Backend DTOs Structure

### FolderStyleDTO
```java
- title (String, max 100 chars, required)
- description (String, max 255 chars, optional)
- collection (String, required)
- categoryFS (CategoryFS enum, required)
- price (double, > 0, required)
- composition (String, required)
- fabric (String, required)
- neckline (String, required)
- fitType (String, required)
- length (String, required)
- machineWash (Boolean, required)
- handWash (Boolean, required)
- maxWashTemperature (int, required)
- useBleach (Boolean, required)
- useIron (Boolean, required)
- useClean (Boolean, required)
- variations (List<VariationDTO>, required)
```

### VariationDTO
```java
- frontView (MultipartFile, required)
- backView (MultipartFile, required)
- rightView (MultipartFile, required)
- leftView (MultipartFile, required)
- closeUp1 (MultipartFile, optional)
- closeUp2 (MultipartFile, optional)
- colorCode (String, hex pattern, required)
- colorName (String, required)
- file3D (MultipartFile, required)
- pdfFile (MultipartFile, required)
```

## Frontend Implementation

### 1. API Service (`folderStyleService.js`)
- **Endpoint**: `POST /folder-style/add`
- **Content-Type**: `multipart/form-data`
- **Authentication**: JWT token in Authorization header
- **File Upload**: Handles images, 3D files, and PDF files

### 2. Form Validation
- **Title**: Max 100 characters with live counter
- **Description**: Max 255 characters with live counter
- **Price**: Must be greater than 0
- **Temperature**: Must be a valid integer
- **Color Code**: Must match hex pattern `^#([0-9A-Fa-f]{3}){1,2}$`
- **Required Images**: Front, back, left, right views
- **Required Files**: 3D file and PDF specifications

### 3. User Experience Features
- **Loading States**: Visual feedback during submission
- **Character Counters**: Real-time validation for text fields
- **Color Preview**: Live preview of color code
- **Form Validation**: Comprehensive client-side validation
- **Error Handling**: User-friendly error messages
- **Success Flow**: Automatic navigation after successful submission

## API Request Format

### FormData Structure
```
title: "Design Title"
description: "Design Description"
collection: "Collection Name"
categoryFS: "MEN" | "WOMEN" | "UNI-SEX" | "KIDS"
price: 99.99
composition: "100% Cotton"
fabric: "Cotton"
neckline: "Round Neck"
fitType: "Regular Fit"
length: "Full Length"
maxWashTemperature: 30
machineWash: true
handWash: false
useBleach: false
useIron: true
useClean: false
variations[0].frontView: [File]
variations[0].backView: [File]
variations[0].rightView: [File]
variations[0].leftView: [File]
variations[0].closeUp1: [File] (optional)
variations[0].closeUp2: [File] (optional)
variations[0].colorCode: "#FF0000"
variations[0].colorName: "Red"
variations[0].file3D: [File]
variations[0].pdfFile: [File]
```

## File Upload Handling

### Image Files
- **Format**: JPEG
- **Optimization**: 800x600 resolution
- **Required**: Front, back, left, right views
- **Optional**: Close-up images

### 3D Files
- **Format**: Various 3D model formats
- **MIME Type**: `application/octet-stream`
- **Purpose**: 360-degree rotation view

### PDF Files
- **Format**: PDF
- **MIME Type**: `application/pdf`
- **Purpose**: Technical specifications and measurements

## Error Handling

### Client-Side Validation
- Field requirements
- Character limits
- Format validation (hex colors, numbers)
- File requirements

### Server-Side Errors
- Network errors
- Validation errors from backend
- File upload errors
- Authentication errors

## Success Flow
1. User fills out the form
2. Client-side validation runs
3. Files are prepared for upload
4. FormData is sent to backend
5. Success message is shown
6. User is navigated back to previous screen

## Testing
- Service methods are properly defined
- Form validation works correctly
- File uploads are handled properly
- Error states are managed appropriately

## Future Enhancements
- Multiple color variations support
- Image preview before upload
- Progress indicators for file uploads
- Draft saving functionality
