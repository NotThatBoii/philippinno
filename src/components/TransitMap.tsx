import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { USC_TALAMBAN } from '../data/landmarks';
import { ROUTE_TERMINALS } from '../data/terminals';
import { capacityLabel } from '../data/passengerLoad';
import { colors } from '../constants/theme';
import type { TransitMapProps } from '../types/transit';
import { MAP_HTML } from './map/leafletDocument';

const source = { html: MAP_HTML };
function command(method: 'configure' | 'update', value: unknown) {
  // Encode as data, never interpolate labels/IDs as executable JavaScript.
  const argument = JSON.stringify(JSON.stringify(value)).replace(/</g, '\\u003c');
  return `window.transitMap && window.transitMap.${method}(JSON.parse(${argument})); true;`;
}

export function TransitMap(props: TransitMapProps) {
  const webview = useRef<WebView<unknown>>(null);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState('Opening Cebu street map…');
  const [failed, setFailed] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!tilesLoaded) { setFailed(true); setMessage('Street tiles are taking longer to load. Check your internet connection and retry.'); }
    }, 15000);
    return () => clearTimeout(timer);
  }, [attempt, tilesLoaded]);

  useEffect(() => {
    if (ready) webview.current?.injectJavaScript(command('configure', {routes: props.routes, campus: USC_TALAMBAN, terminals: ROUTE_TERMINALS}));
  }, [ready, props.routes]);
  useEffect(() => {
    if (!ready) return;
    const {onSelectVehicle, routes, ...state} = props;
    webview.current?.injectJavaScript(command('update', {...state, vehicles:state.vehicles.map(v=>({...v,capacityText:capacityLabel(v.capacity)}))}));
  }, [ready, props]);

  const retry = () => {
    setReady(false); setFailed(false); setTilesLoaded(false);
    setMessage('Opening Cebu street map…'); setAttempt(value => value + 1);
  };
  const receive = (event: WebViewMessageEvent) => {
    try {
      const value = JSON.parse(event.nativeEvent.data);
      if (value.type === 'ready') setReady(true);
      else if (value.type === 'tilesLoaded') { setTilesLoaded(true); setFailed(false); setMessage(''); }
      else if (value.type === 'tileError') { setFailed(true); setMessage('Some street tiles could not load. Check your internet connection or retry.'); }
      else if (value.type === 'error') { setFailed(true); setMessage('The street map could not render. Please retry.'); }
      else if (value.type === 'selectVehicle' && typeof value.id === 'string' && latest.current.vehicles.some(v => v.id === value.id && !latest.current.hiddenRouteIds.includes(v.routeId))) {
        latest.current.onSelectVehicle(value.id);
      }
    } catch { /* Ignore malformed bridge messages. */ }
  };

  return <View style={styles.fill}>
    <WebView<unknown> key={attempt} ref={webview} source={source} style={styles.fill}
      originWhitelist={['*']} javaScriptEnabled domStorageEnabled cacheEnabled
      applicationNameForUserAgent="PhilippInno-JeepneyPreview/0.1 (+https://github.com/NotThatBoii/philippinno)"
      allowFileAccess={false} mixedContentMode="never" setSupportMultipleWindows={false}
      onMessage={receive} onError={() => { setFailed(true); setMessage('The street map could not open. Please retry.'); }}
      onRenderProcessGone={retry} onContentProcessDidTerminate={retry}
      onShouldStartLoadWithRequest={request => {
        if (request.url === 'about:blank') return true;
        if (request.url === 'https://www.openstreetmap.org/copyright') {
          void Linking.openURL(request.url).catch(() => { setMessage('Map attribution: © OpenStreetMap contributors'); });
        }
        return false;
      }}
      accessibilityLabel="Interactive Cebu street map" />
    {!!message && <View style={styles.notice}>
      {!failed && <ActivityIndicator color={colors.blue} />}
      <Text style={styles.message}>{message}</Text>
      {failed && <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}><Text style={{color:colors.blue}}>Retry street map</Text></Pressable>}
    </View>}
  </View>;
}
const styles = StyleSheet.create({
  fill: {flex: 1, backgroundColor:'#EDF2F5'},
  notice: {position:'absolute',bottom:30,left:14,right:14,backgroundColor:colors.white,padding:12,borderRadius:12,gap:8},
  message: {color:colors.muted,textAlign:'center',fontSize:13},
  retry: {padding:8,alignItems:'center'},
});
