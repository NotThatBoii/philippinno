import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ComponentProps } from 'react';
import { HomeScreen } from '../screens/HomeScreen';
import { RoutesScreen } from '../screens/RoutesScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { colors } from '../constants/theme';
import type { TabParamList } from './types';
import { JourneyProvider } from '../hooks/JourneyContext';
import { NearbyScreen } from '../screens/NearbyScreen';

const Tab = createBottomTabNavigator<TabParamList>();
const icons: Record<keyof TabParamList, ComponentProps<typeof Ionicons>['name']> = {
  Map: 'map-outline', Routes: 'git-branch-outline', Nearby: 'bus-outline', Saved: 'bookmark-outline', Settings: 'options-outline',
};
export function AppNavigator() {
  const insets = useSafeAreaInsets();
  return <JourneyProvider><NavigationContainer documentTitle={{ formatter: (options, route) => `${options?.title ?? route?.name ?? "Map"} · LarGo` }} theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.blue, background: colors.background } }}>
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: colors.gold, tabBarInactiveTintColor: "#CBD5E1",
      tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.navy, paddingTop: 8, height: 66 + insets.bottom, paddingBottom: Math.max(insets.bottom, 8) },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
    })}>
      <Tab.Screen name="Map" component={HomeScreen} />
      <Tab.Screen name="Routes" component={RoutesScreen} />
      <Tab.Screen name="Nearby" component={NearbyScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  </NavigationContainer></JourneyProvider>;
}
