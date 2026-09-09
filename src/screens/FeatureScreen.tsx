import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Button } from '../components/Button';
import { Brand } from '../components/Brand';
import { colors } from '../constants/theme';
import type { TabParamList } from '../navigation/types';

const features: Record<string, { icon: ComponentProps<typeof Ionicons>['name']; title: string; body: string; phase: string }> = {
  Routes: { icon: 'git-branch-outline', title: 'Find your everyday route.', body: 'Three demo Cebu corridors are ready on the map. Use the route chips there to explore each one.', phase: 'Full route browsing coming in Phase 4' },
  Nearby: { icon: 'bus-outline', title: 'Less waiting. More moving.', body: 'See jeepneys near you, with arrival estimates and room on board.', phase: 'Coming in Phase 3' },
  Saved: { icon: 'bookmark-outline', title: 'Your regulars, one tap away.', body: 'Keep the routes you take most often in one convenient place.', phase: 'Coming in Phase 4' },
  Settings: { icon: 'options-outline', title: 'Built for everyday journeys.', body: 'PhilippInno provides real-time jeepney information to help Filipino commuters make better travel decisions.', phase: 'Preferences coming in Phase 4' },
};
export function FeatureScreen({ route, navigation }: BottomTabScreenProps<TabParamList>) {
  const feature = features[route.name];
  return <SafeAreaView edges={['top']} style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
    <Brand /><Text style={styles.pageTitle}>{route.name}</Text>
    <View style={styles.card}>
      <View style={styles.icon}><Ionicons name={feature.icon} size={36} color={colors.blue} /></View>
      <Text style={styles.title}>{feature.title}</Text><Text style={styles.body}>{feature.body}</Text>
      <View style={styles.tag}><Text style={styles.tagText}>{feature.phase}</Text></View>
      <Button label="Explore the map" icon="map-outline" onPress={() => navigation.navigate('Map')} />
    </View>
    <Text style={styles.footer}>IT Solutions for the Filipino People</Text>
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: 24, gap: 28, flexGrow: 1 },
  pageTitle: { fontSize: 32, fontWeight: '800', color: colors.navy, letterSpacing: -1 },
  card: { backgroundColor: colors.white, padding: 24, borderRadius: 28, gap: 20, borderWidth: 1, borderColor: colors.border },
  icon: { backgroundColor: colors.paleBlue, padding: 20, alignSelf: 'flex-start', borderRadius: 24 },
  title: { fontSize: 27, color: colors.navy, fontWeight: '700', letterSpacing: -0.6 },
  body: { fontSize: 15, lineHeight: 24, color: colors.muted },
  tag: { paddingVertical: 10, borderTopWidth: 1, borderColor: colors.border },
  tagText: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 'auto' },
});
