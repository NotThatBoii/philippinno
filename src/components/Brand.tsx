import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export function Brand({ light = false, large = false }: { light?: boolean; large?: boolean }) {
  return <View style={[styles.row, large && styles.column]}>
    <View style={[styles.mark, large && styles.largeMark]}>
      <Ionicons name="navigate" color={colors.white} size={large ? 38 : 23} />
      <View style={styles.spark} />
    </View>
    <View style={large && { alignItems: 'center' }}>
      <Text style={[styles.word, light && { color: colors.white }, large && { fontSize: 34 }]}>Philipp<Text style={{ color: light ? '#90B5FF' : colors.blue }}>Inno</Text></Text>
      <Text style={{ fontSize: 10, color: light ? '#BBCBE0' : colors.muted, marginTop: 3 }}>A jeepney app by our team</Text>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  column: { flexDirection: 'column', gap: 22 },
  mark: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  largeMark: { width: 80, height: 80, borderRadius: 25 },
  spark: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold, position: 'absolute', right: 5, top: 5 },
  word: { fontSize: 23, fontWeight: '800', color: colors.navy, letterSpacing: -0.8 },
});
