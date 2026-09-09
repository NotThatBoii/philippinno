import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { SplashScreen } from './src/screens/SplashScreen';
import { colors } from './src/constants/theme';

export default function App() {
  const [booting, setBooting] = useState(true);
  const complete = useCallback(() => setBooting(false), []);
  return <SafeAreaProvider>
    <View style={styles.frame}>
      <StatusBar style={booting ? 'light' : 'dark'} />
      {booting ? <SplashScreen onComplete={complete} /> : <AppNavigator />}
    </View>
  </SafeAreaProvider>;
}
const styles = StyleSheet.create({
  frame: { flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center', backgroundColor: colors.background },
});
