import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, AccessibilityInfo } from 'react-native';
import { Brand } from '../components/Brand';
import { colors } from '../constants/theme';

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (active) Animated.timing(opacity, { toValue: 1, duration: reduce ? 0 : 450, useNativeDriver: true }).start();
    }).catch(() => opacity.setValue(1));
    const timer = setTimeout(onComplete, 1600);
    return () => { active = false; clearTimeout(timer); opacity.stopAnimation(); };
  }, [onComplete, opacity]);
  return <View style={styles.screen}>
    <View style={styles.orbit} />
    <Animated.View style={{ opacity, alignItems: 'center', padding: 24 }}>
      <Brand light large />
      <Text style={styles.slogan}>IT Solutions for the Filipino People</Text>
    </Animated.View>
    <Text style={styles.footer}>A BETTER EVERYDAY JOURNEY</Text>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.navy, justifyContent: 'center', alignItems: 'center' },
  orbit: { position: 'absolute', width: 350, height: 350, borderRadius: 175, borderWidth: 1, borderColor: '#233C5C' },
  slogan: { color: '#BBCBE0', fontSize: 14, textAlign: 'center', marginTop: 14 },
  footer: { position: 'absolute', bottom: 55, color: '#8DA6C6', fontSize: 10, letterSpacing: 2.5 },
});
