# ScanIT - Attendance Management System

A React Native mobile application built with Expo for managing student attendance using QR codes and geolocation verification.

## Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Building for Android](#building-for-android)
- [Project Structure](#project-structure)
- [Technology Stack](#technology-stack)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

- **Role-Based Access**: Specialized views for **Students** and **Docents**.
- **Dynamic QR Codes**: Students generate unique, time-sensitive QR codes for check-in.
- **QR Code Scanning**: Docents scan student QR codes to mark attendance.
- **Geolocation Verification**: Automatically verifies if a student is within range of the campus during check-in.
- **Real-time Tracking**: Live updates of attendance status using Supabase Realtime.
- **Automated Checkout**: System automatically checks out students when classes end.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo CLI**: `npm install -g expo-cli`
- **EAS CLI** (for building): `npm install -g eas-cli`

### Development Environment
- **Code Editor**: [VS Code](https://code.visualstudio.com/) (recommended) or any other preferred editor.
- **Backend**: [Supabase](https://supabase.com/) account and project.
- **Emulator**: [Android Studio](https://developer.android.com/studio) (for Android Emulator) or Xcode (for iOS Simulator).

### Mobile Permissions
The app requires the following permissions on the device:
- **Camera**: For scanning QR codes (Docent).
- **Location**: For validating presence on campus (Student/Docent).

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd opdracht-1-hardware-scanit
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory with your Supabase credentials:
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
   SUPABASE_PROJECT_ID=your_supabase_project_id
   ```

## Running the Application

### Development Steps

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start the app**:
    ```bash
    npm run start
    ```

3.  **Terminal Controls**:
    Once the server is running, you can use the following keys in the terminal:
    - Press **`s`** to switch to **Expo Go** (if development build is active).
    - Press **`a`** to open on **Android** (Emulator or connected device).
    - Press **`i`** to open on **iOS** (Simulator, Mac only).
    - Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).

## Building for Android

### 1. Generate an APK (For testing/sideloading)
If you want to install the app directly on your phone without the Play Store, you need an **APK** file.

Run the following command:
```bash
eas build --platform android --profile preview
```
*   **Output**: `.apk` file.
*   **Usage**: Can be installed directly on any Android device.

### 2. Generate an AAB (For Google Play Store)
For publishing to the Google Play Store, you need an **Android App Bundle (AAB)**.

Run the following command:
```bash
eas build --platform android --profile production
```
*   **Output**: `.aab` file.
*   **Usage**: Upload to Google Play Console.
*   **Important**: You **CANNOT** simply rename an `.aab` file to `.apk`. It will not install. You must build using the `preview` profile to get an APK.

## Project Structure

```
src/
├── app/                          # Expo Router (Navigation)
│   ├── (app)/                   # Authenticated routes
│   │   ├── (tabs)/              # Main Tab Interface
│   │   │   ├── attendances.tsx  # Attendance list/history
│   │   │   ├── qrs.tsx          # QR Generator/Scanner
│   │   │   └── settings.tsx     # user Settings
│   └── (auth)/                  # Login/Register routes
├── components/
│   ├── design/                  # Reusable UI components
│   └── functional/              # Logic-heavy components
├── core/
│   ├── modules/                 # Business logic by domain
│   │   ├── attendances/         # Attendance logic
│   │   ├── campuses/            # Campus usage & geofencing
│   │   ├── courses/             # Course management
│   │   └── profiles/            # User profiles
│   └── network/                 # API configuration (Supabase)
└── style/                       # Global theme and styles
```

## Technology Stack

- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Backend/DB**: Supabase
- **Navigation**: Expo Router
- **Key Libraries**:
    - `expo-camera`: QR Code scanning
    - `expo-location`: Geolocation
    - `react-native-qrcode-svg`: QR Code generation

## Troubleshooting

### Common Issues

1. **Metro bundler cache issues**
   If you see strange errors or old code:
   ```bash
   npx expo start -c
   ```

2. **Node modules issues**
   If dependencies seem broken:
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **Path alias errors**
   - Ensure `tsconfig.json` has the correct path mappings.
   - Restart the TypeScript server in your editor.
## License

Private project for educational purposes.