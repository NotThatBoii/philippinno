import type { ExpoConfig } from 'expo/config';
import brand from './src/constants/brand.json';

const config: ExpoConfig = {
  name: brand.appDisplayName, slug: 'philippinno', version: '0.1.0',
  icon: './assets/largo-icon.png', web: { favicon: './assets/largo-icon.png' },
  owner: 'thatboii', extra: { eas: { projectId: 'a27e6e82-bcd6-4172-a27c-5e07fbf88d2d' } },
  orientation: 'portrait', userInterfaceStyle: 'light',
  scheme: 'philippinno',
  ios: { supportsTablet: true, bundleIdentifier: 'com.philippinno.app' },
  android: { package: 'com.philippinno.app' },
  plugins: [
    'expo-font',
    ['expo-location', { locationWhenInUsePermission: 'Allow this jeepney app to show your position on the map.' }],
    ['expo-splash-screen', { backgroundColor: '#051447', image: './assets/largo-icon.png', imageWidth: 140 }],
  ],
};
export default config;
