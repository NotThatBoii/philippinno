import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEMO_ROUTES } from '../data/routes';
import { colors } from '../constants/theme';
import { PLAYBACK_SPEED } from '../services/simulation';

export function DemoControls({ selected, select, running, togglePause, updatedAt, error, hiddenRouteIds, toggleRoute }: {
  selected: string | null; select: (id: string | null) => void; running: boolean;
  togglePause: () => void; updatedAt: number; error: string | null;
  hiddenRouteIds: readonly string[]; toggleRoute: (id: string) => void;
}) {
  return <View style={styles.container}>
    <View style={styles.row}>
      <View style={{ flex: 1 }}><Text style={styles.title}>Cebu demo fleet</Text>
        <Text style={styles.detail}>{running ? `Simulating at ${PLAYBACK_SPEED}× speed` : 'Simulation paused'} · {new Date(updatedAt).toLocaleTimeString([], { hour12: false })}</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={running ? 'Pause simulation' : 'Resume simulation'} onPress={togglePause} style={styles.control}>
        <Ionicons name={running ? 'pause' : 'play'} size={17} color={colors.blue} /><Text style={styles.controlText}>{running ? 'Pause' : 'Resume'}</Text>
      </Pressable>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {[{ id: null, code: 'All', name: '3 routes', color: colors.navy }, ...DEMO_ROUTES].map(route => <View key={route.id ?? 'all'} style={{ flexDirection: 'row', gap: 4 }}><Pressable
        accessibilityRole="button" accessibilityState={{ selected: selected === route.id }} onPress={() => select(route.id)}
        style={[styles.chip, selected === route.id && { backgroundColor: colors.paleBlue, borderColor: colors.blue }]}>
        <View style={[styles.dot, { backgroundColor: route.color }]} /><Text style={[styles.chipText, route.id && hiddenRouteIds.includes(route.id) ? { opacity: 0.45 } : undefined]}>{route.code} · {route.name}</Text>
      </Pressable>{route.id && <Pressable accessibilityRole="switch" accessibilityLabel={`Show ${route.code} route`}
        accessibilityState={{ checked: !hiddenRouteIds.includes(route.id) }} onPress={() => toggleRoute(route.id!)} style={styles.control}>
        <Ionicons name={hiddenRouteIds.includes(route.id) ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.blue} />
      </Pressable>}</View>)}
    </ScrollView>
    {error && <Text accessibilityRole="alert" style={{ color: colors.red }}>{error}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  container: { paddingTop: 12, paddingBottom: 10, gap: 12, backgroundColor: colors.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  title: { fontSize: 15, color: colors.navy, fontWeight: '700' },
  detail: { fontSize: 11, marginTop: 4, color: colors.muted },
  control: { minHeight: 44, paddingHorizontal: 12, backgroundColor: colors.paleBlue, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  controlText: { color: colors.blue, fontWeight: '600', fontSize: 12 },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, minHeight: 44, paddingHorizontal: 12, flexDirection: 'row', gap: 7, alignItems: 'center' },
  chipText: { color: colors.navy, fontSize: 12, fontWeight: '600' },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
