import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Brand } from '../components/Brand';
import { Button } from '../components/Button';
import { TransitMap } from '../components/TransitMap';
import { useUserLocation } from '../hooks/useUserLocation';
import { colors } from '../constants/theme';
import { useState } from 'react';

export function HomeScreen() {
  const location = useUserLocation();
  const [settingsError, setSettingsError] = useState('');
  const openSettings = () => { Linking.openSettings().catch(() => setSettingsError('Open your device settings to allow location for this app.')); };
  return <SafeAreaView edges={['top']} style={styles.screen}>
    <View style={styles.header}>
      <Brand />
      <View style={styles.badge}><View style={styles.dot} /><Text style={styles.badgeText}>PREVIEW</Text></View>
    </View>
    <View style={styles.heading}>
      <Text style={styles.eyebrow}>LET’S GET YOU THERE</Text>
      <Text style={styles.title}>A better way to jeep.</Text>
      <View style={styles.city}><Ionicons name="location-outline" size={15} color={colors.blue} /><Text style={styles.subtitle}>Cebu City, Philippines</Text></View>
    </View>
    <View style={styles.map}><TransitMap coordinate={location.coordinate} /></View>
    <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
      <View style={styles.row}><View style={styles.icon}><Ionicons name="navigate-outline" size={22} color={colors.blue} /></View>
        <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{location.status === 'ready' ? 'You’re on the map' : 'Start with your location'}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.description}>{settingsError || location.message}</Text></View>
      </View>
      <Button loading={location.status === 'loading'}
        label={location.status === 'loading' ? 'Finding you…' : !location.canAskAgain && Platform.OS !== 'web' ? 'Open device settings' : location.status === 'ready' ? 'Refresh my location' : 'Use my location'}
        onPress={!location.canAskAgain && Platform.OS !== 'web' ? openSettings : location.locate} />
      <Text style={styles.note}>Live jeepneys arrive in the next phase. No vehicles are being tracked yet.</Text>
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  header: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badge: { backgroundColor: colors.paleBlue, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 },
  badgeText: { color: colors.blue, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.blue },
  heading: { paddingHorizontal: 24, paddingBottom: 20 },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: colors.muted, fontWeight: '700', marginBottom: 8 },
  title: { fontSize: 28, color: colors.navy, fontWeight: '800', letterSpacing: -0.8 },
  city: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 13 },
  map: { flex: 1, minHeight: 160, overflow: 'hidden' },
  panel: { flexGrow: 0, maxHeight: '42%', backgroundColor: colors.white },
  panelContent: { padding: 20, gap: 16 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  icon: { padding: 12, backgroundColor: colors.paleBlue, borderRadius: 16 },
  cardTitle: { color: colors.navy, fontSize: 17, fontWeight: '700' },
  description: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 16, textAlign: 'center' },
});
