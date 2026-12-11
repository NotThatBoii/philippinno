import { Image } from 'react-native';

export function Brand({ large = false }: { large?: boolean }) {
  const width = large ? 260 : 138;
  return <Image accessibilityLabel="LarGo by PhilippInno" source={require('../../assets/largo-lockup.png')}
    resizeMode="contain" style={{ width, height: width * 138 / 595 }} />;
}
