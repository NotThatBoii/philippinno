import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import type { Coordinate } from '../types/location';

export function TransitMap({ coordinate }: { coordinate?: Coordinate }) {
  return <View style={styles.map}>
    <View style={styles.lineA} /><View style={styles.lineB} /><View style={styles.lineC} />
    <View style={styles.center}>
      <View style={styles.icon}><Ionicons name="map-outline" size={28} color={colors.blue} /></View>
      <Text style={styles.title}>Your city, within reach.</Text>
      <Text style={styles.text}>Open on Android or iOS to explore the interactive Google Map.</Text>
      <Text style={styles.label}>{coordinate ? `${coordinate.latitude.toFixed(4)}, ${coordinate.longitude.toFixed(4)}` : 'CEBU CITY · PHILIPPINES'}</Text>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: '#EDF2F5', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', minHeight: 220 },
  lineA: { position: 'absolute', width: '150%', height: 28, backgroundColor: '#FFFFFF', transform: [{ rotate: '-30deg' }] },
  lineB: { position: 'absolute', height: '180%', width: 24, backgroundColor: '#FFFFFF', transform: [{ rotate: '-25deg' }] },
  lineC: { position: 'absolute', right: -80, top: 0, height: '150%', width: 150, backgroundColor: '#D6E7F3', transform: [{ rotate: '20deg' }] },
  center: { padding: 25, maxWidth: 320, alignItems: 'center', backgroundColor: '#FFFFFFF2', borderRadius: 24, margin: 20 },
  icon: { width: 55, height: 55, backgroundColor: colors.paleBlue, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', color: colors.navy, textAlign: 'center' },
  text: { fontSize: 13, color: colors.muted, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  label: { fontSize: 10, color: colors.blue, letterSpacing: 1.5, marginTop: 18, fontWeight: '700' },
});
