# PrintKe Driver App

A React Native mobile application built with Expo for PrintKe delivery drivers.

## Features

- **Authentication**: Login with phone number and password
- **Delivery Management**: View and manage assigned deliveries
- **GPS Tracking**: Real-time location tracking during active deliveries
- **Background Location Updates**: Sends location to API every 30 seconds
- **Navigation**: Integrated with Google Maps for navigation
- **Customer Communication**: Direct call functionality

## Tech Stack

- **Framework**: Expo (React Native)
- **Language**: TypeScript
- **Navigation**: React Navigation
- **Maps**: React Native Maps
- **Location**: expo-location, expo-task-manager
- **HTTP Client**: Axios
- **Storage**: AsyncStorage

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Expo Go app (for testing on physical device)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd printke-driver
```

2. Install dependencies:
```bash
npm install
```

3. Configure API endpoint:
   - The API endpoint is set to `http://192.168.0.71:8000` in `src/services/api.ts`
   - Update this if your API is hosted elsewhere

4. Configure Google Maps (for Android):
   - Add your Google Maps API key in `app.json` under `android.config.googleMaps.apiKey`

## Running the App

### Development Mode

```bash
npx expo start
```

This will start the Expo development server. You can then:
- Press `a` to run on Android emulator
- Press `i` to run on iOS simulator (macOS only)
- Scan the QR code with Expo Go app on your physical device

### Production Build

```bash
# For Android
npx expo build:android

# For iOS
npx expo build:ios
```

## Project Structure

```
printke-driver/
├── src/
│   ├── screens/           # Screen components
│   │   ├── LoginScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── DeliveryDetailScreen.tsx
│   │   └── ActiveDeliveryScreen.tsx
│   ├── navigation/        # Navigation setup
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── services/          # API and services
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   └── location.ts
│   └── types/            # TypeScript types
│       └── index.ts
├── App.tsx               # Root component
├── app.json              # Expo configuration
├── package.json
└── tsconfig.json
```

## API Endpoints

The app connects to the following API endpoints:

- `POST /api/drivers/login` - Login with phone/password
- `GET /api/drivers/deliveries` - Get assigned deliveries
- `POST /api/drivers/deliveries/{id}/start` - Start a delivery
- `POST /api/drivers/deliveries/{id}/location` - Send GPS location
- `POST /api/drivers/deliveries/{id}/complete` - Mark as delivered

## Permissions

The app requires the following permissions:

### Android
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- ACCESS_BACKGROUND_LOCATION
- FOREGROUND_SERVICE
- FOREGROUND_SERVICE_LOCATION

### iOS
- Location When In Use
- Location Always
- Location Always and When In Use

## Features Details

### Background GPS Tracking
- Automatically starts when a delivery is marked as "in progress"
- Sends location updates every 30 seconds
- Continues tracking even when app is in background
- Stops when delivery is marked as completed

### Navigation
- View delivery location on map
- Navigate using Google Maps
- Real-time tracking of driver location

### Security
- JWT token-based authentication
- Secure storage of credentials using AsyncStorage
- Automatic token injection in API requests

## Development

To add new features or modify existing ones:

1. Create/modify screens in `src/screens/`
2. Add navigation routes in `src/navigation/AppNavigator.tsx`
3. Update types in `src/types/index.ts`
4. Add API methods in `src/services/api.ts`

## Testing

Run the app in development mode and test all features:

1. Login functionality
2. View deliveries list
3. Start a delivery
4. GPS tracking
5. Complete delivery
6. Logout

## Troubleshooting

### Location permissions not working
- Make sure you've granted location permissions in device settings
- On Android, ensure background location permission is granted
- Check that location services are enabled on the device

### API connection issues
- Verify the API endpoint URL is correct
- Ensure your device is on the same network as the API server
- Check if the API server is running

### Map not displaying
- Verify Google Maps API key is correctly configured (Android)
- Ensure location coordinates are valid

## License

MIT
