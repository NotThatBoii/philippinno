import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import type { ComponentProps } from 'react';

export function Button({ label, onPress, loading = false, icon = 'locate-outline' }: {
  label: string; onPress: () => void; loading?: boolean; icon?: ComponentProps<typeof Ionicons>['name'];
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading, busy: loading }} disabled={loading}
    onPress={onPress} style={({ pressed }) => [styles.button, { opacity: pressed || loading ? 0.7 : 1 }]}>
    {loading ? <ActivityIndicator color={colors.white} /> : <Ionicons name={icon} size={19} color={colors.white} />}
    <Text style={styles.label}>{label}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 15, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 18 },
  label: { color: colors.white, fontSize: 15, fontWeight: '700' },
});
