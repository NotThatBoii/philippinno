import type { ExpoConfig } from 'expo/config';
import brand from './src/constants/brand.json';

const config: ExpoConfig = {
  name: brand.appDisplayName, slug: 'philippinno', version: '0.1.0',
  orientation: 'portrait', userInterfaceStyle: 'light',
  scheme: 'philippinno',
  ios: { supportsTablet: true, bundleIdentifier: 'com.philippinno.app' },
  android: { package: 'com.philippinno.app' },
  plugins: [
    'expo-font',
    ['expo-location', { locationWhenInUsePermission: 'Allow this jeepney app to show your position on the map.' }],
    ['react-native-maps', {
      ...(process.env.GOOGLE_MAPS_ANDROID_API_KEY ? { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY } : {}),
      ...(process.env.GOOGLE_MAPS_IOS_API_KEY ? { iosGoogleMapsApiKey: process.env.GOOGLE_MAPS_IOS_API_KEY } : {}),
    }],
    ['expo-splash-screen', { backgroundColor: '#102545' }],
  ],
};
export default config;
