import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEMO_ROUTES } from '../data/routes';
import { colors } from '../constants/theme';

export function DemoControls({ selected, select, running, togglePause, hiddenRouteIds, toggleRoute }: {
  selected: string | null; select: (id: string | null) => void; running: boolean;
  togglePause: () => void; hiddenRouteIds: readonly string[]; toggleRoute: (id: string) => void;
}) {
  return <View style={styles.container}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      <Pressable accessibilityRole="button" accessibilityLabel={running ? 'Pause simulation' : 'Resume simulation'} onPress={togglePause} style={styles.control}>
        <Ionicons name={running ? 'pause' : 'play'} size={17} color={colors.blue} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{selected: selected === null}} onPress={() => select(null)} style={styles.control}>
        <Text style={styles.text}>All</Text>
      </Pressable>
      {DEMO_ROUTES.map(route => <View key={route.id} style={styles.group}>
        <Pressable accessibilityRole="button" accessibilityLabel={route.code + ' · ' + route.name}
          accessibilityState={{selected: selected === route.id}} onPress={() => select(route.id)}
          style={[styles.chip, selected === route.id && {backgroundColor: colors.paleBlue, borderColor: route.color}]}>
          <View style={[styles.dot, {backgroundColor: route.color}]} />
          <Text style={[styles.text, hiddenRouteIds.includes(route.id) && {opacity: 0.4}]}>{route.code}</Text>
        </Pressable>
        <Pressable accessibilityRole="switch" accessibilityLabel={'Show ' + route.code + ' route'}
          accessibilityState={{checked: !hiddenRouteIds.includes(route.id)}} onPress={() => toggleRoute(route.id)} style={styles.control}>
          <Ionicons name={hiddenRouteIds.includes(route.id) ? 'eye-off-outline' : 'eye-outline'} size={18} color={route.color} />
        </Pressable>
      </View>)}
    </ScrollView>
  </View>;
}
const styles = StyleSheet.create({
  container: { backgroundColor: colors.white, paddingVertical: 7 },
  chips: { gap: 7, paddingHorizontal: 12 },
  group: { flexDirection: 'row', gap: 2 },
  control: { minHeight: 44, minWidth: 44, paddingHorizontal: 10, backgroundColor: colors.paleBlue, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12, flexDirection: 'row', gap: 6, alignItems: 'center' },
  text: {color: colors.navy, fontSize: 12, fontWeight: '700'},
  dot: {width: 7, height: 7, borderRadius: 4},
});
